-- ============================================================
-- 003 · Facturación (CFDI 4.0 en XML, enviada por correo con Resend)
-- Tablas que usan back/src/facturacion/service.js y back/src/payments/routes.js.
-- Es segura de correr en una base que ya las tenga (IF NOT EXISTS).
-- ============================================================

-- Datos fiscales que el cliente guarda una vez para todas sus facturas
CREATE TABLE IF NOT EXISTS datos_fiscales (
  usuario_id      INT          PRIMARY KEY REFERENCES usuario(id) ON DELETE CASCADE,
  rfc             VARCHAR(13)  NOT NULL,
  razon_social    VARCHAR(255) NOT NULL,
  regimen_fiscal  VARCHAR(3)   NOT NULL,
  codigo_postal   VARCHAR(5)   NOT NULL,
  uso_cfdi        VARCHAR(4)   NOT NULL
);

-- Una factura por pedido pagado
CREATE TABLE IF NOT EXISTS factura (
  id              SERIAL       PRIMARY KEY,
  pedido_id       INT          NOT NULL UNIQUE REFERENCES pedido(id) ON DELETE CASCADE,
  serie           VARCHAR(25)  NOT NULL,
  folio           VARCHAR(40)  NOT NULL,
  -- Receptor elegido por el admin: null = datos guardados del cliente, {"general": true} = Público en general
  receptor        JSONB,
  correo_destino  VARCHAR(128),
  estado          VARCHAR(10)  NOT NULL DEFAULT 'generando'
                  CHECK (estado IN ('generando', 'generada', 'enviada', 'error')),
  error           TEXT,
  xml             TEXT,
  enviada_en      TIMESTAMPTZ,
  creada_en       TIMESTAMPTZ  NOT NULL DEFAULT now()
);
