// Every request from React to the Express backend lives in this file

const API = 'http://localhost:5001/api';
export const USER_ID = 1; // the signed-in user (no login page yet)

// Sends a request and returns the JSON the backend sends back
async function request(path, method = 'GET', body) {
  const res = await fetch(API + path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!res.ok) throw new Error((await res.json()).error || 'Request failed');
  return res.json();
}

// ----- Get information from the backend -----
export const getStocks = (search = '') => request(`/stocks?search=${encodeURIComponent(search)}`);
export const getWatchlist = () => request(`/watchlist/${USER_ID}`);
export const getAlerts = () => request(`/alerts/${USER_ID}`);
export const getHistory = (symbol) => request(`/stocks/${symbol}/history`);

// ----- Send information to the backend (saved in MySQL) -----
export const refreshPrices = () => request('/stocks/refresh', 'POST');
export const addToWatchlist = (stock_id) =>
  request('/watchlist', 'POST', { user_id: USER_ID, stock_id });
export const removeFromWatchlist = (watchlist_id) =>
  request(`/watchlist/${watchlist_id}`, 'DELETE');
export const createAlert = (stock_id, target_price, direction) =>
  request('/alerts', 'POST', { user_id: USER_ID, stock_id, target_price, direction });
export const updateAlert = (alert_id, target_price) =>
  request(`/alerts/${alert_id}`, 'PUT', { target_price });
export const deleteAlert = (alert_id) => request(`/alerts/${alert_id}`, 'DELETE');
