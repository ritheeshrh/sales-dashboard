export default function Masthead({ status, rowCount }) {
  return (
    <div className="masthead">
      <p className="eyebrow">Ledger No. 001 &nbsp;·&nbsp; Fiscal Analysis</p>
      <h1 className="title">Sales &amp; Analytics Dashboard</h1>
      <p className="sub">
        Upload a CSV of transactions to reconcile revenue, filter by category, region, and date, and export a
        filtered ledger or summary report.
      </p>
      <div className="masthead-right">
        STATUS: <span>{status}</span>
        <br />
        ROWS LOADED: <span>{rowCount}</span>
      </div>
    </div>
  );
}
