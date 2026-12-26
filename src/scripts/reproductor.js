import { iniciarEscena } from './escena.js';
import { crearCrepitar } from './crepitar.js';

const $ = (id) => document.getElementById(id);
const canciones = JSON.parse($('canciones').textContent);
const audio = $('audio');
const raiz = document.documentElement;
const escena = iniciarEscena();

// --- Ajustes que se recuerdan entre encendidos
const ajustes = { volumen: 0.7, aleatorio: true, lena: true };
try { Object.assign(ajustes, JSON.parse(localStorage.getItem('naviweb') || '{}')); } catch (e) { /* sin almacenamiento */ }
const guardar = () => { try { localStorage.setItem('naviweb', JSON.stringify(ajustes)); } catch (e) { /* sin almacenamiento */ } };

// --- Lista
let orden = [], pos = 0, fallos = 0, empezado = false, crepitar = null;
function ordenar(actual) {
  orden = canciones.map((_, i) => i);
  if (ajustes.aleatorio) {
    for (let i = orden.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [orden[i], orden[j]] = [orden[j], orden[i]];
    }
  }
  if (actual === undefined) { pos = 0; return; }
  pos = orden.indexOf(actual);
  if (ajustes.aleatorio) { orden.splice(pos, 1); orden.unshift(actual); pos = 0; }
}

function cargar() {
  const c = canciones[orden[pos]];
  audio.src = c.url;
  $('titulo').textContent = c.titulo;
  $('artista').textContent = c.artista;
  $('avance').style.transform = 'scaleX(0)';
  if ('mediaSession' in navigator && window.MediaMetadata) {
    navigator.mediaSession.metadata = new MediaMetadata({ title: c.titulo, artist: c.artista });
  }
}

function sonar() {
  const p = audio.play();
  if (p) p.catch(() => {}); // los archivos rotos llegan por el evento "error"
}

function saltar(paso, solo) {
  if (!canciones.length) return;
  const ultima = orden[pos];
  pos += paso;
  if (pos < 0) pos = orden.length - 1;
  if (pos >= orden.length) {
    if (ajustes.aleatorio) {
      ordenar();
      if (orden.length > 1 && orden[0] === ultima) orden.push(orden.shift()); // no repetir seguida
    }
    pos = 0;
  }
  cargar();
  sonar();
  mostrar(solo);
}

function alternar() {
  if (!canciones.length) return;
  if (audio.paused) sonar(); else audio.pause();
  mostrar();
}

function pintar() {
  audio.volume = ajustes.volumen;
  if (crepitar) crepitar.volumen(ajustes.lena ? 0.5 * ajustes.volumen : 0);
  $('b-aleatorio').setAttribute('aria-pressed', ajustes.aleatorio);
  $('b-lena').setAttribute('aria-pressed', ajustes.lena);
  $('volumen').textContent = `${Math.round(ajustes.volumen * 100)} %`;
}

function volumen(paso) {
  ajustes.volumen = Math.min(1, Math.max(0, Math.round((ajustes.volumen + paso) * 20) / 20));
  guardar(); pintar(); mostrar();
}

function alternarAjuste(clave) {
  ajustes[clave] = !ajustes[clave];
  if (clave === 'aleatorio' && canciones.length) ordenar(orden[pos]);
  guardar(); pintar(); mostrar();
}

function pantallaCompleta() {
  const actual = document.fullscreenElement || document.webkitFullscreenElement;
  const f = actual ? document.exitFullscreen || document.webkitExitFullscreen : raiz.requestFullscreen || raiz.webkitRequestFullscreen;
  if (!f) return;
  const p = f.call(actual ? document : raiz);
  if (p && p.catch) p.catch(() => {});
}

// --- El panel aparece al cambiar de canción o tocar el mando, y luego se va
let reposo;
function mostrar(soloTitulo) {
  if (!empezado) return;
  if (soloTitulo !== true) raiz.classList.add('con-mandos');
  else if (!raiz.classList.contains('con-panel')) raiz.classList.remove('con-mandos');
  raiz.classList.add('con-panel');
  clearTimeout(reposo);
  reposo = setTimeout(() => raiz.classList.remove('con-panel'), 6000);
}

async function mantenerDespierta() {
  try { if ('wakeLock' in navigator && document.visibilityState === 'visible') await navigator.wakeLock.request('screen'); } catch (e) { /* no permitido */ }
}

function empezar() {
  if (empezado) return;
  empezado = true;
  raiz.classList.add('empezado');
  $('portada').inert = true;
  if (document.activeElement) document.activeElement.blur();
  escena.encender();
  crepitar = crearCrepitar();
  if (crepitar) crepitar.reanudar();
  pintar(); mostrar(true); mantenerDespierta();
}

