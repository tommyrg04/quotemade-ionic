# QuoteMade · Ionic React

App móvil de QuoteMade (cotizaciones para freelancers y pequeños negocios) hecha con **Ionic React** para la Semana 3 de Programación de Dispositivos Móviles (UAPA).

Tommisan Regalado Alonzo · 100067727

## Qué incluye

- **3 pantallas:** Cotizaciones, Clientes y Detalle de cotización (más Ajustes con modo oscuro).
- **4 gestos:** swipe para eliminar, pull-to-refresh, pinch/zoom sobre la vista previa del PDF y long-press para menú contextual.
- **Menú lateral** (`ion-menu`) con encabezado, iconos y `ion-split-pane` para tablet.

## Ejecutar

```bash
npm install
npm run dev
```

- En la computadora: abre `http://localhost:5173` y activa el modo dispositivo de Chrome (F12 → ícono de teléfono) para tener toques táctiles.
- En el teléfono (misma red Wi-Fi): abre la dirección `Network:` que muestra la terminal, por ejemplo `http://192.168.1.20:5173`.

## Estructura

```
src/
  App.tsx                 Rutas + ion-split-pane
  components/Menu.tsx     Menú lateral
  pages/                  Cotizaciones, Clientes, DetalleCotizacion, Ajustes
  gestures/               useLongPress (createGesture) y PinchZoom
  data/                   Datos de ejemplo y vista previa del PDF
  theme/variables.css     Colores y tipografía de QuoteMade
```

Stack: Ionic 8 · React 18 · React Router 5 · Vite 6 · TypeScript.
