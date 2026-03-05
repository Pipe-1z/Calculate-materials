/**
 * BillOfMaterials Component
 * React Island para la tabla de materiales
 * Se actualiza mediante EventBus cuando cambian los materiales
 */

import { useState, useEffect } from 'react';
import type { Material, QuoteTotals } from '../../types/index';
import { eventBus } from '../../services/EventBus';
import { exportService } from '../../services/ExportService';
import type { 
  QuoteMaterialUpdatedPayload, 
  QuoteTotalsUpdatedPayload 
} from '../../types/index';

interface BillOfMaterialsProps {
  initialMaterials: Material[];
  initialTotals: QuoteTotals;
  quoteId: string;
}

export default function BillOfMaterials({
  initialMaterials,
  initialTotals,
  quoteId
}: BillOfMaterialsProps) {
  const [materials, setMaterials] = useState<Material[]>(initialMaterials);
  const [totals, setTotals] = useState<QuoteTotals>(initialTotals);

  useEffect(() => {
    const unsubscribeMaterial = eventBus.subscribe<QuoteMaterialUpdatedPayload>(
      'quote:material:updated',
      (payload) => {
        setMaterials(payload.materials);
      }
    );

    const unsubscribeTotals = eventBus.subscribe<QuoteTotalsUpdatedPayload>(
      'quote:totals:updated',
      (payload) => {
        setTotals(payload.totals);
      }
    );

    return () => {
      unsubscribeMaterial();
      unsubscribeTotals();
    };
  }, []);

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    exportService.exportToCSV(materials, totals, quoteId);
    eventBus.publish('quote:export:csv', { materials, totals, quoteId });
  };

  return (
    <div className="bg-card-dark rounded-xl border border-border-dark flex flex-col flex-1 overflow-hidden shadow-xl shadow-black/20">
      <div className="p-6 border-b border-border-dark flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <span className="material-symbols-outlined text-accent-orange">receipt_long</span>
          Bill of Materials
        </h2>
        <div className="flex gap-2">
          <button
            className="text-slate-400 hover:text-white p-2 rounded hover:bg-slate-800 transition-colors"
            title="Print View"
            onClick={handlePrint}
          >
            <span className="material-symbols-outlined">print</span>
          </button>
          <button
            className="text-slate-400 hover:text-white p-2 rounded hover:bg-slate-800 transition-colors"
            title="Export CSV"
            onClick={handleExportCSV}
          >
            <span className="material-symbols-outlined">download</span>
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-auto">
        <table className="w-full text-left border-collapse">
          <thead className="bg-slate-800 sticky top-0 z-10">
            <tr>
              <th className="p-4 text-xs font-semibold tracking-wide text-slate-400 uppercase border-b border-border-dark">
                Item Description
              </th>
              <th className="p-4 text-xs font-semibold tracking-wide text-slate-400 uppercase border-b border-border-dark text-center">
                Qty
              </th>
              <th className="p-4 text-xs font-semibold tracking-wide text-slate-400 uppercase border-b border-border-dark text-right">
                Unit Price
              </th>
              <th className="p-4 text-xs font-semibold tracking-wide text-slate-400 uppercase border-b border-border-dark text-right">
                Subtotal
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border-dark text-sm">
            {materials.map((item, index) => (
              <tr key={index} className="hover:bg-slate-800/50 transition-colors group">
                <td className="p-4">
                  <div className="font-medium text-white">{item.description}</div>
                  <div className="text-xs text-slate-500">{item.detail}</div>
                </td>
                <td className="p-4 text-center text-slate-300">{item.qty}</td>
                <td className="p-4 text-right text-slate-300 font-mono">
                  ${item.unitPrice.toFixed(2)}
                </td>
                <td className="p-4 text-right text-white font-mono font-medium">
                  ${item.subtotal.toFixed(2)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Summary Footer */}
      <div className="bg-slate-800/50 p-6 border-t border-border-dark grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
        <div className="text-xs text-slate-500 italic">
          * Prices are subject to market fluctuation. Valid for 14 days.
        </div>
        <div className="flex flex-col gap-2">
          <div className="flex justify-between text-slate-400 text-sm">
            <span>Subtotal</span>
            <span className="font-mono">${totals.subtotal}</span>
          </div>
          <div className="flex justify-between text-slate-400 text-sm">
            <span>Tax (15%)</span>
            <span className="font-mono">${totals.tax}</span>
          </div>
          <div className="h-px bg-border-dark my-1"></div>
          <div className="flex justify-between items-end">
            <span className="text-white font-bold text-lg">Total Estimate</span>
            <span className="text-primary font-bold text-3xl font-mono tracking-tight">
              ${totals.total}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

