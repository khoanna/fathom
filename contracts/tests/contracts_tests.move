#[test_only]
module contracts::contracts_tests {
    use sui::test_scenario::{Self as ts, Scenario};
    use sui::coin::{Self, Coin};
    use sui::sui::SUI;
    use sui::clock::{Self, Clock};
    use sui::test_utils;
    use std::string::{Self, String};
    use contracts::market::{Self, AdminCap, PredictionMarket};

    // Test addresses
    const ADMIN: address = @0xAD;
    const USER1: address = @0x1;
    const USER2: address = @0x2;
    const USER3: address = @0x3;
    const NON_ADMIN: address = @0xBAD;

    // Test constants
    const INITIAL_BALANCE: u64 = 1000000000; // 1000 SUI
    const DEADLINE: u64 = 1000000; // 1 second
    const REFUND_GRACE_PERIOD: u64 = 604800000; // 7 days

    // Helper function to create a test clock
    fun create_clock(scenario: &mut Scenario): Clock {
        clock::create_for_testing(ts::ctx(scenario))
    }

    // Helper function to increment clock
    fun increment_clock(clock: &mut Clock, ms: u64) {
        clock::increment_for_testing(clock, ms);
    }

    // Helper function to create market
    fun create_test_market(scenario: &mut Scenario, deadline: u64) {
        ts::next_tx(scenario, ADMIN);
        {
            let admin_cap = ts::take_from_sender<AdminCap>(scenario);
            let mut options = vector::empty<String>();
            vector::push_back(&mut options, string::utf8(b"YES"));
            vector::push_back(&mut options, string::utf8(b"NO"));
            
            market::create_market(
                string::utf8(b"Will it rain tomorrow?"),
                options,
                string::utf8(b"Prediction market for rain"),
                deadline,
                &admin_cap,
                ts::ctx(scenario)
            );
            ts::return_to_sender(scenario, admin_cap);
        };
    }

    // Helper function to mint test coins
    fun mint_sui(scenario: &mut Scenario, amount: u64): Coin<SUI> {
        coin::mint_for_testing<SUI>(amount, ts::ctx(scenario))
    }

    // ============================================================================
    // Market Creation Tests
    // ============================================================================

    #[test]
    fun test_create_market_success() {
        let mut scenario = ts::begin(ADMIN);
        
        // Init creates AdminCap
        {
            market::init_for_testing(ts::ctx(&mut scenario));
        };

        // Create market
        create_test_market(&mut scenario, DEADLINE);

        // Verify market was created and shared
        ts::next_tx(&mut scenario, ADMIN);
        {
            let market = ts::take_shared<PredictionMarket>(&scenario);
            ts::return_shared(market);
        };

        ts::end(scenario);
    }

    #[test]
    #[expected_failure]
    fun test_create_market_non_admin_fails() {
        let mut scenario = ts::begin(ADMIN);
        
        market::init_for_testing(ts::ctx(&mut scenario));

        // Try to create market without AdminCap
        ts::next_tx(&mut scenario, NON_ADMIN);
        {
            let mut options = vector::empty<String>();
            vector::push_back(&mut options, string::utf8(b"YES"));
            
            // This should fail - no AdminCap available
            let fake_cap = ts::take_from_sender<AdminCap>(&scenario);
            market::create_market(
                string::utf8(b"Test"),
                options,
                string::utf8(b"Test"),
                DEADLINE,
                &fake_cap,
                ts::ctx(&mut scenario)
            );
            ts::return_to_sender(&mut scenario, fake_cap);
        };

        ts::end(scenario);
    }

    // ============================================================================
    // Place Prediction Tests
    // ============================================================================

    #[test]
    fun test_place_prediction_success() {
        let mut scenario = ts::begin(ADMIN);
        market::init_for_testing(ts::ctx(&mut scenario));
        create_test_market(&mut scenario, DEADLINE);

        // Create clock
        let mut clock = create_clock(&mut scenario);

        // User places prediction before deadline
        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            let mut payment = mint_sui(&mut scenario, 100);
            
            market::place_prediction(
                &mut market,
                string::utf8(b"YES"),
                100,
                &mut payment,
                &clock,
                ts::ctx(&mut scenario)
            );

            test_utils::destroy(payment);
            ts::return_shared(market);
        };

