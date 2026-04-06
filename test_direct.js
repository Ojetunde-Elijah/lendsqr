const mysql = require('mysql2');
require('dotenv').config();

const connection = mysql.createConnection({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  ssl: {
    rejectUnauthorized: false
  }
});

console.log('Testing direct mysql2 connection...');
connection.connect((err) => {
  if (err) {
    console.error('Connection failed:', err);
    process.exit(1);
  }
  console.log('Connection successful!');
  connection.query('SELECT 1 + 1 AS result', (err, results) => {
    if (err) {
      console.error('Query failed:', err);
      process.exit(1);
    }
    console.log('Query result:', results[0].result);
    connection.end();
    process.exit(0);
  });
});
