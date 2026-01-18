module contracts::oracle {
    use sui::object::{Self, UID, ID};
    use sui::tx_context::{Self, TxContext};
    use sui::coin::{Self, Coin};
    use sui::balance::{Self, Balance};
    use sui::sui::SUI;
    use sui::clock::{Self, Clock};
    use std::string::{Self, String};
    use std::option::{Self, Option};

    // --- Error Codes ---
    // --- Error Codes ---
    const ERequestAlreadyResolved: u64 = 1;
    const ERequestAlreadyProposed: u64 = 2;
    const EChallengePeriodNotOver: u64 = 3;
    const EInsufficientBond: u64 = 4;
    const ENotDisputed: u64 = 5;
    const EProposalNotActive: u64 = 6;
    const EUnauthorized: u64 = 7;
    const EAlreadyDisputed: u64 = 8;
    const EChallengeWindowExpired: u64 = 9;

    // --- Constants ---
    const MIN_BOND: u64 = 1_000_000_000; // 1 SUI
    const CHALLENGE_WINDOW: u64 = 7200000; // 2h

    public struct OracleRequest has key, store {
        id: UID,
        market_id: ID,           
        is_settled: bool,        
        
        proposed_winning_option: Option<String>,
        proposer: Option<address>,
        bond: Balance<SUI>,      
        
        proposal_time: u64,     
        
        is_disputed: bool,
        disputer: Option<address>,
        dispute_bond: Balance<SUI> 
    }

    // AdminCap cho Oracle (để xử lý tranh chấp nếu có)
    public struct OracleAdminCap has key { id: UID }

    fun init(ctx: &mut TxContext) {
        transfer::transfer(OracleAdminCap { id: object::new(ctx) }, tx_context::sender(ctx));
    }

    // 1. Tạo Request mới (Được gọi bởi Market khi init)
    public fun new_request(market_id: ID, ctx: &mut TxContext): OracleRequest {
        OracleRequest {
            id: object::new(ctx),
            market_id,
            is_settled: false,
            proposed_winning_option: option::none(),
            proposer: option::none(),
            bond: balance::zero(),
            proposal_time: 0,
            is_disputed: false,
            disputer: option::none(),
            dispute_bond: balance::zero(),
        }
    }

    /// Propose a winning option for the oracle request
    /// Anyone can propose with a bond (MIN_BOND = 1 SUI)
    /// Only the winning_option is proposed - admin will calculate vaults after decrypting predictions
    public fun propose_result(
        request: &mut OracleRequest, 
        winning_option: String,
        bond_coin: Coin<SUI>,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        assert!(!request.is_settled, ERequestAlreadyResolved);
        assert!(option::is_none(&request.proposed_winning_option), ERequestAlreadyProposed);
        assert!(!request.is_disputed, ERequestAlreadyProposed);
        assert!(coin::value(&bond_coin) >= MIN_BOND, EInsufficientBond);

        let sender = tx_context::sender(ctx);
        
        request.proposed_winning_option = option::some(winning_option);
        request.proposer = option::some(sender);
        request.proposal_time = clock::timestamp_ms(clock);
        
        balance::join(&mut request.bond, coin::into_balance(bond_coin));
    }

    // 3. Dispute: Người khác thấy sai thì khiếu nại và cọc tiền
    public fun dispute_proposal(
        request: &mut OracleRequest,
        dispute_coin: Coin<SUI>,
        clock: &Clock,
        ctx: &mut TxContext
    ) {
        assert!(!request.is_settled, ERequestAlreadyResolved);
        assert!(option::is_some(&request.proposed_winning_option), EProposalNotActive);
        assert!(!request.is_disputed, EAlreadyDisputed);
        assert!(coin::value(&dispute_coin) >= MIN_BOND, EInsufficientBond); // TODO: Maybe same bond as proposer?

        // Check if dispute is within challenge window
        // If current time > proposal_time + window, it's too late to dispute
        let now = clock::timestamp_ms(clock);
        assert!(now < request.proposal_time + CHALLENGE_WINDOW, EChallengeWindowExpired);

        request.is_disputed = true;
        request.disputer = option::some(tx_context::sender(ctx));
        balance::join(&mut request.dispute_bond, coin::into_balance(dispute_coin));
    }

    // 4. Resolve Dispute (Chỉ Admin Oracle mới gọi được): Phân xử ai đúng sai
    public fun resolve_dispute(
        _: &OracleAdminCap,
        request: &mut OracleRequest,
        ruling_in_favor_of_proposer: bool, // True = Proposer đúng, False = Disputer đúng
        ctx: &mut TxContext
    ) {
        assert!(request.is_disputed, ENotDisputed);

        if (ruling_in_favor_of_proposer) {
            // Proposer đúng -> Trả bond + Ăn tiền dispute
            let proposer_bond = balance::value(&request.bond);
            let dispute_bond = balance::value(&request.dispute_bond);
            let total = proposer_bond + dispute_bond;
            
            // Join dispute bond into proposer bond
            balance::join(&mut request.bond, balance::withdraw_all(&mut request.dispute_bond));
            
            // Transfer total to proposer
            let coin = coin::from_balance(balance::split(&mut request.bond, total), ctx);
            transfer::public_transfer(coin, *option::borrow(&request.proposer));
            
            // Giữ nguyên kết quả, xóa trạng thái dispute để cho phép settle
            request.is_disputed = false; 
            request.disputer = option::none(); // Clear disputer
        } else {
            // Disputer đúng -> Ăn tiền bond của Proposer + Nhận lại tiền mình
            let proposer_bond = balance::value(&request.bond);
            let dispute_bond = balance::value(&request.dispute_bond);
            let total = proposer_bond + dispute_bond;
            
            // Join proposer bond into dispute bond
            balance::join(&mut request.dispute_bond, balance::withdraw_all(&mut request.bond));
            
            // Transfer total to disputer
            let coin = coin::from_balance(balance::split(&mut request.dispute_bond, total), ctx);
            transfer::public_transfer(coin, *option::borrow(&request.disputer));

            // Reset request để người khác propose lại
            request.proposed_winning_option = option::none();
            request.proposer = option::none();
            request.is_disputed = false;
            request.disputer = option::none();
        }
    }

    /// Get the winning option from the oracle (only after challenge period)
    /// Returns only the winning_option - admin must calculate vaults separately by decrypting predictions
    public fun get_winning_option(request: &mut OracleRequest, clock: &Clock, ctx: &mut TxContext): String {
        assert!(!request.is_settled, ERequestAlreadyResolved);
        assert!(!request.is_disputed, ERequestAlreadyResolved);
        assert!(option::is_some(&request.proposed_winning_option), EProposalNotActive);
        
        // Kiểm tra thời gian chờ (Liveness period)
        let now = clock::timestamp_ms(clock);
        assert!(now >= request.proposal_time + CHALLENGE_WINDOW, EChallengePeriodNotOver);

        request.is_settled = true;

        // Hoàn trả Bond cho Proposer (Optimistic reward)
        let bond_val = balance::value(&request.bond);
        if (bond_val > 0) {
            let bond_coin = coin::from_balance(balance::withdraw_all(&mut request.bond), ctx);
            transfer::public_transfer(bond_coin, *option::borrow(&request.proposer));
        };

        *option::borrow(&request.proposed_winning_option)
    }
}