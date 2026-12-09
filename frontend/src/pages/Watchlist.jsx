import { Link, useNavigate } from 'react-router-dom';
import Change from '../components/Change';

export default function Watchlist({ watchlist, setSymbol, actions }) {
  const navigate = useNavigate();

  if (watchlist.length === 0) {
    return <p className="panel">Your watchlist is empty. <Link to="/search">Search for stocks</Link> to add some.</p>;
  }

  return (
    <div className="panel">
      <h2>My Watchlist</h2>
      <table>
        <thead>
          <tr><th>Symbol</th><th>Company</th><th>Last</th><th>Chg %</th><th></th></tr>
        </thead>
        <tbody>
          {watchlist.map((w) => (
            <tr key={w.watchlist_id}>
              <td><b>{w.symbol}</b></td>
              <td>{w.company_name}</td>
              <td>${w.current_price.toFixed(2)}</td>
              <td><Change stock={w} /></td>
              <td>
                <button onClick={() => { setSymbol(w.symbol); navigate('/'); }}>Chart</button>
                <button className="danger" onClick={() => actions.removeFromWatchlist(w.watchlist_id)}>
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
