// Tipos e interfaces para el sistema de cotización

export interface Material {
  description: string;
  detail: string;
  qty: string | number;
  unitPrice: number;
  subtotal: number;
}

export interface QuoteConfiguration {
  workType: WorkType;
  width: number;
  height: number;
  quantity: number;
  specifications: Specifications;
}

export interface Specifications {
  heavyDutyLock: boolean;
  reinforcedGlass: boolean;
  powderCoating: boolean;
}

export type WorkType = 
  | 'Aluminum Window Frame'
  | 'Steel Security Gate'
  | 'Tempered Glass Door'
  | 'Industrial Handrail';

export interface WorkTypePrices {
  extrusion: number;
  glass: number;
  gasket: number;
  labor: number;
}

export interface QuoteTotals {
  subtotal: string;
  tax: string;
  total: string;
}

export interface Quote {
  id: string;
  configuration: QuoteConfiguration;
  materials: Material[];
  totals: QuoteTotals;
  createdAt: Date;
}

// Event Bus Types
export type EventType = 
  | 'quote:configuration:changed'
  | 'quote:recalculate'
  | 'quote:material:updated'
  | 'quote:totals:updated'
  | 'quote:export:csv'
  | 'quote:export:pdf'
  | 'quote:save:history'
  | 'quote:print';

export interface EventPayload {
  [key: string]: unknown;
}

export interface QuoteConfigurationChangedPayload extends EventPayload {
  configuration: Partial<QuoteConfiguration>;
}

export interface QuoteMaterialUpdatedPayload extends EventPayload {
  materials: Material[];
}

export interface QuoteTotalsUpdatedPayload extends EventPayload {
  totals: QuoteTotals;
}

export type EventHandler<T extends EventPayload = EventPayload> = (payload: T) => void | Promise<void>;

