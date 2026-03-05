/**
 * QuoteConfiguration Component
 * React Island para el panel de configuración
 * Usa EventBus para comunicar cambios
 */

import { useState, useEffect } from 'react';
import type { QuoteConfiguration, WorkType, Specifications } from '../../types/index';
import { eventBus } from '../../services/EventBus';
import { priceRepository } from '../../services/PriceRepository';
import { quoteService } from '../../services/QuoteService';
import type { QuoteConfigurationChangedPayload } from '../../types/index';

interface QuoteConfigurationProps {
  initialConfiguration: QuoteConfiguration;
  quoteId: string;
}

export default function QuoteConfiguration({ 
  initialConfiguration, 
  quoteId 
}: QuoteConfigurationProps) {
  const [configuration, setConfiguration] = useState<QuoteConfiguration>(initialConfiguration);
  const workTypes = priceRepository.getAllWorkTypes();
  const prices = priceRepository.getPrices(configuration.workType);

  useEffect(() => {
    // Suscribirse a eventos de recálculo
    const unsubscribe = eventBus.subscribe('quote:recalculate', () => {
      handleRecalculate();
    });

    return unsubscribe;
  }, []);

  const publishConfigurationChange = () => {
    const payload: QuoteConfigurationChangedPayload = { configuration };
    eventBus.publish('quote:configuration:changed', payload);
  };

  const handleWorkTypeChange = (workType: WorkType) => {
    const updated = { ...configuration, workType };
    setConfiguration(updated);
    updateQuote(updated);
  };

  const handleDimensionChange = (field: 'width' | 'height', value: number) => {
    const updated = { ...configuration, [field]: Math.max(0, value) };
    setConfiguration(updated);
    updateQuote(updated);
  };

  const handleQuantityChange = (delta: number) => {
    const updated = { 
      ...configuration, 
      quantity: Math.max(1, configuration.quantity + delta) 
    };
    setConfiguration(updated);
    updateQuote(updated);
  };

  const handleSpecificationChange = (spec: keyof Specifications) => {
    const updated = {
      ...configuration,
      specifications: {
        ...configuration.specifications,
        [spec]: !configuration.specifications[spec]
      }
    };
    setConfiguration(updated);
    updateQuote(updated);
  };

  const updateQuote = (config: QuoteConfiguration) => {
    const currentQuote = {
      id: quoteId,
      configuration: config,
      materials: [],
      totals: { subtotal: '0', tax: '0', total: '0' },
      createdAt: new Date()
    };
    
    const updatedQuote = quoteService.updateQuoteConfiguration(currentQuote, config);
    
    // Publicar eventos
    eventBus.publish('quote:material:updated', { materials: updatedQuote.materials });
    eventBus.publish('quote:totals:updated', { totals: updatedQuote.totals });
    publishConfigurationChange();
  };

  const handleRecalculate = () => {
    // Recalcular usando el servicio
    const updatedQuote = quoteService.recalculateQuote({
      id: quoteId,
      configuration,
      materials: [],
      totals: { subtotal: '0', tax: '0', total: '0' },
      createdAt: new Date()
    });
    
    // Publicar eventos de actualización
    eventBus.publish('quote:material:updated', { materials: updatedQuote.materials });
    eventBus.publish('quote:totals:updated', { totals: updatedQuote.totals });
  };

  return (
    <div className="bg-card-dark rounded-xl border border-border-dark p-6 shadow-xl shadow-black/20">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-white flex items-center gap-2">
          <span className="material-symbols-outlined text-primary">tune</span>
          Configuration
        </h2>
        <span className="text-xs font-mono bg-slate-800 text-slate-400 px-2 py-1 rounded">
          {quoteId}
        </span>
      </div>
      <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
        {/* Work Type */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-300">Work Type</label>
          <div className="relative">
            <select
              className="w-full bg-input-bg border border-border-dark text-white text-sm rounded-lg focus:ring-primary focus:border-primary block p-3 pr-10 appearance-none"
              value={configuration.workType}
              onChange={(e) => handleWorkTypeChange(e.target.value as WorkType)}
            >
              {workTypes.map(type => (
                <option key={type} value={type}>{type}</option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none text-slate-400">
              <span className="material-symbols-outlined">expand_more</span>
            </div>
          </div>
        </div>

        {/* Dimensions Grid */}
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300">Width (m)</label>
            <div className="relative">
              <input
                className="w-full bg-input-bg border border-border-dark text-white text-sm rounded-lg focus:ring-primary focus:border-primary block p-3 pl-10"
                placeholder="0.00"
                step="0.1"
                type="number"
                value={configuration.width}
                onChange={(e) => handleDimensionChange('width', parseFloat(e.target.value) || 0)}
                min="0"
              />
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-500">
                <span className="material-symbols-outlined text-lg">straighten</span>
              </div>
            </div>
          </div>
          <div className="space-y-2">
            <label className="block text-sm font-medium text-slate-300">Height (m)</label>
            <div className="relative">
              <input
                className="w-full bg-input-bg border border-border-dark text-white text-sm rounded-lg focus:ring-primary focus:border-primary block p-3 pl-10"
                placeholder="0.00"
                step="0.1"
                type="number"
                value={configuration.height}
                onChange={(e) => handleDimensionChange('height', parseFloat(e.target.value) || 0)}
                min="0"
              />
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none text-slate-500">
                <span className="material-symbols-outlined text-lg">height</span>
              </div>
            </div>
          </div>
        </div>

        {/* Quantity */}
        <div className="space-y-2">
          <label className="block text-sm font-medium text-slate-300">Quantity</label>
          <div className="flex items-center">
            <button
              className="w-12 h-12 bg-slate-800 border border-border-dark rounded-l-lg hover:bg-slate-700 text-white flex items-center justify-center"
              type="button"
              onClick={() => handleQuantityChange(-1)}
            >
              <span className="material-symbols-outlined">remove</span>
            </button>
            <input
              className="flex-1 h-12 bg-input-bg border-y border-border-dark text-center text-white text-lg font-bold focus:ring-primary focus:border-primary"
              placeholder="0"
              type="number"
              value={configuration.quantity}
              onChange={(e) => handleQuantityChange(parseInt(e.target.value) || 1 - configuration.quantity)}
              min="1"
            />
            <button
              className="w-12 h-12 bg-slate-800 border border-border-dark rounded-r-lg hover:bg-slate-700 text-white flex items-center justify-center"
              type="button"
              onClick={() => handleQuantityChange(1)}
            >
              <span className="material-symbols-outlined">add</span>
            </button>
          </div>
        </div>

        <div className="h-px bg-border-dark w-full my-4"></div>

        {/* Specifications */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">
            Specifications
          </h3>
          <label className="flex items-start gap-3 cursor-pointer group">
            <input
              checked={configuration.specifications.heavyDutyLock}
              onChange={() => handleSpecificationChange('heavyDutyLock')}
              className="w-5 h-5 mt-0.5 rounded border-slate-600 bg-slate-700 text-primary focus:ring-offset-slate-900 focus:ring-primary"
              type="checkbox"
            />
            <div className="flex-1">
              <p className="text-white font-medium group-hover:text-primary transition-colors">
                Heavy Duty Lock Mechanism
              </p>
              <p className="text-xs text-slate-500">
                Adds industrial grade deadlock (+ $120.00)
              </p>
            </div>
          </label>
          <label className="flex items-start gap-3 cursor-pointer group">
            <input
              checked={configuration.specifications.reinforcedGlass}
              onChange={() => handleSpecificationChange('reinforcedGlass')}
              className="w-5 h-5 mt-0.5 rounded border-slate-600 bg-slate-700 text-primary focus:ring-offset-slate-900 focus:ring-primary"
              type="checkbox"
              disabled={prices.glass === 0}
            />
            <div className="flex-1">
              <p className="text-white font-medium group-hover:text-primary transition-colors">
                6mm Reinforced Glass
              </p>
              <p className="text-xs text-slate-500">
                Double thickness for safety (+ $45/sqm)
              </p>
            </div>
          </label>
          <label className="flex items-start gap-3 cursor-pointer group">
            <input
              checked={configuration.specifications.powderCoating}
              onChange={() => handleSpecificationChange('powderCoating')}
              className="w-5 h-5 mt-0.5 rounded border-slate-600 bg-slate-700 text-primary focus:ring-offset-slate-900 focus:ring-primary"
              type="checkbox"
            />
            <div className="flex-1">
              <p className="text-white font-medium group-hover:text-primary transition-colors">
                Powder Coating Finish
              </p>
              <p className="text-xs text-slate-500">
                Matte Black industrial finish (+ $200.00)
              </p>
            </div>
          </label>
        </div>

        <button
          className="w-full mt-4 bg-primary hover:bg-blue-600 text-white font-bold py-3 px-4 rounded-lg flex items-center justify-center gap-2 transition-all shadow-lg shadow-primary/20"
          type="button"
          onClick={handleRecalculate}
        >
          <span className="material-symbols-outlined">calculate</span>
          Recalculate Estimate
        </button>
      </form>
    </div>
  );
}

