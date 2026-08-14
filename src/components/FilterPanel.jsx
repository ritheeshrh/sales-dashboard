export default function FilterPanel({
  categories,
  regions,
  activeCategories,
  activeRegions,
  dateFrom,
  dateTo,
  matchCount,
  totalCount,
  onToggleCategory,
  onToggleRegion,
  onDateFromChange,
  onDateToChange,
  onReset,
}) {
  return (
    <div className="panel" id="filterPanel">
      <p className="panel-label">
        02 — Filter{' '}
        <span style={{ fontWeight: 400, textTransform: 'none', letterSpacing: 0 }}>
          ({matchCount} of {totalCount} rows match)
        </span>
      </p>
      <div className="filter-grid">
        <div className="filter-block">
          <label>Date range</label>
          <div className="date-pair">
            <input type="date" value={dateFrom} onChange={(e) => onDateFromChange(e.target.value)} />
            <span>to</span>
            <input type="date" value={dateTo} onChange={(e) => onDateToChange(e.target.value)} />
          </div>
        </div>
        <div className="filter-block">
          <label>Category</label>
          <div className="chip-row">
            {categories.map((c) => (
              <div
                key={c}
                className={'chip' + (activeCategories.has(c) ? ' active' : '')}
                onClick={() => onToggleCategory(c)}
              >
                {c}
              </div>
            ))}
          </div>
        </div>
        <div className="filter-block">
          <label>Region</label>
          <div className="chip-row">
            {regions.map((r) => (
              <div
                key={r}
                className={'chip' + (activeRegions.has(r) ? ' active' : '')}
                onClick={() => onToggleRegion(r)}
              >
                {r}
              </div>
            ))}
          </div>
        </div>
      </div>
      <div className="filter-actions">
        <button className="ghost small" onClick={onReset}>
          Reset filters
        </button>
      </div>
    </div>
  );
}
