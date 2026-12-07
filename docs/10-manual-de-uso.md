# Manual de uso

## Cliente

### Comprar productos

1. Entra a https://checo-barber.vercel.app y elige una categoría o un producto.
2. Pulsa **Agregar al carrito**. El contador del carrito se actualiza; el carrito se conserva aunque cierres el navegador.
3. Abre el carrito, ajusta cantidades y pulsa **Continuar**.
4. Inicia sesión o regístrate (nombre, teléfono, correo y contraseña).
5. Elige la entrega:
   - **Envío a domicilio:** escribe la dirección.
   - **Recoger en tienda:** habilita pagar con terminal o efectivo en el local.
6. Elige el pago:
   - **Mercado Pago:** captura la tarjeta en el formulario seguro.
   - **PayPal:** pulsa el botón y confirma en la ventana de PayPal.
7. Al aprobarse el pago llegas a la página de **seguimiento** del pedido y recibes la factura por correo.

> En el entorno de pruebas usa las tarjetas de prueba de Mercado Pago y una cuenta sandbox de PayPal.

### Agendar una cita

1. Entra a **Citas**.
2. Elige servicio y fecha. Se muestran solo las horas libres (lunes a sábado, 10:00 a 19:00).
3. Elige la hora y confirma. Puedes añadir la cita a tu calendario con el botón que aparece.

### Mis compras y facturas

- **Mis compras** muestra tus pedidos y su estado.
- En **Datos fiscales** guarda tu RFC, razón social, régimen, código postal y uso de CFDI para que tus facturas salgan a tu nombre. Sin datos se factura a Público en general.
- Desde cada pedido pagado puedes descargar el XML o pedir que se reenvíe.

### Idioma y modo sin conexión

- El selector **ES | EN** cambia el idioma del catálogo y el carrito.
- El sitio se puede instalar como app (PWA). Sin conexión puedes seguir viendo el catálogo.

## Administrador

Para tener rol de administrador, otro administrador lo asigna en **Usuarios** (o la primera vez con SQL, ver README).

| Sección | Qué puedes hacer |
| --- | --- |
| **Resumen** | Ventas del día y del periodo, gráficas por día y mes, ingresos por categoría y servicio, métodos de pago, mapa de calor de citas |
| **Productos** | Crear, editar y eliminar; subir foto (Cloudinary). Al crear, los clientes conectados reciben un aviso |
| **Categorías** | Crear categorías y ver sus productos |
| **Pedidos** | Ver pedidos y avanzar su estado: pendiente → en proceso → realizado |
| **Cobros** | Pedidos para recoger: enviar el cobro a la terminal Point, cancelarlo o registrar efectivo; sincronizar pagos con el proveedor |
| **Citas** | Ver la agenda y marcar citas como completadas o canceladas |
| **Facturas** | Ver el estado de cada factura, generarla con otros datos o reenviarla |
| **Usuarios** | Ver usuarios y cambiar su rol |

## Asistente de IA (MCP)

Conecta un cliente MCP a `https://<api>.onrender.com/mcp` (ver [09](09-api-graphql-y-mcp.md)) y pregunta, por ejemplo:

- "¿Qué aceites para barba hay y cuánto cuestan?"
- "¿Qué horarios hay el viernes para un corte clásico?"
- "Dame el resumen de ventas de los últimos 7 días" (requiere token de administrador).