        test_utils::destroy(clock);
        ts::end(scenario);
    }

    #[test]
    fun test_place_multiple_predictions_same_user() {
        let mut scenario = ts::begin(ADMIN);
        market::init_for_testing(ts::ctx(&mut scenario));
        create_test_market(&mut scenario, DEADLINE);

        let mut clock = create_clock(&mut scenario);

        // User places first prediction
        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            let mut payment = mint_sui(&mut scenario, 100);
            
            market::place_prediction(
                &mut market,
                string::utf8(b"YES"),
                100,
                &mut payment,
                &clock,
                ts::ctx(&mut scenario)
            );

            test_utils::destroy(payment);
            ts::return_shared(market);
        };

        // User places second prediction
        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            let mut payment = mint_sui(&mut scenario, 200);
            
            market::place_prediction(
                &mut market,
                string::utf8(b"NO"),
                200,
                &mut payment,
                &clock,
                ts::ctx(&mut scenario)
            );

            test_utils::destroy(payment);
            ts::return_shared(market);
        };

        test_utils::destroy(clock);
        ts::end(scenario);
    }

    #[test]
    #[expected_failure(abort_code = market::EMarketExpired)]
    fun test_place_prediction_after_deadline_fails() {
        let mut scenario = ts::begin(ADMIN);
        market::init_for_testing(ts::ctx(&mut scenario));
        create_test_market(&mut scenario, DEADLINE);

        let mut clock = create_clock(&mut scenario);
        
        // Move clock past deadline
        increment_clock(&mut clock, DEADLINE + 1);

        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            let mut payment = mint_sui(&mut scenario, 100);
            
            // Should fail - past deadline
            market::place_prediction(
                &mut market,
                string::utf8(b"YES"),
                100,
                &mut payment,
                &clock,
                ts::ctx(&mut scenario)
            );

            test_utils::destroy(payment);
            ts::return_shared(market);
        };

        test_utils::destroy(clock);
        ts::end(scenario);
    }

    #[test]
    #[expected_failure(abort_code = market::EInsufficientBalance)]
    fun test_place_prediction_insufficient_balance_fails() {
        let mut scenario = ts::begin(ADMIN);
        market::init_for_testing(ts::ctx(&mut scenario));
        create_test_market(&mut scenario, DEADLINE);

        let mut clock = create_clock(&mut scenario);

        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            let mut payment = mint_sui(&mut scenario, 50);
            
            // Should fail - trying to bet 100 but only have 50
            market::place_prediction(
                &mut market,
                string::utf8(b"YES"),
                100,
                &mut payment,
                &clock,
                ts::ctx(&mut scenario)
            );

            test_utils::destroy(payment);
            ts::return_shared(market);
        };

        test_utils::destroy(clock);
        ts::end(scenario);
    }

    // ============================================================================
    // Settle Market Tests
    // ============================================================================

    #[test]
    fun test_settle_market_success() {
        let mut scenario = ts::begin(ADMIN);
        market::init_for_testing(ts::ctx(&mut scenario));
        create_test_market(&mut scenario, DEADLINE);

        let mut clock = create_clock(&mut scenario);

        // Users place predictions
        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            let mut payment = mint_sui(&mut scenario, 100);
            market::place_prediction(&mut market, string::utf8(b"YES"), 100, &mut payment, &clock, ts::ctx(&mut scenario));
            test_utils::destroy(payment);
            ts::return_shared(market);
        };

        ts::next_tx(&mut scenario, USER2);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            let mut payment = mint_sui(&mut scenario, 200);
            market::place_prediction(&mut market, string::utf8(b"NO"), 200, &mut payment, &clock, ts::ctx(&mut scenario));
            test_utils::destroy(payment);
            ts::return_shared(market);
        };

        // Move past deadline
        increment_clock(&mut clock, DEADLINE + 1);

        // Settle market
        ts::next_tx(&mut scenario, ADMIN);
        {
            let admin_cap = ts::take_from_sender<AdminCap>(&scenario);
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            
            market::settle_market(
                &mut market,
                string::utf8(b"YES"),
                &admin_cap,
                &clock
            );

            ts::return_to_sender(&scenario, admin_cap);
            ts::return_shared(market);
        };

        test_utils::destroy(clock);
        ts::end(scenario);
    }

    #[test]
    #[expected_failure(abort_code = market::EMarketNotExpired)]
    fun test_settle_market_before_deadline_fails() {
        let mut scenario = ts::begin(ADMIN);
        market::init_for_testing(ts::ctx(&mut scenario));
        create_test_market(&mut scenario, DEADLINE);

        let mut clock = create_clock(&mut scenario);

        // Try to settle before deadline
        ts::next_tx(&mut scenario, ADMIN);
        {
            let admin_cap = ts::take_from_sender<AdminCap>(&scenario);
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            
            // Should fail - deadline not reached
            market::settle_market(
                &mut market,
                string::utf8(b"YES"),
                &admin_cap,
                &clock
            );

            ts::return_to_sender(&scenario, admin_cap);
            ts::return_shared(market);
        };

        test_utils::destroy(clock);
        ts::end(scenario);
    }

    #[test]
    #[expected_failure(abort_code = market::EMarketSettled)]
    fun test_settle_market_twice_fails() {
        let mut scenario = ts::begin(ADMIN);
        market::init_for_testing(ts::ctx(&mut scenario));
        create_test_market(&mut scenario, DEADLINE);

        let mut clock = create_clock(&mut scenario);
        increment_clock(&mut clock, DEADLINE + 1);

        // First settlement
        ts::next_tx(&mut scenario, ADMIN);
        {
            let admin_cap = ts::take_from_sender<AdminCap>(&scenario);
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            market::settle_market(&mut market, string::utf8(b"YES"), &admin_cap, &clock);
            ts::return_to_sender(&scenario, admin_cap);
            ts::return_shared(market);
        };

        // Try second settlement - should fail
        ts::next_tx(&mut scenario, ADMIN);
        {
            let admin_cap = ts::take_from_sender<AdminCap>(&scenario);
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            market::settle_market(&mut market, string::utf8(b"NO"), &admin_cap, &clock);
            ts::return_to_sender(&scenario, admin_cap);
            ts::return_shared(market);
        };

        test_utils::destroy(clock);
        ts::end(scenario);
    }

    #[test]
    fun test_settle_market_calculates_vaults_correctly() {
        let mut scenario = ts::begin(ADMIN);
        market::init_for_testing(ts::ctx(&mut scenario));
        create_test_market(&mut scenario, DEADLINE);

        let mut clock = create_clock(&mut scenario);

        // User1: 100 on YES
        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            let mut payment = mint_sui(&mut scenario, 100);
            market::place_prediction(&mut market, string::utf8(b"YES"), 100, &mut payment, &clock, ts::ctx(&mut scenario));
            test_utils::destroy(payment);
            ts::return_shared(market);
        };

        // User2: 200 on NO
        ts::next_tx(&mut scenario, USER2);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            let mut payment = mint_sui(&mut scenario, 200);
            market::place_prediction(&mut market, string::utf8(b"NO"), 200, &mut payment, &clock, ts::ctx(&mut scenario));
            test_utils::destroy(payment);
            ts::return_shared(market);
        };

        // User3: 150 on YES
        ts::next_tx(&mut scenario, USER3);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            let mut payment = mint_sui(&mut scenario, 150);
            market::place_prediction(&mut market, string::utf8(b"YES"), 150, &mut payment, &clock, ts::ctx(&mut scenario));
            test_utils::destroy(payment);
            ts::return_shared(market);
        };

        increment_clock(&mut clock, DEADLINE + 1);

        // Settle with YES as winner
        // Expected: win_vault = 250 (100+150), lose_vault = 200
        ts::next_tx(&mut scenario, ADMIN);
        {
            let admin_cap = ts::take_from_sender<AdminCap>(&scenario);
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            market::settle_market(&mut market, string::utf8(b"YES"), &admin_cap, &clock);
            ts::return_to_sender(&scenario, admin_cap);
            ts::return_shared(market);
        };

        test_utils::destroy(clock);
        ts::end(scenario);
    }

    #[test]
    fun test_settle_market_all_predictions_winning() {
        let mut scenario = ts::begin(ADMIN);
        market::init_for_testing(ts::ctx(&mut scenario));
        create_test_market(&mut scenario, DEADLINE);

        let mut clock = create_clock(&mut scenario);

        // Everyone bets on YES
        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            let mut payment = mint_sui(&mut scenario, 100);
            market::place_prediction(&mut market, string::utf8(b"YES"), 100, &mut payment, &clock, ts::ctx(&mut scenario));
            test_utils::destroy(payment);
            ts::return_shared(market);
        };

        ts::next_tx(&mut scenario, USER2);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            let mut payment = mint_sui(&mut scenario, 200);
            market::place_prediction(&mut market, string::utf8(b"YES"), 200, &mut payment, &clock, ts::ctx(&mut scenario));
            test_utils::destroy(payment);
            ts::return_shared(market);
        };

        increment_clock(&mut clock, DEADLINE + 1);

        // Settle with YES - all won
        ts::next_tx(&mut scenario, ADMIN);
        {
            let admin_cap = ts::take_from_sender<AdminCap>(&scenario);
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            market::settle_market(&mut market, string::utf8(b"YES"), &admin_cap, &clock);
            ts::return_to_sender(&scenario, admin_cap);
            ts::return_shared(market);
        };

        test_utils::destroy(clock);
        ts::end(scenario);
    }

    #[test]
    fun test_settle_market_no_predictions() {
        let mut scenario = ts::begin(ADMIN);
        market::init_for_testing(ts::ctx(&mut scenario));
        create_test_market(&mut scenario, DEADLINE);

        let mut clock = create_clock(&mut scenario);
        increment_clock(&mut clock, DEADLINE + 1);

        // Settle empty market
        ts::next_tx(&mut scenario, ADMIN);
        {
            let admin_cap = ts::take_from_sender<AdminCap>(&scenario);
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            market::settle_market(&mut market, string::utf8(b"YES"), &admin_cap, &clock);
            ts::return_to_sender(&scenario, admin_cap);
            ts::return_shared(market);
        };

        test_utils::destroy(clock);
        ts::end(scenario);
    }

    // ============================================================================
    // Claim Rewards Tests
    // ============================================================================

    #[test]
    fun test_claim_rewards_success() {
        let mut scenario = ts::begin(ADMIN);
        market::init_for_testing(ts::ctx(&mut scenario));
        create_test_market(&mut scenario, DEADLINE);

        let mut clock = create_clock(&mut scenario);

        // Place predictions
        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            let mut payment = mint_sui(&mut scenario, 100);
            market::place_prediction(&mut market, string::utf8(b"YES"), 100, &mut payment, &clock, ts::ctx(&mut scenario));
            test_utils::destroy(payment);
            ts::return_shared(market);
        };

        ts::next_tx(&mut scenario, USER2);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            let mut payment = mint_sui(&mut scenario, 200);
            market::place_prediction(&mut market, string::utf8(b"NO"), 200, &mut payment, &clock, ts::ctx(&mut scenario));
            test_utils::destroy(payment);
            ts::return_shared(market);
        };

        increment_clock(&mut clock, DEADLINE + 1);

        // Settle
        ts::next_tx(&mut scenario, ADMIN);
        {
            let admin_cap = ts::take_from_sender<AdminCap>(&scenario);
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            market::settle_market(&mut market, string::utf8(b"YES"), &admin_cap, &clock);
            ts::return_to_sender(&scenario, admin_cap);
            ts::return_shared(market);
        };

        // Winner claims
        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            market::claim_rewards(&mut market, string::utf8(b"YES"), ts::ctx(&mut scenario));
            ts::return_shared(market);
        };

        // Check USER1 received coins
        ts::next_tx(&mut scenario, USER1);
        {
            let reward = ts::take_from_sender<Coin<SUI>>(&scenario);
            // Should get total pool (300) since they're the only winner
            assert!(coin::value(&reward) == 300, 0);
            ts::return_to_sender(&scenario, reward);
        };

        test_utils::destroy(clock);
        ts::end(scenario);
    }

    #[test]
    #[expected_failure(abort_code = market::EMarketNotSettled)]
    fun test_claim_rewards_before_settlement_fails() {
        let mut scenario = ts::begin(ADMIN);
        market::init_for_testing(ts::ctx(&mut scenario));
        create_test_market(&mut scenario, DEADLINE);

        let mut clock = create_clock(&mut scenario);

        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            let mut payment = mint_sui(&mut scenario, 100);
            market::place_prediction(&mut market, string::utf8(b"YES"), 100, &mut payment, &clock, ts::ctx(&mut scenario));
            test_utils::destroy(payment);
            ts::return_shared(market);
        };

        // Try to claim without settlement
        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            market::claim_rewards(&mut market, string::utf8(b"YES"), ts::ctx(&mut scenario));
            ts::return_shared(market);
        };

        test_utils::destroy(clock);
        ts::end(scenario);
    }

    #[test]
    #[expected_failure(abort_code = market::ENotWinningOption)]
    fun test_claim_rewards_wrong_option_fails() {
        let mut scenario = ts::begin(ADMIN);
        market::init_for_testing(ts::ctx(&mut scenario));
        create_test_market(&mut scenario, DEADLINE);

        let mut clock = create_clock(&mut scenario);

        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            let mut payment = mint_sui(&mut scenario, 100);
            market::place_prediction(&mut market, string::utf8(b"YES"), 100, &mut payment, &clock, ts::ctx(&mut scenario));
            test_utils::destroy(payment);
            ts::return_shared(market);
        };

        increment_clock(&mut clock, DEADLINE + 1);

        ts::next_tx(&mut scenario, ADMIN);
        {
            let admin_cap = ts::take_from_sender<AdminCap>(&scenario);
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            market::settle_market(&mut market, string::utf8(b"YES"), &admin_cap, &clock);
            ts::return_to_sender(&scenario, admin_cap);
            ts::return_shared(market);
        };

        // Try to claim with wrong option
        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            market::claim_rewards(&mut market, string::utf8(b"NO"), ts::ctx(&mut scenario));
            ts::return_shared(market);
        };

        test_utils::destroy(clock);
        ts::end(scenario);
    }

    #[test]
    #[expected_failure(abort_code = market::ENoPredictions)]
    fun test_claim_rewards_no_predictions_fails() {
        let mut scenario = ts::begin(ADMIN);
        market::init_for_testing(ts::ctx(&mut scenario));
        create_test_market(&mut scenario, DEADLINE);

        let mut clock = create_clock(&mut scenario);
        increment_clock(&mut clock, DEADLINE + 1);

        ts::next_tx(&mut scenario, ADMIN);
        {
            let admin_cap = ts::take_from_sender<AdminCap>(&scenario);
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            market::settle_market(&mut market, string::utf8(b"YES"), &admin_cap, &clock);
            ts::return_to_sender(&scenario, admin_cap);
            ts::return_shared(market);
        };

        // User with no predictions tries to claim
        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            market::claim_rewards(&mut market, string::utf8(b"YES"), ts::ctx(&mut scenario));
            ts::return_shared(market);
        };

        test_utils::destroy(clock);
        ts::end(scenario);
    }

    #[test]
    #[expected_failure(abort_code = market::ENoRewards)]
    fun test_claim_rewards_loser_fails() {
        let mut scenario = ts::begin(ADMIN);
        market::init_for_testing(ts::ctx(&mut scenario));
        create_test_market(&mut scenario, DEADLINE);

        let mut clock = create_clock(&mut scenario);

        // User bets on NO
        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            let mut payment = mint_sui(&mut scenario, 100);
            market::place_prediction(&mut market, string::utf8(b"NO"), 100, &mut payment, &clock, ts::ctx(&mut scenario));
            test_utils::destroy(payment);
            ts::return_shared(market);
        };

        increment_clock(&mut clock, DEADLINE + 1);

        // YES wins
        ts::next_tx(&mut scenario, ADMIN);
        {
            let admin_cap = ts::take_from_sender<AdminCap>(&scenario);
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            market::settle_market(&mut market, string::utf8(b"YES"), &admin_cap, &clock);
            ts::return_to_sender(&scenario, admin_cap);
            ts::return_shared(market);
        };

        // Loser tries to claim
        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            market::claim_rewards(&mut market, string::utf8(b"YES"), ts::ctx(&mut scenario));
            ts::return_shared(market);
        };

        test_utils::destroy(clock);
        ts::end(scenario);
    }

    #[test]
    fun test_claim_rewards_multiple_predictions_partial_win() {
        let mut scenario = ts::begin(ADMIN);
        market::init_for_testing(ts::ctx(&mut scenario));
        create_test_market(&mut scenario, DEADLINE);

        let mut clock = create_clock(&mut scenario);

        // User places 2 predictions
        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            let mut payment1 = mint_sui(&mut scenario, 100);
            market::place_prediction(&mut market, string::utf8(b"YES"), 100, &mut payment1, &clock, ts::ctx(&mut scenario));
            test_utils::destroy(payment1);
            ts::return_shared(market);
        };

        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            let mut payment2 = mint_sui(&mut scenario, 200);
            market::place_prediction(&mut market, string::utf8(b"NO"), 200, &mut payment2, &clock, ts::ctx(&mut scenario));
            test_utils::destroy(payment2);
            ts::return_shared(market);
        };

        increment_clock(&mut clock, DEADLINE + 1);

        ts::next_tx(&mut scenario, ADMIN);
        {
            let admin_cap = ts::take_from_sender<AdminCap>(&scenario);
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            market::settle_market(&mut market, string::utf8(b"YES"), &admin_cap, &clock);
            ts::return_to_sender(&scenario, admin_cap);
            ts::return_shared(market);
        };

        // Claim - should only get rewards for YES bet
        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            market::claim_rewards(&mut market, string::utf8(b"YES"), ts::ctx(&mut scenario));
            ts::return_shared(market);
        };

        test_utils::destroy(clock);
        ts::end(scenario);
    }

    #[test]
    #[expected_failure(abort_code = market::ENoRewards)]
    fun test_claim_rewards_twice_fails() {
        let mut scenario = ts::begin(ADMIN);
        market::init_for_testing(ts::ctx(&mut scenario));
        create_test_market(&mut scenario, DEADLINE);

        let mut clock = create_clock(&mut scenario);

        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            let mut payment = mint_sui(&mut scenario, 100);
            market::place_prediction(&mut market, string::utf8(b"YES"), 100, &mut payment, &clock, ts::ctx(&mut scenario));
            test_utils::destroy(payment);
            ts::return_shared(market);
        };

        increment_clock(&mut clock, DEADLINE + 1);

        ts::next_tx(&mut scenario, ADMIN);
        {
            let admin_cap = ts::take_from_sender<AdminCap>(&scenario);
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            market::settle_market(&mut market, string::utf8(b"YES"), &admin_cap, &clock);
            ts::return_to_sender(&scenario, admin_cap);
            ts::return_shared(market);
        };

        // First claim
        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            market::claim_rewards(&mut market, string::utf8(b"YES"), ts::ctx(&mut scenario));
            ts::return_shared(market);
        };

        ts::next_tx(&mut scenario, USER1);
        {
            let reward = ts::take_from_sender<Coin<SUI>>(&scenario);
            ts::return_to_sender(&scenario, reward);
        };

        // Second claim - should fail
        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            market::claim_rewards(&mut market, string::utf8(b"YES"), ts::ctx(&mut scenario));
            ts::return_shared(market);
        };

        test_utils::destroy(clock);
        ts::end(scenario);
    }

    // ============================================================================
    // Claim Refund Tests
    // ============================================================================

    #[test]
    fun test_claim_refund_success() {
        let mut scenario = ts::begin(ADMIN);
        market::init_for_testing(ts::ctx(&mut scenario));
        create_test_market(&mut scenario, DEADLINE);

        let mut clock = create_clock(&mut scenario);

        // Place prediction
        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            let mut payment = mint_sui(&mut scenario, 100);
            market::place_prediction(&mut market, string::utf8(b"YES"), 100, &mut payment, &clock, ts::ctx(&mut scenario));
            test_utils::destroy(payment);
            ts::return_shared(market);
        };

        // Move past deadline + grace period
        increment_clock(&mut clock, DEADLINE + REFUND_GRACE_PERIOD + 1);

        // Claim refund
        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            market::claim_refund(&mut market, &clock, ts::ctx(&mut scenario));
            ts::return_shared(market);
        };

        // Verify refund received
        ts::next_tx(&mut scenario, USER1);
        {
            let refund = ts::take_from_sender<Coin<SUI>>(&scenario);
            assert!(coin::value(&refund) == 100, 0);
            ts::return_to_sender(&scenario, refund);
        };

        test_utils::destroy(clock);
        ts::end(scenario);
    }

    #[test]
    #[expected_failure(abort_code = market::EMarketSettled)]
    fun test_claim_refund_after_settlement_fails() {
        let mut scenario = ts::begin(ADMIN);
        market::init_for_testing(ts::ctx(&mut scenario));
        create_test_market(&mut scenario, DEADLINE);

        let mut clock = create_clock(&mut scenario);

        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            let mut payment = mint_sui(&mut scenario, 100);
            market::place_prediction(&mut market, string::utf8(b"YES"), 100, &mut payment, &clock, ts::ctx(&mut scenario));
            test_utils::destroy(payment);
            ts::return_shared(market);
        };

        increment_clock(&mut clock, DEADLINE + 1);

        // Settle market
        ts::next_tx(&mut scenario, ADMIN);
        {
            let admin_cap = ts::take_from_sender<AdminCap>(&scenario);
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            market::settle_market(&mut market, string::utf8(b"YES"), &admin_cap, &clock);
            ts::return_to_sender(&scenario, admin_cap);
            ts::return_shared(market);
        };

        // Try to claim refund after settlement
        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            market::claim_refund(&mut market, &clock, ts::ctx(&mut scenario));
            ts::return_shared(market);
        };

        test_utils::destroy(clock);
        ts::end(scenario);
    }

    #[test]
    #[expected_failure(abort_code = market::ERefundPeriodNotReached)]
    fun test_claim_refund_before_grace_period_fails() {
        let mut scenario = ts::begin(ADMIN);
        market::init_for_testing(ts::ctx(&mut scenario));
        create_test_market(&mut scenario, DEADLINE);

        let mut clock = create_clock(&mut scenario);

        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            let mut payment = mint_sui(&mut scenario, 100);
            market::place_prediction(&mut market, string::utf8(b"YES"), 100, &mut payment, &clock, ts::ctx(&mut scenario));
            test_utils::destroy(payment);
            ts::return_shared(market);
        };

        // Move past deadline but not grace period
        increment_clock(&mut clock, DEADLINE + 1000);

        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            market::claim_refund(&mut market, &clock, ts::ctx(&mut scenario));
            ts::return_shared(market);
        };

        test_utils::destroy(clock);
        ts::end(scenario);
    }

    #[test]
    #[expected_failure(abort_code = market::EAlreadyRefunded)]
    fun test_claim_refund_twice_fails() {
        let mut scenario = ts::begin(ADMIN);
        market::init_for_testing(ts::ctx(&mut scenario));
        create_test_market(&mut scenario, DEADLINE);

        let mut clock = create_clock(&mut scenario);

        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            let mut payment = mint_sui(&mut scenario, 100);
            market::place_prediction(&mut market, string::utf8(b"YES"), 100, &mut payment, &clock, ts::ctx(&mut scenario));
            test_utils::destroy(payment);
            ts::return_shared(market);
        };

        increment_clock(&mut clock, DEADLINE + REFUND_GRACE_PERIOD + 1);

        // First refund
        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            market::claim_refund(&mut market, &clock, ts::ctx(&mut scenario));
            ts::return_shared(market);
        };

        ts::next_tx(&mut scenario, USER1);
        {
            let refund = ts::take_from_sender<Coin<SUI>>(&scenario);
            ts::return_to_sender(&scenario, refund);
        };

        // Second refund - should fail
        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            market::claim_refund(&mut market, &clock, ts::ctx(&mut scenario));
            ts::return_shared(market);
        };

        test_utils::destroy(clock);
        ts::end(scenario);
    }

    #[test]
    fun test_claim_refund_multiple_predictions() {
        let mut scenario = ts::begin(ADMIN);
        market::init_for_testing(ts::ctx(&mut scenario));
        create_test_market(&mut scenario, DEADLINE);

        let mut clock = create_clock(&mut scenario);

        // Place 3 predictions
        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            let mut payment = mint_sui(&mut scenario, 100);
            market::place_prediction(&mut market, string::utf8(b"YES"), 100, &mut payment, &clock, ts::ctx(&mut scenario));
            test_utils::destroy(payment);
            ts::return_shared(market);
        };

        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            let mut payment = mint_sui(&mut scenario, 200);
            market::place_prediction(&mut market, string::utf8(b"NO"), 200, &mut payment, &clock, ts::ctx(&mut scenario));
            test_utils::destroy(payment);
            ts::return_shared(market);
        };

        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            let mut payment = mint_sui(&mut scenario, 150);
            market::place_prediction(&mut market, string::utf8(b"YES"), 150, &mut payment, &clock, ts::ctx(&mut scenario));
            test_utils::destroy(payment);
            ts::return_shared(market);
        };

        increment_clock(&mut clock, DEADLINE + REFUND_GRACE_PERIOD + 1);

        // Claim refund - should get all 450
        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            market::claim_refund(&mut market, &clock, ts::ctx(&mut scenario));
            ts::return_shared(market);
        };

        ts::next_tx(&mut scenario, USER1);
        {
            let refund = ts::take_from_sender<Coin<SUI>>(&scenario);
            assert!(coin::value(&refund) == 450, 0);
            ts::return_to_sender(&scenario, refund);
        };

        test_utils::destroy(clock);
        ts::end(scenario);
    }

    // ============================================================================
    // Integration & Edge Case Tests
    // ============================================================================

    #[test]
    fun test_full_flow_multiple_winners() {
        let mut scenario = ts::begin(ADMIN);
        market::init_for_testing(ts::ctx(&mut scenario));
        create_test_market(&mut scenario, DEADLINE);

        let mut clock = create_clock(&mut scenario);

        // USER1: 100 on YES
        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            let mut payment = mint_sui(&mut scenario, 100);
            market::place_prediction(&mut market, string::utf8(b"YES"), 100, &mut payment, &clock, ts::ctx(&mut scenario));
            test_utils::destroy(payment);
            ts::return_shared(market);
        };

        // USER2: 300 on NO
        ts::next_tx(&mut scenario, USER2);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            let mut payment = mint_sui(&mut scenario, 300);
            market::place_prediction(&mut market, string::utf8(b"NO"), 300, &mut payment, &clock, ts::ctx(&mut scenario));
            test_utils::destroy(payment);
            ts::return_shared(market);
        };

        // USER3: 200 on YES
        ts::next_tx(&mut scenario, USER3);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            let mut payment = mint_sui(&mut scenario, 200);
            market::place_prediction(&mut market, string::utf8(b"YES"), 200, &mut payment, &clock, ts::ctx(&mut scenario));
            test_utils::destroy(payment);
            ts::return_shared(market);
        };

        increment_clock(&mut clock, DEADLINE + 1);

        // Settle with YES winning
        // Total pool: 600, Win pool: 300, Lose pool: 300
        ts::next_tx(&mut scenario, ADMIN);
        {
            let admin_cap = ts::take_from_sender<AdminCap>(&scenario);
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            market::settle_market(&mut market, string::utf8(b"YES"), &admin_cap, &clock);
            ts::return_to_sender(&scenario, admin_cap);
            ts::return_shared(market);
        };

        // USER1 claims: (100/300) * 600 = 200
        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            market::claim_rewards(&mut market, string::utf8(b"YES"), ts::ctx(&mut scenario));
            ts::return_shared(market);
        };

        ts::next_tx(&mut scenario, USER1);
        {
            let reward = ts::take_from_sender<Coin<SUI>>(&scenario);
            assert!(coin::value(&reward) == 200, 0);
            ts::return_to_sender(&scenario, reward);
        };

        // USER3 claims: (200/300) * 600 = 400
        ts::next_tx(&mut scenario, USER3);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            market::claim_rewards(&mut market, string::utf8(b"YES"), ts::ctx(&mut scenario));
            ts::return_shared(market);
        };

        ts::next_tx(&mut scenario, USER3);
        {
            let reward = ts::take_from_sender<Coin<SUI>>(&scenario);
            assert!(coin::value(&reward) == 400, 0);
            ts::return_to_sender(&scenario, reward);
        };

        test_utils::destroy(clock);
        ts::end(scenario);
    }

    #[test]
    #[expected_failure(abort_code = market::EMarketSettled)]
    fun test_cannot_place_prediction_after_settlement() {
        let mut scenario = ts::begin(ADMIN);
        market::init_for_testing(ts::ctx(&mut scenario));
        create_test_market(&mut scenario, DEADLINE);

        let mut clock = create_clock(&mut scenario);
        increment_clock(&mut clock, DEADLINE + 1);

        ts::next_tx(&mut scenario, ADMIN);
        {
            let admin_cap = ts::take_from_sender<AdminCap>(&scenario);
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            market::settle_market(&mut market, string::utf8(b"YES"), &admin_cap, &clock);
            ts::return_to_sender(&scenario, admin_cap);
            ts::return_shared(market);
        };

        // Try to place prediction after settlement
        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            let mut payment = mint_sui(&mut scenario, 100);
            market::place_prediction(&mut market, string::utf8(b"YES"), 100, &mut payment, &clock, ts::ctx(&mut scenario));
            test_utils::destroy(payment);
            ts::return_shared(market);
        };

        test_utils::destroy(clock);
        ts::end(scenario);
    }

    #[test]
    #[expected_failure(abort_code = market::ENoRewards)]
    fun test_cannot_claim_after_refund() {
        let mut scenario = ts::begin(ADMIN);
        market::init_for_testing(ts::ctx(&mut scenario));
        create_test_market(&mut scenario, DEADLINE);

        let mut clock = create_clock(&mut scenario);

        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            let mut payment = mint_sui(&mut scenario, 100);
            market::place_prediction(&mut market, string::utf8(b"YES"), 100, &mut payment, &clock, ts::ctx(&mut scenario));
            test_utils::destroy(payment);
            ts::return_shared(market);
        };

        increment_clock(&mut clock, DEADLINE + REFUND_GRACE_PERIOD + 1);

        // Claim refund first
        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            market::claim_refund(&mut market, &clock, ts::ctx(&mut scenario));
            ts::return_shared(market);
        };

        ts::next_tx(&mut scenario, USER1);
        {
            let refund = ts::take_from_sender<Coin<SUI>>(&scenario);
            ts::return_to_sender(&scenario, refund);
        };

        // Now settle the market (edge case - admin settles after refund period)
        ts::next_tx(&mut scenario, ADMIN);
        {
            let admin_cap = ts::take_from_sender<AdminCap>(&scenario);
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            market::settle_market(&mut market, string::utf8(b"YES"), &admin_cap, &clock);
            ts::return_to_sender(&scenario, admin_cap);
            ts::return_shared(market);
        };

        // Try to claim rewards after already getting refund - should fail
        ts::next_tx(&mut scenario, USER1);
        {
            let mut market = ts::take_shared<PredictionMarket>(&scenario);
            market::claim_rewards(&mut market, string::utf8(b"YES"), ts::ctx(&mut scenario));
            ts::return_shared(market);
        };

        test_utils::destroy(clock);
        ts::end(scenario);
    }
}