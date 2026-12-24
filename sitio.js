// Video de portada: se elige un solo archivo según la pantalla (vertical en celular).
// Con "menos movimiento" pedido en el equipo no se descarga y queda la imagen fija;
// si el video no carga, también queda la imagen fija.
(function () {
  const v = document.getElementById('heroVideo');
  if (!v) return;
  const sinVideo = () => {
    v.style.display = 'none';
    v.parentElement.classList.add('sin-video');
  };
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) { sinVideo(); return; }
  v.addEventListener('error', sinVideo);
  v.addEventListener('playing', () => v.parentElement.classList.add('reproduciendo'), { once: true });
  v.src = window.matchMedia('(max-width: 767px)').matches ? v.dataset.vertical : v.dataset.horizontal;
  const p = v.play();
  if (p && p.catch) p.catch(() => {});  // si el navegador no deja reproducir solo, queda la imagen fija del video
})();

// ══ Obras y testimonios ══
// Los datos están en datos/obras.json y datos/testimonios.json (cómo cargarlos: LEEME_WEB.md).
// Reglas firmes (Paso 8): la ubicación es siempre "Pilar"; una obra de otro estudio solo se
// muestra con su permiso; un testimonio solo se muestra si es real y tiene permiso.
const MIN_FOTOS = 2;
// En la computadora de prueba (localhost) se ven también las obras que todavía esperan un permiso.
const PRUEBA = ['localhost', '127.0.0.1'].includes(location.hostname);
const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
let obras = {};
let todas = false;                         // en la portada van unas pocas; con el botón, todas

function versionChica(foto) {           // fotos/casa/01.jpg → fotos/casa/01-1200.jpg
  return foto.replace(/\.jpg$/i, '-1200.jpg');
}

function obraValida(o) {
  if (!o.publicar) return false;
  if (o.ubicacion && o.ubicacion !== 'Pilar') {
    console.warn(`Obra "${o.nombre_publico}": ubicación "${o.ubicacion}" no permitida, se muestra "Pilar".`);
  }
  if ('permiso_dueno' in o && !o.permiso_dueno && !PRUEBA) return false;   // falta el sí del dueño
  if (o.proyecto && !o.permiso_estudio && !PRUEBA) {
    console.warn(`Obra "${o.nombre_publico}": es de ${o.proyecto} y no tiene permiso_estudio, no se muestra.`);
    return false;
  }
  if (!Array.isArray(o.fotos) || !o.fotos.length) return false;
  // Las obras que todavía no tienen foto terminada (solo_obra) cuentan las de la línea del tiempo
  const cuantas = o.fotos.length + (o.interior || []).length + (o.solo_obra ? o.proceso.length - 1 : 0);
  if (cuantas < MIN_FOTOS && !PRUEBA) return false;
  return true;
}

function mostrarSeccion(id, visible) {
  document.getElementById(id).hidden = !visible;
  document.querySelectorAll(`[data-seccion="${id}"]`).forEach(a => { a.hidden = !visible; });
  if (id === 'obras' && visible) {          // la flecha de la portada lleva a las obras cuando hay
    const flecha = document.getElementById('heroScroll');
    flecha.href = '#obras';
    flecha.querySelector('span').textContent = 'Ver obras';
  }
}

function tarjetaObra(o) {
  const card = document.createElement('a');
  card.className = 'obra-card reveal';
  card.href = '#' + o.slug;

  const img = document.createElement('img');
  img.className = 'obra-img';
  img.loading = 'lazy';
  img.src = versionChica(o.fotos[0]);
  img.srcset = `${versionChica(o.fotos[0])} 1200w, ${o.fotos[0]} 2400w`;
  img.sizes = '(max-width: 768px) 100vw, 50vw';
  img.alt = `${o.nombre_publico}, ${o.solo_obra ? 'en obra' : 'terminada'}`;
  card.appendChild(img);

  const ov = document.createElement('div');
  ov.className = 'obra-overlay';
  const nom = document.createElement('p');
  nom.className = 'obra-nombre';
  nom.textContent = o.nombre_publico;
  const ver = document.createElement('span');
  ver.className = 'obra-ver';
  ver.innerHTML = (o.solo_obra ? 'Ver la obra' : o.proceso && o.proceso.length ? 'Ver la obra y la casa' : 'Ver la casa') + ' <i class="ti ti-arrow-right" aria-hidden="true"></i>';
  if (o.en_proceso) ov.appendChild(el('span', 'en-proceso', 'En proceso'));   // obra que se está construyendo hoy
  ov.append(nom, ver);
  card.appendChild(ov);
  return card;
}

