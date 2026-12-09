# Stock Price Alert — Full-Stack App (Milestones 2–4)

Helps beginner investors track stock prices, keep a watchlist, and get an on-site alert
when a stock reaches a target price. Dark trading-terminal design with candlestick charts.

```
stock-price-alert/
├── frontend/   React app (port 5173)
└── backend/    Node.js + Express API (port 5001) + MySQL database
```

## How it connects (Milestone 4)

```
React page  ──fetch()──▶  Express API  ──SQL──▶  MySQL
(frontend)  ◀──JSON────   (backend)    ◀─rows──  (stock_alert database)
```

1. A button or form in React calls a function in `frontend/src/api.js`.
2. `api.js` sends an HTTP request (GET, POST, PUT, DELETE) to `http://localhost:5001/api/...`.
3. `backend/server.js` runs the matching SQL query on MySQL.
4. The backend sends the result back as JSON, and React shows it on the page.
5. After every change, React reloads the data, so the page always shows what is saved in MySQL.

## How to run

You need 3 things running: MySQL, the backend, and the frontend.

### 1. Database (first time only)
1. Make sure MySQL is running.
2. Run `backend/schema.sql`. It creates the `stock_alert` database, 5 tables, and sample data.
   From the `backend` folder: `/usr/local/mysql/bin/mysql -u root -p < schema.sql`
3. In `backend/`, copy `.env.example` to `.env` and put in your MySQL password.

### 2. Backend (Terminal tab 1)
```
cd backend
npm install
npm start
```
Check http://localhost:5001. You should see `"database": "Connected to MySQL"`.
The first time it starts, the server prints `Created 60 days of price history` so the charts have data.

### 3. Frontend (Terminal tab 2)
```
cd frontend
npm install
npm run dev
```
Open http://localhost:5173.

> macOS uses port 5000 for AirPlay, which is why the backend uses port 5001.

## Demo script
0. **Chart:** the main page shows a candlestick chart for the selected stock. Click a stock in the
   watchlist panel to switch charts. Blue dashed lines show your alert prices.
1. **Search** "tesla". The search box asks the backend, which queries MySQL.
2. Click **Add to Watchlist**. This POSTs to the backend and saves a row in `watchlist`.
3. Open **Watchlist** and click **Remove**. This DELETEs the row.
4. On **Alerts**, create an alert (e.g. AAPL goes above $196). It is saved in `alerts`.
5. Click **Edit** to change the target (PUT), or **Delete** to remove it.
6. On **Chart**, click **Refresh Prices**. Each click adds a new day's candle to `price_history`
   in MySQL. Keep going until a 🔔 alert appears.
7. **Proof it's saved:** reload the page or restart the frontend. Everything is still there,
   because it comes from MySQL. You can also check in MySQL Workbench:
   `SELECT * FROM stock_alert.alerts;`

## Requirement checklist

### Milestone 4: Full-stack integration
| Requirement | Where it is |
|---|---|
| Frontend requests information from the backend | `api.js`: `getStocks`, `getWatchlist`, `getAlerts` (GET). `App.jsx` loads them when the page opens |
| Frontend submits information to the backend | `api.js`: `addToWatchlist`, `createAlert` (POST), `updateAlert` (PUT), `removeFromWatchlist`, `deleteAlert` (DELETE), `refreshPrices` (POST) |
| Backend processes requests and talks to MySQL | `server.js`: each route runs a SQL query through `db.js` |
| Database information displayed in the frontend | Candlestick chart (`price_history` table), Search, Watchlist, and Alerts tables, and triggered alerts all show rows from MySQL |
| Changes made in the frontend are saved | Every add, create, edit, delete, and refresh changes MySQL. Reloading the page proves it |
| Primary features work across the whole system | Search → watchlist → alerts → price refresh → alert triggered, all through React → Express → MySQL |

### Milestone 3: Backend
| Requirement | Where it is |
|---|---|
| Working Node.js/Express server | `server.js` runs on port 5001 |
| MySQL database with 4+ related tables | `schema.sql` has 5: `users`, `stocks`, `watchlist`, `alerts`, and `price_history`. `watchlist` and `alerts` link users to stocks; `price_history` links to stocks |
| Node.js ↔ MySQL connection | `db.js` uses `mysql2` with a connection pool. `GET /` proves the connection |
| Create | `POST /api/users`, `POST /api/watchlist`, `POST /api/alerts` |
| Retrieve | `GET /api/stocks`, `GET /api/stocks/:symbol`, `GET /api/stocks/:symbol/history`, `GET /api/watchlist/:userId`, `GET /api/alerts/:userId`, `GET /api/users` |
| Update | `PUT /api/alerts/:id`, `PUT /api/stocks/:symbol/price`, `POST /api/stocks/refresh` |
| Delete | `DELETE /api/watchlist/:id`, `DELETE /api/alerts/:id` |
| Works without the frontend | Test everything with `api-tests.http` or Postman |

### Milestone 2: Frontend
| Requirement | Where it is |
|---|---|
| Main pages/views | `src/pages/` has **Home** (chart), **Search**, **Watchlist**, and **Alerts** |
| Navigation between pages | `App.jsx` uses React Router (`<NavLink>` + `<Routes>`) |
| Forms, buttons, tables | Create Alert form; Add, Remove, Edit, Delete, and Refresh buttons; three tables |

## Database relationships
```
users ──< watchlist >── stocks ──< price_history
users ──<  alerts   >── stocks
```
One user can watch many stocks and set many alerts. The app currently acts as user 1 (`USER_ID` in `api.js`), since there is no login page.

## Credits
Charts use [Lightweight Charts](https://github.com/tradingview/lightweight-charts), the free open-source
charting library by TradingView (Apache 2.0 license). The small logo in the chart corner is its required attribution.
Prices are simulated, not real market data.
