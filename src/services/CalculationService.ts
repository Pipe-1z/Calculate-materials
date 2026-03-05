/**
 * CalculationService
 * Single Responsibility: Solo calcula totales y impuestos
 * Open/Closed: Fácil de extender con nuevos tipos de cálculos sin modificar código existente
 */

import type { Material, QuoteTotals } from '../types/index';

export interface ICalculationService {
  calculateTotals(materials: Material[], taxRate?: number): QuoteTotals;
}

export class CalculationService implements ICalculationService {
  private readonly DEFAULT_TAX_RATE = 0.15;

  calculateTotals(materials: Material[], taxRate: number = this.DEFAULT_TAX_RATE): QuoteTotals {
    const subtotal = materials.reduce((sum, item) => sum + item.subtotal, 0);
    const tax = subtotal * taxRate;
    const total = subtotal + tax;

    return {
      subtotal: subtotal.toFixed(2),
      tax: tax.toFixed(2),
      total: total.toFixed(2)
    };
  }
}

// Singleton instance
export const calculationService = new CalculationService();

