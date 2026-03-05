/**
 * ActionButtons Component
 * React Island para los botones de acción
 * Usa EventBus para comunicar acciones
 */

import { useState, useEffect } from 'react';
import { eventBus } from '../../services/EventBus';
import { exportService } from '../../services/ExportService';
import type { Quote, Material, QuoteTotals } from '../../types/index';
import type { QuoteMaterialUpdatedPayload, QuoteTotalsUpdatedPayload } from '../../types/index';

interface ActionButtonsProps {
  quote: Quote;
}

export default function ActionButtons({ quote: initialQuote }: ActionButtonsProps) {
  const [materials, setMaterials] = useState<Material[]>(initialQuote.materials);
  const [totals, setTotals] = useState<QuoteTotals>(initialQuote.totals);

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

  const currentQuote: Quote = {
    ...initialQuote,
    materials,
    totals
  };

  const handleSaveToHistory = () => {
    eventBus.publish('quote:save:history', { quote: currentQuote });
    alert('Cotización guardada en historial');
  };

  const handleConfigurePrices = () => {
    alert('Configuración de precios (funcionalidad pendiente)');
  };

  const handleGeneratePDF = async () => {
    await exportService.exportToPDF(currentQuote);
    eventBus.publish('quote:export:pdf', { quote: currentQuote });
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
      <button
        className="bg-card-dark hover:bg-slate-700 border border-border-dark text-white p-4 rounded-xl flex flex-col items-center justify-center gap-2 transition-all group"
        onClick={handleSaveToHistory}
      >
        <span className="material-symbols-outlined text-2xl group-hover:text-primary transition-colors">
          history
        </span>
        <span className="font-medium text-sm">Save to History</span>
      </button>
      <button
        className="bg-card-dark hover:bg-slate-700 border border-border-dark text-white p-4 rounded-xl flex flex-col items-center justify-center gap-2 transition-all group"
        onClick={handleConfigurePrices}
      >
        <span className="material-symbols-outlined text-2xl group-hover:text-accent-orange transition-colors">
          price_change
        </span>
        <span className="font-medium text-sm">Configure Prices</span>
      </button>
      <button
        className="bg-gradient-to-r from-primary to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white p-4 rounded-xl flex flex-col items-center justify-center gap-2 transition-all shadow-lg shadow-primary/30 group"
        onClick={handleGeneratePDF}
      >
        <span className="material-symbols-outlined text-2xl">picture_as_pdf</span>
        <span className="font-bold text-sm">Generate PDF Quote</span>
      </button>
    </div>
  );
}
