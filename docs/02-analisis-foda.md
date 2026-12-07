# Análisis FODA

|  | Positivo | Negativo |
| --- | --- | --- |
| **Interno** | **Fortalezas** | **Debilidades** |
| **Externo** | **Oportunidades** | **Amenazas** |

## Fortalezas

- **Tienda y agenda en un solo sitio:** el cliente compra el producto que le recomendó su barbero y agenda su próxima cita en la misma visita.
- **Varios medios de pago:** Mercado Pago, PayPal, terminal Point y efectivo al recoger; cubre al cliente bancarizado y al que no.
- **Citas sin empalmes:** los horarios libres cruzan la base de datos con Google Calendar y un índice único impide reservar dos veces la misma hora.
- **Facturación automática** al aprobarse el pago, enviada por correo.
- **Panel con estadísticas** (ventas por día y mes, ingresos por categoría y servicio, mapa de calor de citas).
- **Tecnología moderna y de bajo costo:** Astro SSR, GraphQL, servicios en la nube con plan gratuito, PWA instalable y con modo sin conexión, sitio bilingüe.
- **Calidad medida:** auditorías Lighthouse (accesibilidad, rendimiento, SEO) y pipeline con pruebas y análisis de código.

## Debilidades

- **Marca local poco conocida** fuera de su colonia; sin presupuesto de publicidad.
- **Catálogo pequeño** comparado con marketplaces.
- **Infraestructura en planes gratuitos:** el API en Render se duerme tras inactividad y la primera visita tarda.
- **Factura sin timbrar:** el XML no se timbra con un PAC, así que aún no es un CFDI válido ante el SAT.
- **Equipo reducido** (3 personas) para desarrollo, operación y atención.
- **Envíos manuales:** sin integración con paqueterías ni cálculo automático de envío.

## Oportunidades

- **Crecimiento del comercio electrónico en México** y adopción de pagos digitales (tarjeta, Mercado Pago, transferencias).
- **Auge del grooming masculino:** más hombres compran productos específicos para barba y cabello.
- **Clientes recurrentes:** la cita cada 2–4 semanas genera visitas repetidas al sitio para recomprar.
- **Asistentes de IA (MCP):** la tienda puede ser consultada por agentes de IA para buscar productos u horarios.
- **Alianzas** con marcas de productos y con otras barberías para vender en su nombre.
- **Mercado angloparlante** (turistas y extranjeros en Guadalajara) gracias al sitio en inglés y PayPal.

## Amenazas

- **Marketplaces grandes** (Mercado Libre, Amazon) con precios bajos y envío rápido.
- **Plataformas de reservas** especializadas (Booksy, Fresha y similares) que ya usan otras barberías.
- **Barberías competidoras** que venden y agendan por Instagram y WhatsApp sin costo.
- **Fraude y contracargos** en pagos en línea.
- **Cambios en tarifas o políticas** de los proveedores (comisiones de pago, límites de planes gratuitos).
- **Riesgos de seguridad** y de protección de datos personales (LFPDPPP).

## Estrategias derivadas (matriz FODA cruzada)

| | Estrategia |
| --- | --- |
| **FO** (usar fortalezas para oportunidades) | Recordatorio de recompra al confirmar cita; promocionar en Google Maps la reserva en línea; exponer catálogo y agenda vía MCP. |
| **DO** (corregir debilidades con oportunidades) | Integrar un PAC para timbrar facturas; integrar una paquetería con API de guías; sumar productos de marcas aliadas. |
| **FA** (usar fortalezas contra amenazas) | Diferenciarse con asesoría del barbero y paquete servicio + producto que un marketplace no ofrece; validar pagos por webhook firmado para reducir fraude. |
| **DA** (reducir debilidades y amenazas) | Migrar el API a un plan sin suspensión al tener ventas; aviso de privacidad y mínimos datos personales; monitoreo con `/health` y alertas del pipeline. |
