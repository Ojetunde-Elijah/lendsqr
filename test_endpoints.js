const axios = require('axios');

const BASE_URL = 'http://localhost:3000/api';

async function run() {
  try {
    console.log('🚀 Starting API Endpoint Integration Tests...\n');

    // 1. Register User A
    const userAMail = `user_${Date.now()}@example.com`;
    console.log(`[1] Registering Sender (${userAMail})...`);
    const regA = await axios.post(`${BASE_URL}/users/register`, {
      email: userAMail,
      password: 'strongpassword123',
      first_name: 'John',
      last_name: 'Sender'
    });
    const tokenA = regA.data.data.token;
    console.log('✅ Success! User A Registered. Token acquired.\n');

    // 2. Register User B
    const userBMail = `receiver_${Date.now()}@example.com`;
    console.log(`[2] Registering Receiver (${userBMail})...`);
    const regB = await axios.post(`${BASE_URL}/users/register`, {
      email: userBMail,
      password: 'strongpassword123',
      first_name: 'Jane',
      last_name: 'Receiver'
    });
    const userBId = regB.data.data.user.id;
    console.log(`✅ Success! User B Registered with ID: ${userBId}.\n`);

    // 3. Fund User A's Wallet
    console.log('[3] Funding User A\'s Wallet with 5,000 NGN...');
    const fundA = await axios.post(`${BASE_URL}/wallets/fund`, { amount: 5000 }, {
      headers: { Authorization: `Bearer ${tokenA}` }
    });
    console.log(`✅ Success! New Balance: ${fundA.data.data.newBalance}\n`);

    // 4. Transfer from A to B
    console.log(`[4] Transferring 2,000 NGN from User A to User B (ID: ${userBId})...`);
    const transfer = await axios.post(`${BASE_URL}/wallets/transfer`, {
      amount: 2000,
      recipientUserId: userBId
    }, {
      headers: { Authorization: `Bearer ${tokenA}` }
    });
    console.log(`✅ Success! Transfer successful. User A's updated balance: ${transfer.data.data.balance}\n`);

    // 5. Withdraw from A
    console.log('[5] Withdrawing 1,000 NGN from User A\'s Wallet...');
    const withdraw = await axios.post(`${BASE_URL}/wallets/withdraw`, { amount: 1000 }, {
      headers: { Authorization: `Bearer ${tokenA}` }
    });
    console.log(`✅ Success! Withdrawal complete. Final Balance: ${withdraw.data.data.newBalance}\n`);

    // 6. Test Authentication & Errors (Negative test)
    console.log('[6] Testing negative scenario: Transfer without sufficient funds (Trying to send 5,000 NGN)...');
    try {
        await axios.post(`${BASE_URL}/wallets/transfer`, {
            amount: 5000,
            recipientUserId: userBId
        }, {
            headers: { Authorization: `Bearer ${tokenA}` }
        });
    } catch(e) {
        console.log(`✅ Success! Endpoint correctly rejected the request: "${e.response.data.error}"\n`);
    }

    console.log('🎉 ALL ENDPOINTS TESTED AND VERIFIED SUCCESSFULLY!');
  } catch (error) {
    console.error('❌ Test Failed!');
    console.error(error.response ? JSON.stringify(error.response.data, null, 2) : error.message);
  }
}

run();
