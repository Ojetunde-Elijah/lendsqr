import knex from 'knex';
import knexConfig from './src/db/knexfile';

const db = knex(knexConfig.development);

async function testConnection() {
  console.log('Testing connection to Aiven MySQL...');
  try {
    const result = await db.raw('SELECT 1+1 as result');
    console.log('Connection successful!', result[0]);
    process.exit(0);
  } catch (error) {
    console.error('Connection failed:', error);
    process.exit(1);
  }
}

testConnection();
