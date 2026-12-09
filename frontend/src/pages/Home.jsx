import StockChart from '../components/StockChart';
import Change from '../components/Change';

// Main screen: big chart on the left, watchlist and alerts on the right
export default function Home({ stocks, watchlist, alerts, symbol, setSymbol, actions }) {
  const stock = stocks.find((s) => s.symbol === symbol);
  if (!stock) return <p className="muted">Loading…</p>;

  const watching = watchlist.some((w) => w.stock_id === stock.stock_id);
  const triggered = alerts.filter((a) => a.triggered);

  return (
    <div className="terminal">
      {/* ----- Chart panel ----- */}
      <section className="panel">
        <div className="chart-header">
          <div>
            <h2>{stock.symbol}</h2>
            <span className="muted">{stock.company_name}</span>
          </div>
          <div className="big-price">
            ${stock.current_price.toFixed(2)} <Change stock={stock} />
          </div>
          <div className="spacer" />
          {!watching && <button onClick={() => actions.addToWatchlist(stock.stock_id)}>+ Watchlist</button>}
          <button className="primary" onClick={actions.refreshPrices}>Refresh Prices</button>
        </div>

        <StockChart symbol={symbol} alerts={alerts} refreshKey={stocks} />
        <p className="hint">Each refresh adds a new day of prices in MySQL. Blue dashed lines are your alerts.</p>
      </section>

      {/* ----- Side panel ----- */}
      <aside className="panel side">
        <h3>Watchlist</h3>
        <table className="mini">
          <tbody>
            {watchlist.map((w) => (
              <tr key={w.watchlist_id} onClick={() => setSymbol(w.symbol)}
                className={w.symbol === symbol ? 'selected' : ''}>
                <td><b>{w.symbol}</b></td>
                <td>{w.current_price.toFixed(2)}</td>
                <td><Change stock={w} /></td>
              </tr>
            ))}
          </tbody>
        </table>
        {watchlist.length === 0 && <p className="muted">Empty. Add stocks from Search.</p>}

        <h3>Triggered Alerts</h3>
        {triggered.map((a) => (
          <div key={a.alert_id} className="notice" onClick={() => setSymbol(a.symbol)}>
            🔔 <b>{a.symbol}</b> is ${a.current_price.toFixed(2)}, {a.direction} ${a.target_price.toFixed(2)}
          </div>
        ))}
        {triggered.length === 0 && <p className="muted">None yet.</p>}
      </aside>
    </div>
  );
}