async function cargarObras() {
  let lista = [];
  try {
    lista = await (await fetch('datos/obras.json', { cache: 'no-cache' })).json();
  } catch (err) {
    console.warn('No se pudo leer datos/obras.json', err);
  }
  const validas = lista.filter(obraValida)
    .sort((a, b) => (b.destacada === true) - (a.destacada === true));  // la destacada va primero (tarjeta grande)
  obras = Object.fromEntries(validas.map(o => [o.slug, o]));
  mostrarSeccion('obras', validas.length > 0);
  pintarObras();
  segunDireccion();                          // si el link ya trae una casa (…/#casa-ad), se abre
}

// En la portada se ven las que tienen "portada": 1, 2, 3… en datos/obras.json; el resto, con "Ver todas las obras"
function pintarObras() {
  const lista = Object.values(obras);
  const elegidas = lista.filter(o => o.portada).sort((a, b) => a.portada - b.portada);
  const ver = todas || !elegidas.length ? lista : elegidas;
  const grid = document.getElementById('obrasGrid');
  grid.innerHTML = '';
  ver.forEach(o => grid.appendChild(tarjetaObra(o)));
  grid.querySelectorAll('.reveal').forEach(el => observer.observe(el));
  const boton = document.getElementById('verTodas');
  boton.hidden = !elegidas.length || elegidas.length === lista.length;
  boton.href = todas ? '#obras' : '#todas-las-obras';
  boton.textContent = todas ? 'Ver menos' : 'Ver todas las obras';
}

async function cargarTestimonios() {
  let lista = [];
  try {
    lista = await (await fetch('datos/testimonios.json', { cache: 'no-cache' })).json();
  } catch (err) {
    console.warn('No se pudo leer datos/testimonios.json', err);
  }
  const validos = lista.filter(t => t.real_con_permiso === true && t.texto && t.nombre);
  const grid = document.getElementById('testimoniosGrid');
  grid.innerHTML = '';
  validos.forEach(t => {
    const card = document.createElement('div');
    card.className = 't-card reveal';
    card.innerHTML = '<div class="t-dots"><div class="t-dot"></div><div class="t-dot"></div><div class="t-dot"></div><div class="t-dot"></div><div class="t-dot"></div></div>';
    const txt = document.createElement('p');
    txt.className = 't-text';
    txt.textContent = `"${t.texto}"`;
    const nom = document.createElement('p');
    nom.className = 't-nombre';
    nom.textContent = t.nombre;
    card.append(txt, nom);
    if (t.tipo) {                        // sin lugar: solo el tipo de obra
      const tipo = document.createElement('p');
      tipo.className = 't-zona';
      tipo.textContent = t.tipo;
      card.appendChild(tipo);
    }
    grid.appendChild(card);
  });
  mostrarSeccion('testimonios', validos.length > 0);
  grid.querySelectorAll('.reveal').forEach(el => observer.observe(el));
}

// ══ La casa abierta ══
// Cada casa tiene su dirección (…/#casa-ad): se puede mandar por WhatsApp y el botón "atrás" vuelve a las obras.
function el(tag, clase, texto) {
  const e = document.createElement(tag);
  if (clase) e.className = clase;
  if (texto) e.textContent = texto;
  return e;
}

function fotoCasa(ruta, alt, sizes) {
  const img = el('img');
  img.src = versionChica(ruta);
  img.srcset = `${versionChica(ruta)} 1200w, ${ruta} 2400w`;
  img.sizes = sizes || '100vw';
  img.alt = alt;
  return img;
}

// Le avisa a la página la proporción real de la foto, para mostrarla entera
function proporcion(img, caja) {
  img.addEventListener('load', () => caja.style.setProperty('--r', img.naturalWidth / img.naturalHeight));
}

function fechaLarga(f) {                     // "2025-03" → "Marzo de 2025"
  const [a, m] = (f || '').split('-');
  return m ? `${MESES[m - 1]} de ${a}` : '';
}
function fechaCorta(f) {                     // "2025-03" → "Mar 25"
  const [a, m] = (f || '').split('-');
  return m ? `${MESES[m - 1].slice(0, 3)} ${a.slice(2)}` : 'Final';
}

