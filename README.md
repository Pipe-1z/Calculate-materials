# Wolf Quote System - Sistema de Cotización Industrial

[![GitHub](https://img.shields.io/badge/GitHub-Repository-blue)](https://github.com/Pipe-1z/Calculate-materials)

Aplicación web construida con **Astro** y **React**, siguiendo principios **SOLID** y utilizando un patrón **Event Bus** para comunicación desacoplada entre componentes.

## 📦 Repositorio

- **GitHub**: [https://github.com/Pipe-1z/Calculate-materials](https://github.com/Pipe-1z/Calculate-materials)

## 🏗️ Arquitectura

### Principios SOLID Aplicados

1. **Single Responsibility Principle (SRP)**
   - Cada servicio tiene una única responsabilidad:
     - `EventBus`: Solo maneja eventos
     - `PriceRepository`: Solo maneja precios
     - `MaterialService`: Solo calcula materiales
     - `CalculationService`: Solo calcula totales
     - `QuoteService`: Orquesta la creación de cotizaciones
     - `ExportService`: Solo maneja exportaciones

2. **Open/Closed Principle (OCP)**
   - Los servicios están abiertos para extensión (nuevos tipos de trabajo, formatos de exportación) pero cerrados para modificación
   - `PriceRepository` puede extenderse con nuevos tipos sin modificar código existente

3. **Liskov Substitution Principle (LSP)**
   - Las interfaces permiten sustituir implementaciones sin romper el código

4. **Interface Segregation Principle (ISP)**
   - Interfaces específicas (`IMaterialService`, `ICalculationService`, etc.) en lugar de una interfaz grande

5. **Dependency Inversion Principle (DIP)**
   - Los servicios dependen de abstracciones (interfaces) no de implementaciones concretas
   - `MaterialService` depende de `IPriceRepository`, no de la implementación concreta

### Event Bus (Bus-Service)

El `EventBus` implementa el patrón Observer para comunicación desacoplada:

- **Publicación/Subscripción**: Los componentes publican eventos y otros se suscriben
- **Desacoplamiento**: Los componentes no conocen directamente a otros componentes
- **Escalabilidad**: Fácil agregar nuevos listeners sin modificar código existente

## 📁 Estructura del Proyecto

```
src/
├── components/
│   ├── react/              # React Islands (componentes interactivos)
│   │   ├── QuoteConfiguration.tsx
│   │   ├── BillOfMaterials.tsx
│   │   └── ActionButtons.tsx
│   ├── Header.astro        # Componente Astro estático
│   └── MaterialStatus.astro
├── services/               # Servicios siguiendo SOLID
│   ├── EventBus.ts         # Bus-service para eventos
│   ├── PriceRepository.ts  # Repositorio de precios
│   ├── MaterialService.ts  # Cálculo de materiales
│   ├── CalculationService.ts # Cálculo de totales
│   ├── QuoteService.ts     # Orquestación de cotizaciones
│   └── ExportService.ts    # Exportaciones
├── types/                  # TypeScript types e interfaces
│   └── index.ts
├── utils/                  # Utilidades
│   └── quoteManager.ts
├── layouts/                # Layouts de Astro
│   └── Layout.astro
├── pages/                  # Páginas de Astro
│   └── index.astro
└── styles/                 # Estilos globales
    └── global.css
```

## 🚀 Instalación

1. Instala las dependencias:
```bash
npm install
```

2. Inicia el servidor de desarrollo:
```bash
npm run dev
```

3. Abre tu navegador en `http://localhost:4321`

## 📜 Scripts Disponibles

- `npm run dev` - Inicia el servidor de desarrollo
- `npm run build` - Construye la aplicación para producción
- `npm run preview` - Previsualiza la build de producción

## 🎯 Características

### Componentes React (Islands)
- **QuoteConfiguration**: Formulario de configuración interactivo
- **BillOfMaterials**: Tabla de materiales que se actualiza mediante EventBus
- **ActionButtons**: Botones de acción (guardar, exportar, PDF)

### Servicios
- **EventBus**: Sistema de eventos pub/sub
- **PriceRepository**: Gestión de precios por tipo de trabajo
- **MaterialService**: Cálculo de materiales basado en configuración
- **CalculationService**: Cálculo de subtotales e impuestos
- **QuoteService**: Orquestación y gestión de cotizaciones
- **ExportService**: Exportación a CSV y PDF

### Flujo de Datos

1. Usuario cambia configuración en `QuoteConfiguration`
2. Componente publica evento `quote:configuration:changed` al EventBus
3. `QuoteConfiguration` actualiza la cotización usando `QuoteService`
4. `QuoteService` calcula materiales y totales
5. `QuoteService` publica eventos `quote:material:updated` y `quote:totals:updated`
6. `BillOfMaterials` escucha estos eventos y actualiza la UI

## 🔧 Tecnologías

- **Astro**: Framework web moderno
- **React**: Para componentes interactivos (islands)
- **TypeScript**: Tipado estático
- **Tailwind CSS**: Estilos utilitarios
- **Event Bus Pattern**: Comunicación desacoplada

## 📝 Notas de Implementación

- Los componentes React se cargan como "islands" solo donde se necesita interactividad
- El EventBus permite comunicación entre componentes sin acoplamiento directo
- Los servicios siguen principios SOLID para facilitar mantenimiento y testing
- La arquitectura es escalable y fácil de extender

## 🎨 Estilos

Los estilos usan Tailwind CSS con configuración personalizada que coincide con el diseño original:
- Modo oscuro por defecto
- Colores personalizados (primary, accent-orange, etc.)
- Fuentes: Space Grotesk (display) y Noto Sans (body)
- Scrollbar personalizado

## 🔄 Extensibilidad

Para agregar nuevas funcionalidades:

1. **Nuevo tipo de trabajo**: Extender `PriceRepository` sin modificar otros servicios
2. **Nuevo formato de exportación**: Extender `ExportService` implementando `IExportService`
3. **Nuevo evento**: Agregar tipo en `EventType` y publicar/suscribirse en componentes
4. **Nuevo cálculo**: Extender `CalculationService` o crear nuevo servicio siguiendo SRP
