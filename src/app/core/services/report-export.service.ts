import { Injectable } from '@angular/core';

type ReportRow = Record<string, unknown>;
export interface InvoicePdfData { type: 'Egg Sale' | 'Chicks Sale'; invoiceNumber: string; saleDate: string; farm: { name: string; address: string }; customer: { name: string; address: string; mobile: string }; details: Array<{ item: string; quantity: string; rate: string; amount: string }>; totalAmount: number; paymentMode: string; paymentStatus: string; }

@Injectable({ providedIn: 'root' })
export class ReportExportService {
  exportCsv(title: string, columns: string[], rows: ReportRow[]): void {
    const headers = columns.map((column) => this.label(column));
    const csv = [headers, ...rows.map((row) => columns.map((column) => this.csvValue(row[column])))]
      .map((line) => line.map((value) => `"${value.replaceAll('"', '""')}"`).join(','))
      .join('\r\n');
    this.download(new Blob([`\uFEFF${csv}`], { type: 'text/csv;charset=utf-8' }), title, 'csv');
  }

  async exportXlsx(title: string, columns: string[], rows: ReportRow[]): Promise<void> {
    const XLSX = await import('xlsx-js-style');
    const headers = columns.map((column) => this.label(column));
    const worksheet = XLSX.utils.aoa_to_sheet([
      [title],
      [`Generated: ${this.generatedAt()}`],
      [],
      headers,
      ...rows.map((row) => columns.map((column) => this.exportValue(row[column])))
    ]);
    worksheet['!merges'] = [{ s: { r: 0, c: 0 }, e: { r: 0, c: Math.max(columns.length - 1, 0) } }];
    worksheet['!freeze'] = { xSplit: 0, ySplit: 4 };
    worksheet['!cols'] = columns.map((column) => ({ wch: Math.min(Math.max(this.label(column).length + 2, 12), 30) }));
    const border = { top: { style: 'thin', color: { rgb: 'D9E7DC' } }, bottom: { style: 'thin', color: { rgb: 'D9E7DC' } }, left: { style: 'thin', color: { rgb: 'D9E7DC' } }, right: { style: 'thin', color: { rgb: 'D9E7DC' } } };
    worksheet['A1'].s = { fill: { fgColor: { rgb: '376B4E' } }, font: { bold: true, color: { rgb: 'FFFFFF' }, sz: 16 }, alignment: { vertical: 'center' } };
    worksheet['A2'].s = { font: { italic: true, color: { rgb: '5A6E62' } } };
    headers.forEach((_header, columnIndex) => {
      const cell = XLSX.utils.encode_cell({ r: 3, c: columnIndex });
      worksheet[cell].s = { fill: { fgColor: { rgb: '376B4E' } }, font: { bold: true, color: { rgb: 'FFFFFF' } }, alignment: { horizontal: 'center', vertical: 'center', wrapText: true }, border };
    });
    rows.forEach((_row, rowIndex) => columns.forEach((_column, columnIndex) => {
      const cell = XLSX.utils.encode_cell({ r: rowIndex + 4, c: columnIndex });
      worksheet[cell].s = { fill: { fgColor: { rgb: rowIndex % 2 ? 'F3F8F4' : 'FFFFFF' } }, border };
    }));
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Report');
    XLSX.writeFile(workbook, `${this.fileName(title)}.xlsx`);
  }

  async exportPdf(title: string, columns: string[], rows: ReportRow[]): Promise<void> {
    const { default: JsPDF } = await import('jspdf');
    const { default: autoTable } = await import('jspdf-autotable');
    const document = new JsPDF({ orientation: columns.length > 6 ? 'landscape' : 'portrait' });
    document.setFontSize(16);
    document.text(title, 14, 18);
    document.setFontSize(9);
    document.setTextColor(90, 110, 98);
    document.text(`Generated: ${this.generatedAt()} | Records: ${rows.length}`, 14, 25);
    autoTable(document, {
      startY: 31,
      head: [columns.map((column) => this.label(column))],
      body: rows.map((row) => columns.map((column) => this.csvValue(row[column]))),
      styles: { fontSize: columns.length > 8 ? 6 : 8, cellPadding: 2 },
      headStyles: { fillColor: [55, 107, 78] },
      alternateRowStyles: { fillColor: [245, 250, 246] },
      margin: { left: 14, right: 14 }
    });
    document.save(`${this.fileName(title)}.pdf`);
  }

