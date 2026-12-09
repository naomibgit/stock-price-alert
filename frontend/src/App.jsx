import { useState, useEffect } from 'react';
import { Routes, Route, NavLink } from 'react-router-dom';
import * as api from './api';
import Home from './pages/Home';
import Search from './pages/Search';
import Watchlist from './pages/Watchlist';
import Alerts from './pages/Alerts';

export default function App() {
  // Data comes from MySQL through the backend
  const [stocks, setStocks] = useState([]);
  const [watchlist, setWatchlist] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [symbol, setSymbol] = useState('AAPL'); // the stock shown on the chart
  const [error, setError] = useState('');

  // GET everything from the backend
  async function loadData() {
    try {
      const [s, w, a] = await Promise.all([api.getStocks(), api.getWatchlist(), api.getAlerts()]);
      setStocks(s);
      setWatchlist(w);
      setAlerts(a);
      setError('');
    } catch {
      setError("Can't reach the backend. Is it running on port 5001?");
    }
  }

  // Load once when the page opens
  useEffect(() => { loadData(); }, []);

  // Send a change to the backend, then reload so the page shows what's saved in MySQL
  async function save(request) {
    try {
      await request();
      await loadData();
    } catch (err) {
      setError(err.message);
    }
  }

  // Actions the pages can use
  const actions = {
    refreshPrices: () => save(api.refreshPrices),
    addToWatchlist: (stockId) => save(() => api.addToWatchlist(stockId)),
    removeFromWatchlist: (watchlistId) => save(() => api.removeFromWatchlist(watchlistId)),
    createAlert: (stockId, target, direction) => save(() => api.createAlert(stockId, target, direction)),
    updateAlert: (alertId, target) => save(() => api.updateAlert(alertId, target)),
    deleteAlert: (alertId) => save(() => api.deleteAlert(alertId)),
  };

  const triggeredCount = alerts.filter((a) => a.triggered).length;

  return (
    <div className="app">
      <nav>
        <span className="logo">📈 Stock Price Alert</span>
        <NavLink to="/">Chart</NavLink>
        <NavLink to="/search">Search</NavLink>
        <NavLink to="/watchlist">Watchlist</NavLink>
        <NavLink to="/alerts">Alerts {triggeredCount > 0 && <span className="badge">{triggeredCount}</span>}</NavLink>
      </nav>

      {error && <div className="error">⚠️ {error}</div>}

      <main>
        <Routes>
          <Route path="/" element={
            <Home stocks={stocks} watchlist={watchlist} alerts={alerts}
              symbol={symbol} setSymbol={setSymbol} actions={actions} />} />
          <Route path="/search" element={
            <Search watchlist={watchlist} setSymbol={setSymbol} actions={actions} />} />
          <Route path="/watchlist" element={
            <Watchlist watchlist={watchlist} setSymbol={setSymbol} actions={actions} />} />
          <Route path="/alerts" element={
            <Alerts stocks={stocks} alerts={alerts} actions={actions} />} />
        </Routes>
      </main>
    </div>
  );
}
