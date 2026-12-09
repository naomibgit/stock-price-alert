import { useState } from 'react';
import { Routes, Route, NavLink } from 'react-router-dom';
import { sampleStocks, sampleWatchlist, sampleAlerts } from './sampleData';
import Home from './pages/Home';
import Search from './pages/Search';
import Watchlist from './pages/Watchlist';
import Alerts from './pages/Alerts';

// An alert is "triggered" when the price reaches the target
export function isTriggered(alert, stocks) {
  const stock = stocks.find((s) => s.stock_id === alert.stock_id);
  return alert.direction === 'above'
    ? stock.current_price >= alert.target_price
    : stock.current_price <= alert.target_price;
}

export default function App() {
  // All app data lives here and is passed to the pages
  const [stocks, setStocks] = useState(sampleStocks);
  const [watchlist, setWatchlist] = useState(sampleWatchlist);
  const [alerts, setAlerts] = useState(sampleAlerts);

  // Simulates market movement: each price moves up or down by up to 5%
  function refreshPrices() {
    setStocks(stocks.map((s) => ({
      ...s,
      current_price: +(s.current_price * (0.95 + Math.random() * 0.1)).toFixed(2),
    })));
  }

  const triggeredCount = alerts.filter((a) => isTriggered(a, stocks)).length;

  return (
    <div className="app">
      <nav>
        <h1>📈 Stock Price Alert</h1>
        <NavLink to="/">Home</NavLink>
        <NavLink to="/search">Search</NavLink>
        <NavLink to="/watchlist">Watchlist</NavLink>
        <NavLink to="/alerts">Alerts {triggeredCount > 0 && <span className="badge">{triggeredCount}</span>}</NavLink>
      </nav>

      <main>
        <Routes>
          <Route path="/" element={<Home stocks={stocks} alerts={alerts} refreshPrices={refreshPrices} />} />
          <Route path="/search" element={<Search stocks={stocks} watchlist={watchlist} setWatchlist={setWatchlist} />} />
          <Route path="/watchlist" element={<Watchlist stocks={stocks} watchlist={watchlist} setWatchlist={setWatchlist} />} />
          <Route path="/alerts" element={<Alerts stocks={stocks} alerts={alerts} setAlerts={setAlerts} />} />
        </Routes>
      </main>
    </div>
  );
}