  async exportInvoicePdf(invoice: InvoicePdfData): Promise<void> {
    const { default: JsPDF } = await import('jspdf');
    const { default: autoTable } = await import('jspdf-autotable');
    const document = new JsPDF({ unit: 'mm', format: 'a4' });
    const green: [number, number, number] = [55, 107, 78];
    document.setFillColor(...green);
    document.rect(0, 0, 210, 34, 'F');
    document.setTextColor(255, 255, 255);
    document.setFontSize(20);
    document.setFont('helvetica', 'bold');
    document.text(invoice.farm.name || 'Poultry Farm', 14, 14);
    document.setFontSize(9);
    document.setFont('helvetica', 'normal');
    document.text(invoice.farm.address || '', 14, 21, { maxWidth: 125 });
    document.setFontSize(16);
    document.setFont('helvetica', 'bold');
    document.text('INVOICE', 196, 14, { align: 'right' });
    document.setFontSize(9);
    document.setFont('helvetica', 'normal');
    document.text(invoice.type, 196, 21, { align: 'right' });
    document.setTextColor(32, 58, 42);
    document.setFontSize(10);
    document.setFont('helvetica', 'bold');
    document.text(`Invoice: ${invoice.invoiceNumber}`, 14, 46);
    document.setFont('helvetica', 'normal');
    document.text(`Date: ${invoice.saleDate}`, 14, 52);
    document.setFont('helvetica', 'bold');
    document.text('Bill To', 125, 46);
    document.setFont('helvetica', 'normal');
    document.text(invoice.customer.name, 125, 52);
    document.text(invoice.customer.address || 'Address not provided', 125, 58, { maxWidth: 70 });
    document.text(`Mobile: ${invoice.customer.mobile}`, 125, 64);
    autoTable(document, {
      startY: 76,
      head: [['Description', 'Quantity', 'Rate', 'Amount']],
      body: invoice.details.map((detail) => [detail.item, detail.quantity, detail.rate, detail.amount]),
      theme: 'grid',
      headStyles: { fillColor: green, textColor: [255, 255, 255], fontStyle: 'bold' },
      alternateRowStyles: { fillColor: [243, 248, 244] },
      styles: { fontSize: 10, cellPadding: 4, textColor: [32, 58, 42] },
      margin: { left: 14, right: 14 }
    });
    const finalY = (document as unknown as { lastAutoTable?: { finalY: number } }).lastAutoTable?.finalY ?? 100;
    document.setFont('helvetica', 'bold');
    document.setFontSize(12);
    document.text(`Total: ${invoice.totalAmount.toFixed(2)}`, 196, finalY + 16, { align: 'right' });
    document.setFont('helvetica', 'normal');
    document.setFontSize(9);
    document.text(`Payment mode: ${invoice.paymentMode}   Status: ${invoice.paymentStatus}`, 14, finalY + 16);
    document.setTextColor(90, 110, 98);
    document.text('Thank you for your business.', 14, 278);
    document.save(`${this.fileName(invoice.type)}-${invoice.invoiceNumber}.pdf`);
  }

