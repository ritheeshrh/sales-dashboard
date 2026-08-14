import { useMemo, useState } from 'react';
import { fmtMoney } from '../utils/data';

const COLS = [
  { key: 'dateStr', sortKey: 'date', label: 'Date' },
  { key: 'category', sortKey: 'category', label: 'Category' },
  { key: 'region', sortKey: 'region', label: 'Region' },
  { key: 'amount', sortKey: 'amount', label: 'Amount' },
];

export default function TablePanel({ filtered, onExportCsv, onExportPdf }) {
  const [search, setSearch] = useState('');
  const [sortState, setSortState] = useState({ key: null, dir: 1 });

  const rows = useMemo(() => {
    let out = filtered;
    const s = search.toLowerCase();
    if (s) {
      out = out.filter((r) => (r.dateStr + r.category + r.region + r.amount).toLowerCase().includes(s));
    }
    if (sortState.key) {
      out = [...out].sort((a, b) => {
        let av = a[sortState.key],
          bv = b[sortState.key];
        if (sortState.key === 'date') {
          av = a.date ? a.date.getTime() : 0;
          bv = b.date ? b.date.getTime() : 0;
        }
        if (av < bv) return -1 * sortState.dir;
        if (av > bv) return 1 * sortState.dir;
        return 0;
      });
    }
    return out;
  }, [filtered, search, sortState]);

  function handleSort(sortKey) {
    setSortState((prev) => ({
      key: sortKey,
      dir: prev.key === sortKey ? -prev.dir : 1,
    }));
  }

  const display = rows.slice(0, 300);

  return (
    <div className="panel" id="tablePanel">
      <p className="panel-label">04 — Transaction Ledger</p>
      <div className="table-toolbar">
        <input
          type="text"
          placeholder="Search rows…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <div className="export-row">
          <span className="row-count">
            {rows.length} rows{rows.length > 300 ? ' (showing first 300)' : ''}
          </span>
          <button className="ghost small" onClick={() => onExportCsv(filtered)}>
            Export CSV
          </button>
          <button className="small" onClick={() => onExportPdf(filtered)}>
            Export PDF report
          </button>
        </div>
      </div>
      <div className="table-scroll">
        <table>
          <thead>
            <tr>
              {COLS.map((c) => (
                <th key={c.key} onClick={() => handleSort(c.sortKey)}>
                  {c.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {display.map((r) => (
              <tr key={r._id}>
                <td>{r.dateStr || '—'}</td>
                <td>{r.category}</td>
                <td>{r.region}</td>
                <td className="num">{fmtMoney(r.amount)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
