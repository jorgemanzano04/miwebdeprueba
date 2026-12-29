{
  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);

  /* ---------- Contenido repetido ---------- */
  const CASOS = [
    { titulo: 'Me he quedado fuera de casa',
      ahora: 'Comprueba si alguien más tiene copia y si tu seguro de hogar cubre la apertura. No metas alambres ni tarjetas rígidas: pueden dañar el resbalón.',
      yo: 'Si la puerta solo está cerrada de golpe, intento abrirla sin tocar el bombín.' },
    { titulo: 'He perdido las llaves o me las han robado',
      ahora: 'Si iban con algo que muestre tu dirección, cambia el bombín cuanto antes y no dejes la casa sola. Si ha sido un robo, denúncialo.',
      yo: 'Abro si hace falta y cambio el bombín para que las llaves antiguas dejen de servir.' },
    { titulo: 'La llave se ha roto dentro',
      ahora: 'No uses pegamento ni empujes el trozo hacia dentro. Guarda la otra mitad: ayuda a identificar el modelo.',
      yo: 'Extraigo el fragmento y compruebo si el bombín sigue en buen estado.' },
    { titulo: 'La cerradura va dura o se atasca',
      ahora: 'No fuerces el giro ni eches aceite, que retiene suciedad. Prueba con otra copia: a veces la gastada es la llave.',
      yo: 'Reviso si el fallo es del bombín, de la cerradura o de una puerta descolgada, y arreglo solo eso.' },
    { titulo: 'Me mudo y quiero cambiar el bombín',
      ahora: 'Haz una foto del bombín por fuera y del canto de la puerta. Con eso suele bastar para orientar el precio.',
      yo: 'Mido, instalo el nuevo y te entrego todas las llaves en mano.' },
    { titulo: 'Han intentado forzar mi puerta',
      ahora: 'Si crees que hay alguien dentro, no entres y llama al 112. Haz fotos y denuncia antes de reparar nada.',
      yo: 'Dejo la puerta segura y te propongo refuerzos según el daño que tenga.' },
    { titulo: 'El cierre de mi local no sube',
      ahora: 'No lo fuerces entre varias personas: las lamas se doblan. Si es motorizado, mira si ha saltado el diferencial.',
      yo: 'Abro el cierre y reviso cerraduras, guías y lamas para que puedas trabajar.' },
  ];
  const DISTRITOS = ['Arganzuela', 'Barajas', 'Carabanchel', 'Centro', 'Chamartín', 'Chamberí', 'Ciudad Lineal',
    'Fuencarral-El Pardo', 'Hortaleza', 'Latina', 'Moncloa-Aravaca', 'Moratalaz', 'Puente de Vallecas', 'Retiro',
    'Salamanca', 'San Blas-Canillejas', 'Tetuán', 'Usera', 'Vicálvaro', 'Villa de Vallecas', 'Villaverde'];

  /* ---------- Datos del negocio ---------- */
  // Deja solo cifras y añade el prefijo de España a los números de 9 dígitos
  const cifras = (n) => {
    const d = n.replace(/\D/g, '').replace(/^00/, '');
    return d.length === 9 ? '34' + d : d;
  };
  const tel = cifras(NEGOCIO.telefono);
  const wa = cifras(NEGOCIO.whatsapp) || tel;
  const enlaceWa = (texto) => wa ? `https://wa.me/${wa}?text=${encodeURIComponent(texto)}` : '#contacto';

  $$('[data-nombre]').forEach((e) => { e.textContent = NEGOCIO.nombre; });
  if (NEGOCIO.nombre !== 'Cerrajero en Madrid') document.title = `${NEGOCIO.nombre} | Cerrajero en Madrid`;
  if (tel) $$('[data-llamar]').forEach((e) => {
    e.href = `tel:+${tel}`;
    if ('largo' in e.dataset) e.textContent = `Llamar al ${NEGOCIO.telefono}`;
  });
  $$('[data-whatsapp]').forEach((e) => {
    e.href = enlaceWa('Hola, necesito un cerrajero en Madrid. Te cuento:');
  });
  $$('[data-si]').forEach((e) => {
    const valor = NEGOCIO[e.dataset.si];
    if (!valor) return;
    e.hidden = false;
    if (e.dataset.si === 'email') {
      const a = document.createElement('a');
      a.href = `mailto:${valor}`;
      a.textContent = valor;
      e.append(a);
    } else e.textContent = valor;
  });
  $('#legal').textContent = [NEGOCIO.titular, NEGOCIO.nif && `NIF ${NEGOCIO.nif}`, NEGOCIO.direccion, NEGOCIO.email]
    .filter(Boolean).join(' · ');

  // Aviso visible mientras falten datos imprescindibles para publicar
  const faltan = [['teléfono', NEGOCIO.telefono], ['titular', NEGOCIO.titular], ['NIF', NEGOCIO.nif],
    ['dirección', NEGOCIO.direccion], ['email', NEGOCIO.email]].filter(([, v]) => !v).map(([n]) => n);
  if (faltan.length) {
    $('#borrador').innerHTML = `Borrador. Falta en <code>js/config.js</code>: ${faltan.join(', ')}.`;
    $('#borrador').hidden = false;
  }

  // Ficha para buscadores
  if (tel) {
    const ficha = { '@context': 'https://schema.org', '@type': 'Locksmith', name: NEGOCIO.nombre, telephone: `+${tel}`,
      areaServed: { '@type': 'City', name: 'Madrid' } };
    if (NEGOCIO.web) ficha.url = NEGOCIO.web;
    if (NEGOCIO.email) ficha.email = NEGOCIO.email;
    if (NEGOCIO.direccion) ficha.address = NEGOCIO.direccion;
    const s = document.createElement('script');
    s.type = 'application/ld+json';
    s.textContent = JSON.stringify(ficha);
    document.head.append(s);
  }

  /* ---------- ¿Qué te ha pasado? ---------- */
  $('#casos').innerHTML = CASOS.map((c, i) => `<button type="button" data-i="${i}">${c.titulo}</button>`).join('');
  $('#caso').insertAdjacentHTML('beforeend', [...CASOS.map((c) => c.titulo), 'Otra cosa'].map((t) => `<option>${t}</option>`).join(''));
  const verCaso = (i) => {
    const c = CASOS[i];
    $$('#casos button').forEach((b, j) => b.setAttribute('aria-pressed', i === j));
    $('#respuesta').innerHTML = `<h3>Qué puedes hacer ahora</h3><p>${c.ahora}</p><h3>Qué haré yo</h3><p>${c.yo}</p>
      <a class="boton rojo" href="#contacto">Pedir ayuda con esto</a>`;
    $('#respuesta a').addEventListener('click', () => { $('#caso').value = c.titulo; });
  };
  $('#casos').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    verCaso(+b.dataset.i);
    if (matchMedia('(max-width:680px)').matches) $('#respuesta').scrollIntoView({ block: 'nearest' });
  });
  verCaso(0);

  /* ---------- Distritos ---------- */
  $('#distritos').innerHTML = DISTRITOS.map((d) => `<li><a href="#contacto">${d}</a></li>`).join('');
  $('#distrito').insertAdjacentHTML('beforeend', [...DISTRITOS, 'Otro municipio'].map((d) => `<option>${d}</option>`).join(''));
  $('#distritos').addEventListener('click', (e) => {
    if (e.target.matches('a')) $('#distrito').value = e.target.textContent;
  });

  /* ---------- Formulario: prepara el mensaje de WhatsApp ---------- */
  $('#formulario').addEventListener('submit', (e) => {
    e.preventDefault();
    if (!wa) {
      $('#aviso').textContent = 'Todavía no hay un número de WhatsApp configurado en esta web.';
      return;
    }
    const detalle = $('#detalle').value.trim();
    location.href = enlaceWa(`Hola, soy ${$('#nombre').value.trim()}. ${$('#caso').value}. Zona: ${$('#distrito').value}.`
      + (detalle ? ` ${detalle}` : ''));
  });

  /* ---------- Bombín interactivo ---------- */
  const CORTE = 210;      // línea donde deben alinearse los pitones
  const REPOSO = 306;     // hasta dónde bajan sin llave
  const RECORRIDO = 400;  // cuánto sale la llave
  const X = [272, 338, 404, 470, 536];
  const FONDO = [292, 270, 298, 278, 288];   // profundidad de cada muesca

  // Perfil superior de la llave: muescas planas bajo cada pitón y crestas entre ellas
  const perfil = [[190, 262], [246, 262]];
  X.forEach((x, i) => {
    perfil.push([x - 9, FONDO[i]], [x + 9, FONDO[i]]);
    if (i < 4) perfil.push([x + 33, 262]);
  });
  perfil.push([556, 276], [584, 312]);
  const altura = (x) => {
    if (x < perfil[0][0]) return perfil[0][1];
    for (let i = 1; i < perfil.length; i++) {
      const [x0, y0] = perfil[i - 1], [x1, y1] = perfil[i];
      if (x <= x1) return y0 + (y1 - y0) * (x - x0) / (x1 - x0);
    }
    return Infinity;
  };

  const hoja = perfil.map((p) => p.join(' ')).join('L');
  $('#llave').innerHTML = `
    <path d="M${hoja}L570 334H190Z" fill="url(#hierro)"/>
    <path d="M196 318H556" stroke="#8f8786" stroke-width="5"/>
    <path fill-rule="evenodd" d="M196 246V350H172C158 384 126 402 92 402C40 402 4 356 4 298S40 194 92 194C126 194 158 212 172 246ZM64 266A32 32 0 1 0 64 330A32 32 0 1 0 64 266Z" fill="url(#hierro)"/>`;

  const barra = $('#meter');
  const estado = $('#estado');
  const pintar = () => {
    const d = -RECORRIDO * (1 - barra.value / 100);
    $('#llave').setAttribute('transform', `translate(${d} 0)`);
    $('#pitones').innerHTML = X.map((x, i) => {
      const abajo = Math.min(REPOSO, altura(x - d));
      const union = abajo - (FONDO[i] - CORTE);   // unión entre pitón y contrapitón
      const techo = union - 44;
      const paso = (techo - 74) / 8;
      const muelle = Array.from({ length: 9 }, (_, n) => `${x + (n % 2 ? 9 : -9)} ${74 + n * paso}`).join('L');
      return `<path d="M${x - 14} 74H${x + 14}V256H${x - 14}Z" fill="#3d1410"/>
        <path d="M${muelle}" fill="none" stroke="#e9e2df" stroke-width="3" stroke-linejoin="round"/>
        <rect x="${x - 12}" y="${techo}" width="24" height="43" rx="2" fill="url(#hierro)"/>
        <path d="M${x - 12} ${union}H${x + 12}V${abajo - 9}L${x + 5} ${abajo}H${x - 5}L${x - 12} ${abajo - 9}Z" fill="#c8323f"/>`;
    }).join('');
    const abierto = barra.value === '100';
    estado.textContent = abierto ? 'Pitones alineados: el bombín gira' : 'Pitones desalineados: el bombín está bloqueado';
    estado.classList.toggle('abierto', abierto);
  };
  barra.addEventListener('input', pintar);
  pintar();

  // Una sola animación de entrada, que se cancela si la persona toca el control
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    let activa = true;
    for (const t of ['pointerdown', 'keydown']) barra.addEventListener(t, () => { activa = false; });
    let inicio;
    const paso = (t) => {
      if (!activa) return;
      inicio ??= t;
      const p = Math.min(1, (t - inicio) / 1800);
      barra.value = 35 + 65 * (1 - (1 - p) ** 3);
      if (p === 1) barra.value = 100;
      pintar();
      if (p < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }
}
