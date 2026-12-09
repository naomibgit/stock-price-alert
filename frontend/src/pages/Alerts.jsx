import { useState } from 'react';

export default function Alerts({ stocks, alerts, actions }) {
  // Form state for a new alert
  const [stockId, setStockId] = useState('');
  const [target, setTarget] = useState('');
  const [direction, setDirection] = useState('above');

  // CREATE an alert (POST to the backend)
  function handleSubmit(e) {
    e.preventDefault();
    if (!stockId || !target) return;
    actions.createAlert(Number(stockId), Number(target), direction);
    setTarget('');
  }

  // UPDATE an alert's target price (PUT to the backend)
  function handleEdit(alert) {
    const newPrice = prompt('New target price for this alert:', alert.target_price);
    if (newPrice) actions.updateAlert(alert.alert_id, Number(newPrice));
  }

  return (
    <div className="panel">
      <h2>Price Alerts</h2>

      <form onSubmit={handleSubmit}>
        <select value={stockId} onChange={(e) => setStockId(e.target.value)}>
          <option value="">Choose a stock</option>
          {stocks.map((s) => <option key={s.stock_id} value={s.stock_id}>{s.symbol}</option>)}
        </select>
        <select value={direction} onChange={(e) => setDirection(e.target.value)}>
          <option value="above">goes above</option>
          <option value="below">goes below</option>
        </select>
        <input type="number" step="0.01" placeholder="Target price"
          value={target} onChange={(e) => setTarget(e.target.value)} />
        <button type="submit" className="primary">Create Alert</button>
      </form>

      <table>
        <thead>
          <tr><th>Symbol</th><th>Current</th><th>Condition</th><th>Status</th><th></th></tr>
        </thead>
        <tbody>
          {alerts.map((a) => (
            <tr key={a.alert_id} className={a.triggered ? 'hit' : ''}>
              <td><b>{a.symbol}</b></td>
              <td>${a.current_price.toFixed(2)}</td>
              <td>{a.direction} ${a.target_price.toFixed(2)}</td>
              <td>{a.triggered ? <span className="up">🔔 Triggered</span> : <span className="muted">Waiting</span>}</td>
              <td>
                <button onClick={() => handleEdit(a)}>Edit</button>
                {/* DELETE an alert */}
                <button className="danger" onClick={() => actions.deleteAlert(a.alert_id)}>Delete</button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {alerts.length === 0 && <p>No alerts yet. Create one above.</p>}
    </div>
  );
}
