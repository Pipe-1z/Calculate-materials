/**
 * ExportService
 * Single Responsibility: Solo maneja exportaciones (CSV, PDF, etc.)
 * Open/Closed: Fácil de extender con nuevos formatos de exportación
 */

import type { Material, QuoteTotals, Quote } from '../types/index';

export interface IExportService {
  exportToCSV(materials: Material[], totals: QuoteTotals, quoteId: string): void;
  exportToPDF(quote: Quote): Promise<void>;
}

export class ExportService implements IExportService {
  exportToCSV(materials: Material[], totals: QuoteTotals, quoteId: string): void {
    const csvContent = [
      ['Item Description', 'Detail', 'Qty', 'Unit Price', 'Subtotal'],
      ...materials.map(item => [
        item.description,
        item.detail,
        String(item.qty),
        `$${item.unitPrice.toFixed(2)}`,
        `$${item.subtotal.toFixed(2)}`
      ]),
      ['', '', '', 'Subtotal', `$${totals.subtotal}`],
      ['', '', '', 'Tax (15%)', `$${totals.tax}`],
      ['', '', '', 'Total', `$${totals.total}`]
    ].map(row => row.join(',')).join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `cotizacion-${quoteId.replace('#', '')}.csv`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
  }

  async exportToPDF(quote: Quote): Promise<void> {
    // Implementación futura para PDF
    // Por ahora solo muestra un alert
    alert(`Generando PDF para cotización ${quote.id}...`);
    console.log('PDF export:', quote);
  }
}

// Singleton instance
export const exportService = new ExportService();

