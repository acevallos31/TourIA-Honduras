-- TourIA Honduras: demostracion academica. Precios y duraciones NO verificados.
CREATE TABLE IF NOT EXISTS destinos (
  id VARCHAR(40) PRIMARY KEY,
  nombre VARCHAR(160) NOT NULL,
  departamento VARCHAR(120) NOT NULL,
  categoria VARCHAR(40) NOT NULL,
  emoji VARCHAR(16),
  lat NUMERIC(9,6) NOT NULL,
  lon NUMERIC(9,6) NOT NULL,
  costo_estimado_hnl INTEGER NOT NULL CHECK (costo_estimado_hnl >= 0),
  dias_estimados INTEGER NOT NULL CHECK (dias_estimados > 0),
  color VARCHAR(40) NOT NULL,
  descripcion TEXT NOT NULL,
  actividades JSONB NOT NULL DEFAULT '[]'::jsonb,
  tiene_ra BOOLEAN NOT NULL DEFAULT false,
  origen VARCHAR(40) NOT NULL DEFAULT 'catalogo_academico',
  actualizado_en TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS destinos_categoria_idx ON destinos(categoria);
