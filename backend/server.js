// Stock Price Alert - Express server
const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
app.use(cors());
app.use(express.json());

// ---------- CONNECTION TEST ----------
// Proves Node.js is talking to MySQL
app.get('/', async (req, res) => {
  const [rows] = await db.query('SELECT COUNT(*) AS stocks FROM stocks');
  res.json({ status: 'Server is running', database: 'Connected to MySQL', stocks: rows[0].stocks });
});

// ---------- USERS ----------
app.get('/api/users', async (req, res) => {
  const [rows] = await db.query('SELECT * FROM users');
  res.json(rows);
});

app.post('/api/users', async (req, res) => {
  const { username, email } = req.body;
  const [result] = await db.query(
    'INSERT INTO users (username, email) VALUES (?, ?)', [username, email]);
  res.status(201).json({ user_id: result.insertId, username, email });
});

// ---------- STOCKS ----------
// Get all stocks, or search with ?search=app
app.get('/api/stocks', async (req, res) => {
  const search = `%${req.query.search || ''}%`;
  const [rows] = await db.query(
    'SELECT * FROM stocks WHERE symbol LIKE ? OR company_name LIKE ?', [search, search]);
  res.json(rows);
});

// Get one stock by symbol
app.get('/api/stocks/:symbol', async (req, res) => {
  const [rows] = await db.query('SELECT * FROM stocks WHERE symbol = ?', [req.params.symbol.toUpperCase()]);
  if (rows.length === 0) return res.status(404).json({ error: 'Stock not found' });
  res.json(rows[0]);
});

// Update a stock's price, then check alerts
app.put('/api/stocks/:symbol/price', async (req, res) => {
  const { price } = req.body;
  const symbol = req.params.symbol.toUpperCase();
  await db.query('UPDATE stocks SET current_price = ? WHERE symbol = ?', [price, symbol]);

  // Mark alerts as triggered when the target is reached
  await db.query(
    `UPDATE alerts a JOIN stocks s ON a.stock_id = s.stock_id
     SET a.triggered = TRUE
     WHERE s.symbol = ?
       AND ((a.direction = 'above' AND s.current_price >= a.target_price)
         OR (a.direction = 'below' AND s.current_price <= a.target_price))`,
    [symbol]);

  res.json({ message: `${symbol} price updated to ${price}` });
});

// ---------- WATCHLIST ----------
app.get('/api/watchlist/:userId', async (req, res) => {
  const [rows] = await db.query(
    `SELECT w.watchlist_id, s.symbol, s.company_name, s.current_price
     FROM watchlist w JOIN stocks s ON w.stock_id = s.stock_id
     WHERE w.user_id = ?`, [req.params.userId]);
  res.json(rows);
});

app.post('/api/watchlist', async (req, res) => {
  const { user_id, stock_id } = req.body;
  const [result] = await db.query(
    'INSERT INTO watchlist (user_id, stock_id) VALUES (?, ?)', [user_id, stock_id]);
  res.status(201).json({ watchlist_id: result.insertId });
});

// ---------- ALERTS ----------
app.get('/api/alerts/:userId', async (req, res) => {
  const [rows] = await db.query(
    `SELECT a.*, s.symbol, s.current_price
     FROM alerts a JOIN stocks s ON a.stock_id = s.stock_id
     WHERE a.user_id = ?`, [req.params.userId]);
  res.json(rows);
});

app.post('/api/alerts', async (req, res) => {
  const { user_id, stock_id, target_price, direction } = req.body;
  const [result] = await db.query(
    'INSERT INTO alerts (user_id, stock_id, target_price, direction) VALUES (?, ?, ?, ?)',
    [user_id, stock_id, target_price, direction]);
  res.status(201).json({ alert_id: result.insertId });
});

// Change an alert's target price
app.put('/api/alerts/:id', async (req, res) => {
  const { target_price } = req.body;
  await db.query(
    'UPDATE alerts SET target_price = ?, triggered = FALSE WHERE alert_id = ?',
    [target_price, req.params.id]);
  res.json({ message: 'Alert updated' });
});

// ---------- ERROR HANDLER ----------
// Express 5 sends any database error here instead of crashing
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(500).json({ error: err.message });
});

app.listen(5001, () => console.log('Server running on http://localhost:5001'));