// La misma vista en obra y terminada: se desliza
function antesDespues(o, par) {
  const caja = el('div', 'ad');
  const antes = fotoCasa(par.antes, `${o.nombre_publico}: ${par.texto_antes || 'en obra'}`);
  antes.className = 'ad-antes';
  proporcion(antes, caja);
  const barra = el('input');
  barra.type = 'range'; barra.min = 0; barra.max = 100; barra.value = 50;
  barra.setAttribute('aria-label', `Deslizar para comparar: ${par.texto_antes || 'En obra'} y ${par.texto_despues || 'Terminada'}`);
  barra.oninput = () => caja.style.setProperty('--x', barra.value + '%');
  const mano = el('span', 'ad-mano');
  mano.setAttribute('aria-hidden', 'true');
  caja.append(fotoCasa(par.despues, `${o.nombre_publico}: ${par.texto_despues || 'terminada'}`), antes, el('span', 'ad-linea'), mano,
    el('span', 'ad-texto ad-izq', par.texto_antes || 'En obra'), el('span', 'ad-texto ad-der', par.texto_despues || 'Terminada'), barra);
  return caja;
}

// Video corto de una etapa: sin sonido, corre solo mientras se lo ve y se frena al pasar a otra fecha
const sinMovimiento = matchMedia('(prefers-reduced-motion: reduce)');
const videosEnVista = new IntersectionObserver(es => es.forEach(({ target: v, isIntersecting }) => {
  if (isIntersecting && !sinMovimiento.matches) v.play().catch(() => { v.controls = true; });
  else v.pause();
}), { threshold: 0.6 });
function videoEtapa(p, texto) {
  const v = el('video');
  v.muted = v.loop = v.playsInline = true;
  v.preload = 'none'; v.poster = p.foto; v.src = p.video;
  v.width = 960; v.height = 540;
  v.controls = sinMovimiento.matches;
  v.setAttribute('aria-label', 'Video: ' + texto);
  videosEnVista.observe(v);
  return v;
}

