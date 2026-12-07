# Diseño

## 1. Brief

| Campo | Contenido |
| --- | --- |
| Cliente | ChecoBarber, barbería en Providencia, Guadalajara |
| Proyecto | Tienda en línea + agenda de citas + panel administrativo |
| Objetivo | Vender productos de grooming y llenar la agenda sin depender de WhatsApp |
| Público | Hombres 18–45, uso principal en celular |
| Tono | Cercano, directo, de barrio con oficio; sin exceso de adornos |
| Personalidad visual | Clásica de barbería con un toque técnico: tipografía monoespaciada, fondo claro cálido, alto contraste |
| Mensajes clave | "Lo que usa tu barbero, en tu casa" · "Agenda en segundos" |
| Requisitos | Mobile first, accesible (WCAG AA), rápido (Lighthouse ≥ 80/90), bilingüe |
| Entregables | Mapas, wireframes, mockups, prototipo navegable, sistema de diseño |

## 2. Sistema de diseño

Definido en `front/src/styles/global.css` (tokens) y `front/src/presentation/components/ui/` (componentes shadcn sobre Base UI).

| Token | Valor | Uso |
| --- | --- | --- |
| `--color-brand` | `#fde2be` | Color de marca (barra superior, tema de la PWA) |
| `--color-brand-surface` | `#ffffff` | Fondo de superficies |
| `--font-mono` | JetBrains Mono Variable | Tipografía de títulos e interfaz |
| Contraste | ≥ 4.5:1 | Todo texto sobre fondo |
| Iconos | Phosphor Icons | Acciones y navegación |

Componentes base: `Button`, `Input`, `Textarea`, `Label`, `Field`, `Card`, `Badge`, `Separator`, `Empty`, `InputGroup`.

## 3. Wireframes (baja fidelidad)

### Inicio (móvil)

```
┌──────────────────────────────┐
│ [logo] ChecoBarber   ES|EN 🛒2│  ← TopBar (carrito con contador)
├──────────────────────────────┤
│        [ imagen hero ]       │
│  Lo que usa tu barbero       │
│  [ Ver productos ] [Agendar] │
├──────────────────────────────┤
│ Categorías                   │
│ [Cabello] [Barba] [Accesorios]│
├──────────────────────────────┤
│ ┌────────┐ ┌────────┐        │
│ │ [foto] │ │ [foto] │        │  ← ProductCard
│ │ Nombre │ │ Nombre │        │
│ │ $180   │ │ $250   │        │
│ │[Agregar]│ │[Agregar]│       │
│ └────────┘ └────────┘        │
├──────────────────────────────┤
│ Footer · mapa · horarios     │
└──────────────────────────────┘
```

### Producto

```
┌──────────────────────────────┐
│ ← Barba                      │
│        [ foto grande ]       │
│ Aceite para barba            │
│ $250 MXN       Existencias: 8│
│ Descripción...               │
│ [ – 1 + ]  [ Agregar al carrito ]│
└──────────────────────────────┘
```

### Carrito y checkout

```
┌──────────────────────────────┐
│ Tu carrito                   │
│ [img] Cera mate   [-] 2 [+] $360 [x]│
│ [img] Aceite      [-] 1 [+] $250 [x]│
│ ─────────────────────────────│
│ Total               $610     │
│ [ Continuar ]                │
├──────────────────────────────┤
│ Entrega: (•) Envío ( ) Recoger│
│ Dirección [______________]   │
│ Pago: (•) Mercado Pago       │
│       ( ) PayPal             │
│       ( ) Terminal / Efectivo (solo recoger)│
│ [ Pagar $610 ]               │
└──────────────────────────────┘
```

### Citas

```
┌──────────────────────────────┐
│ Agenda tu cita               │
│ Servicio [ Corte clásico ▼ ] │
│ Fecha    [ 2026-12-10 📅 ]   │
│ Horarios libres:             │
│ [10:00] [10:30] [11:00] ...  │
│ [ Confirmar cita ]           │
└──────────────────────────────┘
```

### Dashboard (escritorio)

```
┌────────────┬──────────────────────────────────────┐
│ Resumen    │ Ventas hoy | Pedidos | Citas | Ticket │  ← StatCard
│ Productos  ├──────────────────────────────────────┤
│ Categorías │ [ gráfica de línea: ventas por día ] │
│ Pedidos    ├──────────────────┬───────────────────┤
│ Cobros     │ [dona: métodos]  │ [barras: top prod]│
│ Citas      ├──────────────────┴───────────────────┤
│ Facturas   │ [mapa de calor: citas por día/hora]  │
│ Usuarios   │                                      │
└────────────┴──────────────────────────────────────┘
```

## 4. Mockups (alta fidelidad)

Las pantallas implementadas son el mockup de alta fidelidad. Capturas a incluir en `docs/img/` (móvil y escritorio):

| Pantalla | URL de producción |
| --- | --- |
| Inicio | https://checo-barber.vercel.app/ |
| Categoría | https://checo-barber.vercel.app/categoria/1 |
| Producto | https://checo-barber.vercel.app/producto/1 |
| Carrito | https://checo-barber.vercel.app/carrito |
| Citas | https://checo-barber.vercel.app/citas |
| Dashboard | https://checo-barber.vercel.app/dashboard |

> **Pendiente del equipo:** agregar las capturas en `docs/img/` y, si se diseñó en Figma, el enlace al archivo:
> - Figma (mockups): _[enlace]_

## 5. Prototipo

- **Prototipo funcional:** el sitio desplegado (https://checo-barber.vercel.app) recorre todos los flujos con pagos en modo sandbox.
- **Prototipo navegable de diseño:** _[enlace al prototipo de Figma, si existe]_

Flujos a mostrar en la presentación: compra con Mercado Pago (tarjeta de prueba), compra con PayPal sandbox, agendar cita, alta de producto con foto en el panel.
