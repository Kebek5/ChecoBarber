# SFW · Alcance funcional

Categoría de productos elegida: **productos para cuidado del cabello y la barba**, más la reserva de **servicios de barbería**.

## Roles

| Rol | Descripción |
| --- | --- |
| Visitante | Navega el catálogo, usa el carrito, cambia de idioma |
| Cliente | Visitante registrado: compra, paga, agenda citas, ve sus compras y facturas |
| Administrador | Gestiona catálogo, usuarios, pedidos, cobros, citas y facturas; ve estadísticas |
| Asistente de IA | Consulta la tienda mediante el servidor MCP con los permisos del token que use |

## Requisitos funcionales

### Catálogo (RF-01 a RF-05)

| Id | Requisito | Rol |
| --- | --- | --- |
| RF-01 | Ver página de inicio con categorías y productos destacados | Visitante |
| RF-02 | Ver productos por categoría | Visitante |
| RF-03 | Ver la ficha de un producto (foto, descripción, precio, existencias) | Visitante |
| RF-04 | Recibir aviso en tiempo real cuando se publica un producto nuevo (WebSocket) | Visitante |
| RF-05 | Navegar el catálogo en español o inglés | Visitante |

### Carrito y compra (RF-06 a RF-12)

| Id | Requisito | Rol |
| --- | --- | --- |
| RF-06 | Agregar, restar y quitar productos del carrito; el carrito se conserva al cerrar el navegador | Visitante |
| RF-07 | Registrarse e iniciar sesión | Visitante |
| RF-08 | Elegir entrega: envío a domicilio (con dirección) o recoger en tienda | Cliente |
| RF-09 | Pagar con Mercado Pago (tarjeta) o PayPal | Cliente |
| RF-10 | Elegir pago en tienda con terminal o efectivo (solo al recoger) | Cliente |
| RF-11 | Consultar el estado de un pedido con su referencia | Cliente |
| RF-12 | Ver el historial de compras | Cliente |

### Citas (RF-13 a RF-15)

| Id | Requisito | Rol |
| --- | --- | --- |
| RF-13 | Ver servicios con precio y duración | Visitante |
| RF-14 | Ver horarios libres de un día (10:00–19:00, cerrado domingo) y agendar | Cliente |
| RF-15 | Añadir la cita al calendario propio; la cita se crea en Google Calendar de la barbería | Cliente |

### Facturación (RF-16 a RF-17)

| Id | Requisito | Rol |
| --- | --- | --- |
| RF-16 | Guardar datos fiscales (RFC, razón social, régimen, CP, uso de CFDI) | Cliente |
| RF-17 | Recibir la factura XML por correo al aprobarse el pago y descargarla | Cliente |

### Panel administrativo (RF-18 a RF-26)

| Id | Requisito | Rol |
| --- | --- | --- |
| RF-18 | Ver resumen y estadísticas de ventas, citas y productos | Admin |
| RF-19 | Crear, editar y eliminar productos con foto (Cloudinary) | Admin |
| RF-20 | Crear y ver categorías | Admin |
| RF-21 | Ver usuarios y cambiar su rol | Admin |
| RF-22 | Ver pedidos y avanzar su estado (pendiente → en proceso → realizado) | Admin |
| RF-23 | Cobrar pedidos en tienda con terminal Point o registrar efectivo | Admin |
| RF-24 | Ver y cambiar el estado de las citas | Admin |
| RF-25 | Ver, generar y reenviar facturas | Admin |
| RF-26 | Sincronizar el estado de pagos con el proveedor | Admin |

### Integración con IA (RF-27)

| Id | Requisito | Rol |
| --- | --- | --- |
| RF-27 | Consultar catálogo, servicios, horarios, pedidos y ventas mediante MCP | Asistente de IA |

## Requisitos no funcionales

| Id | Requisito |
| --- | --- |
| RNF-01 | **Seguridad:** contraseñas con bcrypt (12 rondas), sesiones JWT HS256 con expiración, autorización por rol en cada resolver, webhooks validados, secretos solo en variables de entorno |
| RNF-02 | **Rendimiento:** Lighthouse Mobile ≥ 80 en Performance |
| RNF-03 | **Accesibilidad:** Lighthouse ≥ 90, contraste 4.5:1, navegación por teclado |
| RNF-04 | **SEO:** Lighthouse ≥ 90, sitemap, robots, datos estructurados |
| RNF-05 | **Disponibilidad:** PWA con modo sin conexión para el catálogo |
| RNF-06 | **Escalabilidad:** front sin estado en funciones serverless (Vercel), pool de conexiones a PostgreSQL, bases administradas |
| RNF-07 | **Mantenibilidad:** front con arquitectura limpia (dominio, aplicación, infraestructura, presentación); pruebas automatizadas |
| RNF-08 | **Automatización:** cada cambio pasa por CI (pruebas, auditoría, build, CodeQL) y se despliega automáticamente |

## Fuera de alcance

Timbrado ante el SAT, guías de paquetería automáticas, app nativa, programa de lealtad, multi-sucursal.
