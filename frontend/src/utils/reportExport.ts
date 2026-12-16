import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

export interface ExportTableSection {
  title: string;
  headers: string[];
  rows: Array<Array<string | number>>;
}

export interface ExportReportPayload {
  fileName: string;
  reportTitle: string;
  filterSummary: string;
  kpis: Array<{ label: string; value: string | number }>;
  sections: ExportTableSection[];
}

export function exportReportCsv(payload: ExportReportPayload): void {
  const lines: string[] = [];
  const escape = (cell: string | number) => {
    const s = String(cell ?? '');
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };

  lines.push(escape(payload.reportTitle));
  lines.push(escape(`Filters: ${payload.filterSummary}`));
  lines.push('');
  lines.push('KPI,Value');
  for (const k of payload.kpis) {
    lines.push(`${escape(k.label)},${escape(k.value)}`);
  }

  for (const sec of payload.sections) {
    lines.push('');
    lines.push(escape(sec.title));
    lines.push(sec.headers.map(escape).join(','));
    for (const row of sec.rows) {
      lines.push(row.map(escape).join(','));
    }
  }

  const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${payload.fileName}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

export function exportReportExcel(payload: ExportReportPayload): void {
  const wb = XLSX.utils.book_new();

  const summaryRows: Array<Array<string | number>> = [
    [payload.reportTitle],
    [`Filters: ${payload.filterSummary}`],
    [],
    ['KPI', 'Value'],
    ...payload.kpis.map((k) => [k.label, k.value]),
  ];
  const summarySheet = XLSX.utils.aoa_to_sheet(summaryRows);
  XLSX.utils.book_append_sheet(wb, summarySheet, 'Summary');

  const usedNames = new Set<string>(['Summary']);
  for (const sec of payload.sections) {
    const base = sec.title.replace(/[\\/*?:[\]]/g, '').slice(0, 28) || 'Sheet';
    let sheetName = base;
    let idx = 2;
    while (usedNames.has(sheetName)) {
      sheetName = `${base.slice(0, 25)}_${idx++}`;
    }
    usedNames.add(sheetName);
    const ws = XLSX.utils.aoa_to_sheet([sec.headers, ...sec.rows]);
    XLSX.utils.book_append_sheet(wb, ws, sheetName);
  }

  XLSX.writeFile(wb, `${payload.fileName}.xlsx`);
}

export function exportReportPdf(payload: ExportReportPayload): void {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  doc.setFontSize(16);
  doc.text(payload.reportTitle, 40, 42);
  doc.setFontSize(9);
  doc.setTextColor(100);
  doc.text(`Filters: ${payload.filterSummary}`, 40, 58, { maxWidth: 515 });
  doc.text(`Generated: ${new Date().toLocaleString('en-IN')}`, 40, 72);

  let startY = 88;
  if (payload.kpis.length > 0) {
    autoTable(doc, {
      startY,
      head: [['Metric', 'Value']],
      body: payload.kpis.map((k) => [k.label, String(k.value)]),
      styles: { fontSize: 9 },
      headStyles: { fillColor: [255, 90, 31] },
      margin: { left: 40, right: 40 },
    });
    startY =
      (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable
        ?.finalY ?? startY + 24;
    startY += 18;
  }

  for (const sec of payload.sections) {
    if (startY > 740) {
      doc.addPage();
      startY = 42;
    }
    doc.setFontSize(11);
    doc.setTextColor(20);
    doc.text(sec.title, 40, startY);
    autoTable(doc, {
      startY: startY + 6,
      head: [sec.headers],
      body:
        sec.rows.length > 0
          ? sec.rows.map((r) => r.map(String))
          : [['No records for selected filters']],
      styles: { fontSize: 8 },
      headStyles: { fillColor: [24, 25, 30] },
      margin: { left: 40, right: 40 },
    });
    startY =
      (doc as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable
        ?.finalY ?? startY + 40;
    startY += 18;
  }

  doc.save(`${payload.fileName}.pdf`);
}
