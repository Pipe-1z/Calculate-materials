/**
 * EventBus Service
 * Implementa el patrón Observer para comunicación desacoplada entre componentes
 * Sigue el principio de Single Responsibility: solo maneja eventos
 * Sigue el principio de Dependency Inversion: componentes dependen de abstracción (EventBus)
 */

import type { EventType, EventPayload, EventHandler } from '../types/index';

export class EventBus {
  private handlers: Map<EventType, Set<EventHandler>> = new Map();

  /**
   * Suscribe un handler a un tipo de evento
   * @param eventType Tipo de evento
   * @param handler Función que maneja el evento
   * @returns Función para desuscribirse
   */
  subscribe<T extends EventPayload>(
    eventType: EventType,
    handler: EventHandler<T>
  ): () => void {
    if (!this.handlers.has(eventType)) {
      this.handlers.set(eventType, new Set());
    }

    const handlersSet = this.handlers.get(eventType)!;
    handlersSet.add(handler as EventHandler);

    // Retorna función de desuscripción
    return () => {
      handlersSet.delete(handler as EventHandler);
      if (handlersSet.size === 0) {
        this.handlers.delete(eventType);
      }
    };
  }

  /**
   * Publica un evento a todos los suscriptores
   * @param eventType Tipo de evento
   * @param payload Datos del evento
   */
  async publish<T extends EventPayload>(
    eventType: EventType,
    payload: T
  ): Promise<void> {
    const handlers = this.handlers.get(eventType);
    if (!handlers) {
      return;
    }

    // Ejecutar todos los handlers de forma asíncrona
    const promises = Array.from(handlers).map(handler => 
      Promise.resolve(handler(payload))
    );

    await Promise.all(promises);
  }

  /**
   * Elimina todos los handlers de un tipo de evento
   * @param eventType Tipo de evento
   */
  unsubscribeAll(eventType: EventType): void {
    this.handlers.delete(eventType);
  }

  /**
   * Limpia todos los handlers
   */
  clear(): void {
    this.handlers.clear();
  }

  /**
   * Obtiene el número de suscriptores para un evento
   * @param eventType Tipo de evento
   * @returns Número de suscriptores
   */
  getSubscriberCount(eventType: EventType): number {
    return this.handlers.get(eventType)?.size ?? 0;
  }
}

// Singleton instance
export const eventBus = new EventBus();

