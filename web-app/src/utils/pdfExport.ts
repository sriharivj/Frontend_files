import { jsPDF } from 'jspdf';
import type { HistoryItem } from '../types/fir';

export function exportUnderstandingPdf(params: {
  title: string;
  firNumber: string;
  policeStation: string;
  caseType: string;
  accusedName: string;
  riskLevel: string;
  ipcSections: string;
  content: string;
}) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 48;
  const maxWidth = doc.internal.pageSize.getWidth() - margin * 2;
  let y = 56;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(63, 81, 181); // #3F51B5
  doc.text('FIR Clarity — Report', margin, y);
  y += 24;

  doc.setFontSize(13);
  doc.setTextColor(15, 23, 42);
  doc.text(params.title, margin, y);
  y += 20;

  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, doc.internal.pageSize.getWidth() - margin, y);
  y += 20;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10.5);
  doc.setTextColor(51, 65, 85);

  const metaLines = [
    `FIR Number: ${params.firNumber || 'N/A'}`,
    `Police Station: ${params.policeStation || 'N/A'}`,
    `Case Type: ${params.caseType || 'N/A'}`,
    `Accused: ${params.accusedName || 'N/A'}`,
    `Risk Level: ${params.riskLevel || 'N/A'}`,
    `IPC Sections: ${params.ipcSections || 'N/A'}`,
  ];

  for (const line of metaLines) {
    doc.text(line, margin, y);
    y += 16;
  }

  y += 10;
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);

  const wrapped = doc.splitTextToSize(params.content, maxWidth);
  for (const line of wrapped) {
    if (y > doc.internal.pageSize.getHeight() - 60) {
      doc.addPage();
      y = 56;
    }
    doc.text(line, margin, y);
    y += 16;
  }

  const safeName = (params.firNumber || 'FIR_Report').replace(/[^a-zA-Z0-9_-]/g, '_');
  doc.save(`FIR_Clarity_${safeName}.pdf`);
}

export function exportHistoryItemPdf(item: HistoryItem) {
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 48;
  let y = 56;

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(18);
  doc.setTextColor(63, 81, 181);
  doc.text('FIR Clarity — Case History Summary', margin, y);
  y += 28;

  doc.setDrawColor(226, 232, 240);
  doc.line(margin, y, doc.internal.pageSize.getWidth() - margin, y);
  y += 24;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(11);
  doc.setTextColor(15, 23, 42);

  const rows = [
    `Record ID: #${item.id}`,
    `FIR / File Name: ${item.fir_number || item.file_name || 'N/A'}`,
    `Police Station: ${item.police_station || 'N/A'}`,
    `Case Type: ${item.case_type || 'N/A'}`,
    `Accused Name: ${item.accused_name || 'N/A'}`,
    `IPC Sections: ${item.ipc_sections || 'N/A'}`,
    `Risk Level: ${item.risk_level || 'N/A'}`,
    `Status: ${item.status || 'Completed'}`,
    `Date: ${item.uploaded_date || item.created_at || 'N/A'}`,
  ];

  for (const row of rows) {
    doc.text(row, margin, y);
    y += 20;
  }

  doc.save(`FIR_History_${item.id}.pdf`);
}
