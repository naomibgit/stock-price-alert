import { Link } from 'react-router-dom';
import { isTriggered } from '../App';

export default function Home({ stocks, alerts, refreshPrices }) {
  const triggered = alerts.filter((a) => isTriggered(a, stocks));

  return (
    <div>
      <h2>Welcome!</h2>
      <p>Track stock prices and get an alert when a stock reaches your target price.</p>

      {/* On-site alert notifications */}
      {triggered.map((a) => {
        const stock = stocks.find((s) => s.stock_id === a.stock_id);
        return (
          <div key={a.alert_id} className="notice">
            🔔 {stock.symbol} is now ${stock.current_price} ({a.direction} your target of ${a.target_price})
          </div>
        );
      })}

      <button onClick={refreshPrices}>Refresh Prices</button>
      <p className="hint">(Prices are sample data that move randomly to simulate the market.)</p>

      <div className="cards">
        <Link to="/search" className="card">🔍 Search stocks</Link>
        <Link to="/watchlist" className="card">⭐ My watchlist</Link>
        <Link to="/alerts" className="card">🔔 My alerts</Link>
      </div>
    </div>
  );
}
