# Stock Price Alert — Milestones 2 & 3

Helps beginner investors track stock prices, keep a watchlist, and get an on-site alert
when a stock reaches a target price.

```
stock-price-alert/
├── frontend/   React app (Milestone 2) – uses sample data
└── backend/    Node.js + Express + MySQL (Milestone 3) – works on its own
```

## How to run

### Backend
1. Install MySQL and open MySQL Workbench (or the `mysql` command line).
2. Run `backend/schema.sql`. It creates the `stock_alert` database, 4 tables, and sample data.
3. In `backend/`, copy `.env.example` to `.env` and put in your MySQL password.
4. Run:
   ```
   cd backend
   npm install
   npm start
   ```
5. Open http://localhost:5000. You should see `"database": "Connected to MySQL"`.
6. Demo the endpoints with `backend/api-tests.http` (VS Code REST Client) or Postman.

### Frontend
```
cd frontend
npm install
npm run dev
```
Open the link it prints (usually http://localhost:5173).

## Requirement checklist

### Milestone 2: Frontend
| Requirement | Where it is |
|---|---|
| Main pages/views | `src/pages/` has **Home**, **Search**, **Watchlist**, and **Alerts** |
| Navigation between pages | `App.jsx` uses React Router (`<NavLink>` + `<Routes>`); Home also has link cards |
| Forms | Alerts page: the "Create Alert" form (stock, above/below, target price) |
| Buttons | Add to Watchlist, Remove, Create Alert, Edit, Delete, Refresh Prices |
| Tables | Search results, Watchlist, and Alerts tables |
| Functional UI for the app's tasks | Search stocks, build a watchlist, and create/edit/delete alerts. Alerts show as 🔔 notices on Home, with a count badge in the nav |
| Temporary sample data | `src/sampleData.js`; "Refresh Prices" simulates market movement so alerts can trigger |

### Milestone 3: Backend
| Requirement | Where it is |
|---|---|
| Working Node.js/Express server | `server.js` runs on port 5000 |
| MySQL database with 4+ related tables | `schema.sql` has `users`, `stocks`, `watchlist`, and `alerts`. `watchlist` and `alerts` use foreign keys to `users` and `stocks` |
| Node.js ↔ MySQL connection | `db.js` uses `mysql2` with a connection pool. `GET /` proves the connection |
| API endpoints for main functions | Users, stocks (search), watchlist, and alerts. See the table below |
| Create | `POST /api/users`, `POST /api/watchlist`, `POST /api/alerts` |
| Retrieve | `GET /api/stocks`, `GET /api/stocks/:symbol`, `GET /api/watchlist/:userId`, `GET /api/alerts/:userId`, `GET /api/users` |
| Update | `PUT /api/alerts/:id` (change target), `PUT /api/stocks/:symbol/price` (new price, which also marks alerts as triggered) |
| Works without the frontend | Test everything with `api-tests.http` or Postman |

## Database relationships
```
users ──< watchlist >── stocks
users ──<  alerts   >── stocks
```
One user can watch many stocks and set many alerts. Each watchlist row or alert links one user to one stock.

## Next (Milestone 4)
Replace `sampleData.js` with `fetch('http://localhost:5000/api/...')` calls.
