/* Bombín en 3D (Three.js). Sigue al control #meter y se puede girar arrastrando.
   Si no hay WebGL, se queda el dibujo plano de index.html. */
{
  const figura = document.querySelector('.bombin');
  const barra = document.querySelector('#meter');
  const listo = (con3d) => {
    figura.classList.remove('cargando');
    figura.classList.toggle('con3d', con3d);
    dispatchEvent(new Event('bombin-listo'));
  };

  const crear = () => {
    const T = THREE;
    const lienzo = document.querySelector('#bombin3d');
    const render = new T.WebGLRenderer({ canvas: lienzo, antialias: true, alpha: true });
    render.setPixelRatio(Math.min(devicePixelRatio, 2));
    render.toneMapping = T.ACESFilmicToneMapping;
    render.toneMappingExposure = 0.95;
    render.shadowMap.enabled = true;
    render.shadowMap.type = T.PCFSoftShadowMap;

    const escena = new T.Scene();
    const camara = new T.PerspectiveCamera(28, 1, 0.1, 60);

    // Estudio de luces que se refleja en el metal
    const estudio = new T.Scene();
    estudio.background = new T.Color(0x847b79);
    const panel = (color, fuerza, ancho, alto, x, y, z) => {
      const m = new T.Mesh(new T.PlaneGeometry(ancho, alto),
        new T.MeshBasicMaterial({ color: new T.Color(color).multiplyScalar(fuerza), side: T.DoubleSide }));
      m.position.set(x, y, z);
      m.lookAt(0, 0, 0);
      estudio.add(m);
    };
    panel(0xffffff, 7, 9, 4, 0, 9, 3);
    panel(0xfff1dd, 4, 3, 9, -9, 2, 5);
    panel(0xffffff, 3, 2, 8, 8, 1, 7);
    panel(0xff8090, 1.5, 8, 3, 0, -8, 4);
    panel(0xffffff, 1.7, 7, 5, 5, 1, 10);
    const pmrem = new T.PMREMGenerator(render);
    escena.environment = pmrem.fromScene(estudio, 0.03).texture;

    const sol = new T.DirectionalLight(0xfff4e6, 2.6);
    sol.position.set(-3, 7, 6);
    sol.castShadow = true;
    sol.shadow.mapSize.set(2048, 2048);
    sol.shadow.radius = 5;
    sol.shadow.bias = -0.0006;
    sol.shadow.normalBias = 0.02;
    Object.assign(sol.shadow.camera, { left: -7, right: 7, top: 6, bottom: -6 });
    escena.add(sol);

    const metal = (color, roughness, metalness = 1) => new T.MeshStandardMaterial({ color, roughness, metalness });
    const ACERO = metal(0xdedcdc, 0.32);
    const PULIDO = metal(0xf4f3f3, 0.2);
    const LATON = metal(0xffc24d, 0.24);
    const ROJO = metal(0xd8283c, 0.28, 0.65);
    const HUECO = metal(0x2a0d0e, 0.9, 0);

    // Medidas: las del dibujo plano / 100, con el eje del cilindro en el origen
    const px = (x) => (x - 415) / 100;
    const py = (y) => (288 - y) / 100;
    const R = 0.78;
    const PITON = 0.17;
    const PI = Math.PI;

    // En Europa los pitones van debajo de la llave: el conjunto se construye del revés y se refleja
    const conjunto = new T.Group();
    const cerradura = new T.Group();
    cerradura.scale.y = -1;
    conjunto.add(cerradura);
    escena.add(conjunto);
    const cilindro = new T.Group();   // lo que gira: cilindro, pitones y llave
    cerradura.add(cilindro);
    const poner = (grupo, geo, mat) => {
      const m = new T.Mesh(geo, mat);
      m.castShadow = m.receiveShadow = true;
      grupo.add(m);
      return m;
    };
    // Extruye un perfil (fondo, alto) a lo largo del eje X
    const barraX = (forma, x0, x1) => {
      const g = new T.ExtrudeGeometry(forma, { depth: x1 - x0, bevelEnabled: false, curveSegments: 80 });
      g.rotateY(PI / 2);
      g.translate(x0, 0, 0);
      return g;
    };
    const cuerpo = (camaraPiton) => {
      const s = new T.Shape();
      s.moveTo(0, -1);
      s.absarc(0, 0, 1, -PI / 2, Math.acos(0.55));
      s.lineTo(0.55, 1.83);
      s.absarc(0, 1.83, 0.55, 0, PI / 2);
      if (camaraPiton) { s.lineTo(0, 2.14); s.lineTo(PITON, 2.14); }
      s.absarc(0, 0, R, camaraPiton ? Math.acos(PITON / R) : PI / 2, -PI / 2, true);
      return s;
    };
    const nucleo = (camaraPiton) => {
      const r = R - 0.006;
      const s = new T.Shape();
      s.moveTo(0, -r);
      s.absarc(0, 0, r, -PI / 2, camaraPiton ? Math.acos(PITON / r) : PI / 2);
      if (camaraPiton) s.lineTo(PITON, 0.32); else s.lineTo(0, 0.32);
      s.lineTo(0.13, 0.32); s.lineTo(0.13, -0.52); s.lineTo(0, -0.52);
      return s;
    };

    const X = BOMBIN.X.map(px);
    let x = px(200);
    const tramos = [];
    for (const c of X) { tramos.push([x, c - PITON, false], [c - PITON, c + PITON, true]); x = c + PITON; }
    tramos.push([x, px(592), false]);
    for (const [a, b, hueco] of tramos) {
      poner(cerradura, barraX(cuerpo(hueco), a, b), ACERO);
      poner(cilindro, barraX(nucleo(hueco), a, b), LATON);
    }
    // Extremo sin cortar, para que se vea la forma real del bombín
    const entero = new T.Shape();
    entero.moveTo(0.55, 1.83);
    entero.absarc(0, 1.83, 0.55, 0, PI);
    entero.absarc(0, 0, 1, PI - Math.acos(0.55), 2 * PI + Math.acos(0.55));
    poner(cerradura, barraX(entero, px(592), px(650)), ACERO);
    // Boca del cilindro con la ranura de la llave
    const boca = new T.Shape();
    boca.absarc(0, 0, 0.92, 0, 2 * PI);
    const ranura = new T.Path();
    ranura.moveTo(-0.13, -0.52); ranura.lineTo(-0.13, 0.32); ranura.lineTo(0.13, 0.32); ranura.lineTo(0.13, -0.52);
    boca.holes.push(ranura);
    poner(cilindro, barraX(boca, px(186), px(200)), LATON);

    // Fondos oscuros de los huecos
    const fondo = (grupo, cx, cy, ancho, alto, z) => {
      const m = poner(grupo, new T.BoxGeometry(ancho, alto, 0.01), HUECO);
      m.position.set(cx, cy, z);
    };
    fondo(cilindro, (px(200) + px(592)) / 2, -0.1, 3.9, 0.82, -0.125);
    for (const c of X) {
      fondo(cerradura, c, 1.46, 0.33, 1.36, -0.163);
      fondo(cilindro, c, 0.54, 0.33, 0.43, -0.163);
    }

    // Pitones, contrapitones y muelles
    const helice = new T.CatmullRomCurve3(Array.from({ length: 97 }, (_, i) => {
      const a = i / 96 * 6 * 2 * PI;
      return new T.Vector3(Math.cos(a) * 0.095, i / 96, Math.sin(a) * 0.095);
    }));
    const geoMuelle = new T.TubeGeometry(helice, 200, 0.02, 8);
    const pitones = X.map((c, i) => {
      const largo = (BOMBIN.FONDO[i] - BOMBIN.CORTE) / 100;
      const perfilPiton = [[0, -largo], [0.05, -largo], [0.125, -largo + 0.09], [0.13, -0.02], [0.115, 0], [0, 0]];
      const piton = poner(cilindro, new T.LatheGeometry(perfilPiton.map((p) => new T.Vector2(...p)), 40), ROJO);
      const contra = poner(cerradura, new T.LatheGeometry(
        [[0, 0.005], [0.11, 0.005], [0.13, 0.025], [0.13, 0.41], [0.11, 0.43], [0, 0.43]].map((p) => new T.Vector2(...p)), 40), PULIDO);
      const muelle = poner(cerradura, geoMuelle, PULIDO);
      piton.position.x = contra.position.x = muelle.position.x = c;
      return { piton, contra, muelle };
    });

    // Llave
    const llave = new T.Group();
    cilindro.add(llave);
    const hoja = new T.Shape(BOMBIN.perfil.map(([a, b]) => new T.Vector2(px(a), py(b))));
    hoja.lineTo(px(570), py(334));
    hoja.lineTo(px(180), py(334));
    hoja.lineTo(px(180), py(262));
    const extruir = (forma, grosor, bisel) => {
      const g = new T.ExtrudeGeometry(forma, { depth: grosor - 2 * bisel, bevelThickness: bisel, bevelSize: bisel, bevelOffset: -bisel, bevelSegments: 4, curveSegments: 48 });
      g.translate(0, 0, -grosor / 2 + bisel);
      return g;
    };
    poner(llave, extruir(hoja, 0.17, 0.02), PULIDO);
    for (const z of [-0.086, 0.086]) {
      const surco = poner(llave, new T.BoxGeometry(3.6, 0.07, 0.004), ACERO);
      surco.position.set(px(370), py(319), z);
    }
    const cabeza = new T.Shape();
    cabeza.moveTo(px(182), py(252));
    cabeza.lineTo(px(160), py(252));
    cabeza.bezierCurveTo(px(150), py(208), px(120), py(196), px(84), py(196));
    cabeza.bezierCurveTo(px(28), py(196), px(-6), py(240), px(-6), py(298));
    cabeza.bezierCurveTo(px(-6), py(356), px(28), py(400), px(84), py(400));
    cabeza.bezierCurveTo(px(120), py(400), px(150), py(388), px(160), py(344));
    cabeza.lineTo(px(182), py(344));
    const ojo = new T.Path();
    ojo.absarc(px(44), py(298), 0.24, 0, 2 * PI, true);
    cabeza.holes.push(ojo);
    poner(llave, extruir(cabeza, 0.3, 0.07), PULIDO);

    // Sombra en el suelo
    const suelo = new T.Mesh(new T.PlaneGeometry(40, 20), new T.ShadowMaterial({ color: 0x3a0009, opacity: 0.5 }));
    suelo.rotation.x = -PI / 2;
    suelo.position.y = -2.42;
    suelo.receiveShadow = true;
    escena.add(suelo);

    /* ---------- Movimiento ---------- */
    const BASE = { giro: 0.42, alto: 0.3 };
    const meta = { ...BASE };
    const vista = { ...BASE };
    const quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let valor = -1;
    let sucio = true;

    const colocar = () => {
      const { entrada, giro } = BOMBIN.estado(barra.value);
      const d = -(1 - entrada) * 3.2;
      llave.position.x = d;
      cilindro.rotation.x = giro * 0.85;
      pitones.forEach(({ piton, contra, muelle }, i) => {
        const union = py(BOMBIN.union(i, d * 100));
        piton.position.y = union;
        contra.position.y = union;
        muelle.position.y = union + 0.43;
        muelle.scale.y = 2.14 - union - 0.43;
      });
      // La cámara se aleja y se centra para que la llave quepa siempre entera
      conjunto.position.x = -(px(-6) + d + px(650)) / 2;
      const ancho = px(650) - px(-6) - d;
      const tan = Math.tan(camara.fov * PI / 360);
      const lejos = Math.max(ancho * 0.5 / (tan * camara.aspect), 2.15 / tan) + 0.7;
      const c = Math.cos(vista.alto);
      camara.position.set(-Math.sin(vista.giro) * c * lejos, Math.sin(vista.alto) * lejos - 0.65, Math.cos(vista.giro) * c * lejos);
      camara.lookAt(0, -0.65, 0);
    };

    const medir = () => {
      const { clientWidth: w, clientHeight: h } = lienzo;
      if (!w || !h) return;
      render.setSize(w, h, false);
      camara.aspect = w / h;
      camara.updateProjectionMatrix();
      sucio = true;
    };
    const ro = new ResizeObserver(medir);
    ro.observe(lienzo);

    let cuadro = 0;
    const ciclo = () => {
      cuadro = requestAnimationFrame(ciclo);
      for (const k of ['giro', 'alto']) {
        const dif = meta[k] - vista[k];
        if (Math.abs(dif) > 0.0005) { vista[k] += dif * (quieto ? 1 : 0.12); sucio = true; }
      }
      if (barra.value !== valor) { valor = barra.value; sucio = true; }
      if (!sucio) return;   // solo se dibuja cuando algo cambia
      sucio = false;
      colocar();
      render.render(escena, camara);
    };
    const io = new IntersectionObserver(([e]) => {
      cancelAnimationFrame(cuadro);
      if (e.isIntersecting) ciclo();
    });

    const acotar = (v, a, b) => Math.min(b, Math.max(a, v));
    let agarre = null;
    lienzo.addEventListener('pointerdown', (e) => {
      agarre = { x: e.clientX, y: e.clientY, ...meta };
      lienzo.setPointerCapture(e.pointerId);
    });
    lienzo.addEventListener('pointermove', (e) => {
      if (!agarre) return;
      meta.giro = acotar(agarre.giro - (e.clientX - agarre.x) * 0.008, -0.9, 1.25);
      meta.alto = acotar(agarre.alto + (e.clientY - agarre.y) * 0.006, -0.05, 1.1);
    });
    for (const t of ['pointerup', 'pointercancel']) lienzo.addEventListener(t, () => { agarre = null; });
    lienzo.addEventListener('dblclick', () => Object.assign(meta, BASE));

    medir();
    colocar();
    render.render(escena, camara);
    io.observe(lienzo);
  };

  let bien = true;
  try { crear(); } catch (e) { bien = false; console.warn('Sin 3D:', e.message); }
  listo(bien);
}
