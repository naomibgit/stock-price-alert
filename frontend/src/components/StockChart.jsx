import { useEffect, useRef } from 'react';
import { createChart, CandlestickSeries } from 'lightweight-charts';
import { getHistory } from '../api';

// Candlestick chart for one stock, with a dashed line at each alert's target price
export default function StockChart({ symbol, alerts, refreshKey }) {
  const box = useRef(null);

  useEffect(() => {
    let active = true;

    // 1. Create an empty light chart inside the <div>
    const chart = createChart(box.current, {
      autoSize: true,
      layout: { background: { color: '#ffffff' }, textColor: '#131722' },
      grid: { vertLines: { color: '#f0f3fa' }, horzLines: { color: '#f0f3fa' } },
      rightPriceScale: { borderColor: '#e0e3eb' },
      timeScale: { borderColor: '#e0e3eb' },
    });
    const candles = chart.addSeries(CandlestickSeries, {
      upColor: '#26a69a', downColor: '#ef5350', borderVisible: false,
      wickUpColor: '#26a69a', wickDownColor: '#ef5350',
    });

    // 2. Get the price history from the backend (MySQL) and draw it
    getHistory(symbol).then((rows) => {
      if (!active) return;
      candles.setData(rows);
      chart.timeScale().fitContent();
    });

    // 3. Draw a dashed blue line for each alert on this stock
    alerts
      .filter((a) => a.symbol === symbol)
      .forEach((a) => candles.createPriceLine({
        price: a.target_price, color: '#2962ff', lineStyle: 2, title: `Alert ${a.direction}`,
      }));

    // 4. Remove this chart when the stock or the data changes
    return () => {
      active = false;
      chart.remove();
    };
  }, [symbol, alerts, refreshKey]);

  return <div ref={box} className="chart" />;
}
