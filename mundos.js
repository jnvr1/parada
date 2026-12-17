// Lo que comparten todos los juegos del sitio: los mundos (su aspecto está en body.tN de estilo.css), los colores
// y las utilidades de pantalla. Cada juego define WORLD_LEN (niveles por mundo) en su archivo de lógica.
const COLORS = ['#e4572e', '#3d8bd9', '#5aaa5f', '#f2b632', '#8f6bc9', '#ea7aa5'];
const dark = c => '#' + c.slice(1).match(/../g).map(h => (parseInt(h, 16) * .72 | 0).toString(16).padStart(2, '0')).join('');
const DARK = COLORS.map(dark); // cara frontal de cada bloque
const DEDICATORIA = 'Para la pioja'; // aparece en el cartel de cada mundo nuevo; vacía = sin dedicatoria ni gestos

// Un mundo cada 15 niveles, en ciclo; su aspecto está en body.tN del CSS. Cada uno trae sus símbolos (el color nunca
// es la única pista; ︎ evita que el teléfono los convierta en emoji), su emblema, sus frases y los emojis del decorado.
const T = '︎';
const WORLDS = [
  { name: 'Nubecitas', sym: ['♥', '★', '☁', '✿', '♪', '●'], icon: '☁️', deco: ['☁️', '🌈', '🎀', '⭐', '🧁'],
    win: ['¡Paseo entre nubes!', '¡Dulce como canela!', '¡Todos a bordo!'], lose: 'Se nubló la parada' },
  { name: 'Anochecer', sym: ['☾', '★', '♥', '◆', '✚', '●'], icon: '🌙', deco: ['🌙', '🌲', '🦇', '🍎', '✨'],
    win: ['¡Antes del amanecer!', '¡Rápidos como la noche!', '¡Por siempre!'], lose: 'Salió el sol antes de tiempo' },
  { name: 'La arena', sym: ['✦', '♦', '♣', '●', '✚', '♠'], icon: '🏹', deco: ['🔥', '🏹', '🐦', '🌹', '🍞'],
    win: ['¡La suerte estuvo de tu lado!', '¡Sobreviviste a la arena!', '¡Puntería perfecta!'], lose: 'La arena ganó esta vez' },
  { name: 'Arrecife', sym: ['≈', '★', '●', '♥', '◆', '✚'], icon: '🦈', deco: ['🦈', '🐚', '🐠', '🌊', '🐙'],
    win: ['¡Aleta arriba!', '¡Mar despejado!', '¡Nadaron todos!'], lose: 'Hay tráfico en el arrecife' },
  { name: 'El otro lado', sym: ['◉', '★', '♥', '◆', '✚', '☾'], icon: '🧵', deco: ['🧵', '🗝️', '🐈', '🌙', '✂️'],
    win: ['¡Encontraste la puerta!', '¡Cosido y cantado!', '¡De vuelta en casa!'], lose: 'La puerta se cerró' },
  { name: 'Pasarela', sym: ['♥', '★', '✦', '♛', '♪', '✿'], icon: '💋', deco: ['💄', '👠', '💋', '✨', '👜'],
    win: ['¡Puro estilo!', '¡Glamour total!', '¡A la pasarela!'], lose: 'Embotellamiento en la pasarela' },
  { name: 'Clase de monstruos', sym: ['♠', '★', '♥', '☾', '✚', '◆'], icon: '🦇', deco: ['🦇', '💀', '🕸️', '🕯️', '🖤'],
    win: ['¡Monstruosamente bien!', '¡De miedo!', '¡Aprobaste con colmillos!'], lose: 'Sonó la campana' },
  { name: 'La manada', sym: ['☾', '★', '♥', '◆', '✚', '❄'], icon: '🐺', deco: ['🐺', '🌲', '❄️', '🌕', '🐾'],
    win: ['¡La manada completa!', '¡Aúllen!', '¡Huellas en la nieve!'], lose: 'La manada se dispersó' },
  { name: 'Mansión de medianoche', sym: ['♠', '★', '♥', '☾', '✚', '◆'], icon: '🎩', deco: ['💀', '🕷️', '🎩', '🕯️', '🌹'],
    win: ['¡Elegancia espectral!', '¡Baile de medianoche!', '¡Huesos en orden!'], lose: 'Se apagaron las velas' },
  { name: 'Dulcería kawaii', sym: ['♥', '★', '✿', '♪', '●', '◆'], icon: '🍭', deco: ['🍭', '🍬', '🍓', '🎀', '🍦'],
    win: ['¡Qué dulzura!', '¡Empalagosamente bien!', '¡Con moño y todo!'], lose: 'Se derritió el helado' },
  { name: 'Sirenas', sym: ['♥', '★', '✦', '◆', '≈', '●'], icon: '🐚', deco: ['🐚', '🦪', '💎', '🌊', '⭐'],
    win: ['¡Perla encontrada!', '¡Contra la corriente!', '¡Brillan bajo el mar!'], lose: 'Se enredaron las algas' },
  { name: 'El Capitolio', sym: ['♛', '★', '♦', '✦', '♥', '●'], icon: '👑', deco: ['👑', '🌹', '💎', '🎭', '🚄'],
    win: ['¡Que empiece el espectáculo!', '¡Ovación de pie!', '¡Lujo total!'], lose: 'El público se aburrió' },
  { name: 'Acuario de medusas', sym: ['●', '★', '♥', '◆', '✚', '≈'], icon: '🐙', deco: ['🐙', '🐠', '💧', '✨', '🐡'],
    win: ['¡Brillan en lo profundo!', '¡Flotando sin apuro!', '¡Luces encendidas!'], lose: 'Se apagó el acuario' },
];
let SYM, W, TI; // símbolos y mundo del nivel actual

