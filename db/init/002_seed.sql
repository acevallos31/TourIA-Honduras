-- Seed inicial academico, precios ilustrativos NO verificados.
INSERT INTO destinos (id,nombre,departamento,categoria,emoji,lat,lon,costo_estimado_hnl,dias_estimados,color,descripcion,actividades,tiene_ra) VALUES
('copan', 'Copán Ruinas', 'Copán', 'Cultura', '🏛️', 14.8401, -89.1437, 1800, 2, 'terracotta', 'Patrimonio arqueológico y recorridos culturales por el occidente hondureño.', '["Arqueología","Historia maya","Caminatas culturales"]', TRUE),
('roatan', 'Roatán', 'Islas de la Bahía', 'Playa', '🏝️', 16.317, -86.5378, 5200, 3, 'turquoise', 'Playas caribeñas, arrecifes y actividades marinas.', '["Snorkel","Playas","Naturaleza"]', FALSE),
('yojoa', 'Lago de Yojoa', 'Cortés / Santa Bárbara', 'Naturaleza', '🌿', 14.8744, -87.9826, 1200, 1, 'forest', 'Paisajes de lago, observación de aves y gastronomía local.', '["Senderos","Gastronomía","Observación de aves"]', FALSE),
('omoa', 'Fortaleza de San Fernando', 'Cortés', 'Cultura', '🏰', 15.7705, -88.0343, 850, 1, 'sand', 'Fortaleza histórica en Omoa, con arquitectura y relatos del Caribe colonial.', '["Historia","Fotografía","Arquitectura"]', TRUE),
('pico', 'Parque Nacional Pico Bonito', 'Atlántida', 'Naturaleza', '⛰️', 15.675, -86.857, 2400, 2, 'moss', 'Bosque tropical, rutas de senderismo y experiencias de naturaleza.', '["Senderismo","Bosque","Aventura"]', TRUE),
('comayagua', 'Comayagua colonial', 'Comayagua', 'Cultura', '⛪', 14.4619, -87.637, 1000, 1, 'clay', 'Centro histórico, arquitectura religiosa y tradiciones culturales.', '["Centro histórico","Museos","Fotografía"]', FALSE),
('tela', 'Tela', 'Atlántida', 'Playa', '🌊', 15.7746, -87.4673, 1900, 2, 'sea', 'Playas, naturaleza costera y opciones para escapadas familiares.', '["Playas","Relajación","Gastronomía"]', FALSE),
('lempira', 'Gracias', 'Lempira', 'Cultura', '🏞️', 14.5908, -88.5834, 1450, 2, 'mountain', 'Centro colonial, tradiciones locales y paisajes montañosos.', '["Cultura","Arquitectura","Montaña"]', FALSE)
ON CONFLICT (id) DO NOTHING;
