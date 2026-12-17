-- Aplicar exclusivamente mediante server/migrate.mjs --apply, con autorización.
-- Solicitudes de información enviadas desde /propuesta: datos mínimos y consentimiento explícito.
CREATE TABLE solicitudes_contacto (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  nombre VARCHAR(80) NOT NULL CHECK (char_length(btrim(nombre)) >= 2),
  correo VARCHAR(160) NOT NULL CHECK (correo ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]{2,}$'),
  perfil VARCHAR(20) NOT NULL CHECK (perfil IN ('viajero', 'operador', 'docente', 'otro')),
  mensaje VARCHAR(1000) NOT NULL CHECK (char_length(btrim(mensaje)) >= 10),
  consentimiento BOOLEAN NOT NULL CHECK (consentimiento = true),
  creado_en TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp()
);

CREATE INDEX solicitudes_contacto_creado_idx ON solicitudes_contacto (creado_en DESC);