const $ = id => document.getElementById(id);
const CALM = matchMedia('(prefers-reduced-motion: reduce)').matches; // sin animaciones si el teléfono lo pide
const nextFrame = fn => requestAnimationFrame(() => requestAnimationFrame(fn));
function replay(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }

function chip(cls, color, text = '') {
  const el = document.createElement('div');
  el.className = cls;
  el.textContent = text;
  if (color != null) { el.style.setProperty('--k', COLORS[color]); el.style.setProperty('--kd', DARK[color]); }
  return el;
}

function setWorld(world, boss, r) { // viste la página del mundo: tema, símbolos, emblema y decorado (r: azar con semilla)
  const t = world % WORLDS.length;
  W = WORLDS[TI = t];
  SYM = W.sym.map(c => c + T);
  document.body.className = 't' + t + (boss ? ' boss' : '');
  document.body.style.setProperty('--mark', JSON.stringify(W.icon));
  $('deco').replaceChildren(...Array.from({ length: 12 }, (_, i) => {
    const el = chip('', null, W.deco[i % W.deco.length]);
    el.style.cssText = `left:${r() * 92 | 0}vw;top:${r() * 94 | 0}vh;font-size:${22 + r() * 26 | 0}px;rotate:${(r() * 40 | 0) - 20}deg;animation-delay:${-r() * 5}s`;
    return el;
  }));
}

let bannerFor = 0;
function enterWorld(level, world, boss, r) { // setWorld + cartel de bienvenida en el primer nivel de cada mundo
  setWorld(world, boss, r);
  if ((level - 1) % WORLD_LEN || bannerFor === level) return;
  bannerFor = level;
  // Cartel del mundo con la dedicatoria y sus gestos: corazones y cositas del mundo que suben flotando
  $('banner').replaceChildren(
    chip('', null, `${W.icon}\nMundo ${world + 1}\n${W.name}`), chip('ded', null, DEDICATORIA),
    ...Array.from({ length: DEDICATORIA ? 12 : 0 }, (_, i) => {
      const el = chip('gesto', null, i % 2 ? '💙' : W.deco[(i >> 1) % W.deco.length]);
      el.style.cssText = `left:${6 + r() * 84 | 0}vw;font-size:${18 + r() * 18 | 0}px;animation-delay:${(r() * .9).toFixed(2)}s`;
      return el;
    }));
  replay($('banner'), 'show');
}

function confetti() { // lluvia de bloquecitos sobre la tarjeta de victoria (#msg)
  for (let i = 0; i < 24; i++) {
    const c = chip('confetti', i % COLORS.length);
    c.style.left = Math.random() * 100 + 'vw';
    c.style.animationDelay = Math.random() * .4 + 's';
    $('msg').append(c);
  }
}

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
