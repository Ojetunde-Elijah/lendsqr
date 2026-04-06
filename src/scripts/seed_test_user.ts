import knex from 'knex';
import knexConfig from '../db/knexfile';
import bcrypt from 'bcryptjs';

const db = knex(knexConfig.development);

async function seedTestUser() {
  console.log('Seeding test user...');
  try {
    const email = `testuser_${Date.now()}@example.com`;
    const password = 'Password123!';
    const passwordHash = await bcrypt.hash(password, 10);

    // Write to users table
    const [userId] = await db('users').insert({
      email: email,
      password_hash: passwordHash,
      first_name: 'Test',
      last_name: 'User'
    });

    console.log(`User created with ID: ${userId}`);

    // Every user needs a wallet
    const [walletId] = await db('wallets').insert({
      user_id: userId,
      balance: 1000.00, // Starting balance
      currency: 'NGN'
    });

    console.log(`Wallet created with ID: ${walletId} and balance 1000.00`);
    
    // Check results
    const user = await db('users').where({ id: userId }).first();
    const wallet = await db('wallets').where({ id: walletId }).first();
    
    console.log('Verification Success!');
    console.log('User email:', user.email);
    console.log('Wallet balance:', wallet.balance);
    
    process.exit(0);
  } catch (error) {
    console.error('Seeding failed:', error);
    process.exit(1);
  }
}

seedTestUser();
