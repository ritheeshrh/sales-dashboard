import { useRef, useState } from 'react';
import Papa from 'papaparse';
import { generateSample } from '../utils/data';

export default function UploadPanel({ onLoadRows }) {
  const fileInputRef = useRef(null);
  const [dragActive, setDragActive] = useState(false);
  const [status, setStatus] = useState({ text: '', kind: '' });

  function handleFile(file) {
    if (!file.name.toLowerCase().endsWith('.csv') && file.type !== 'text/csv') {
      setStatus({ text: 'Please upload a .csv file.', kind: 'err' });
      return;
    }
    setStatus({ text: 'Parsing ' + file.name + ' …', kind: '' });
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      dynamicTyping: false,
      complete: function (res) {
        if (!res.data.length) {
          setStatus({ text: 'No rows found in file.', kind: 'err' });
          return;
        }
        const cols = onLoadRows(res.data, res.meta.fields);
        setStatus({
          text:
            'Loaded ' +
            res.data.length +
            ' rows from ' +
            file.name +
            '  (mapped: date→' +
            (cols.date || '—') +
            ', category→' +
            (cols.category || '—') +
            ', region→' +
            (cols.region || '—') +
            ', amount→' +
            (cols.amount || '—') +
            ')',
          kind: 'ok',
        });
      },
      error: function (err) {
        setStatus({ text: 'Parse error: ' + err.message, kind: 'err' });
      },
    });
  }

  function handleSample() {
    const data = generateSample();
    onLoadRows(data, Object.keys(data[0]));
    setStatus({ text: 'Loaded sample dataset (' + data.length + ' rows).', kind: 'ok' });
  }

  return (
    <div className="panel" id="uploadPanel">
      <p className="panel-label">01 — Ingest</p>
      <div className="upload-row">
        <div
          className={'dropzone' + (dragActive ? ' drag' : '')}
          onClick={() => fileInputRef.current.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragActive(true);
          }}
          onDragLeave={() => setDragActive(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragActive(false);
            if (e.dataTransfer.files.length) handleFile(e.dataTransfer.files[0]);
          }}
        >
          <h3>Drop a CSV file here</h3>
          <p>or click to browse &nbsp;·&nbsp; expects columns like date, category, region, amount</p>
          <input
            type="file"
            accept=".csv,text/csv"
            ref={fileInputRef}
            onChange={(e) => {
              if (e.target.files.length) handleFile(e.target.files[0]);
            }}
          />
        </div>
        <div className="sample-box">
          <p>No file handy? Load a generated sample dataset to explore the dashboard.</p>
          <button className="ghost" onClick={handleSample}>
            Load sample data
          </button>
        </div>
      </div>
      <div className={'status-line' + (status.kind ? ' ' + status.kind : '')}>{status.text}</div>
    </div>
  );
}
