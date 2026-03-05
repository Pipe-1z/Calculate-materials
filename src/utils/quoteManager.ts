/**
 * QuoteManager
 * Gestiona el estado de la cotización en el cliente
 * Usa servicios siguiendo principios SOLID
 */

import { quoteService } from '../services/QuoteService';
import type { QuoteConfiguration, Quote } from '../types/index';

export class QuoteManager {
  private quote: Quote;

  constructor(initialConfiguration: QuoteConfiguration) {
    this.quote = quoteService.createQuote(initialConfiguration);
  }

  getQuote(): Quote {
    return this.quote;
  }

  updateConfiguration(configuration: Partial<QuoteConfiguration>): Quote {
    this.quote = quoteService.updateQuoteConfiguration(this.quote, configuration);
    return this.quote;
  }

  recalculate(): Quote {
    this.quote = quoteService.recalculateQuote(this.quote);
    return this.quote;
  }
}

