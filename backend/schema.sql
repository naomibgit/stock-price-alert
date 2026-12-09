-- Stock Price Alert database
-- 5 related tables: users, stocks, watchlist, alerts, price_history

DROP DATABASE IF EXISTS stock_alert;
CREATE DATABASE stock_alert;
USE stock_alert;

-- 1. Users of the website
CREATE TABLE users (
  user_id INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(50) NOT NULL,
  email VARCHAR(100) NOT NULL UNIQUE
);

-- 2. Stocks we track
CREATE TABLE stocks (
  stock_id INT AUTO_INCREMENT PRIMARY KEY,
  symbol VARCHAR(10) NOT NULL UNIQUE,
  company_name VARCHAR(100) NOT NULL,
  current_price DECIMAL(10,2) NOT NULL
);

-- 3. Watchlist: which user watches which stock (links users + stocks)
CREATE TABLE watchlist (
  watchlist_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  stock_id INT NOT NULL,
  FOREIGN KEY (user_id) REFERENCES users(user_id),
  FOREIGN KEY (stock_id) REFERENCES stocks(stock_id)
);

-- 4. Alerts: a user's target price for a stock (links users + stocks)
CREATE TABLE alerts (
  alert_id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  stock_id INT NOT NULL,
  target_price DECIMAL(10,2) NOT NULL,
  direction ENUM('above', 'below') NOT NULL,
  triggered BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (user_id) REFERENCES users(user_id),
  FOREIGN KEY (stock_id) REFERENCES stocks(stock_id)
);

-- 5. Daily price history for the charts (one candle per stock per day)
CREATE TABLE price_history (
  history_id INT AUTO_INCREMENT PRIMARY KEY,
  stock_id INT NOT NULL,
  day DATE NOT NULL,
  open DECIMAL(10,2) NOT NULL,
  high DECIMAL(10,2) NOT NULL,
  low DECIMAL(10,2) NOT NULL,
  close DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (stock_id) REFERENCES stocks(stock_id)
);
-- (server.js fills in 60 days of history the first time it starts)

-- Sample data
INSERT INTO users (username, email) VALUES
  ('alex', 'alex@example.com'),
  ('jordan', 'jordan@example.com');

INSERT INTO stocks (symbol, company_name, current_price) VALUES
  ('AAPL', 'Apple Inc.', 195.50),
  ('MSFT', 'Microsoft Corp.', 420.10),
  ('TSLA', 'Tesla Inc.', 245.75),
  ('AMZN', 'Amazon.com Inc.', 185.30),
  ('NVDA', 'NVIDIA Corp.', 130.20);

INSERT INTO watchlist (user_id, stock_id) VALUES (1, 1), (1, 3), (2, 2);

INSERT INTO alerts (user_id, stock_id, target_price, direction) VALUES
  (1, 1, 200.00, 'above'),
  (1, 3, 230.00, 'below');
