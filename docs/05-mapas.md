# Mapas

Los diagramas están en Mermaid: GitHub y VS Code (extensión *Markdown Preview Mermaid Support*) los dibujan directamente.

## 1. Mapa del sitio

```mermaid
flowchart TD
   home["/ Inicio"] --> cat["/categoria/:id"]
   cat --> prod["/producto/:id"]
   home --> prod
   home --> cart["/carrito"]
   prod --> cart
   cart --> checkout["/checkout"]
   checkout --> pedido["/pedido/:referencia<br/>seguimiento"]
   home --> citas["/citas"]
   home --> login["/login"]
   login --> registro["/registro"]
   home --> compras["/mis-compras"]
   compras --> fiscales["/datos-fiscales"]
   home --> en["/en · versión en inglés<br/>/en/categoria · /en/producto · /en/carrito"]

   login --> dash["/dashboard (admin)"]
   dash --> dprod["Productos<br/>lista · nuevo · editar"]
   dash --> dcat["Categorías"]
   dash --> dped["Pedidos"]
   dash --> dpag["Cobros en tienda"]
   dash --> dcit["Citas"]
   dash --> dfac["Facturas"]
   dash --> dusr["Usuarios"]
```

## 2. Mapa de navegación por rol

```mermaid
flowchart LR
   subgraph Visitante
      V1[Inicio] --> V2[Categoría] --> V3[Producto] --> V4[Carrito]
      V1 --> V5[Servicios / Citas]
   end
   subgraph Cliente
      C1[Iniciar sesión] --> C2[Checkout] --> C3[Pago] --> C4[Seguimiento]
      C1 --> C5[Agendar cita]
      C1 --> C6[Mis compras] --> C7[Factura]
   end
   subgraph Administrador
      A1[Dashboard] --> A2[Productos y categorías]
      A1 --> A3[Pedidos y cobros]
      A1 --> A4[Citas]
      A1 --> A5[Usuarios y roles]
      A1 --> A6[Facturas]
   end
   V4 --> C1
   V5 --> C1
```

## 3. Proceso de compra y pago

```mermaid
sequenceDiagram
   actor U as Cliente
   participant F as Front (Astro)
   participant B as API (GraphQL/REST)
   participant P as Mercado Pago / PayPal
   participant DB as PostgreSQL
   participant M as MongoDB
   participant R as Resend

   U->>F: Confirmar carrito y entrega
   F->>B: mutation createOrder
   B->>DB: Pedido "pendiente" + detalle, descuenta stock
   B-->>F: Referencia del pedido
   U->>F: Paga (tarjeta MP o botón PayPal)
   F->>B: POST /pagos/mercadopago/pago o /pagos/paypal/capturar
   B->>P: Crear / capturar pago
   P-->>B: Estado del pago
   P-)B: Webhook /webhooks/... (confirmación asíncrona)
   B->>DB: estado_pago = aprobado
   B->>M: Evento en bitácora pedido_eventos
   B->>R: Factura XML por correo
   F-->>U: Página de seguimiento /pedido/:referencia
```

## 4. Proceso de agendar cita

```mermaid
flowchart TD
   A[Cliente elige servicio y fecha] --> B{¿Domingo?}
   B -- Sí --> X[Sin horarios]
   B -- No --> C[API calcula horas libres 10:00-19:00<br/>cruza citas en BD + ocupado en Google Calendar]
   C --> D[Cliente elige hora]
   D --> E{¿Sesión iniciada?}
   E -- No --> L[Login] --> D
   E -- Sí --> F[mutation createAppointment]
   F --> G{Índice único fecha+hora}
   G -- Ocupado --> C
   G -- Libre --> H[Cita guardada + evento en Google Calendar]
   H --> I[Botón "Añadir a mi calendario"]
```

## 5. Proceso de cobro en tienda (administrador)

```mermaid
flowchart LR
   P[Pedido para recoger] --> Q{Método}
   Q -- Terminal --> T[Admin envía cobro a la terminal Point de MP]
   T --> W[Webhook confirma] --> OK[Pedido pagado]
   Q -- Efectivo --> E[Admin registra efectivo] --> OK
   OK --> FAC[Factura automática]
```

## 6. Mapa de experiencia del usuario (customer journey)

| Etapa | Descubrir | Explorar | Comprar / agendar | Recibir | Volver |
| --- | --- | --- | --- | --- | --- |
| Acción | Busca "barbería" en Google Maps o ve redes | Ve catálogo y servicios | Paga en línea o agenda | Recoge o recibe; va a su cita | Recompra y agenda la siguiente |
| Punto de contacto | Google, mapa del footer, redes | Inicio, categoría, producto | Checkout, MP/PayPal, citas | Seguimiento, correo con factura, Google Calendar | Mis compras, aviso de producto nuevo |
| Emoción | Curiosidad | Interés | Confianza (pago conocido) / ansiedad si falla | Satisfacción | Lealtad |
| Oportunidad | SEO local, sitio rápido en móvil | Fotos claras, precios visibles | Varios medios de pago, sin empalmes | Factura automática, recordatorio | Recordatorio de recompra, paquetes |
