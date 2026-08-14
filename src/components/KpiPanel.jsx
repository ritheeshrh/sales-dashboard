import { fmtMoney } from '../utils/data';

export default function KpiPanel({ filtered }) {
  const total = filtered.reduce((s, r) => s + r.amount, 0);
  const orders = filtered.length;
  const aov = orders ? total / orders : 0;
  const byCat = {};
  filtered.forEach((r) => (byCat[r.category] = (byCat[r.category] || 0) + r.amount));
  const top = Object.entries(byCat).sort((a, b) => b[1] - a[1])[0];

  return (
    <div className="panel" id="kpiPanel" style={{ padding: 0 }}>
      <div className="kpi-grid">
        <div className="kpi-card">
          <div className="kpi-label">Total Revenue</div>
          <div className="kpi-value">{fmtMoney(total)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Total Orders</div>
          <div className="kpi-value">{orders.toLocaleString()}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Avg Order Value</div>
          <div className="kpi-value">{fmtMoney(aov)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">Top Category</div>
          <div className="kpi-value" style={{ fontSize: 19 }}>
            {top ? top[0] : '—'}
          </div>
        </div>
      </div>
    </div>
  );
}
