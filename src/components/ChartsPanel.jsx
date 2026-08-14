import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import Chart from 'chart.js/auto';
import { COLORS } from '../utils/data';

const baseFont = { family: "'JetBrains Mono', monospace", size: 11 };

const ChartsPanel = forwardRef(function ChartsPanel({ filtered }, ref) {
  const trendCanvas = useRef(null);
  const categoryCanvas = useRef(null);
  const regionCanvas = useRef(null);
  const charts = useRef({});

  useImperativeHandle(ref, () => charts.current, []);

  useEffect(() => {
    // Trend: revenue by day (or by raw dateStr if no valid date)
    const trendMap = {};
    filtered.forEach((r) => {
      const key = r.date ? r.date.toISOString().slice(0, 10) : r.dateStr || 'Unknown';
      trendMap[key] = (trendMap[key] || 0) + r.amount;
    });
    const trendKeys = Object.keys(trendMap).sort();

    const catMap = {};
    filtered.forEach((r) => (catMap[r.category] = (catMap[r.category] || 0) + r.amount));
    const catKeys = Object.keys(catMap).sort((a, b) => catMap[b] - catMap[a]);

    const regMap = {};
    filtered.forEach((r) => (regMap[r.region] = (regMap[r.region] || 0) + r.amount));
    const regKeys = Object.keys(regMap).sort((a, b) => regMap[b] - regMap[a]);

    if (charts.current.trend) charts.current.trend.destroy();
    charts.current.trend = new Chart(trendCanvas.current, {
      type: 'line',
      data: {
        labels: trendKeys,
        datasets: [
          {
            label: 'Revenue',
            data: trendKeys.map((k) => trendMap[k]),
            borderColor: '#2F5D45',
            backgroundColor: 'rgba(47,93,69,0.12)',
            fill: true,
            tension: 0.25,
            pointRadius: 0,
            borderWidth: 2,
          },
        ],
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { font: baseFont, maxTicksLimit: 10 }, grid: { color: '#C9C2AC' } },
          y: { ticks: { font: baseFont, callback: (v) => '₹' + v.toLocaleString('en-IN') }, grid: { color: '#C9C2AC' } },
        },
      },
    });

    if (charts.current.category) charts.current.category.destroy();
    charts.current.category = new Chart(categoryCanvas.current, {
      type: 'bar',
      data: {
        labels: catKeys,
        datasets: [
          {
            label: 'Revenue',
            data: catKeys.map((k) => catMap[k]),
            backgroundColor: catKeys.map((_, i) => COLORS[i % COLORS.length]),
          },
        ],
      },
      options: {
        responsive: true,
        plugins: { legend: { display: false } },
        scales: {
          x: { ticks: { font: baseFont }, grid: { display: false } },
          y: { ticks: { font: baseFont, callback: (v) => '₹' + v.toLocaleString('en-IN') }, grid: { color: '#C9C2AC' } },
        },
      },
    });

    if (charts.current.region) charts.current.region.destroy();
    charts.current.region = new Chart(regionCanvas.current, {
      type: 'doughnut',
      data: {
        labels: regKeys,
        datasets: [
          {
            data: regKeys.map((k) => regMap[k]),
            backgroundColor: regKeys.map((_, i) => COLORS[i % COLORS.length]),
            borderColor: '#F8F5EC',
            borderWidth: 2,
          },
        ],
      },
      options: { responsive: true, plugins: { legend: { position: 'bottom', labels: { font: baseFont, boxWidth: 12 } } } },
    });

    return () => {
      // charts get destroyed/replaced on next render; final cleanup on unmount
    };
  }, [filtered]);

  useEffect(() => {
    return () => {
      Object.values(charts.current).forEach((c) => c && c.destroy());
    };
  }, []);

  return (
    <div className="chart-grid" id="chartGrid">
      <div className="panel full">
        <p className="panel-label">03 — Revenue Trend</p>
        <canvas ref={trendCanvas}></canvas>
      </div>
      <div className="panel">
        <p className="panel-label">Revenue by Category</p>
        <canvas ref={categoryCanvas}></canvas>
      </div>
      <div className="panel">
        <p className="panel-label">Revenue by Region</p>
        <canvas ref={regionCanvas}></canvas>
      </div>
    </div>
  );
});

export default ChartsPanel;