// Línea del tiempo de costado: se pasan las fotos y videos o se toca una fecha
function lineaDeTiempo(o) {
  const caja = el('div', 'linea');
  const cinta = el('div', 'linea-fotos');
  cinta.tabIndex = 0;
  cinta.setAttribute('role', 'group');
  cinta.setAttribute('aria-label', 'Fotos y videos de la obra, por etapa');
  const n = o.proceso.length;
  const eje = el('div', 'linea-eje' + (n > 6 ? ' muchas' : '') + (n > 8 ? ' largo' : ''));
  const riel = el('div', 'linea-riel');       // con muchas fechas, el eje también se corre de costado
  eje.style.setProperty('--n', o.proceso.length);
  const pie = el('div', 'linea-pie');
  pie.setAttribute('aria-live', 'polite');
  const etapa = el('p', 'linea-etapa'), fecha = el('p', 'linea-fecha');
  pie.append(etapa, fecha);
  const nombres = o.proceso.map(p => [p.etapa, fechaLarga(p.fecha)].filter(Boolean).join(', '));
  const fotos = o.proceso.map((p, i) => p.video ? videoEtapa(p, nombres[i]) : fotoCasa(p.foto, nombres[i], '(max-width: 768px) 85vw, 900px'));
  const medio = f => f.offsetLeft + f.offsetWidth / 2 - cinta.clientWidth / 2;
  const puntos = o.proceso.map((p, i) => {
    const b = el('button', '', fechaCorta(p.fecha));
    b.type = 'button';
    b.setAttribute('aria-label', nombres[i]);
    b.onclick = () => cinta.scrollTo({ left: medio(fotos[i]), behavior: 'smooth' });
    return b;
  });
  let actual = -1;
  const marcar = () => {
    let k = 0;
    fotos.forEach((f, i) => { if (Math.abs(medio(f) - cinta.scrollLeft) < Math.abs(medio(fotos[k]) - cinta.scrollLeft)) k = i; });
    if (k === actual) return;
    actual = k;
    puntos.forEach((b, i) => {
      b.classList.toggle('ya', i <= k);
      b.classList.toggle('es', i === k);
      if (i === k) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
    eje.style.setProperty('--k', k);
    riel.scrollTo({ left: puntos[k].offsetLeft + puntos[k].offsetWidth / 2 - riel.clientWidth / 2, behavior: 'smooth' });
    etapa.textContent = o.proceso[k].etapa;
    fecha.textContent = fechaLarga(o.proceso[k].fecha);
  };
  cinta.onscroll = marcar;
  cinta.onkeydown = e => {
    const paso = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
    if (paso && fotos[actual + paso]) { e.preventDefault(); puntos[actual + paso].click(); }
  };
  cinta.append(...fotos);
  eje.append(...puntos);
  riel.append(eje);
  caja.append(cinta, riel, pie);
  requestAnimationFrame(marcar);
  return caja;
}

function parte(titulo, contenido) {
  const s = el('section', 'casa-parte');
  s.append(el('h3', '', titulo), contenido);
  return s;
}

function galeria(o, fotos, queEs) {
  const g = el('div', 'casa-fotos');
  fotos.forEach((f, i) => {
    const img = fotoCasa(f, `${o.nombre_publico}, ${queEs} ${i + 1}`, '(max-width: 768px) 100vw, 60vw');
    img.loading = 'lazy';
    proporcion(img, img);
    g.appendChild(img);
  });
  return g;
}

const casa = document.getElementById('casa');
let volverA = null;                          // la tarjeta desde donde se abrió

function abrirObra(o) {
  const cuerpo = document.getElementById('casaCuerpo');
  const conProceso = Array.isArray(o.proceso) && o.proceso.length > 1;
  const conInterior = Array.isArray(o.interior) && o.interior.length > 0;
  cuerpo.innerHTML = '';
  const titulo = el('h2', 'casa-nombre', o.nombre_publico);
  titulo.id = 'casaNombre';
  cuerpo.appendChild(titulo);
  if (o.en_proceso) cuerpo.appendChild(el('p', 'en-proceso', 'En proceso'));

  let finales = o.fotos;
  const pares = o.comparaciones || (o.antes && o.despues ? [o] : []);
  if (pares.length) {
    pares.forEach(p => cuerpo.appendChild(antesDespues(o, p)));
    if (o.solo_obra) finales = o.fotos.slice(1);   // la portada ya se vio en la tarjeta
  } else if (o.solo_obra) {                  // sin foto terminada: se entra directo a la línea del tiempo
    finales = o.fotos.slice(1);
  } else {
    const tapa = fotoCasa(o.fotos[0], `${o.nombre_publico}, terminada`);
    tapa.className = 'casa-tapa';
    cuerpo.appendChild(tapa);
    finales = o.fotos.slice(1);
  }
  if (conProceso) cuerpo.appendChild(parte('La obra', lineaDeTiempo(o)));
  (o.videos || []).forEach(({ titulo, video }) => {
    const v = el('video', 'casa-recorrido');
    v.controls = v.playsInline = true;
    v.preload = 'none'; v.poster = video.replace(/\.mp4$/i, '.jpg'); v.src = video;
    v.width = 1280; v.height = 720;
    v.setAttribute('aria-label', `${titulo}, ${o.nombre_publico}`);
    cuerpo.appendChild(parte(titulo, v));
  });
  if (conInterior) {
    cuerpo.appendChild(parte('La casa por dentro', galeria(o, o.interior, 'interior')));
    finales = finales.filter(f => f !== o.fotos[0]);   // la portada ya es una foto de adentro
  }
  if (finales.length) cuerpo.appendChild(parte(o.solo_obra ? 'Más fotos' : 'La casa terminada', galeria(o, finales, 'foto')));
  if (o.fotos_obra && o.fotos_obra.length) cuerpo.appendChild(parte('Fotos de la obra', galeria(o, o.fotos_obra, 'foto de obra')));
  if (o.video) {
    const v = el('video', 'casa-video');
    v.controls = true; v.playsInline = true; v.preload = 'metadata'; v.src = o.video;
    cuerpo.appendChild(v);
  }
  if (o.proyecto && o.permiso_estudio) {     // crédito del estudio: regla firme cuando el proyecto es de otro
    const c = el('p', 'casa-credito', 'Proyecto: ');
    const n = el(o.estudio_instagram ? 'a' : 'span', '', o.proyecto);
    if (o.estudio_instagram) {
      n.href = 'https://www.instagram.com/' + o.estudio_instagram.replace(/^@/, '');
      n.target = '_blank'; n.rel = 'noopener';
    }
    c.appendChild(n);
    cuerpo.appendChild(c);
  }

  const enGrilla = document.querySelector(`.obra-card[href="#${o.slug}"]`);
  document.querySelectorAll('[data-volver]').forEach(a => { a.href = todas || !enGrilla ? '#todas-las-obras' : '#obras'; });

  document.getElementById('casaWhatsapp').href = 'https://wa.me/5491125756087?text=' +
    encodeURIComponent(`Hola, vi la ${o.nombre_publico} en la página y quería hacer una consulta.`);
  const lista = Object.values(obras), sig = lista[(lista.indexOf(o) + 1) % lista.length];
  const s = document.getElementById('casaSiguiente');
  s.hidden = sig === o;
  s.href = '#' + sig.slug;
  s.firstChild.textContent = sig.nombre_publico + ' ';

  casa.hidden = false;
  casa.scrollTop = 0;
  document.body.style.overflow = 'hidden';
  document.getElementById('casaVolver').focus({ preventScroll: true });
}

function cerrarObra() {
  if (casa.hidden) return;
  casa.hidden = true;
  document.getElementById('casaCuerpo').innerHTML = '';
  document.body.style.overflow = '';
  const t = volverA && document.querySelector(`.obra-card[href="#${volverA}"]`);
  if (t) { t.scrollIntoView({ block: 'center', behavior: 'instant' }); t.focus({ preventScroll: true }); }
  volverA = null;
}

function segunDireccion() {
  const slug = decodeURIComponent(location.hash.slice(1));
  if (Object.hasOwn(obras, slug)) { volverA = slug; abrirObra(obras[slug]); return; }
  const pedidas = slug === 'todas-las-obras';
  if ((pedidas || slug === 'obras') && pedidas !== todas) {
    todas = pedidas;
    pintarObras();
  }
  const desdeCasa = !casa.hidden;
  cerrarObra();
  if (pedidas && !desdeCasa) document.getElementById('obras').scrollIntoView({ behavior: 'instant' });
}
window.addEventListener('hashchange', segunDireccion);
function volverAObras() { location.hash = document.getElementById('casaVolver').hash; }
document.addEventListener('keydown', e => { if (e.key === 'Escape' && !casa.hidden) volverAObras(); });

// Botón "Hablemos" de arquitectos: deja elegido "Arquitecto / Estudio" en el formulario
function elegirArquitecto() {
  const b = [...document.querySelectorAll('.tipo-btn')].find(x => x.textContent.trim() === 'Arquitecto / Estudio');
  if (b) selTipo(b);
}

// Tipo de cliente
function selTipo(el) {
  el.closest('.tipo-btns').querySelectorAll('.tipo-btn').forEach(b => {
    b.classList.remove('active');
    b.setAttribute('aria-pressed', 'false');
  });
  el.classList.add('active');
  el.setAttribute('aria-pressed', 'true');
  document.getElementById('tipo-input').value = el.textContent.trim();
}

// Formulario → WhatsApp
// No se envía nada desde la página: solo se abre WhatsApp con el mensaje armado
// y la persona lo manda desde su teléfono.
function enviarFormulario(e) {
  e.preventDefault();
  const f = e.target;

  const msg = `Hola MO Construcciones! Soy ${f.nombre.value} (${f.tipo.value || document.querySelector('.tipo-btn.active').textContent}). Zona: ${f.zona.value}. Proyecto: ${f.proyecto.value}. ${f.mensaje.value}. Tel: ${f.telefono.value}`;
  const link = 'https://wa.me/5491125756087?text=' + encodeURIComponent(msg);
  const ventana = window.open(link, '_blank');
  if (!ventana) { window.location.href = link; return; } // si el navegador bloquea la ventana nueva

  f.innerHTML = '<div style="text-align:center;padding:2rem 1rem;"><i class="ti ti-brand-whatsapp" style="font-size:36px;color:#6C6C6A;"></i><p style="margin-top:1rem;font-size:15px;color:#40403E;font-weight:500;">Se abrió WhatsApp con tu mensaje</p><p style="margin-top:0.5rem;font-size:13px;color:#797977;">Tocá enviar en WhatsApp para que nos llegue. Te respondemos en menos de 24 horas.</p></div>';
}


function toggleMenu() {
  const menu = document.getElementById('mobileMenu');
  const ham = document.getElementById('hamburger');
  menu.classList.toggle('open');
  ham.classList.toggle('open');
  document.body.style.overflow = menu.classList.contains('open') ? 'hidden' : '';
}

// Nav scroll + active links + back to top + hide on footer
const sections = ['obras', 'nosotros', 'testimonios', 'contacto'];
const navLinks = document.querySelectorAll('.nav-links a');
const backTop = document.getElementById('backTop');
const nav = document.getElementById('nav');
const footer = document.querySelector('.footer');

window.addEventListener('scroll', () => {
  const scrollY = window.scrollY;

  // Nav background — stay transparent until leaving hero
  const heroH = document.querySelector('.hero') ? document.querySelector('.hero').offsetHeight - 80 : 500;
  nav.classList.toggle('scrolled', scrollY > heroH);

  // Hide nav when footer is visible
  if (footer) {
    const footerTop = footer.getBoundingClientRect().top;
    const navHidden = footerTop < 80;
    nav.style.opacity = navHidden ? '0' : '1';
    nav.style.pointerEvents = navHidden ? 'none' : 'all';
    nav.style.transform = navHidden ? 'translateY(-100%)' : 'translateY(0)';
  }

  // Back to top
  backTop.classList.toggle('visible', scrollY > 400);

  // Active nav link
  let current = '';
  sections.forEach(id => {
    const el = document.getElementById(id);
    if (el && !el.hidden && el.offsetTop - 120 <= scrollY) current = id;
  });
  navLinks.forEach(a => {
    const href = a.getAttribute('href').replace('#', '');
    a.classList.toggle('active', href === current);
  });
});

// Scroll reveal
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); observer.unobserve(e.target); } });
}, { threshold: 0.1 });
document.querySelectorAll('.reveal').forEach(el => observer.observe(el));

