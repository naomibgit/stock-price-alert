// Connects Node.js to MySQL
const mysql = require('mysql2');
require('dotenv').config();

const db = mysql.createPool({
  host: process.env.DB_HOST || 'localhost',
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'stock_alert',
  decimalNumbers: true, // return prices as numbers, not text
});

// .promise() lets me use async/await
module.exports = db.promise();
