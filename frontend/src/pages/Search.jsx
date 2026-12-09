import { useState } from 'react';

export default function Search({ stocks, watchlist, setWatchlist }) {
  const [query, setQuery] = useState('');

  // Filter by symbol or company name
  const results = stocks.filter((s) =>
    s.symbol.toLowerCase().includes(query.toLowerCase()) ||
    s.company_name.toLowerCase().includes(query.toLowerCase())
  );

  return (
    <div>
      <h2>Search Stocks</h2>
      <input
        placeholder="Type a symbol or company (e.g. AAPL)"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
      />

      <table>
        <thead>
          <tr><th>Symbol</th><th>Company</th><th>Price</th><th></th></tr>
        </thead>
        <tbody>
          {results.map((s) => (
            <tr key={s.stock_id}>
              <td>{s.symbol}</td>
              <td>{s.company_name}</td>
              <td>${s.current_price}</td>
              <td>
                {watchlist.includes(s.stock_id)
                  ? '✓ Watching'
                  : <button onClick={() => setWatchlist([...watchlist, s.stock_id])}>Add to Watchlist</button>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {results.length === 0 && <p>No stocks found.</p>}
    </div>
  );
}
