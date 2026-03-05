/**
 * PriceRepository
 * Single Responsibility: Solo maneja precios base por tipo de trabajo
 * Open/Closed: Abierto para extensión (nuevos tipos de trabajo), cerrado para modificación
 */

import type { WorkType, WorkTypePrices } from '../types/index';

export interface IPriceRepository {
  getPrices(workType: WorkType): WorkTypePrices;
  getAllWorkTypes(): WorkType[];
}

export class PriceRepository implements IPriceRepository {
  private readonly prices: Record<WorkType, WorkTypePrices> = {
    'Aluminum Window Frame': {
      extrusion: 12.50,
      glass: 35.00,
      gasket: 1.20,
      labor: 65.00
    },
    'Steel Security Gate': {
      extrusion: 15.00,
      glass: 0,
      gasket: 1.50,
      labor: 75.00
    },
    'Tempered Glass Door': {
      extrusion: 10.00,
      glass: 40.00,
      gasket: 1.30,
      labor: 70.00
    },
    'Industrial Handrail': {
      extrusion: 18.00,
      glass: 0,
      gasket: 2.00,
      labor: 60.00
    }
  };

  getPrices(workType: WorkType): WorkTypePrices {
    const prices = this.prices[workType];
    if (!prices) {
      throw new Error(`Work type "${workType}" not found`);
    }
    return prices;
  }

  getAllWorkTypes(): WorkType[] {
    return Object.keys(this.prices) as WorkType[];
  }
}

// Singleton instance
export const priceRepository = new PriceRepository();

