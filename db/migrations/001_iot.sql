-- Aplicar exclusivamente mediante server/migrate.mjs --apply, con autorización.
-- El ejecutor envuelve este archivo y su registro de versión en una transacción.
CREATE TABLE iot_dispositivos (
  id VARCHAR(64) PRIMARY KEY,
  destino_id VARCHAR(40) NOT NULL REFERENCES destinos(id),
  simulado BOOLEAN NOT NULL DEFAULT true CHECK (simulado = true),
  activo BOOLEAN NOT NULL DEFAULT true,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
  UNIQUE (id, destino_id)
);

CREATE TABLE iot_mediciones (
  id BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  dispositivo_id VARCHAR(64) NOT NULL,
  destino_id VARCHAR(40) NOT NULL,
  evento VARCHAR(20) NOT NULL CHECK (evento IN ('inicio', 'entrada', 'salida', 'sincronizacion')),
  visitantes INTEGER NOT NULL CHECK (visitantes >= 0),
  capacidad INTEGER NOT NULL CHECK (capacidad > 0),
  entradas INTEGER NOT NULL CHECK (entradas >= 0),
  salidas INTEGER NOT NULL CHECK (salidas >= 0),
  ocupacion NUMERIC(13,1) NOT NULL CHECK (ocupacion >= 0),
  simulado BOOLEAN NOT NULL CHECK (simulado = true),
  recibido_en TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
  FOREIGN KEY (dispositivo_id, destino_id) REFERENCES iot_dispositivos(id, destino_id),
  CHECK (entradas - salidas = visitantes),
  CHECK (ocupacion = round(visitantes::numeric * 100 / capacidad, 1))
);

CREATE INDEX iot_mediciones_destino_recibido_idx
  ON iot_mediciones (destino_id, recibido_en DESC, id DESC);
CREATE INDEX iot_mediciones_dispositivo_recibido_idx
  ON iot_mediciones (dispositivo_id, recibido_en DESC, id DESC);

-- Solo agrega el dispositivo de demostración. No altera el catálogo existente.
INSERT INTO iot_dispositivos (id, destino_id, simulado)
VALUES ('ESP32-COPAN-01', 'copan', true);
