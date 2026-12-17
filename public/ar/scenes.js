/* Los modelos son maquetas ARTISTICAS, no reproducciones fieles de sitios reales. */
(function () {
  const scenes = {
    copan: {
      name: 'Copán Ruinas',
      message: 'Representación ilustrativa de arquitectura escalonada.',
      parts: [
        [
          'a-box',
          {
            position: '0 .05 0',
            width: '1.25',
            height: '.1',
            depth: '1',
            color: '#6f5e4c',
          },
        ],
        [
          'a-box',
          {
            position: '0 .17 0',
            width: '1',
            height: '.16',
            depth: '.83',
            color: '#b1a188',
          },
        ],
        [
          'a-box',
          {
            position: '0 .31 0',
            width: '.85',
            height: '.13',
            depth: '.7',
            color: '#aa9274',
          },
        ],
        [
          'a-box',
          {
            position: '0 .44 0',
            width: '.68',
            height: '.13',
            depth: '.55',
            color: '#b7a182',
          },
        ],
        [
          'a-box',
          {
            position: '0 .56 0',
            width: '.45',
            height: '.15',
            depth: '.35',
            color: '#ccad83',
          },
        ],
        [
          'a-box',
          {
            position: '0 .69 0',
            width: '.20',
            height: '.13',
            depth: '.2',
            color: '#6f5340',
          },
        ],
        [
          'a-box',
          {
            position: '0 .22 .46',
            width: '.2',
            height: '.09',
            depth: '.12',
            color: '#ded0bb',
          },
        ],
        [
          'a-box',
          {
            position: '0 .34 .40',
            width: '.2',
            height: '.08',
            depth: '.12',
            color: '#ded0bb',
          },
        ],
        [
          'a-box',
          {
            position: '0 .46 .33',
            width: '.2',
            height: '.08',
            depth: '.12',
            color: '#ded0bb',
          },
        ],
      ],
    },
    omoa: {
      name: 'Fortaleza de San Fernando',
      message: 'Maqueta esquemática de una fortaleza histórica.',
      parts: [
        [
          'a-box',
          {
            position: '0 .04 0',
            width: '1.3',
            height: '.08',
            depth: '1.1',
            color: '#678877',
          },
        ],
        [
          'a-box',
          {
            position: '0 .22 -.44',
            width: '1.15',
            height: '.29',
            depth: '.13',
            color: '#c8b391',
          },
        ],
        [
          'a-box',
          {
            position: '0 .22 .44',
            width: '1.15',
            height: '.29',
            depth: '.13',
            color: '#bdaa84',
          },
        ],
        [
          'a-box',
          {
            position: '-.53 .22 0',
            width: '.13',
            height: '.29',
            depth: '.96',
            color: '#ceb796',
          },
        ],
        [
          'a-box',
          {
            position: '.53 .22 0',
            width: '.13',
            height: '.29',
            depth: '.96',
            color: '#ceb796',
          },
        ],
        [
          'a-cylinder',
          {
            position: '-.51 .29 -.42',
            radius: '.16',
            height: '.47',
            color: '#e0c69f',
          },
        ],
        [
          'a-cylinder',
          {
            position: '.51 .29 -.42',
            radius: '.16',
            height: '.47',
            color: '#e0c69f',
          },
        ],
        [
          'a-cylinder',
          {
            position: '-.51 .29 .42',
            radius: '.16',
            height: '.47',
            color: '#d0b38d',
          },
        ],
        [
          'a-cylinder',
          {
            position: '.51 .29 .42',
            radius: '.16',
            height: '.47',
            color: '#d0b38d',
          },
        ],
        [
          'a-box',
          {
            position: '0 .10 0',
            width: '.5',
            height: '.12',
            depth: '.25',
            color: '#8c795b',
          },
        ],
      ],
    },
    pico: {
      name: 'Parque Nacional Pico Bonito',
      message: 'Montañas estilizadas con árboles de bosque tropical.',
      parts: [
        [
          'a-cylinder',
          {
            position: '0 .025 0',
            radius: '.66',
            height: '.05',
            color: '#729a70',
          },
        ],
        [
          'a-cone',
          {
            position: '-.15 .36 -.12',
            'radius-bottom': '.46',
            'radius-top': '0',
            height: '.7',
            color: '#4f8061',
          },
        ],
        [
          'a-cone',
          {
            position: '.24 .26 -.16',
            'radius-bottom': '.37',
            'radius-top': '0',
            height: '.52',
            color: '#619d6d',
          },
        ],
        [
          'a-cone',
          {
            position: '-.15 .71 -.12',
            'radius-bottom': '.13',
            'radius-top': '0',
            height: '.13',
            color: '#d5d9c8',
          },
        ],
        [
          'a-cylinder',
          {
            position: '-.43 .12 .34',
            radius: '.027',
            height: '.22',
            color: '#775b41',
          },
        ],
        [
          'a-cone',
          {
            position: '-.43 .32 .34',
            'radius-bottom': '.15',
            'radius-top': '0',
            height: '.32',
            color: '#246647',
          },
        ],
        [
          'a-cylinder',
          {
            position: '.4 .11 .29',
            radius: '.023',
            height: '.2',
            color: '#775b41',
          },
        ],
        [
          'a-cone',
          {
            position: '.4 .28 .29',
            'radius-bottom': '.12',
            'radius-top': '0',
            height: '.29',
            color: '#2a7650',
          },
        ],
      ],
    },
  };
  // Procedural details use only original geometry, shared by both viewers.
  const box = (x, y, z, w, h, d, color) => [
    'a-box',
    {
      position: [x, y, z].join(' '),
      width: String(w),
      height: String(h),
      depth: String(d),
      color,
    },
  ];
  const sphere = (x, y, z, scale, color) => [
    'a-sphere',
    {
      position: [x, y, z].join(' '),
      radius: '1',
      scale,
      color,
      'segments-width': '12',
      'segments-height': '8',
    },
  ];
  for (let i = 0; i < 10; i++) {
    scenes.copan.parts.push(
      box(
        0,
        0.12 + i * 0.045,
        0.54 - i * 0.027,
        0.24,
        0.045,
        0.075,
        i % 2 ? '#c7b99d' : '#a99a80',
      ),
    );
  }
  for (let level = 0; level < 4; level++) {
    const w = 1 - level * 0.16;
    for (let i = 0; i < 7; i++)
      scenes.copan.parts.push(
        box(
          -w / 2 + (w * (i + 0.5)) / 7,
          0.19 + level * 0.13,
          0.42 - level * 0.07,
          w / 8,
          0.035,
          0.025,
          '#8e806b',
        ),
      );
  }
  for (let i = 0; i < 10; i++) {
    for (const z of [-0.44, 0.44])
      scenes.omoa.parts.push(
        box(-0.49 + i * 0.109, 0.39, z, 0.065, 0.065, 0.12, '#bda584'),
      );
  }
  for (const x of [-0.51, 0.51])
    for (const z of [-0.42, 0.42]) {
      for (let i = 0; i < 6; i++) {
        const a = (i * Math.PI) / 3;
        scenes.omoa.parts.push(
          box(
            x + 0.12 * Math.cos(a),
            0.55,
            z + 0.12 * Math.sin(a),
            0.055,
            0.06,
            0.055,
            '#c8b391',
          ),
        );
      }
    }
  scenes.pico.message =
    'Relieve irregular, bosque tropical y curso de agua ilustrativos; no es un mapa topográfico.';
  const p = scenes.pico.parts;
  p[1] = sphere(-0.18, 0.19, -0.12, '.43 .49 .39', '#37694b');
  p[2] = sphere(0.25, 0.13, -0.14, '.34 .35 .33', '#54835a');
  p[3] = sphere(-0.08, 0.34, -0.23, '.22 .34 .22', '#456f4e');
  p[5] = sphere(-0.43, 0.28, 0.34, '.11 .14 .11', '#246647');
  p[7] = sphere(0.4, 0.25, 0.29, '.10 .13 .10', '#2a7650');
  for (let i = 0; i < 18; i++) {
    const a = i * 2.399963,
      radius = 0.36 + 0.19 * ((i % 4) / 3);
    const x = Math.cos(a) * radius,
      z = Math.sin(a) * radius;
    p.push(
      sphere(
        x,
        0.1 + (i % 3) * 0.025,
        z,
        '.075 .11 .075',
        i % 2 ? '#2b7047' : '#438752',
      ),
    );
  }
  for (let i = 0; i < 9; i++)
    p.push(
      box(
        0.06 + Math.sin(i * 0.65) * 0.07,
        0.058,
        0.1 + i * 0.055,
        0.065,
        0.012,
        0.08,
        '#67b9bd',
      ),
    );
  p.push(box(0.06, 0.18, 0.08, 0.045, 0.24, 0.025, '#a8dfe1'));
  // Keep the geometry and the selectable parts together.
  function landscape(id, name, groups) {
    const parts = [],
      points = [];
    for (const [title, text, items] of groups) {
      points.push({
        title,
        text,
        parts: items.map((item) => parts.push(item) - 1),
      });
    }
    scenes[id] = {
      name,
      message: groups.map((g) => g[0]).join(' · '),
      parts,
      points,
    };
  }
  const water = () => box(0, 0.04, 0, 1.55, 0.08, 1.1, '#279ea6');
  const land = () => box(0, 0.04, 0, 1.55, 0.08, 1.1, '#88aa66');
  const hill = (x, z) => sphere(x, 0.08, z, '.38 .42 .25', '#326746');
  const tree = (x, z) => [
    box(x, 0.29, z, 0.055, 0.42, 0.055, '#935c37'),
    sphere(x, 0.5, z, '.17 .18 .17', '#348051'),
  ];
  landscape('roatan', 'Roatán', [
    [
      'Arrecife',
      'Busca los corales ramificados en el fondo marino.',
      [
        water(),
        ...[-0.45, 0, 0.45].flatMap((x) => [
          box(x, 0.21, 0, 0.07, 0.28, 0.07, '#ec7058'),
          box(x, 0.24, 0, 0.26, 0.06, 0.06, '#ec7058'),
          box(x + 0.1, 0.31, 0, 0.05, 0.16, 0.06, '#ff9570'),
        ]),
      ],
    ],
    [
      'Cardumen',
      'Gira la escena para distinguir los peces sobre el coral.',
      [-0.35, 0.12, 0.46].flatMap((x, i) => [
        sphere(x, 0.52 + i * 0.07, 0.12, '.13 .07 .045', '#ffbd35'),
        box(x - 0.13, 0.52 + i * 0.07, 0.12, 0.06, 0.1, 0.025, '#ed713c'),
      ]),
    ],
  ]);
  landscape('yojoa', 'Lago de Yojoa', [
    [
      'Montañas',
      'Observa cómo el relieve rodea el lago.',
      [hill(-0.4, -0.33), hill(0.15, -0.34), hill(0.53, -0.28)],
    ],
    [
      'Lago',
      'Localiza la pequeña embarcación junto al muelle.',
      [
        water(),
        box(-0.44, 0.13, 0.34, 0.19, 0.08, 0.44, '#855537'),
        sphere(0.18, 0.14, 0.16, '.25 .065 .09', '#f59945'),
      ],
    ],
  ]);
  landscape('tela', 'Tela', [
    [
      'Playa',
      'Identifica la franja de arena entre el mar y la vegetación.',
      [
        water(),
        box(0, 0.1, -0.24, 1.55, 0.06, 0.61, '#f4d692'),
        ...[-0.4, 0.25].map((x) =>
          box(x, 0.09, 0.22, 0.48, 0.02, 0.04, '#c8f6ee'),
        ),
      ],
    ],
    [
      'Palmeras',
      'Mira desde arriba la distribución de las hojas.',
      [-0.48, 0.34].flatMap((x) => [
        box(x, 0.39, -0.21, 0.065, 0.54, 0.065, '#965832'),
        ...Array.from({ length: 6 }, (_, i) => [
          'a-sphere',
          {
            radius: 1,
            position: [
              x + 0.13 * Math.cos((i * Math.PI) / 3),
              0.65,
              -0.21 - 0.13 * Math.sin((i * Math.PI) / 3),
            ].join(' '),
            rotation: '0 ' + i * 60 + ' 0',
            scale: '.2 .04 .065',
            color: '#378651',
          },
        ]),
      ]),
    ],
  ]);
  for (const [id, name, church] of [
    ['comayagua', 'Comayagua colonial', true],
    ['lempira', 'Gracias', false],
  ]) {
    const walls = church
      ? [
          box(0.14, 0.3, 0, 0.68, 0.44, 0.48, '#fff2cf'),
          box(0.14, 0.55, 0, 0.76, 0.08, 0.55, '#b95636'),
          box(-0.34, 0.48, 0, 0.26, 0.8, 0.3, '#ffe4ac'),
          sphere(-0.34, 0.89, 0, '.15 .15 .15', '#b95636'),
          sphere(-0.34, 0.72, 0.16, '.08 .08 .015', '#44392a'),
        ]
      : [
          box(0, 0.19, 0, 1, 0.22, 0.55, '#dba976'),
          ...[-0.46, 0.46].flatMap((x) =>
            [-0.25, 0.25].map((z) =>
              box(x, 0.29, z, 0.2, 0.42, 0.2, '#ba7747'),
            ),
          ),
        ];
    landscape(id, name, [
      [
        church ? 'Catedral' : 'Fuerte',
        'Gira el edificio y compara la altura de sus torres.',
        [...walls, box(0.1, 0.19, 0.29, 0.14, 0.22, 0.04, '#693f29')],
      ],
      [
        'Entorno',
        'Observa la entrada desde el camino arbolado.',
        [
          land(),
          box(0.1, 0.09, 0.42, 0.19, 0.02, 0.26, '#e5ce9c'),
          ...tree(-0.62, 0.36),
          ...tree(0.62, 0.36),
        ],
      ],
    ]);
  }
  const stela = [
    box(0, 0.07, 0, 0.68, 0.14, 0.5, '#a18c71'),
    box(0, 0.61, 0, 0.4, 0.94, 0.27, '#c6aa82'),
    box(0, 1.1, 0, 0.46, 0.09, 0.32, '#927859'),
    ...[-0.16, 0.16].map((x) =>
      box(x, 0.62, 0.15, 0.04, 0.87, 0.04, '#947454'),
    ),
    ...Array.from({ length: 5 }, (_, i) =>
      sphere(0, 0.26 + i * 0.17, 0.14, '.1 .07 .032', '#e1c6a0'),
    ),
  ];
  function copanSelector(base, onChange) {
    const original = Array.from(base.children);
    const select = document.createElement('select');
    select.setAttribute('aria-label', 'Modelo de Copán');
    select.className = 'copan-select';
    select.add(new Option('Maqueta', 'site'));
    select.add(new Option('Estela M · conceptual', 'stela'));
    document.querySelector('.chip, .overlay>div').append(select);
    const monument = document.createElement('a-entity');
    if (onChange) {
      monument.setAttribute('rotation', '-45 0 0');
      monument.setAttribute('position', '0 .1 .36');
    }
    base.append(monument);
    stela.forEach(([tag, props]) => {
      const el = document.createElement(tag);
      for (const [key, value] of Object.entries(props))
        el.setAttribute(key, value);
      monument.append(el);
    });
    const altar = document.createElement('a-entity');
    function change() {
      const mode = select.value;
      for (const el of original) {
        el.setAttribute('visible', mode === 'site');
        el.classList.toggle('ar-part', mode === 'site' && !!onChange);
      }
      monument.setAttribute('visible', mode === 'stela');
      altar.setAttribute('visible', mode === 'altar');
      const note =
        mode === 'altar'
          ? 'Altar M · sandma · Sketchfab · CC BY 4.0'
          : mode === 'stela'
            ? 'Estela M · relieve ilustrativo, sin glifos auténticos'
            : scenes.copan.message;
      document.querySelector('[data-description],.chip small').textContent =
        note;
      onChange?.(mode, note);
    }
    select.onchange = change;
    change();
    altar.addEventListener('model-loaded', () => {
      const T = AFRAME.THREE,
        mesh = altar.getObject3D('mesh');
      if (!mesh) return;
      const bounds = new T.Box3().setFromObject(mesh),
        size = bounds.getSize(new T.Vector3()),
        center = bounds.getCenter(new T.Vector3()),
        k = 1.25 / Math.max(size.x, size.y, size.z);
      if (!Number.isFinite(k) || k <= 0) return;
      altar.object3D.scale.setScalar(k);
      altar.object3D.position.set(
        -center.x * k,
        -bounds.min.y * k,
        -center.z * k,
      );
      select.add(new Option('Altar M · 3D', 'altar'));
    });
    altar.addEventListener('model-error', () => altar.remove());
    altar.setAttribute(
      'gltf-model',
      'url(/ar/assets/altar_m_parque_arqueologico_copan_ruinas_hn.glb)',
    );
    base.append(altar);
  }
  function createScene(target, id, animation) {
    const chosen =
      typeof id === 'string' && Object.prototype.hasOwnProperty.call(scenes, id)
        ? scenes[id]
        : scenes.copan;
    target.innerHTML = '';
    const base = document.createElement('a-entity');
    base.setAttribute('id', 'touria-model');
    base.setAttribute('scale', animation ? '1 1 1' : '.85 .85 .85');
    if (animation)
      base.setAttribute(
        'animation',
        'property: rotation; to: 0 360 0; dur: 18000; easing: linear; loop: true',
      );
    for (const [tag, props] of chosen.parts) {
      const elem = document.createElement(tag);
      for (const [k, v] of Object.entries(props)) elem.setAttribute(k, v);
      base.appendChild(elem);
    }
    target.appendChild(base);
    const title = document.querySelector('[data-dest-title]');
    if (title) title.textContent = chosen.name;
    const status = document.querySelector('[data-description]');
    if (status) status.textContent = chosen.message;
    return chosen;
  }

  const terrain = {
    roatan: 'Roatán occidental · 15 km · altura ×14',
    yojoa: 'Cuenca del lago · 21 km · altura ×3',
    omoa: 'Costa de Omoa · 9 km · altura ×2,5',
    pico: 'Sierra de Nombre de Dios · 19 km · altura ×2,4',
    comayagua: 'Valle de Comayagua · 23 km · altura ×3',
    tela: 'Bahía de Tela · 16 km · altura ×4',
    lempira: 'Gracias y montaña de Celaque · 21 km · altura ×2,5',
  };
  function modelSelector(base, model, onChange) {
    if (model === scenes.copan) return copanSelector(base, onChange);
    const id = Object.keys(terrain).find((key) => scenes[key] === model);
    if (!id) return;
    const parts = Array.from(base.children);
    const glb = document.createElement('a-entity');
    const note = document.querySelector('[data-description],.chip small');
    const select = document.createElement('select');
    select.className = 'copan-select';
    select.setAttribute('aria-label', 'Modelo de ' + model.name);
    select.add(new Option('Relieve real', 'terrain'));
    select.add(new Option('Maqueta conceptual', 'site'));
    const credit = document.createElement('a');
    credit.className = 'terrain-credit';
    credit.href = '/ar/terrain/fuentes.html';
    credit.target = '_blank';
    credit.rel = 'noopener';
    credit.textContent = 'Copernicus DEM ↗';
    function change() {
      const active = select.value === 'terrain';
      for (const part of parts) {
        part.setAttribute('visible', !active);
        part.classList.toggle('ar-part', !active && !!onChange);
      }
      glb.setAttribute('visible', active);
      credit.hidden = !active;
      note.textContent = active ? terrain[id] : model.message;
      onChange?.(
        select.value,
        active
          ? 'Relieve del entorno con alturas ampliadas. Gira el modelo para observar las pendientes.'
          : model.message,
      );
    }
    glb.addEventListener(
      'model-loaded',
      () => {
        // Hillshade is baked into the mesh. Avoid double shading on steep slopes.
        glb.getObject3D('mesh').traverse((part) => {
          if (!part.isMesh) return;
          const previous = part.material;
          part.material = new AFRAME.THREE.MeshBasicMaterial({vertexColors:true});
          previous.dispose();
        });
        function fitTerrain() {
          const scale = onChange ? .73 : Math.min(1, innerWidth / innerHeight * 1.22);
          glb.object3D.scale.setScalar(scale);
        }
        fitTerrain();
        window.addEventListener('resize', fitTerrain);
        document.querySelector('.chip, .overlay>div').append(select, credit);
        select.onchange = change;
        change();
      },
      { once: true },
    );
    glb.addEventListener(
      'model-error',
      () => {
        glb.remove();
        note.textContent = 'Relieve no disponible. Mostrando la maqueta.';
      },
      { once: true },
    );
    glb.setAttribute('gltf-model', 'url(/ar/terrain/' + id + '.glb)');
    base.append(glb);
  }

  const arPhotos = {
    copan: [
      ['Escalinata jeroglifica', 'copan-escalinata-960.webp'],
      ['Juego de pelota', 'copan-pelota-960.webp'],
      ['Gran Plaza', 'copan-plaza-960.webp'],
      ['Museo de Escultura', 'copan-museo-960.webp']
    ],
    comayagua: [
      ['CAXA', 'comayagua-caxa-960.webp'],
      ['Iglesia La Merced', 'comayagua-merced-960.webp'],
      ['Museo', 'comayagua-museo-960.webp'],
      ['Plaza Central', 'comayagua-plaza-630.webp']
    ],
    omoa: [
      ['Parque de Omoa', 'omoa-parque-960.webp'],
      ['Playa de Omoa', 'omoa-playa-800.webp']
    ],
    roatan: [
      ['Parque Gumbalimba', 'roatan-gumbalimba-960.webp'],
      ['Half Moon Bay', 'roatan-half-moon-960.webp']
    ],
    tela: [
      ['Jardin Botanico Lancetilla', 'tela-lancetilla-960.webp']
    ],
    yojoa: [
      ['Cataratas de Pulhapanzak', 'yojoa-pulhapanzak-960.webp'],
      ['Los Naranjos', 'yojoa-naranjos-500.webp']
    ],
    lempira: [
      ['Parque Nacional Celaque', 'gracias-celaque-960.webp']
    ],
    pico: [
      ['Rio Cangrejal', 'pico-cangrejal-960.webp']
    ]
  };

  function photoSelector(base, model, onChange) {
    modelSelector(base, model, onChange);

    const id = Object.keys(scenes).find(
      key => scenes[key] === model
    );

    const photos = arPhotos[id] || [];
    if (!photos.length) return;

    const host = document.querySelector('.chip, .overlay>div');
    if (!host) return;

    function install() {
      const select = host.querySelector('.copan-select');
      if (!select) return false;

      const group = document.createElement('optgroup');
      group.label = 'Fotografias reales';

      photos.forEach(([title, file], index) => {
        group.append(new Option(title, 'photo-' + index));
      });

      select.append(group);

      const photo = document.createElement('a-entity');
      photo.setAttribute('visible', false);

      const panel = document.createElement('a-image');
      panel.setAttribute('width', '2.2');
      panel.setAttribute('height', '1.45');
      panel.setAttribute('position', '0 0.95 0');
      panel.setAttribute('rotation', onChange ? '-35 0 0' : '0 0 0');
      panel.setAttribute('material', 'shader: flat; side: double');

      const label = document.createElement('a-text');
      label.setAttribute('align', 'center');
      label.setAttribute('color', '#ffffff');
      label.setAttribute('width', '3.2');
      label.setAttribute('position', '0 0.12 0.03');
      label.setAttribute('rotation', onChange ? '-35 0 0' : '0 0 0');

      photo.append(panel, label);
      base.append(photo);

      select.addEventListener('change', event => {
        const mode = select.value;

        if (!mode.startsWith('photo-')) {
          photo.setAttribute('visible', false);
          return;
        }

        event.stopImmediatePropagation();

        const index = Number(mode.slice(6));
        const [title, file] = photos[index];

        Array.from(base.children).forEach(el => {
          if (el !== photo) {
            el.setAttribute('visible', false);
            el.classList.remove('ar-part');
          }
        });

        const url = '/images/attractions/' + file;

        panel.setAttribute('src', url);
        label.setAttribute('value', title);
        photo.setAttribute('visible', true);

        const image = new Image();
        image.onload = () => {
          if (select.value !== mode) return;
          const height = 2.2 * image.height / image.width;
          panel.setAttribute('height', height);
        };
        image.src = url;

        const note = document.querySelector(
          '[data-description],.chip small'
        );

        if (note) note.textContent = title + ' - Fotografia real';

        const credit = host.querySelector('.terrain-credit');
        if (credit) credit.hidden = true;

        onChange?.('photo', title + ' - Fotografia del atractivo turistico.');
      }, true);

      return true;
    }

    if (!install()) {
      const observer = new MutationObserver(() => {
        if (install()) observer.disconnect();
      });
      observer.observe(host, {childList: true, subtree: true});
      setTimeout(() => observer.disconnect(), 30000);
    }
  }

  window.TourIAScene = {
    createScene,
    scenes,
    copanSelector,
    modelSelector: photoSelector
  };

})();