function intentarSolo() {
  const p = audio.play();
  if (p) p.then(empezar).catch(() => {});
}

// --- Eventos
audio.addEventListener('ended', () => saltar(1, true));
audio.addEventListener('playing', () => { fallos = 0; });
audio.addEventListener('error', () => {
  if (++fallos < canciones.length) {
    setTimeout(() => {
      if (empezado) return saltar(1, true);
      pos = (pos + 1) % orden.length; // aún en la portada: dejamos lista la siguiente
      cargar();
      intentarSolo();
    }, 300);
    return;
  }
  $('titulo').textContent = 'No se puede reproducir la música';
  $('artista').textContent = 'Comprueba los archivos de public/musica';
  mostrar();
});
['play', 'pause'].forEach((e) => audio.addEventListener(e, () => {
  raiz.classList.toggle('sonando', !audio.paused);
  $('b-play').setAttribute('aria-label', audio.paused ? 'Reproducir' : 'Pausar');
}));
audio.addEventListener('timeupdate', () => {
  if (audio.duration) $('avance').style.transform = `scaleX(${audio.currentTime / audio.duration})`;
});
document.addEventListener('visibilitychange', () => { if (empezado) mantenerDespierta(); });

$('b-empezar').addEventListener('click', () => { pantallaCompleta(); if (canciones.length) sonar(); empezar(); });
const botones = {
  'b-anterior': () => saltar(-1), 'b-play': alternar, 'b-siguiente': () => saltar(1),
  'b-menos': () => volumen(-0.05), 'b-mas': () => volumen(0.05),
  'b-aleatorio': () => alternarAjuste('aleatorio'), 'b-lena': () => alternarAjuste('lena'), 'b-completa': pantallaCompleta,
};
Object.keys(botones).forEach((id) => $(id).addEventListener('click', (e) => {
  botones[id]();
  if (e.detail) e.currentTarget.blur(); // tras un clic de ratón, OK vuelve a ser play/pausa
}));

const teclas = {
  ArrowRight: () => saltar(1), ArrowLeft: () => saltar(-1), ArrowUp: () => volumen(0.05), ArrowDown: () => volumen(-0.05),
  MediaTrackNext: () => saltar(1), MediaTrackPrevious: () => saltar(-1), MediaPlayPause: alternar,
  MediaPlay: () => { sonar(); mostrar(); }, MediaPause: () => { audio.pause(); mostrar(); },
  Enter: alternar, ' ': alternar,
  a: () => alternarAjuste('aleatorio'), l: () => alternarAjuste('lena'), f: pantallaCompleta,
};
// Mandos que no informan de `key`: códigos habituales de Samsung y LG
const codigos = { 13: 'Enter', 37: 'ArrowLeft', 38: 'ArrowUp', 39: 'ArrowRight', 40: 'ArrowDown', 415: 'MediaPlay', 19: 'MediaPause', 10252: 'MediaPlayPause', 417: 'MediaTrackNext', 412: 'MediaTrackPrevious' };
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.altKey || e.metaKey) return;
  const enBoton = e.target.closest && e.target.closest('button');
  const tecla = teclas[e.key] ? e.key : codigos[e.keyCode] || (e.key || '').toLowerCase();
  if (enBoton && (tecla === 'Enter' || tecla === ' ')) { mostrar(); return; } // lo pulsa el propio botón
  if (!empezado) {
    if (tecla === 'Enter' || tecla === ' ') { e.preventDefault(); $('b-empezar').click(); }
    return;
  }
  if (!teclas[tecla]) { mostrar(); return; }
  e.preventDefault();
  teclas[tecla]();
});
['mousemove', 'touchstart', 'focusin'].forEach((e) => addEventListener(e, mostrar, { passive: true }));

if ('mediaSession' in navigator) {
  const s = (a, f) => { try { navigator.mediaSession.setActionHandler(a, f); } catch (e) { /* no soportada */ } };
  s('nexttrack', () => saltar(1)); s('previoustrack', () => saltar(-1));
}

// --- Cuenta atrás de la portada
const hoy = new Date();
const dia = new Date(hoy.getFullYear(), hoy.getMonth(), hoy.getDate());
const navidad = new Date(hoy.getFullYear(), 11, 25);
const enFiestas = (hoy.getMonth() === 11 && hoy.getDate() >= 25) || (hoy.getMonth() === 0 && hoy.getDate() <= 6);
const faltan = Math.round((navidad - dia) / 864e5);
$('cuenta').textContent = enFiestas ? 'Felices fiestas' : faltan === 1 ? 'Hoy es Nochebuena' : `Faltan ${faltan} días para Navidad`;

// --- Arranque: si el navegador deja sonar sin permiso, empezamos solos
pintar();
if (canciones.length) {
  ordenar();
  cargar();
  intentarSolo();
}
$('b-empezar').focus();
