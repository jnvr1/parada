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

// Colores pastel para fondos grandes (zonas de Rincones, cartas de Memoria)
const ZONES = ['#f7b2ad', '#aecdf5', '#b4e0b0', '#f9e09b', '#d2c0f0', '#f8c1dc', '#a9e0dc', '#f6c59e', '#d3dea8']; // una por zona

// Un gato distinto en cada mundo (mismo orden que WORLDS): [pelo, sombra, hocico, ojos, detalle]
const CATS = [
  ['#ffffff', '#d9e3f0', '#ffffff', '#5aa7e0', 'bow'],    // Nubecitas: blanco con moño
  ['#2b2b33', '#111111', '#3d3d48', '#f2c14e', ''],       // Anochecer: negro de ojos dorados
  ['#f29a3f', '#c96a1b', '#fff1dc', '#3f7a43', 'tabby'],  // La arena: naranja atigrado
  ['#8fa9bf', '#6d889e', '#eef4f8', '#f2c14e', ''],       // Arrecife: gris azulado
  ['#22222c', '#000000', '#34343f', '#4fb8ff', ''],       // El otro lado: negro de ojos azules
  ['#f3e6cf', '#6b4a35', '#6b4a35', '#4fb8ff', 'points'], // Pasarela: siamés
  ['#9b6fd0', '#ff4fa3', '#c9a8ee', '#7ff3e6', 'tabby'],  // Clase de monstruos: violeta con rayas rosas
  ['#9aa3ad', '#6d7680', '#e8ecef', '#e0a21a', 'tabby'],  // La manada: gris atigrado
  ['#26262e', '#000000', '#ffffff', '#9be28f', 'tux'],    // Mansión de medianoche: de esmoquin
  ['#ffffff', '#f29a3f', '#ffffff', '#3f7a43', 'calico'], // Dulcería kawaii: tricolor
  ['#f6d9b8', '#e0b48a', '#fff6ea', '#19b5a5', ''],       // Sirenas: crema
  ['#fdfdfd', '#d9d9e3', '#ffffff', '#c9358f', 'crown'],  // El Capitolio: blanco con corona
  ['#cdb8ff', '#a58cf0', '#f3ecff', '#5ff0ff', ''],       // Acuario de medusas: lila
];
function cat(t) { // gato sentado de frente, en un lienzo de 100 × 100
  const [fur, shade, muzzle, eye, extra] = CATS[t], line = 'stroke="#00000059" stroke-width="2" stroke-linejoin="round"';
  const tip = extra === 'points' ? shade : fur; // el siamés tiene orejas y cola oscuras
  return `<svg viewBox="0 0 100 100">
    <path d="M76 84Q99 80 91 58" fill="none" stroke="${tip}" stroke-width="9" stroke-linecap="round"/>
    <ellipse cx="50" cy="79" rx="30" ry="19" fill="${fur}" ${line}/>
    ${extra === 'tux' ? '<ellipse cx="50" cy="86" rx="13" ry="11" fill="#fff"/>' : ''}
    <polygon points="27,32 29,6 49,22" fill="${tip}" ${line}/><polygon points="73,32 71,6 51,22" fill="${tip}" ${line}/>
    <polygon points="32,25 32,14 42,22" fill="#f7a8c0"/><polygon points="68,25 68,14 58,22" fill="#f7a8c0"/>
    <circle cx="50" cy="45" r="26" fill="${fur}" ${line}/>
    ${extra === 'calico' ? `<circle cx="35" cy="33" r="11" fill="${shade}"/><circle cx="66" cy="34" r="9" fill="#3a3a44"/>` : ''}
    ${extra === 'tabby' ? `<path d="M50 21v9M42 23l2 8M58 23l-2 8" stroke="${shade}" stroke-width="3.5" stroke-linecap="round"/>` : ''}
    <ellipse cx="50" cy="56" rx="13" ry="9" fill="${muzzle}"/>
    <ellipse cx="39" cy="43" rx="5" ry="6.5" fill="${eye}"/><ellipse cx="61" cy="43" rx="5" ry="6.5" fill="${eye}"/>
    <ellipse cx="39" cy="43" rx="1.8" ry="5" fill="#111"/><ellipse cx="61" cy="43" rx="1.8" ry="5" fill="#111"/>
    <circle cx="37.5" cy="40.5" r="1.3" fill="#fff"/><circle cx="59.5" cy="40.5" r="1.3" fill="#fff"/>
    <path d="M47 52h6l-3 4z" fill="#e8799b"/>
    <path d="M50 56q-4 5-8 2M50 56q4 5 8 2" fill="none" stroke="#8a8a8a" stroke-width="1.6" stroke-linecap="round"/>
    <path d="M30 54l-13-3M30 58l-13 2M70 54l13-3M70 58l13 2" stroke="#00000073" stroke-width="1.4" stroke-linecap="round"/>
    ${extra === 'bow' ? '<path d="M50 71l-12-7v14zM50 71l12-7v14z" fill="#f58fb5"/><circle cx="50" cy="71" r="3.5" fill="#e0608f"/>' : ''}
    ${extra === 'crown' ? '<path d="M36 21l3-14 6 8 5-11 5 11 6-8 3 14z" fill="#f2c14e" stroke="#b98a1d" stroke-width="1.5" stroke-linejoin="round"/>' : ''}
  </svg>`;
}

if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js');
