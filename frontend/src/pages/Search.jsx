import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getStocks } from '../api';
import Change from '../components/Change';

export default function Search({ watchlist, setSymbol, actions }) {
  const [query, setQuery] = useState('');
  const [results, setResults] = useState([]);
  const navigate = useNavigate();

  // Ask the backend to search MySQL every time the search box changes
  useEffect(() => {
    getStocks(query).then(setResults).catch(() => setResults([]));
  }, [query, watchlist]);

  const isWatching = (stockId) => watchlist.some((w) => w.stock_id === stockId);

  // Open a stock on the Chart page
  function showChart(symbol) {
    setSymbol(symbol);
    navigate('/');
  }

  return (
    <div className="panel">
      <h2>Search Stocks</h2>
      <input
        className="search"
        placeholder="🔍  Symbol or company, e.g. AAPL"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      <table>
        <thead>
          <tr><th>Symbol</th><th>Company</th><th>Last</th><th>Chg %</th><th></th></tr>
        </thead>
        <tbody>
          {results.map((s) => (
            <tr key={s.stock_id}>
              <td><b>{s.symbol}</b></td>
              <td>{s.company_name}</td>
              <td>${s.current_price.toFixed(2)}</td>
              <td><Change stock={s} /></td>
              <td>
                <button onClick={() => showChart(s.symbol)}>Chart</button>
                {isWatching(s.stock_id)
                  ? <span className="muted"> ✓ Watching</span>
                  : <button className="primary" onClick={() => actions.addToWatchlist(s.stock_id)}>+ Watchlist</button>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {results.length === 0 && <p className="muted">No stocks found.</p>}
    </div>
  );
}
