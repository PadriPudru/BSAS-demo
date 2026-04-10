# BSAS Demo — Guaguas Global

Brake & Safety Analytics System · Demo de presentación comercial

## Stack

- React 18 + Vite
- Leaflet.js + OSRM (mapas reales de Gran Canaria)
- CSS puro con variables de diseño BSAS

## Arrancar en local

```bash
npm install
npm run dev
```

Abre http://localhost:5173

> El mapa de rutas requiere internet para cargar los tiles de OpenStreetMap y las geometrías de carreteras reales vía OSRM.

## Estructura

```
src/
├── main.jsx              # Punto de entrada
├── App.jsx               # Shell + router de páginas
├── styles/               # CSS global (variables, layout, componentes)
├── data/                 # Datos: buses, conductores, rutas GPS
├── components/           # Piezas reutilizables (KpiCard, MetricBar…)
└── pages/
    ├── Cochera/          # Descarga en cochera + animación de sync
    ├── Resumen/          # Resumen de jornada + ranking conductores
    ├── Mantenimiento/    # Predicción predictiva + matrix de flota
    ├── Asignaciones/     # Propuestas conductor–ruta para mañana
    └── Mapa/             # Mapa Leaflet con rutas reales de GC
```

## Datos

Todos los datos de demo están en `src/data/`:
- `buses.js` — vehículos, conductores y eventos de la jornada
- `drivers.js` — ranking, scores y métricas por conductor
- `routes.js` — coordenadas GPS reales de las 7 rutas de Gran Canaria

Cuando BSAS tenga API real, solo hay que cambiar estos tres archivos.

## Build para producción

```bash
npm run build
```

Genera `dist/` listo para servir estático.
