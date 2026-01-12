module contracts::market {
    
    use std::string::String;
    use sui::sui::SUI;
    use sui::balance;
    use std::string;
    use sui::table::{Self, Table};
    use sui::coin::{Self, Coin};
    use sui::clock::{Self, Clock};

    const EMarketSettled: u64 = 1;
    const EMarketExpired: u64 = 2;
    const EInsufficientBalance: u64 = 3;
    const EMarketNotSettled: u64 = 4;
    const ENotWinningOption: u64 = 5;
    const ENoPredictions: u64 = 6;
    const ENoRewards: u64 = 7;
    const EInvalidOwnership: u64 = 8;
    const EMarketNotExpired: u64 = 9;
    const ERefundPeriodNotReached: u64 = 10;
    const EAlreadyRefunded: u64 = 11;

    // Refund grace period: 7 days in milliseconds
    const REFUND_GRACE_PERIOD: u64 = 604800000;

    public struct AdminCap has key {
        id: UID
    }

    public struct Prediction has key, store {
        id: UID,
        owner: address,
        amount: u64,
        encrypted_option: String, 
        claimed: bool,
        refunded: bool,
    }

    public struct PredictionMarket has key {
        id: UID,
        admin_id: address,
        question: String,
        options: vector<String>,
        description: String,
        deadline: u64,
        participants: vector<address>,
        predictions: Table<address, vector<Prediction>>,
        vault: balance::Balance<SUI>,
        // Whether the market has been settled
        is_settled: bool,
        winning_option: String,
        win_vault: u64,
        lose_vault: u64,
    }

    fun init (ctx: &mut TxContext) {
        let admin_cap = AdminCap { id: object::new(ctx) };
        transfer::transfer(admin_cap,  ctx.sender())
    }

    #[test_only]
    public fun init_for_testing(ctx: &mut TxContext) {
        init(ctx);
    }

    entry fun create_market(question: String, options: vector<String>, description: String, deadline: u64, _: &AdminCap, ctx: &mut TxContext) {
        let market = PredictionMarket {
            id: object::new(ctx),
            admin_id: tx_context::sender(ctx),
            question,
            options,
            description,
            deadline,
            participants: vector::empty<address>(),
            predictions: table::new<address, vector<Prediction>>(ctx),
            is_settled: false,
            winning_option: string::utf8(b""),
            vault: balance::zero<SUI>(),
            win_vault: 0,
            lose_vault: 0,
        };
        transfer::share_object(market);
    }

    // Clock Address = '0x6'
    entry fun place_prediction (market: &mut PredictionMarket, option: String, amount: u64, payment_coin: &mut Coin<SUI>, clock: &Clock, ctx: &mut TxContext) {
        let sender = tx_context::sender(ctx);
       
        assert!(market.is_settled == false, EMarketSettled);
        assert!(clock::timestamp_ms(clock) < market.deadline, EMarketExpired);
        assert!(coin::value(payment_coin) >= amount, EInsufficientBalance);

        let paid_coin = coin::split(payment_coin, amount, ctx);
        let paid_balance = coin::into_balance(paid_coin);
        balance::join(&mut market.vault, paid_balance);

        let prediction = Prediction {
            id: object::new(ctx),
            owner: sender,
            amount: amount,
            encrypted_option: option, 
            claimed: false,
            refunded: false,
        };

        if (table::contains(&market.predictions, sender)) {
            let user_preds = table::borrow_mut(&mut market.predictions, sender);
            vector::push_back(user_preds, prediction);
        } else {
            vector::push_back(&mut market.participants, sender);
            let mut new_vec = vector::empty<Prediction>();
            vector::push_back(&mut new_vec, prediction);
            table::add(&mut market.predictions, sender, new_vec);
        };
    }

    entry fun settle_market(market: &mut PredictionMarket, winning_option: String, _: &AdminCap, clock: &Clock) {
        assert!(!market.is_settled, EMarketSettled);
        assert!(clock::timestamp_ms(clock) >= market.deadline, EMarketNotExpired);
        
        let (win_total, lose_total) = calculate_vault_totals(market, &winning_option);
        
        market.is_settled = true;
        market.winning_option = winning_option;
        market.win_vault = win_total;
        market.lose_vault = lose_total;
    }

    fun calculate_vault_totals(market: &PredictionMarket, winning_option: &String): (u64, u64) {
        let mut win_total = 0u64;
        let mut lose_total = 0u64;
        
        let participants_len = vector::length(&market.participants);
        let mut i = 0;
        
        while (i < participants_len) {
            let user_addr = vector::borrow(&market.participants, i);
            if (table::contains(&market.predictions, *user_addr)) {
                let user_preds = table::borrow(&market.predictions, *user_addr);
                let preds_len = vector::length(user_preds);
                let mut j = 0;
                
                while (j < preds_len) {
                    let pred = vector::borrow(user_preds, j);
                    if (&pred.encrypted_option == winning_option) {
                        win_total = win_total + pred.amount;
                    } else {
                        lose_total = lose_total + pred.amount;
                    };
                    j = j + 1;
                };
            };
            i = i + 1;
        };
        
        (win_total, lose_total)
    }

    entry fun claim_refund(market: &mut PredictionMarket, clock: &Clock, ctx: &mut TxContext) {
        let sender = tx_context::sender(ctx);
        
        assert!(!market.is_settled, EMarketSettled);
        assert!(clock::timestamp_ms(clock) >= market.deadline + REFUND_GRACE_PERIOD, ERefundPeriodNotReached);
        assert!(table::contains(&market.predictions, sender), ENoPredictions);
        
        let user_preds = table::borrow_mut(&mut market.predictions, sender);
        let len = vector::length(user_preds);
        let mut i = 0;
        let mut total_refund = 0u64;
        
        while (i < len) {
            let pred = vector::borrow_mut(user_preds, i);
            if (!pred.refunded && !pred.claimed) {
                total_refund = total_refund + pred.amount;
                pred.refunded = true;
            };
            i = i + 1;
        };
        
        assert!(total_refund > 0, EAlreadyRefunded);
        
        let refund_coin = coin::take(&mut market.vault, total_refund, ctx);
        transfer::public_transfer(refund_coin, sender);
    }

    entry fun claim_rewards(market: &mut PredictionMarket, decrypted_option: String ,ctx: &mut TxContext) {
       let sender = tx_context::sender(ctx);

       assert!(market.is_settled, EMarketNotSettled);
       assert!(decrypted_option == market.winning_option, ENotWinningOption);
       assert!(table::contains(&market.predictions, sender), ENoPredictions);

       let user_preds = table::borrow_mut(&mut market.predictions, sender);
       let len = vector::length(user_preds);
       let mut i = 0;
       let mut total_payout = 0u64;

       while (i < len) {
           let pred = vector::borrow_mut(user_preds, i);
           if (!pred.claimed && !pred.refunded && pred.encrypted_option == market.winning_option) {
               let amount_u128 = (pred.amount as u128);
               let total_pool_u128 = ((market.win_vault + market.lose_vault) as u128);
               let win_vault_u128 = (market.win_vault as u128);
               if (win_vault_u128 > 0) {
                   let reward = (amount_u128 * total_pool_u128) / win_vault_u128;
                   total_payout = total_payout + (reward as u64);
               };
               pred.claimed = true;
           };
           i = i + 1;
       };

        assert!(total_payout > 0, ENoRewards);
        let vault_value = balance::value(&market.vault);
        if (total_payout > vault_value) {
            total_payout = vault_value; 
        };

        let reward_coin = coin::take(&mut market.vault, total_payout, ctx);
        transfer::public_transfer(reward_coin, sender);
    }

    public fun seal_approve(_id: vector<u8> ,market: &PredictionMarket, prediction: &Prediction, ctx: &TxContext) {
       let sender = tx_context::sender(ctx);

        let is_owner = (sender == prediction.owner);
        
        let is_admin = (sender == market.admin_id);

        assert!(is_owner || is_admin, EInvalidOwnership);
    }
}