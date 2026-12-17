// Contenido editorial. Los identificadores enlazan el catálogo existente;
// presupuestos, duración y reglas del planificador permanecen en destinations.mjs.
const source = (label, url) => ({label, url});
const attraction = (id, name, photo, location, description, activities, sources, nearby = false) =>
  ({id, name, photo, location, description, activities, sources, nearby});

export const guideSources = {
  copan: source('UNESCO · Sitio maya de Copán', 'https://whc.unesco.org/en/list/129/'),
  ihahCopan: source('IHAH · Parque Arqueológico Copán', 'https://ihah.hn/parque-arqueologico-copan/'),
  roatan: source('Roatan Tourism Bureau · Comunidades de la isla', 'https://roatantourismbureau.com/roatan-communities'),
  gumbalimba: source('Gumbalimba Park · Información del parque', 'https://gumbalimbapark.com/'),
  yojoa: source('IHAH · Parque Los Naranjos', 'https://ihah.hn/parque-los-naranjos/'),
  aventura: source('Instituto Hondureño de Turismo · Aventura', 'https://honduras.travel/aventura.php'),
  naturaleza: source('Instituto Hondureño de Turismo · Naturaleza', 'https://honduras.travel/naturaleza.php'),
  playas: source('Instituto Hondureño de Turismo · Playas', 'https://honduras.travel/en/beaches.php'),
  omoa: source('IHAH · Fortaleza San Fernando de Omoa', 'https://ihah.hn/fortaleza-san-fernando-de-omoa/'),
  pico: source('Visita Atlántida · Senderismo en Pico Bonito', 'https://visitatlantida.com/en/location/atlantida-region/la-ceiba-city/pico-bonito-national-park/hiking-in-pico-bonito-national-park/'),
  comayagua: source('Municipalidad de Comayagua · Mapa turístico', 'https://amcomayagua.com/mapa-turistico.htm'),
  museoComayagua: source('IHAH · Museo de Comayagua', 'https://ihah.hn/museo-de-comayagua/'),
  lancetilla: source('Fiocruz · Guía de centros y museos: Lancetilla, p. 415', 'https://museudavida.fiocruz.br/images/Publicacoes_Educacao/PDFs/GuiaAmericaLatinaEspanhol.pdf#page=415'),
  atlantida: source('Visita Atlántida · Destino Tela', 'https://visitatlantida.com/'),
  izopo: source('Visita Atlántida · Parque Nacional Punta Izopo', 'https://visitatlantida.com/en/location/atlantida-region/tela-city/punta-izopo-national-park/'),
  gracias: source('AECID · Patrimonio y desarrollo en Colosuca', 'https://www.aecid.es/documents/d/oce-honduras/aecid_colosuca_2022'),
  galeano: source('AECID · Centro Cultural Casa Galeano', 'https://www.aecid.es/documents/d/oce-honduras/casa_galeano'),
  celaque: source('Gobernación · Línea base del municipio de Gracias, p. 69', 'https://www.sgjd.gob.hn/biblioteca-virtual/docspdm/linea-base/13-lempira/1526-linea-base-gracias-lempira/file#page=69'),
};