cargarObras();
cargarTestimonios();

// ══ Quiénes somos: la casa en obra y terminada ══
// Se desliza con el dedo o el mouse. La primera vez que aparece se corre sola, para que se note.
(() => {
  const caja = document.getElementById('nosAd');
  if (!caja) return;
  const barra = caja.querySelector('input');
  let anim = 0, tocado = false, abajo = false;
  const pon = v => {
    const x = Math.max(0, Math.min(100, v));
    caja.style.setProperty('--x', x + '%');
    barra.value = x;
  };
  const mover = e => { const b = caja.getBoundingClientRect(); pon((e.clientX - b.left) / b.width * 100); };
  const frenar = () => { tocado = true; cancelAnimationFrame(anim); };
  caja.addEventListener('pointerdown', e => {
    frenar(); abajo = true;
    if (e.pointerType === 'mouse') { mover(e); caja.setPointerCapture(e.pointerId); }
  });
  caja.addEventListener('pointermove', e => { if (abajo) mover(e); });
  caja.addEventListener('pointerup', e => { if (abajo) mover(e); abajo = false; });
  caja.addEventListener('pointercancel', () => { abajo = false; });
  barra.addEventListener('input', () => { frenar(); pon(+barra.value); });
  pon(50);
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const pasos = [[0, 50], [500, 50], [1500, 94], [2000, 94], [3900, 6], [4600, 6], [5600, 50]];   // [milisegundos, posición]
  const correr = inicio => {
    const cuadro = ahora => {
      if (tocado) return;
      const m = ahora - inicio;
      let i = 1;
      while (i < pasos.length - 1 && m > pasos[i][0]) i++;
      const [ta, va] = pasos[i - 1], [tb, vb] = pasos[i];
      const k = Math.max(0, Math.min(1, (m - ta) / (tb - ta)));
      pon(va + (vb - va) * k * k * (3 - 2 * k));
      if (m < pasos[pasos.length - 1][0]) anim = requestAnimationFrame(cuadro);
    };
    anim = requestAnimationFrame(cuadro);
  };
  const mira = new IntersectionObserver(v => {
    if (!v[0].isIntersecting) return;
    mira.disconnect();
    if (!tocado) correr(performance.now());
  }, { threshold: 0.6 });
  mira.observe(caja);
})();
