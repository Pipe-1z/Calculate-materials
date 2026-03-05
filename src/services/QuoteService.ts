/**
 * QuoteService
 * Single Responsibility: Orquesta la creación y actualización de cotizaciones
 * Dependency Inversion: Depende de abstracciones (interfaces)
 * Usa EventBus para notificar cambios (desacoplamiento)
 */

import type { 
  Quote, 
  QuoteConfiguration, 
  Material, 
  QuoteTotals 
} from '../types/index';
import type { IMaterialService } from './MaterialService';
import type { ICalculationService } from './CalculationService';
import { materialService } from './MaterialService';
import { calculationService } from './CalculationService';
import { eventBus } from './EventBus';
import type { 
  QuoteMaterialUpdatedPayload, 
  QuoteTotalsUpdatedPayload 
} from '../types/index';

export interface IQuoteService {
  createQuote(configuration: QuoteConfiguration): Quote;
  updateQuoteConfiguration(quote: Quote, configuration: Partial<QuoteConfiguration>): Quote;
  recalculateQuote(quote: Quote): Quote;
}

export class QuoteService implements IQuoteService {
  constructor(
    private materialService: IMaterialService,
    private calculationService: ICalculationService
  ) {}

  createQuote(configuration: QuoteConfiguration): Quote {
    const quoteId = this.generateQuoteId();
    const materials = this.materialService.calculateMaterials(configuration);
    const totals = this.calculationService.calculateTotals(materials);

    const quote: Quote = {
      id: quoteId,
      configuration,
      materials,
      totals,
      createdAt: new Date()
    };

    // Notificar eventos
    this.notifyMaterialUpdate(materials);
    this.notifyTotalsUpdate(totals);

    return quote;
  }

  updateQuoteConfiguration(
    quote: Quote, 
    configuration: Partial<QuoteConfiguration>
  ): Quote {
    const updatedConfiguration: QuoteConfiguration = {
      ...quote.configuration,
      ...configuration
    };

    return this.recalculateQuote({
      ...quote,
      configuration: updatedConfiguration
    });
  }

  recalculateQuote(quote: Quote): Quote {
    const materials = this.materialService.calculateMaterials(quote.configuration);
    const totals = this.calculationService.calculateTotals(materials);

    const updatedQuote: Quote = {
      ...quote,
      materials,
      totals
    };

    // Notificar eventos
    this.notifyMaterialUpdate(materials);
    this.notifyTotalsUpdate(totals);

    return updatedQuote;
  }

  private generateQuoteId(): string {
    const year = new Date().getFullYear();
    const random = Math.floor(Math.random() * 1000);
    return `#WQ-${year}-${random}`;
  }

  private notifyMaterialUpdate(materials: Material[]): void {
    const payload: QuoteMaterialUpdatedPayload = { materials };
    eventBus.publish('quote:material:updated', payload);
  }

  private notifyTotalsUpdate(totals: QuoteTotals): void {
    const payload: QuoteTotalsUpdatedPayload = { totals };
    eventBus.publish('quote:totals:updated', payload);
  }
}

// Singleton instance - inicializado después de que los servicios estén disponibles
export const quoteService = new QuoteService(materialService, calculationService);

