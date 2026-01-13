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
    const ERefundPeriodNotReached: u64 = 9;
    const EAlreadyRefunded: u64 = 10;

    // Refund grace period: 7 days in milliseconds
    const REFUND_GRACE_PERIOD: u64 = 604800000;

    public struct AdminCap has key {
        id: UID
    }

    public struct Prediction has key {
        id: UID,
        market_id: ID,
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
        tags: vector<String>,
        options: vector<String>,
        description: String,
        deadline: u64,
        participants: vector<address>,
        predictions: Table<address, vector<ID>>,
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

    entry fun create_market(question: String, options: vector<String>, tags: vector<String>, description: String, deadline: u64, _: &AdminCap, ctx: &mut TxContext) {
        let market = PredictionMarket {
            id: object::new(ctx),
            admin_id: tx_context::sender(ctx),
            question,
            options,
            tags,
            description,
            deadline,
            participants: vector::empty<address>(),
            predictions: table::new<address, vector<ID>>(ctx),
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

        let prediction_uid = object::new(ctx);
        let prediction_id = object::uid_to_inner(&prediction_uid);
        
        let prediction = Prediction {
            id: prediction_uid,
            market_id: object::id(market),
            owner: sender,
            amount: amount,
            encrypted_option: option, 
            claimed: false,
            refunded: false,
        };

        // Share the prediction object so it can be referenced for seal_approve
        transfer::share_object(prediction);

        // Store the prediction ID in the market's table
        if (table::contains(&market.predictions, sender)) {
            let user_pred_ids = table::borrow_mut(&mut market.predictions, sender);
            vector::push_back(user_pred_ids, prediction_id);
        } else {
            vector::push_back(&mut market.participants, sender);
            let mut new_vec = vector::empty<ID>();
            vector::push_back(&mut new_vec, prediction_id);
            table::add(&mut market.predictions, sender, new_vec);
        };
    }

    entry fun settle_market(market: &mut PredictionMarket, winning_option: String, win_vault: u64, lose_vault: u64, _: &AdminCap) {
        assert!(!market.is_settled, EMarketSettled);
        
        market.is_settled = true;
        market.winning_option = winning_option;
        market.win_vault = win_vault;
        market.lose_vault = lose_vault;
    }

    entry fun claim_refund(market: &mut PredictionMarket, prediction: &mut Prediction, clock: &Clock, ctx: &mut TxContext) {
        let sender = tx_context::sender(ctx);
        
        assert!(!market.is_settled, EMarketSettled);
        assert!(clock::timestamp_ms(clock) >= market.deadline + REFUND_GRACE_PERIOD, ERefundPeriodNotReached);
        assert!(table::contains(&market.predictions, sender), ENoPredictions);
        
        // Verify this prediction belongs to the market
        assert!(prediction.market_id == object::id(market), EInvalidOwnership);
        
        // Verify this prediction belongs to the sender
        assert!(prediction.owner == sender, EInvalidOwnership);
        
        // Verify this prediction ID is in the user's list
        let user_pred_ids = table::borrow(&market.predictions, sender);
        let pred_id = object::id(prediction);
        assert!(vector::contains(user_pred_ids, &pred_id), EInvalidOwnership);
        
        assert!(!prediction.refunded && !prediction.claimed, EAlreadyRefunded);
        
        let refund_amount = prediction.amount;
        prediction.refunded = true;
        
        let refund_coin = coin::take(&mut market.vault, refund_amount, ctx);
        transfer::public_transfer(refund_coin, sender);
    }

    entry fun claim_rewards(market: &mut PredictionMarket, prediction: &mut Prediction, decrypted_option: String, ctx: &mut TxContext) {
       let sender = tx_context::sender(ctx);

       assert!(market.is_settled, EMarketNotSettled);
       assert!(decrypted_option == market.winning_option, ENotWinningOption);
       assert!(table::contains(&market.predictions, sender), ENoPredictions);

       // Verify this prediction belongs to the market
       assert!(prediction.market_id == object::id(market), EInvalidOwnership);
       
       // Verify this prediction belongs to the sender
       assert!(prediction.owner == sender, EInvalidOwnership);
       
       // Verify this prediction ID is in the user's list
       let user_pred_ids = table::borrow(&market.predictions, sender);
       let pred_id = object::id(prediction);
       assert!(vector::contains(user_pred_ids, &pred_id), EInvalidOwnership);
       
       assert!(!prediction.claimed && !prediction.refunded, ENoRewards);
       
       let amount_u128 = (prediction.amount as u128);
       let total_pool_u128 = ((market.win_vault + market.lose_vault) as u128);
       let win_vault_u128 = (market.win_vault as u128);
       
       assert!(win_vault_u128 > 0, ENoRewards);
       
       let reward = (amount_u128 * total_pool_u128) / win_vault_u128;
       let mut payout = (reward as u64);
       
       let vault_value = balance::value(&market.vault);
       if (payout > vault_value) {
           payout = vault_value; 
       };
       
       prediction.claimed = true;
       
       let reward_coin = coin::take(&mut market.vault, payout, ctx);
       transfer::public_transfer(reward_coin, sender);
    }

    public fun seal_approve(_id: vector<u8> ,market: &PredictionMarket, prediction: &Prediction, ctx: &TxContext) {
       let sender = tx_context::sender(ctx);

        let is_owner = (sender == prediction.owner);
        
        let is_admin = (sender == market.admin_id);

        assert!(is_owner || is_admin, EInvalidOwnership);
    }
}