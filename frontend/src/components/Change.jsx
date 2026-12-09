// Shows how much a stock moved today: green if up, red if down
export default function Change({ stock }) {
  if (!stock.open_price) return <span className="muted">—</span>;

  const change = stock.current_price - stock.open_price;
  const percent = (change / stock.open_price) * 100;

  return (
    <span className={change >= 0 ? 'up' : 'down'}>
      {change >= 0 ? '+' : ''}{percent.toFixed(2)}%
    </span>
  );
}
