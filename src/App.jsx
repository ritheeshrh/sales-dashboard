import { useMemo, useRef, useState } from 'react';
import Masthead from './components/Masthead';
import UploadPanel from './components/UploadPanel';
import FilterPanel from './components/FilterPanel';
import KpiPanel from './components/KpiPanel';
import ChartsPanel from './components/ChartsPanel';
import TablePanel from './components/TablePanel';
import { normalizeRows } from './utils/data';
import { exportCsv, exportPdf } from './utils/exports';

export default function App() {
  const [rawRows, setRawRows] = useState([]);
  const [activeCategories, setActiveCategories] = useState(new Set());
  const [activeRegions, setActiveRegions] = useState(new Set());
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const chartsRef = useRef({});

  const categories = useMemo(() => [...new Set(rawRows.map((r) => r.category))].sort(), [rawRows]);
  const regions = useMemo(() => [...new Set(rawRows.map((r) => r.region))].sort(), [rawRows]);

  function resetFiltersFromRows(rows) {
    setActiveCategories(new Set([...new Set(rows.map((r) => r.category))]));
    setActiveRegions(new Set([...new Set(rows.map((r) => r.region))]));
    const dates = rows.map((r) => r.date).filter(Boolean);
    if (dates.length) {
      const min = new Date(Math.min(...dates));
      const max = new Date(Math.max(...dates));
      setDateFrom(min.toISOString().slice(0, 10));
      setDateTo(max.toISOString().slice(0, 10));
    } else {
      setDateFrom('');
      setDateTo('');
    }
  }

  function handleLoadRows(data, headers) {
    const { rows, cols } = normalizeRows(data, headers);
    setRawRows(rows);
    resetFiltersFromRows(rows);
    return cols;
  }

  const filtered = useMemo(() => {
    const from = dateFrom ? new Date(dateFrom) : null;
    const to = dateTo ? new Date(dateTo) : null;
    if (to) to.setHours(23, 59, 59, 999);

    return rawRows.filter((r) => {
      if (from && r.date && r.date < from) return false;
      if (to && r.date && r.date > to) return false;
      if (!activeCategories.has(r.category)) return false;
      if (!activeRegions.has(r.region)) return false;
      return true;
    });
  }, [rawRows, dateFrom, dateTo, activeCategories, activeRegions]);

  function toggleCategory(c) {
    setActiveCategories((prev) => {
      const next = new Set(prev);
      next.has(c) ? next.delete(c) : next.add(c);
      return next;
    });
  }

  function toggleRegion(r) {
    setActiveRegions((prev) => {
      const next = new Set(prev);
      next.has(r) ? next.delete(r) : next.add(r);
      return next;
    });
  }

  const hasData = rawRows.length > 0;

  return (
    <div className="wrap">
      <Masthead status={hasData ? 'LOADED' : 'AWAITING DATA'} rowCount={rawRows.length} />

      <UploadPanel onLoadRows={handleLoadRows} />

      {hasData && (
        <>
          <FilterPanel
            categories={categories}
            regions={regions}
            activeCategories={activeCategories}
            activeRegions={activeRegions}
            dateFrom={dateFrom}
            dateTo={dateTo}
            matchCount={filtered.length}
            totalCount={rawRows.length}
            onToggleCategory={toggleCategory}
            onToggleRegion={toggleRegion}
            onDateFromChange={setDateFrom}
            onDateToChange={setDateTo}
            onReset={() => resetFiltersFromRows(rawRows)}
          />

          <KpiPanel filtered={filtered} />

          <ChartsPanel ref={chartsRef} filtered={filtered} />

          <TablePanel
            filtered={filtered}
            onExportCsv={exportCsv}
            onExportPdf={(rows) => exportPdf(rows, chartsRef.current)}
          />
        </>
      )}

      {!hasData && (
        <div className="panel" id="emptyPanel">
          <div className="empty-state">
            <b>No data yet</b>
            Upload a CSV above, or load the sample dataset to see the dashboard in action.
          </div>
        </div>
      )}

      <footer>Sales &amp; Analytics Dashboard — built with React, Vite &amp; Chart.js</footer>
    </div>
  );
}
