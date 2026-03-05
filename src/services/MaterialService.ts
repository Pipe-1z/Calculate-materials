/**
 * MaterialService
 * Single Responsibility: Solo calcula materiales basado en configuración
 * Dependency Inversion: Depende de IPriceRepository (abstracción)
 */

import type { 
  Material, 
  QuoteConfiguration, 
  WorkType 
} from '../types/index';
import type { IPriceRepository } from './PriceRepository';
import { priceRepository } from './PriceRepository';

export interface IMaterialService {
  calculateMaterials(configuration: QuoteConfiguration): Material[];
}

export class MaterialService implements IMaterialService {
  constructor(private priceRepository: IPriceRepository) {}

  calculateMaterials(configuration: QuoteConfiguration): Material[] {
    const { workType, width, height, quantity, specifications } = configuration;
    const prices = this.priceRepository.getPrices(workType);
    const area = width * height;
    const perimeter = 2 * (width + height);
    
    const materials: Material[] = [];

    // Perfil de extrusión
    materials.push(this.calculateExtrusion(workType, perimeter, quantity, prices.extrusion));

    // Vidrio (si aplica)
    if (prices.glass > 0) {
      materials.push(this.calculateGlass(area, quantity, prices.glass, specifications.reinforcedGlass));
    }

    // Mecanismo de cerradura
    if (specifications.heavyDutyLock) {
      materials.push(this.calculateLock(quantity));
    }

    // Sellos de goma
    materials.push(this.calculateGasket(perimeter, quantity, prices.gasket));

    // Recubrimiento en polvo
    if (specifications.powderCoating) {
      materials.push(this.calculatePowderCoating(quantity));
    }

    // Mano de obra
    materials.push(this.calculateLabor(area, quantity, prices.labor));

    return materials;
  }

  private calculateExtrusion(
    workType: WorkType,
    perimeter: number,
    quantity: number,
    unitPrice: number
  ): Material {
    const length = perimeter * quantity;
    const descriptions: Record<WorkType, { description: string; detail: string }> = {
      'Steel Security Gate': {
        description: 'Steel Frame Profile 50x50',
        detail: 'Carbon Steel, Powder Coated'
      },
      'Industrial Handrail': {
        description: 'Steel Handrail Profile',
        detail: 'Stainless Steel 304'
      },
      'Aluminum Window Frame': {
        description: 'Aluminum Extrusion Profile 40x40',
        detail: 'Alloy 6063-T5'
      },
      'Tempered Glass Door': {
        description: 'Aluminum Extrusion Profile 40x40',
        detail: 'Alloy 6063-T5'
      }
    };

    const { description, detail } = descriptions[workType];

    return {
      description,
      detail,
      qty: `${length}m`,
      unitPrice,
      subtotal: length * unitPrice
    };
  }

  private calculateGlass(
    area: number,
    quantity: number,
    basePrice: number,
    reinforced: boolean
  ): Material {
    const glassArea = area * quantity;
    const glassThickness = reinforced ? 6 : 3;
    const glassPrice = reinforced ? basePrice + 45 : basePrice;

    return {
      description: 'Tempered Glass Pane',
      detail: `Clear, ${glassThickness}mm thickness, Polished edges`,
      qty: `${glassArea.toFixed(1)}m²`,
      unitPrice: glassPrice,
      subtotal: glassArea * glassPrice
    };
  }

  private calculateLock(quantity: number): Material {
    return {
      description: 'Deadlock Mechanism Set',
      detail: 'Model X-200, Stainless Steel',
      qty: quantity,
      unitPrice: 120,
      subtotal: 120 * quantity
    };
  }

  private calculateGasket(
    perimeter: number,
    quantity: number,
    unitPrice: number
  ): Material {
    const length = perimeter * quantity;
    return {
      description: 'Rubber Gasket Seal',
      detail: 'EPDM Weatherstrip',
      qty: `${length}m`,
      unitPrice,
      subtotal: length * unitPrice
    };
  }

  private calculatePowderCoating(quantity: number): Material {
    return {
      description: 'Powder Coating Finish',
      detail: 'Matte Black industrial finish',
      qty: quantity,
      unitPrice: 200,
      subtotal: 200 * quantity
    };
  }

  private calculateLabor(
    area: number,
    quantity: number,
    unitPrice: number
  ): Material {
    // Aproximadamente 2.5m² por hora
    const hours = Math.ceil((area * quantity) / 2.5);
    return {
      description: 'Assembly Labor',
      detail: 'Workshop standard rate',
      qty: `${hours}h`,
      unitPrice,
      subtotal: hours * unitPrice
    };
  }
}

// Singleton instance - inicializado después de que priceRepository esté disponible
export const materialService = new MaterialService(priceRepository);