export const destinationGuides = {
  copan: {
    slug: 'copan-ruinas', title: 'Copán, historias talladas en piedra.',
    location: 'Valle de Copán · Occidente de Honduras',
    intro: 'Una ciudad maya que se descubre con calma: plazas, esculturas y arquitectura permiten acercarse a la memoria de sus gobernantes y a la vida de sus habitantes.',
    contextTitle: 'Un paisaje cultural maya',
    context: 'Copán forma parte del Patrimonio Mundial de la UNESCO. Su conjunto monumental conserva testimonios de la escritura, el arte y la organización de una ciudad maya. El museo complementa la visita al aire libre y ayuda a interpretar las piezas sin perder de vista su contexto.',
    tips: ['Recorre los espacios habilitados y respeta las barreras de conservación.', 'Combina el parque y el museo; confirma por separado el acceso a cada espacio.'],
    sources: ['copan', 'ihahCopan'],
    attractions: [
      attraction('escalinata', 'Escalinata Jeroglífica', 'copan-escalinata', 'Conjunto principal del parque arqueológico', 'Sus bloques inscritos acercan al visitante a la escritura y la historia dinástica de Copán. Observa el monumento desde las zonas autorizadas.', ['Lectura del paisaje', 'Historia maya'], ['copan', 'ihahCopan']),
      attraction('gran-plaza', 'Gran Plaza y estelas', 'copan-plaza', 'Conjunto principal del parque arqueológico', 'La plaza reúne monumentos esculpidos que representan a gobernantes. Un recorrido pausado permite apreciar sus relieves y su relación con el espacio ceremonial.', ['Escultura', 'Fotografía'], ['copan', 'ihahCopan']),
      attraction('juego-pelota', 'Juego de pelota', 'copan-pelota', 'Conjunto principal del parque arqueológico', 'Las plataformas delimitan un espacio de práctica ceremonial mesoamericana. Su arquitectura permite entender otra dimensión de la vida pública de la ciudad.', ['Arquitectura', 'Caminata cultural'], ['copan', 'ihahCopan']),
      attraction('museo-escultura', 'Museo de Escultura Maya', 'copan-museo', 'Área de acceso al parque arqueológico', 'Las piezas y reconstrucciones del museo ayudan a reconocer los detalles de los edificios y a interpretar el trabajo escultórico del sitio.', ['Museo', 'Interpretación patrimonial'], ['ihahCopan']),
    ],
  },
  roatan: {
    slug: 'roatan', title: 'Roatán, el Caribe a tu ritmo.',
    location: 'Islas de la Bahía · Caribe hondureño',
    intro: 'Playas claras, pueblos costeros y encuentros con la naturaleza. Explora la isla combinando el mar con su diversidad cultural, sin reducir el viaje a una sola playa.',
    contextTitle: 'Una isla, distintas maneras de vivir el Caribe',
    context: 'West Bay y West End concentran parte de la oferta de playa del occidente de la isla. Hacia Punta Gorda, el patrimonio garífuna ofrece otra perspectiva de Roatán. Los arrecifes y la vida marina requieren una visita cuidadosa: evita tocar el coral y respeta la fauna.',
    tips: ['Confirma las condiciones del mar con operadores locales antes de salir.', 'Acuerda traslados entre comunidades y respeta los espacios de vida de sus habitantes.'],
    sources: ['roatan', 'gumbalimba', 'playas'],
    attractions: [
      attraction('west-bay', 'Playa de West Bay', 'roatan', 'Extremo occidental de Roatán', 'Una playa de arena clara para caminar junto al mar y acercarse al paisaje arrecifal con operadores responsables.', ['Playa', 'Snorkel con operador'], ['playas']),
      attraction('half-moon-bay', 'West End y Half Moon Bay', 'roatan-half-moon', 'Comunidad de West End', 'La bahía y el pueblo se pueden explorar a pie. Combina una pausa frente al agua con la gastronomía y los pequeños negocios locales.', ['Paseo costero', 'Gastronomía'], ['roatan']),
      attraction('gumbalimba', 'Parque Gumbalimba', 'roatan-gumbalimba', 'Sector de West Bay', 'Un parque privado que combina jardines, recorridos de naturaleza y playa. Consulta directamente sus actividades y condiciones de visita.', ['Jardines', 'Recorrido guiado'], ['gumbalimba']),
      attraction('punta-gorda', 'Comunidad de Punta Gorda', 'roatan-punta-gorda', 'Costa norte, sector oriental de Roatán', 'Una parada para conocer el patrimonio garífuna de la isla. Prefiere experiencias culturales organizadas por la comunidad y pide permiso antes de fotografiar personas.', ['Cultura garífuna', 'Gastronomía local'], ['roatan', 'playas']),
    ],
  },
  yojoa: {
    slug: 'lago-de-yojoa', title: 'Yojoa, naturaleza que invita a quedarse.',
    location: 'Cuenca del Lago de Yojoa · Centro-occidente de Honduras',
    intro: 'Agua, montañas y aves marcan el ritmo de esta región. El lago es el punto de partida para combinar paisaje, arqueología y excursiones por sus alrededores.',
    contextTitle: 'Un viaje por la cuenca',
    context: 'La región del lago reúne ambientes acuáticos y montañosos. Los Naranjos suma una mirada a la ocupación prehispánica de la zona. Pulhapanzak y Cerro Azul Meámbar son salidas cercanas que requieren traslado: no se encuentran dentro del lago.',
    tips: ['Lleva binoculares para observar aves sin acercarte a sus nidos.', 'Reserva tiempo de traslado para las excursiones fuera de la ribera.'],
    sources: ['yojoa', 'aventura', 'naturaleza'],
    attractions: [
      attraction('lago', 'Paisaje del Lago de Yojoa', 'yojoa', 'Ribera del Lago de Yojoa', 'Disfruta el paisaje desde accesos y establecimientos habilitados. La observación de aves y la gastronomía local complementan una pausa junto al agua.', ['Paisaje', 'Aves', 'Gastronomía'], ['aventura']),
      attraction('los-naranjos', 'Parque Ecoarqueológico Los Naranjos', 'yojoa-naranjos', 'Sector norte del lago', 'El parque combina vestigios arqueológicos con ambientes naturales de la cuenca. Sus senderos permiten relacionar el patrimonio cultural con el entorno del lago.', ['Arqueología', 'Senderos'], ['yojoa']),
      attraction('pulhapanzak', 'Cataratas de Pulhapanzak', 'yojoa-pulhapanzak', 'Buenaventura, zona de San Buenaventura · Cortés', 'El río Lindo forma esta cascada en la región de influencia de Yojoa. Es una excursión independiente; consulta al operador el acceso a miradores y actividades.', ['Cascada', 'Fotografía'], ['aventura'], true),
      attraction('panacam', 'Parque Nacional Cerro Azul Meámbar', 'yojoa-panacam', 'Montañas al este del lago', 'El bosque y los senderos de PANACAM ofrecen una experiencia diferente a la ribera. Planea el acceso por tierra y confirma las rutas habilitadas.', ['Senderismo', 'Observación de aves'], ['naturaleza'], true),
    ],
  },
  omoa: {
    slug: 'fortaleza-de-omoa', title: 'Omoa, memoria frente al Caribe.',
    location: 'Omoa · Cortés · Costa norte',
    intro: 'La piedra de la fortaleza y el paisaje costero cuentan historias distintas de un mismo lugar. Alterna patrimonio, paseo junto al mar y una salida de naturaleza por el municipio.',
    contextTitle: 'Un puerto y su patrimonio',
    context: 'La Fortaleza de San Fernando es uno de los principales testimonios de arquitectura defensiva colonial en Honduras. La visita se puede complementar con espacios costeros de Omoa. Las excursiones de montaña se realizan fuera del recinto histórico y necesitan organización propia.',
    tips: ['Recorre únicamente las áreas autorizadas del monumento.', 'Consulta el estado del acceso y las actividades directamente con cada administrador.'],
    sources: ['omoa', 'playas', 'naturaleza'],
    attractions: [
      attraction('fortaleza', 'Fortaleza de San Fernando', 'omoa', 'Recinto histórico de Omoa', 'Sus muros y espacios interiores permiten acercarse a la defensa del Caribe colonial. Recorre el conjunto atendiendo a la señalización patrimonial.', ['Historia', 'Arquitectura'], ['omoa']),
      attraction('playa', 'Playa de Omoa', 'omoa-playa', 'Zona costera de la ciudad de Omoa', 'Una pausa frente al Caribe para pasear, contemplar la bahía y conocer la cocina costera en los establecimientos del lugar.', ['Playa', 'Gastronomía'], ['playas']),
      attraction('parque-central', 'Parque central y plazas de Omoa', 'omoa-parque', 'Centro urbano y frente costero de Omoa', 'El parque y las plazas con motivos marinos conectan la vida de la ciudad con su entorno caribeño. Inclúyelos en un paseo por los espacios públicos.', ['Paseo urbano', 'Fotografía'], ['playas']),
      attraction('rawacala', 'Rawacala Eco Tour', 'omoa-rawacala', 'Zona de montaña del municipio de Omoa', 'Una reserva privada con recorridos de bosque y cascada. La visita requiere coordinar el traslado y las actividades directamente con el operador.', ['Bosque', 'Cascada'], ['naturaleza', 'playas'], true),
    ],
  },
  pico: {
    slug: 'pico-bonito', title: 'Pico Bonito, un encuentro con el bosque.',
    location: 'Cordillera Nombre de Dios · Accesos desde Atlántida',
    intro: 'Bosque, agua y montaña muy cerca de La Ceiba. Sus accesos ofrecen recorridos diferentes: elige una ruta adecuada a tu condición y organízala con guías de la zona.',
    contextTitle: 'Un parque que se conoce por sus accesos',
    context: 'Pico Bonito conserva ambientes de bosque y una topografía exigente. El área del Cangrejal y el sector del río Zacate permiten aproximarse al parque por rutas distintas. El río Cangrejal es un corredor vecino y límite natural, no un único sendero que recorra todo el parque.',
    tips: ['Coordina con un guía local la ruta, el estado del río y el regreso.', 'Lleva agua, calzado de senderismo e impermeable; respeta cierres por condiciones meteorológicas.'],
    sources: ['pico', 'aventura'],
    attractions: [
      attraction('bosque', 'Bosque del Parque Nacional Pico Bonito', 'pico', 'Áreas habilitadas del parque nacional', 'La vegetación y los sonidos del bosque invitan a observar con calma. La fotografía muestra el paisaje del parque, sin atribuirlo a un sendero específico.', ['Observación de naturaleza', 'Fotografía'], ['pico']),
      attraction('cangrejal', 'Cuenca del río Cangrejal', 'pico-cangrejal', 'Corredor del Cangrejal, junto al parque', 'Un entorno de río y montaña desde el que se organizan visitas a la zona. Las actividades en el agua dependen del caudal y de operadores especializados.', ['Paisaje de río', 'Aventura con operador'], ['pico'], true),
      attraction('bejuco', 'Cascada El Bejuco', 'pico-bejuco', 'Acceso al parque desde el área del Cangrejal', 'Una ruta de senderismo que lleva a una cascada del parque. Confirma con el guía el acceso, la dificultad y si las condiciones permiten completar el recorrido.', ['Senderismo guiado', 'Cascada'], ['pico']),
      attraction('zacate', 'Sendero del río Zacate', 'pico-zacate', 'Sector del río Zacate, Pico Bonito', 'El recorrido sigue el ambiente del río y conduce hacia una cascada. Es otro acceso al parque y debe planificarse como una salida propia.', ['Bosque', 'Ruta junto al río'], ['aventura']),
    ],
  },
  comayagua: {
    slug: 'comayagua', title: 'Comayagua, historia a cada paso.',
    location: 'Centro histórico de Comayagua · Comayagua',
    intro: 'Plazas, templos y patios construyen un paseo de escala humana. Recorre el centro histórico y encuentra distintas capas de la memoria del valle en sus edificios y museos.',
    contextTitle: 'Una ciudad para recorrer a pie',
    context: 'El patrimonio de Comayagua conecta la arquitectura religiosa, la antigua administración colonial y la historia regional. El museo aporta una perspectiva arqueológica que complementa la lectura de sus calles y plazas. Las tradiciones locales dan continuidad a estos espacios.',
    tips: ['Respeta el uso religioso de los templos y las indicaciones para fotografías.', 'Verifica la apertura de los edificios antes de organizar la visita interior.'],
    sources: ['comayagua', 'museoComayagua'],
    attractions: [
      attraction('catedral', 'Catedral de la Inmaculada Concepción', 'comayagua', 'Frente a la Plaza Central León Alvarado', 'La fachada y su torre son una referencia del paisaje urbano. Acércate al templo con respeto a sus celebraciones y espacios de culto.', ['Arquitectura', 'Patrimonio religioso'], ['comayagua']),
      attraction('plaza-leon', 'Plaza Central León Alvarado', 'comayagua-plaza', 'Centro histórico de Comayagua', 'El espacio abierto frente a la catedral invita a iniciar el paseo, observar la vida de la ciudad y situar los edificios del entorno.', ['Paseo urbano', 'Fotografía'], ['comayagua']),
      attraction('museo', 'Museo de Arqueología de Comayagua', 'comayagua-museo', 'Centro histórico · Museo de Comayagua del IHAH', 'Sus colecciones acercan a la historia del valle, incluida su herencia prehispánica. Es una parada para ampliar lo que cuentan los edificios del centro.', ['Museo', 'Historia regional'], ['museoComayagua', 'comayagua']),
      attraction('la-merced', 'Iglesia de La Merced', 'comayagua-merced', 'Centro histórico de Comayagua', 'Este templo forma parte del recorrido patrimonial de la ciudad. Observa su arquitectura desde la plaza y consulta la posibilidad de visitar el interior.', ['Arquitectura religiosa', 'Paseo cultural'], ['comayagua']),
      attraction('caxa-real', 'Caxa Real', 'comayagua-caxa', 'Centro histórico de Comayagua', 'El antiguo edificio de administración y resguardo de tributos recuerda el papel de Comayagua durante el periodo colonial.', ['Historia', 'Arquitectura'], ['comayagua']),
    ],
  },
  tela: {
    slug: 'tela', title: 'Tela, entre jardines y mar.',
    location: 'Bahía de Tela · Atlántida',
    intro: 'El Caribe se encuentra con jardines y áreas protegidas. Combina una pausa en la playa con salidas de naturaleza que permitan descubrir la diversidad de la bahía.',
    contextTitle: 'Una bahía con distintos paisajes',
    context: 'La ciudad sirve de base para conocer el Jardín Botánico Lancetilla y organizar excursiones a los parques de su entorno. Punta Sal pertenece al Parque Nacional Jeannette Kawas; Punta Izopo es otra área protegida. Cada salida tiene accesos y condiciones propias.',
    tips: ['Acuerda las excursiones a áreas protegidas con guías y operadores de la zona.', 'Respeta manglares y fauna; evita dejar residuos en playas y senderos.'],
    sources: ['playas', 'naturaleza', 'lancetilla', 'atlantida', 'izopo'],
    attractions: [
      attraction('playa', 'Playa de Tela', 'tela', 'Frente costero de la ciudad de Tela', 'Una pausa junto a la bahía para caminar por la arena y conocer la oferta gastronómica de la ciudad.', ['Playa', 'Paseo costero'], ['atlantida']),
      attraction('lancetilla', 'Jardín Botánico Lancetilla', 'tela-lancetilla', 'Acceso al sur de Tela', 'Sus colecciones vegetales y senderos permiten acercarse a la diversidad de las plantas. Consulta con el jardín qué recorridos se encuentran abiertos.', ['Botánica', 'Senderos'], ['lancetilla'], true),
      attraction('punta-sal', 'Punta Sal · Parque Nacional Jeannette Kawas', 'tela-punta-sal', 'Sector occidental de la bahía de Tela', 'Bosque y costa forman parte del paisaje de esta península protegida. Coordina con un operador el traslado y el recorrido permitido.', ['Naturaleza', 'Paisaje costero'], ['playas', 'naturaleza'], true),
      attraction('punta-izopo', 'Parque Nacional Punta Izopo', 'tela-punta-izopo', 'Sector oriental de la bahía de Tela', 'Los humedales y manglares ofrecen una experiencia distinta a la playa. La visita debe coordinarse para respetar los ecosistemas y las condiciones del acceso.', ['Manglar', 'Observación de naturaleza'], ['izopo'], true),
    ],
  },
  lempira: {
    slug: 'gracias', title: 'Gracias, cultura al pie de la montaña.',
    location: 'Gracias · Lempira · Occidente de Honduras',
    intro: 'Calles, iglesias y casas patrimoniales para descubrir el occidente. El viaje continúa hacia los bosques de Celaque, en una excursión distinta al paseo por el casco histórico.',
    contextTitle: 'Patrimonio vivo en la región de Colosuca',
    context: 'El centro de Gracias forma parte del paisaje cultural de la región de Colosuca. El Fuerte San Cristóbal y Casa Galeano ofrecen perspectivas complementarias de su historia. La montaña de Celaque se encuentra fuera del centro urbano y requiere una planificación de naturaleza independiente.',
    tips: ['Combina el paseo urbano con los espacios de interpretación cultural.', 'Para Celaque, consulta rutas habilitadas, guía y equipo según la caminata elegida.'],
    sources: ['gracias', 'galeano', 'celaque'],
    attractions: [
      attraction('san-cristobal', 'Fuerte San Cristóbal', 'lempira', 'Cerro San Cristóbal, ciudad de Gracias', 'El recinto defensivo permite acercarse al patrimonio de la ciudad y observarla desde lo alto. Es una parada para entender su relación con el paisaje.', ['Patrimonio', 'Panorámicas'], ['gracias']),
      attraction('san-marcos', 'Iglesia de San Marcos y centro histórico', 'gracias-parque', 'Casco histórico de Gracias', 'El templo y los espacios de su entorno forman parte del paseo urbano. Recorre las calles atendiendo al uso cotidiano y religioso de sus edificios.', ['Arquitectura', 'Paseo cultural'], ['gracias']),
      attraction('casa-galeano', 'Centro Cultural Casa Galeano', 'gracias-galeano', 'Plaza San Sebastián, Gracias', 'Esta casa patrimonial alberga un espacio de interpretación de la historia y la cultura de Colosuca. Sus ambientes completan la visita del centro histórico.', ['Museo', 'Cultura de Colosuca'], ['galeano']),
      attraction('celaque', 'Parque Nacional Montaña de Celaque', 'gracias-celaque', 'Macizo de Celaque, fuera de la ciudad de Gracias', 'Una salida al bosque y la montaña que requiere elegir ruta y condiciones de acceso. No es una extensión peatonal del circuito urbano.', ['Senderismo', 'Bosque'], ['celaque'], true),
    ],
  },
};

export const guideFor = id => Object.hasOwn(destinationGuides, id) ? destinationGuides[id] : null;
export const guideHref = id => guideFor(id) ? `/destinos/${guideFor(id).slug}` : '/#explorar';
export const destinationIdForSlug = slug => Object.keys(destinationGuides).find(id => destinationGuides[id].slug === slug || id === slug);
