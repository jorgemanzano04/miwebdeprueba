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
  const { CORTE, X, FONDO, perfil } = BOMBIN;
  const hoja = perfil.map((p) => p.join(' ')).join('L');
  $('#llave').innerHTML = `
    <path d="M${hoja}L570 334H190Z" fill="url(#hierro)"/>
    <path d="M196 318H556" stroke="#8f8786" stroke-width="5"/>
    <path fill-rule="evenodd" d="M196 246V350H172C158 384 126 402 92 402C40 402 4 356 4 298S40 194 92 194C126 194 158 212 172 246ZM64 266A32 32 0 1 0 64 330A32 32 0 1 0 64 266Z" fill="url(#hierro)"/>`;

  const barra = $('#meter');
  const salida = $('#estado');
  const pintar = () => {
    const { entrada, giro } = BOMBIN.estado(barra.value);
    const texto = entrada < 1 ? 'Pitones desalineados: bloqueado' : giro < 1 ? 'Pitones alineados: ya puede girar' : 'El bombín gira: abierto';
    if (salida.textContent !== texto) salida.textContent = texto;
    salida.classList.toggle('abierto', entrada === 1);
    if ($('.bombin').classList.contains('con3d')) return;
    // Dibujo plano de reserva
    const d = -400 * (1 - entrada);
    $('#llave').setAttribute('transform', `translate(${d} 0)`);
    $('#pitones').innerHTML = X.map((x, i) => {
      const union = BOMBIN.union(i, d);
      const abajo = union + FONDO[i] - CORTE;
      const techo = union - 44;
      const paso = (techo - 74) / 8;
      const muelle = Array.from({ length: 9 }, (_, n) => `${x + (n % 2 ? 9 : -9)} ${74 + n * paso}`).join('L');
      return `<path d="M${x - 14} 74H${x + 14}V256H${x - 14}Z" fill="#3d1410"/>
        <path d="M${muelle}" fill="none" stroke="#e9e2df" stroke-width="3" stroke-linejoin="round"/>
        <rect x="${x - 12}" y="${techo}" width="24" height="43" rx="2" fill="url(#hierro)"/>
        <path d="M${x - 12} ${union}H${x + 12}V${abajo - 9}L${x + 5} ${abajo}H${x - 5}L${x - 12} ${abajo - 9}Z" fill="#c8323f"/>`;
    }).join('');
  };
  barra.addEventListener('input', pintar);
  pintar();

  // Una sola animación de entrada, que se cancela si la persona toca el control
  let tocado = false;
  for (const t of ['pointerdown', 'keydown']) barra.addEventListener(t, () => { tocado = true; });
  addEventListener('bombin-listo', () => {
    pintar();
    if (tocado || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    let inicio;
    const paso = (t) => {
      if (tocado) return;
      inicio ??= t;
      const p = Math.min(1, (t - inicio) / 2600);
      barra.value = 100 * (p < 0.5 ? 2 * p * p : 1 - 2 * (1 - p) ** 2);
      pintar();
      if (p < 1) requestAnimationFrame(paso);
    };
    requestAnimationFrame(paso);
  }, { once: true });
}