  printInvoice(invoice: InvoicePdfData): void {
    const printWindow = window.open('', '_blank', 'width=820,height=900');
    if (!printWindow) return;
    const rows = invoice.details.map((detail) => `<tr><td>${this.escapeHtml(detail.item)}</td><td>${this.escapeHtml(detail.quantity)}</td><td>${this.escapeHtml(detail.rate)}</td><td>${this.escapeHtml(detail.amount)}</td></tr>`).join('');
    const address = this.escapeHtml(invoice.farm.address || '');
    const customerAddress = this.escapeHtml(invoice.customer.address || 'Address not provided');
    printWindow.document.write(`<!doctype html><html><head><title>${this.escapeHtml(invoice.invoiceNumber)}</title><style>
      *{box-sizing:border-box}body{margin:0;padding:32px;font-family:Arial,sans-serif;color:#203a2a;background:#fff}.invoice{max-width:760px;margin:0 auto;border:1px solid #dbe7dd}.header{background:#376b4e;color:#fff;padding:26px 30px;display:flex;justify-content:space-between}.farm{font-size:22px;font-weight:700}.address{font-size:12px;line-height:1.5;margin-top:8px;max-width:430px}.title{text-align:right;font-size:24px;font-weight:700}.subtitle{font-size:12px;font-weight:400;margin-top:8px}.meta{display:flex;justify-content:space-between;padding:24px 30px 16px;font-size:13px;line-height:1.7}.meta strong{display:block;font-size:11px;text-transform:uppercase;color:#6e8175;letter-spacing:.08em}.bill-to{text-align:right}.table{width:calc(100% - 60px);margin:0 30px;border-collapse:collapse;font-size:13px}.table th{background:#edf5ee;color:#376b4e;text-align:left;padding:12px}.table td{border-bottom:1px solid #e5ede7;padding:12px}.table th:nth-child(n+2),.table td:nth-child(n+2){text-align:right}.summary{display:flex;justify-content:space-between;align-items:end;padding:24px 30px}.payment{font-size:12px;line-height:1.7;color:#6e8175}.total{text-align:right;font-size:20px;font-weight:700}.footer{text-align:center;border-top:1px solid #e5ede7;padding:18px;color:#819087;font-size:12px}@media print{body{padding:0}.invoice{border:0}}
    </style></head><body><main class="invoice"><header class="header"><div><div class="farm">${this.escapeHtml(invoice.farm.name || 'Poultry Farm')}</div><div class="address">${address}</div></div><div class="title">INVOICE<div class="subtitle">${this.escapeHtml(invoice.type)}</div></div></header><section class="meta"><div><strong>Invoice</strong>${this.escapeHtml(invoice.invoiceNumber)}<br><strong>Date</strong>${this.escapeHtml(invoice.saleDate)}</div><div class="bill-to"><strong>Bill To</strong>${this.escapeHtml(invoice.customer.name)}<br>${customerAddress}<br>Mobile: ${this.escapeHtml(invoice.customer.mobile)}</div></section><table class="table"><thead><tr><th>Description</th><th>Quantity</th><th>Rate</th><th>Amount</th></tr></thead><tbody>${rows}</tbody></table><section class="summary"><div class="payment">Payment mode: ${this.escapeHtml(invoice.paymentMode)}<br>Payment status: ${this.escapeHtml(invoice.paymentStatus)}</div><div class="total">Total: ${invoice.totalAmount.toFixed(2)}</div></section><footer class="footer">Thank you for your business.</footer></main><script>window.addEventListener('load',()=>{window.focus();window.print();window.addEventListener('afterprint',()=>window.close())})</script></body></html>`);
    printWindow.document.close();
  }

  private escapeHtml(value: string): string { return value.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;').replaceAll('"', '&quot;').replaceAll("'", '&#039;'); }

  async exportDocx(title: string, columns: string[], rows: ReportRow[]): Promise<void> {
    const { Document, Packer, Paragraph, Table, TableCell, TableRow, TextRun } = await import('docx');
    const cell = (value: string, bold = false, shaded = false) => new TableCell({
      shading: shaded ? { fill: '376B4E' } : undefined,
      borders: { top: { style: 'single', size: 4, color: 'D9E7DC' }, bottom: { style: 'single', size: 4, color: 'D9E7DC' }, left: { style: 'single', size: 4, color: 'D9E7DC' }, right: { style: 'single', size: 4, color: 'D9E7DC' } },
      children: [new Paragraph({ children: [new TextRun({ text: value || '-', bold, color: shaded ? 'FFFFFF' : '294834' })] })]
    });
    const tableRows = [
      new TableRow({ children: columns.map((column) => cell(this.label(column), true, true)) }),
      ...rows.map((row, rowIndex) => new TableRow({ children: columns.map((column) => cell(this.csvValue(row[column]), false, rowIndex % 2 === 1)) }))
    ];
    const document = new Document({ sections: [{ children: [
      new Paragraph({ children: [new TextRun({ text: title, bold: true, size: 28 })] }),
      new Paragraph({ children: [new TextRun({ text: `Generated: ${this.generatedAt()} | Records: ${rows.length}`, size: 18, color: '5A6E62' })] }),
      new Table({ rows: tableRows })
    ] }] });
    const blob = await Packer.toBlob(document);
    this.download(blob, title, 'docx');
  }

  private csvValue(value: unknown): string {
    if (value === null || value === undefined) return '';
    return value instanceof Date ? value.toISOString() : String(value);
  }

  private exportValue(value: unknown): string | number | boolean {
    if (value === null || value === undefined) return '';
    if (typeof value === 'number' || typeof value === 'boolean') return value;
    return this.csvValue(value);
  }

  private generatedAt(): string {
    return new Date().toLocaleString();
  }

  private label(value: string): string {
    return value.replaceAll('_', ' ').replace(/\b\w/g, (letter) => letter.toUpperCase());
  }

  private fileName(title: string): string {
    return title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') || 'report';
  }

  private download(blob: Blob, title: string, extension: string): void {
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `${this.fileName(title)}.${extension}`;
    link.click();
    URL.revokeObjectURL(link.href);
  }
}
