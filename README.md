# Sales & Analytics Dashboard (React + Vite)

A CSV-driven sales analytics dashboard: upload transactions, filter by date/category/region, view KPIs and charts, and export a filtered CSV or a PDF report.

## Stack
- React 19 + Vite
- Chart.js (via `chart.js/auto`) for the trend, category, and region charts
- PapaParse for CSV parsing
- jsPDF for the PDF report export

## Getting started

```bash
npm install
npm run dev       # starts a local dev server
npm run build      # production build into dist/
npm run preview    # preview the production build
```

## Project structure

```
src/
  App.jsx                 top-level state (rows, filters) and layout
  main.jsx                React entry point
  styles.css               the original ledger-style stylesheet
  components/
    Masthead.jsx
    UploadPanel.jsx        dropzone + sample data loader
    FilterPanel.jsx        date range + category/region chips
    KpiPanel.jsx
    ChartsPanel.jsx        wraps Chart.js in a React component (forwardRef so
                            the chart instances can be reused for PDF export)
    TablePanel.jsx         sortable, searchable transaction table
  utils/
    data.js                CSV column detection, normalization, sample data, formatting
    exports.js              CSV export + PDF report generation
```
