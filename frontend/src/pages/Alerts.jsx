import { useState } from 'react';
import { isTriggered } from '../App';

export default function Alerts({ stocks, alerts, setAlerts }) {
  // Form state for a new alert
  const [stockId, setStockId] = useState(stocks[0].stock_id);
  const [target, setTarget] = useState('');
  const [direction, setDirection] = useState('above');

  // CREATE an alert
  function handleSubmit(e) {
    e.preventDefault();
    if (!target) return;
    const newAlert = {
      alert_id: Date.now(),
      stock_id: Number(stockId),
      target_price: Number(target),
      direction,
    };
    setAlerts([...alerts, newAlert]);
    setTarget('');
  }

  // UPDATE an alert's target price
  function handleEdit(alert) {
    const newPrice = prompt(`New target price for this alert:`, alert.target_price);
    if (newPrice) {
      setAlerts(alerts.map((a) =>
        a.alert_id === alert.alert_id ? { ...a, target_price: Number(newPrice) } : a));
    }
  }

  // DELETE an alert
  function handleDelete(id) {
    setAlerts(alerts.filter((a) => a.alert_id !== id));
  }

  return (
    <div>
      <h2>Price Alerts</h2>

      <form onSubmit={handleSubmit}>
        <select value={stockId} onChange={(e) => setStockId(e.target.value)}>
          {stocks.map((s) => <option key={s.stock_id} value={s.stock_id}>{s.symbol}</option>)}
        </select>
        <select value={direction} onChange={(e) => setDirection(e.target.value)}>
          <option value="above">goes above</option>
          <option value="below">goes below</option>
        </select>
        <input type="number" step="0.01" placeholder="Target price"
          value={target} onChange={(e) => setTarget(e.target.value)} />
        <button type="submit">Create Alert</button>
      </form>

      <table>
        <thead>
          <tr><th>Symbol</th><th>Current</th><th>Condition</th><th>Status</th><th></th></tr>
        </thead>
        <tbody>
          {alerts.map((a) => {
            const stock = stocks.find((s) => s.stock_id === a.stock_id);
            const hit = isTriggered(a, stocks);
            return (
              <tr key={a.alert_id} className={hit ? 'hit' : ''}>
                <td>{stock.symbol}</td>
                <td>${stock.current_price}</td>
                <td>{a.direction} ${a.target_price}</td>
                <td>{hit ? '🔔 Triggered!' : 'Waiting'}</td>
                <td>
                  <button onClick={() => handleEdit(a)}>Edit</button>
                  <button className="danger" onClick={() => handleDelete(a.alert_id)}>Delete</button>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
