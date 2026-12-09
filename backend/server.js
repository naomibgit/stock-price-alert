// Stock Price Alert - Express server
const express = require('express');
const cors = require('cors');
const db = require('./db');

const app = express();
app.use(cors());          // lets the React app (port 5173) call this server
app.use(express.json());  // reads the JSON that React sends

// ---------- HELPERS ----------

// Marks alerts as triggered when a stock's price reaches the target
async function checkAlerts() {
  await db.query(
    `UPDATE alerts a JOIN stocks s ON a.stock_id = s.stock_id
     SET a.triggered = TRUE
     WHERE (a.direction = 'above' AND s.current_price >= a.target_price)
        OR (a.direction = 'below' AND s.current_price <= a.target_price)`);
}

// Adds the next day's candle for a stock and makes `close` its current price
async function addCandle(stockId, close) {
  const [last] = await db.query(
    `SELECT DATE_FORMAT(day, '%Y-%m-%d') AS day, close FROM price_history
     WHERE stock_id = ? ORDER BY day DESC LIMIT 1`, [stockId]);

  // The new candle starts where the last one closed, one day later
  const open = last.length ? last[0].close : close;
  const day = last.length ? new Date(last[0].day) : new Date(Date.now() - 60 * 86400000);
  day.setUTCDate(day.getUTCDate() + 1);

  const high = Math.max(open, close) * (1 + Math.random() * 0.01);
  const low = Math.min(open, close) * (1 - Math.random() * 0.01);

  await db.query(
    'INSERT INTO price_history (stock_id, day, open, high, low, close) VALUES (?, ?, ?, ?, ?, ?)',
    [stockId, day.toISOString().slice(0, 10), open, high.toFixed(2), low.toFixed(2), close]);
  await db.query('UPDATE stocks SET current_price = ? WHERE stock_id = ?', [close, stockId]);
}

// A random move of up to 3% up or down
const randomMove = (price) => +(price * (0.97 + Math.random() * 0.06)).toFixed(2);

// The first time the server starts, create 60 days of history so the charts have data
async function seedHistory() {
  const [[{ count }]] = await db.query('SELECT COUNT(*) AS count FROM price_history');
  if (count > 0) return;
  const [stocks] = await db.query('SELECT stock_id, current_price FROM stocks');
  for (const s of stocks) {
    let price = s.current_price;
    for (let i = 0; i < 60; i++) {
      price = randomMove(price);
      await addCandle(s.stock_id, price);
    }
  }
  console.log('Created 60 days of price history');
}

// Shared SQL: today's open price, used to show the daily change in React
const OPEN_PRICE = `(SELECT p.open FROM price_history p WHERE p.stock_id = s.stock_id
                     ORDER BY p.day DESC LIMIT 1) AS open_price`;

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
    `SELECT s.*, ${OPEN_PRICE} FROM stocks s
     WHERE s.symbol LIKE ? OR s.company_name LIKE ?`, [search, search]);
  res.json(rows);
});

// Get one stock by symbol
app.get('/api/stocks/:symbol', async (req, res) => {
  const [rows] = await db.query(
    `SELECT s.*, ${OPEN_PRICE} FROM stocks s WHERE s.symbol = ?`, [req.params.symbol.toUpperCase()]);
  if (rows.length === 0) return res.status(404).json({ error: 'Stock not found' });
  res.json(rows[0]);
});

// Price history for the chart (one candle per day)
app.get('/api/stocks/:symbol/history', async (req, res) => {
  const [rows] = await db.query(
    `SELECT DATE_FORMAT(p.day, '%Y-%m-%d') AS time, p.open, p.high, p.low, p.close
     FROM price_history p JOIN stocks s ON p.stock_id = s.stock_id
     WHERE s.symbol = ? ORDER BY p.day`, [req.params.symbol.toUpperCase()]);
  res.json(rows);
});

// Simulate the market: every stock gets a new day's candle, then check alerts
app.post('/api/stocks/refresh', async (req, res) => {
  const [stocks] = await db.query('SELECT stock_id, current_price FROM stocks');
  for (const s of stocks) {
    await addCandle(s.stock_id, randomMove(s.current_price));
  }
  await checkAlerts();
  res.json({ message: 'Prices refreshed' });
});

// Set one stock's price (adds a new candle), then check alerts
app.put('/api/stocks/:symbol/price', async (req, res) => {
  const { price } = req.body;
  const symbol = req.params.symbol.toUpperCase();
  const [rows] = await db.query('SELECT stock_id FROM stocks WHERE symbol = ?', [symbol]);
  if (rows.length === 0) return res.status(404).json({ error: 'Stock not found' });
  await addCandle(rows[0].stock_id, Number(price));
  await checkAlerts();
  res.json({ message: `${symbol} price updated to ${price}` });
});

// ---------- WATCHLIST ----------
app.get('/api/watchlist/:userId', async (req, res) => {
  const [rows] = await db.query(
    `SELECT w.watchlist_id, s.stock_id, s.symbol, s.company_name, s.current_price, ${OPEN_PRICE}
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

app.delete('/api/watchlist/:id', async (req, res) => {
  await db.query('DELETE FROM watchlist WHERE watchlist_id = ?', [req.params.id]);
  res.json({ message: 'Removed from watchlist' });
});

// ---------- ALERTS ----------
app.get('/api/alerts/:userId', async (req, res) => {
  const [rows] = await db.query(
    `SELECT a.alert_id, a.stock_id, a.target_price, a.direction, a.triggered,
            s.symbol, s.current_price
     FROM alerts a JOIN stocks s ON a.stock_id = s.stock_id
     WHERE a.user_id = ?
     ORDER BY a.alert_id`, [req.params.userId]);
  res.json(rows);
});

app.post('/api/alerts', async (req, res) => {
  const { user_id, stock_id, target_price, direction } = req.body;
  const [result] = await db.query(
    'INSERT INTO alerts (user_id, stock_id, target_price, direction) VALUES (?, ?, ?, ?)',
    [user_id, stock_id, target_price, direction]);
  await checkAlerts(); // the target might already be reached
  res.status(201).json({ alert_id: result.insertId });
});

// Change an alert's target price
app.put('/api/alerts/:id', async (req, res) => {
  const { target_price } = req.body;
  await db.query(
    'UPDATE alerts SET target_price = ?, triggered = FALSE WHERE alert_id = ?',
    [target_price, req.params.id]);
  await checkAlerts();
  res.json({ message: 'Alert updated' });
});

app.delete('/api/alerts/:id', async (req, res) => {
  await db.query('DELETE FROM alerts WHERE alert_id = ?', [req.params.id]);
  res.json({ message: 'Alert deleted' });
});

// ---------- ERROR HANDLER ----------
// Express 5 sends any database error here instead of crashing
app.use((err, req, res, next) => {
  console.error(err.message);
  res.status(500).json({ error: err.message });
});

app.listen(5001, (err) => {
  if (err) throw err; // e.g. port 5001 is already in use
  console.log('Server running on http://localhost:5001');
  seedHistory().catch((e) => console.error('Could not create price history:', e.message));
});
