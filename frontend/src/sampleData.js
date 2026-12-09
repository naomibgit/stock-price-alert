// Temporary sample data (Milestone 4 will replace this with the backend API)

export const sampleStocks = [
  { stock_id: 1, symbol: 'AAPL', company_name: 'Apple Inc.', current_price: 195.5 },
  { stock_id: 2, symbol: 'MSFT', company_name: 'Microsoft Corp.', current_price: 420.1 },
  { stock_id: 3, symbol: 'TSLA', company_name: 'Tesla Inc.', current_price: 245.75 },
  { stock_id: 4, symbol: 'AMZN', company_name: 'Amazon.com Inc.', current_price: 185.3 },
  { stock_id: 5, symbol: 'NVDA', company_name: 'NVIDIA Corp.', current_price: 130.2 },
];

export const sampleWatchlist = [1, 3]; // stock_ids the user is watching

export const sampleAlerts = [
  { alert_id: 1, stock_id: 1, target_price: 200, direction: 'above' },
  { alert_id: 2, stock_id: 3, target_price: 230, direction: 'below' },
];
