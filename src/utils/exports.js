import { jsPDF } from 'jspdf';
import { fmtMoneyPDF } from './data';

export function exportCsv(filtered) {
  if (!filtered.length) return;
  const header = ['Date', 'Category', 'Region', 'Amount'];
  const lines = [header.join(',')];
  filtered.forEach((r) => {
    lines.push([r.dateStr, `"${r.category}"`, `"${r.region}"`, r.amount].join(','));
  });
  const blob = new Blob([lines.join('\n')], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'filtered_sales_data.csv';
  a.click();
  URL.revokeObjectURL(url);
}

export function exportPdf(filtered, charts) {
  if (!filtered.length) return;
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 40;
  let y = margin;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.text('Sales & Analytics Report', margin, y);
  y += 18;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.setTextColor(90);
  doc.text('Generated ' + new Date().toLocaleString(), margin, y);
  y += 24;
  doc.setTextColor(20);

  const total = filtered.reduce((s, r) => s + r.amount, 0);
  const orders = filtered.length;
  const aov = orders ? total / orders : 0;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Summary', margin, y);
  y += 16;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  [
    ['Total Revenue', fmtMoneyPDF(total)],
    ['Total Orders', String(orders)],
    ['Average Order Value', fmtMoneyPDF(aov)],
  ].forEach(([k, v]) => {
    doc.text(k + ':', margin, y);
    doc.text(v, margin + 160, y);
    y += 15;
  });
  y += 10;

  ['trend', 'category', 'region'].forEach((key) => {
    const chart = charts[key];
    if (!chart) return;
    const img = chart.toBase64Image();
    const titles = { trend: 'Revenue Trend', category: 'Revenue by Category', region: 'Revenue by Region' };
    if (y > 620) {
      doc.addPage();
      y = margin;
    }
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(11);
    doc.text(titles[key], margin, y);
    y += 8;
    const w = 500,
      h = 190;
    doc.addImage(img, 'PNG', margin, y, w, h);
    y += h + 24;
  });

  doc.addPage();
  y = margin;
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(12);
  doc.text('Transaction Ledger (filtered)', margin, y);
  y += 18;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.text('Date', margin, y);
  doc.text('Category', margin + 90, y);
  doc.text('Region', margin + 240, y);
  doc.text('Amount', margin + 380, y);
  y += 6;
  doc.setLineWidth(0.5);
  doc.line(margin, y, 555, y);
  y += 12;

  filtered.slice(0, 600).forEach((r) => {
    if (y > 770) {
      doc.addPage();
      y = margin;
    }
    doc.text(String(r.dateStr || '—'), margin, y);
    doc.text(String(r.category).slice(0, 22), margin + 90, y);
    doc.text(String(r.region).slice(0, 18), margin + 240, y);
    doc.text(fmtMoneyPDF(r.amount), margin + 380, y);
    y += 13;
  });

  doc.save('sales_report.pdf');
}
