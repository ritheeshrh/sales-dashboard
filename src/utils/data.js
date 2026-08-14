// ---------- Column detection ----------
export function detectColumns(headers) {
  const lower = headers.map((h) => h.toLowerCase().trim());
  const find = (cands) => {
    for (const c of cands) {
      const idx = lower.findIndex((h) => h === c);
      if (idx > -1) return headers[idx];
    }
    for (const c of cands) {
      const idx = lower.findIndex((h) => h.includes(c));
      if (idx > -1) return headers[idx];
    }
    return null;
  };
  return {
    date: find(['date', 'order date', 'transaction date', 'created at', 'timestamp']),
    category: find(['category', 'product category', 'product', 'item', 'segment']),
    region: find(['region', 'state', 'country', 'location', 'market']),
    amount: find(['amount', 'revenue', 'sales', 'total', 'price', 'order value', 'net sales']),
  };
}

export function parseAmount(v) {
  if (typeof v === 'number') return v;
  if (!v) return 0;
  const n = parseFloat(String(v).replace(/[^0-9.-]/g, ''));
  return isNaN(n) ? 0 : n;
}

export function normalizeRows(data, headers) {
  const cols = detectColumns(headers);
  const rows = data.map((r, i) => {
    let d = cols.date ? r[cols.date] : null;
    let dateObj = d ? new Date(d) : null;
    if (dateObj && isNaN(dateObj.getTime())) dateObj = null;
    return {
      _id: i,
      date: dateObj,
      dateStr: dateObj ? dateObj.toISOString().slice(0, 10) : d || '',
      category: cols.category ? r[cols.category] ?? 'Uncategorized' : 'Uncategorized',
      region: cols.region ? r[cols.region] ?? 'Unspecified' : 'Unspecified',
      amount: cols.amount ? parseAmount(r[cols.amount]) : 0,
      raw: r,
    };
  });
  return { rows, cols };
}

// ---------- Sample data ----------
export function generateSample() {
  const categories = ['Electronics', 'Apparel', 'Home & Garden', 'Sporting Goods', 'Beauty'];
  const regions = ['North', 'South', 'East', 'West', 'Central'];
  const rows = [];
  const start = new Date('2025-01-01');
  for (let i = 0; i < 420; i++) {
    const d = new Date(start.getTime() + Math.floor(Math.random() * 210) * 86400000);
    const cat = categories[Math.floor(Math.random() * categories.length)];
    const reg = regions[Math.floor(Math.random() * regions.length)];
    const base = { Electronics: 220, Apparel: 70, 'Home & Garden': 110, 'Sporting Goods': 90, Beauty: 55 }[cat];
    const amount = Math.round((base + (Math.random() - 0.3) * base * 1.4) * 100) / 100;
    rows.push({
      'Order Date': d.toISOString().slice(0, 10),
      'Product Category': cat,
      Region: reg,
      Revenue: Math.max(8, amount),
    });
  }
  return rows;
}

// ---------- Formatting ----------
export function fmtMoney(n) {
  return '₹' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

// jsPDF's core fonts don't include the ₹ glyph reliably, so PDF export uses "Rs."
export function fmtMoneyPDF(n) {
  return 'Rs. ' + n.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export const COLORS = ['#2F5D45', '#B8862B', '#A13D2B', '#5B6B60', '#7A9E8B', '#D3AE63', '#6B4A3E', '#3E6B6B'];
