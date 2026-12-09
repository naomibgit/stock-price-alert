import { Link } from 'react-router-dom';

export default function Watchlist({ stocks, watchlist, setWatchlist }) {
  const watched = stocks.filter((s) => watchlist.includes(s.stock_id));

  if (watched.length === 0) {
    return <p>Your watchlist is empty. <Link to="/search">Search for stocks</Link> to add some.</p>;
  }

  return (
    <div>
      <h2>My Watchlist</h2>
      <table>
        <thead>
          <tr><th>Symbol</th><th>Company</th><th>Price</th><th></th></tr>
        </thead>
        <tbody>
          {watched.map((s) => (
            <tr key={s.stock_id}>
              <td>{s.symbol}</td>
              <td>{s.company_name}</td>
              <td>${s.current_price}</td>
              <td>
                <button className="danger"
                  onClick={() => setWatchlist(watchlist.filter((id) => id !== s.stock_id))}>
                  Remove
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
