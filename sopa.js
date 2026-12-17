// Lógica pura de la Sopa de letras, sin DOM. `node sopa.js` corre el self-check.
// Reglas: encontrar todas las palabras de la lista en la grilla, en línea recta. Cada palabra está una sola vez.
const WORLD_LEN = 15; // niveles por mundo

function rng(seed) { // mulberry32, igual que en los otros juegos: mismo nivel => misma sopa en los dos teléfonos
  return () => {
    seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

const LETTERS = 'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ';

// Palabras de cada mundo (mismo orden que WORLDS en mundos.js). En mayúsculas, sin tildes y sin espacios.
const WORDS = [
  ['NUBE', 'CIELO', 'CANELA', 'MOÑO', 'PERRITO', 'OREJAS', 'DULCE', 'ROLLITO', 'CAFE', 'AZUCAR', 'PASTEL', 'ARCOIRIS', 'ALGODON', 'TERNURA'], // Nubecitas
  ['LUNA', 'BOSQUE', 'VAMPIRO', 'NIEBLA', 'MANZANA', 'COLMILLO', 'NOCHE', 'PINO', 'ETERNO', 'LOBO', 'SANGRE', 'FRIO', 'AMANECER', 'CREPUSCULO'], // Anochecer
  ['ARCO', 'FLECHA', 'FUEGO', 'TRIBUTO', 'SINSAJO', 'DISTRITO', 'ARENA', 'PAN', 'ROSA', 'TRENZA', 'VALOR', 'CHISPA', 'BAYAS', 'ALIANZA'], // La arena
  ['TIBURON', 'ALETA', 'OLA', 'CORAL', 'MAR', 'PEZ', 'ARENA', 'CONCHA', 'PULPO', 'MAREA', 'SURF', 'BURBUJA', 'ANCLA', 'PLAYA'], // Arrecife
  ['BOTON', 'AGUJA', 'HILO', 'LLAVE', 'PUERTA', 'GATO', 'MUÑECA', 'TUNEL', 'ESPEJO', 'JARDIN', 'COSTURA', 'LUNA', 'NIEBLA', 'POZO'], // El otro lado
  ['MODA', 'LABIAL', 'TACON', 'BRILLO', 'BOLSO', 'ESTILO', 'PASARELA', 'GLAMOUR', 'ROSA', 'ESMALTE', 'PERFUME', 'DIVA', 'LENTES', 'ESPEJO'], // Pasarela
  ['MONSTRUO', 'COLMILLO', 'LAPIZ', 'RECREO', 'CALAVERA', 'MOÑO', 'TELARAÑA', 'SUSTO', 'ESCUELA', 'ZOMBI', 'MOMIA', 'FANTASMA', 'POCION', 'MURCIELAGO'], // Clase de monstruos
  ['LOBO', 'NIEVE', 'HUELLA', 'AULLIDO', 'MANADA', 'BOSQUE', 'LUNA', 'HUESO', 'PINO', 'FRIO', 'FOGATA', 'PELAJE', 'GARRA', 'INVIERNO'], // La manada
  ['LLAVE', 'VELA', 'GALERA', 'ESQUELETO', 'MANSION', 'PIANO', 'ARAÑA', 'RELOJ', 'BAILE', 'SOMBRA', 'HUESO', 'CRIPTA', 'NOVIA', 'ESPEJO'], // Mansión de medianoche
  ['DULCE', 'CARAMELO', 'PALETA', 'HELADO', 'FRESA', 'MENTA', 'CHICLE', 'GALLETA', 'AZUCAR', 'MIEL', 'PASTEL', 'GOMITA', 'CEREZA', 'MOÑO'], // Dulcería kawaii
  ['SIRENA', 'PERLA', 'CONCHA', 'ESCAMA', 'MAR', 'OLA', 'CORAL', 'TESORO', 'ALGA', 'CANTO', 'ESPUMA', 'NACAR', 'MAREA', 'ESTRELLA'], // Sirenas
  ['CORONA', 'ORO', 'ROSA', 'LUJO', 'PELUCA', 'TREN', 'FIESTA', 'MARMOL', 'DESFILE', 'BANQUETE', 'TRONO', 'JOYA', 'SEDA', 'CAPITOLIO'], // El Capitolio
  ['MEDUSA', 'BURBUJA', 'NEON', 'ACUARIO', 'LUZ', 'AGUA', 'BRILLO', 'PROFUNDO', 'FLOTAR', 'TENTACULO', 'AZUL', 'MAREA', 'PULPO', 'VIDRIO'], // Acuario de medusas
];
// Palabras sueltas, de cualquier tema: en cada nivel se mezclan al azar con las del mundo, para que no se repitan siempre
// las mismas. Mismas reglas: mayúsculas, sin tildes, sin espacios, de 3 a 10 letras.
const GENERALES = [
  'PIOJA', 'AMOR', 'BESO', 'ABRAZO', 'RISA', 'SUEÑO', 'CAMINO', 'VIAJE', 'MONTAÑA', 'RIO', 'LAGO', 'FLOR', 'ARBOL', 'HOJA', 'LLUVIA',
  'VIENTO', 'SOL', 'COMETA', 'PLANETA', 'GALAXIA', 'CASA', 'VENTANA', 'COCINA', 'LIBRO', 'CUENTO', 'POEMA', 'CANCION', 'GUITARRA',
  'TAMBOR', 'REGALO', 'GLOBO', 'CHOCOLATE', 'MANGO', 'LIMON', 'NARANJA', 'SANDIA', 'UVA', 'PERA', 'DURAZNO', 'PIÑA', 'TACO', 'QUESO',
  'LECHE', 'PERRO', 'CONEJO', 'PANDA', 'KOALA', 'ZORRO', 'BUHO', 'COLIBRI', 'MARIPOSA', 'ABEJA', 'DELFIN', 'BALLENA', 'TORTUGA',
  'JIRAFA', 'ELEFANTE', 'LEON', 'TIGRE', 'OSO', 'CABALLO', 'UNICORNIO', 'DRAGON', 'HADA', 'MAGIA', 'CASTILLO', 'PRINCESA', 'MAPA',
  'BARCO', 'AVION', 'BICICLETA', 'PATINES', 'PELOTA', 'JUEGO', 'DADO', 'CARTA', 'PINTURA', 'COLOR', 'ROJO', 'VERDE', 'MORADO',
  'DORADO', 'TARDE', 'VERANO', 'OTOÑO', 'PRIMAVERA', 'ABRIGO', 'BUFANDA', 'ZAPATO', 'SOMBRERO', 'VESTIDO', 'ANILLO', 'COLLAR',
  'SONRISA', 'CORAZON', 'AMIGO', 'FAMILIA', 'PELICULA', 'PALOMITAS', 'CINE', 'FOTO', 'CAMARA', 'VOLCAN', 'DESIERTO', 'SELVA',
  'ISLA', 'PUENTE', 'TORRE', 'MERCADO', 'PLAZA', 'FUENTE', 'FAROL', 'CAMPANA', 'TELESCOPIO', 'COHETE', 'ROBOT', 'PIRATA', 'NINJA',
];

// Direcciones en orden de dificultad: las 2 primeras se leen normal, después diagonales, y al final las que van al revés.
const DIRS = [[1, 0], [0, 1], [1, 1], [1, -1], [-1, 0], [0, -1], [-1, -1], [-1, 1]];

function params(level) { // crecen la grilla, la cantidad de palabras y las direcciones permitidas
  return {
    world: (level - 1) / WORLD_LEN | 0,
    n: level < 4 ? 7 : level < 16 ? 8 : level < 46 ? 9 : 10,
    count: Math.min(5 + (level > 2) + (level > 8) + (level > 20), 8),
    dirs: level < 4 ? 2 : level < 11 ? 4 : 8,
  };
}

const rev = w => [...w].reverse().join('');
const overlap = (a, b) => a.includes(b) || b.includes(a) || a.includes(rev(b)) || b.includes(rev(a)); // una dentro de la otra, al derecho o al revés

function walk(n, c, [dx, dy], len) { // celdas de una línea de `len` letras desde c, o null si se sale de la grilla
  const x = c % n, y = c / n | 0, ex = x + dx * (len - 1), ey = y + dy * (len - 1);
  if (ex < 0 || ey < 0 || ex >= n || ey >= n) return null;
  return Array.from({ length: len }, (_, i) => (y + dy * i) * n + x + dx * i);
}

function occurrences(grid, n, word) { // en cuántos lugares distintos se puede leer la palabra (un capicúa no cuenta doble)
  const seen = new Set();
  for (let c = 0; c < n * n; c++) for (const d of DIRS) {
    const cells = walk(n, c, d, word.length);
    if (cells && cells.every((k, i) => grid[k] === word[i])) seen.add([...cells].sort((a, b) => a - b).join());
  }
  return seen.size;
}

function makeLevel(level) {
  const p = params(level), n = p.n;
  for (let attempt = 0; ; attempt++) {
    const r = rng(level * 1000 + attempt), pick = k => r() * k | 0;
    // palabras: la mitad del mundo y la otra mitad sueltas, al azar, sin que una quede escondida dentro de otra
    const mixed = list => { const a = list.filter(w => w.length <= n); for (let i = a.length - 1; i > 0; i--) { const j = pick(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
    const words = [], take = (list, until) => { for (const w of list) if (words.length < until && !words.some(o => overlap(o, w))) words.push(w); };
    take(mixed(WORDS[p.world % WORDS.length]), Math.ceil(p.count / 2));
    take(mixed(GENERALES), p.count);
    if (words.length < p.count) continue;
    for (let i = words.length - 1; i > 0; i--) { const j = pick(i + 1); [words[i], words[j]] = [words[j], words[i]]; } // la lista se muestra mezclada

    // se ubican de la más larga a la más corta; pueden cruzarse donde comparten letra
    const grid = Array(n * n).fill(''), placed = [];
    for (const word of [...words].sort((a, b) => b.length - a.length)) {
      let cells = null;
      for (let tries = 0; tries < 300 && !cells; tries++) {
        const c = walk(n, pick(n * n), DIRS[pick(p.dirs)], word.length);
        if (c && c.every((k, i) => !grid[k] || grid[k] === word[i])) cells = c;
      }
      if (!cells) break;
      cells.forEach((k, i) => grid[k] = word[i]);
      placed.push({ word, cells });
    }
    if (placed.length < words.length) continue;
    for (let c = 0; c < n * n; c++) if (!grid[c]) grid[c] = LETTERS[pick(LETTERS.length)];
    if (placed.some(w => occurrences(grid, n, w.word) !== 1)) continue; // el relleno formó una palabra de la lista por accidente
    return { ...p, grid, words: words.map(w => placed.find(o => o.word === w)) };
  }
}

// Línea recta de a hasta lo más cerca posible de b: se ajusta a la más próxima de las 8 direcciones.
function snap(n, a, b) {
  const dx = b % n - a % n, dy = (b / n | 0) - (a / n | 0), len = Math.max(Math.abs(dx), Math.abs(dy));
  if (!len) return [a];
  const ux = Math.abs(dx) * 2 >= len ? Math.sign(dx) : 0, uy = Math.abs(dy) * 2 >= len ? Math.sign(dy) : 0;
  for (let k = len + 1; k > 1; k--) { const cells = walk(n, a, [ux, uy], k); if (cells) return cells; }
  return [a];
}

// ¿Las celdas elegidas forman una palabra que falta? Devuelve su posición en L.words, o -1. Vale al derecho y al revés.
function match(L, found, cells) {
  const text = cells.map(c => L.grid[c]).join('');
  return L.words.findIndex((w, i) => !found[i] && (w.word === text || w.word === rev(text)));
}

if (typeof module !== 'undefined' && require.main === module) {
  const assert = require('assert');
  for (const list of [...WORDS, GENERALES]) for (const w of list)
    assert(w.length >= 3 && w.length <= 10 && [...w].every(ch => LETTERS.includes(ch)), `palabra inválida: ${w}`);
  assert.equal(new Set(GENERALES).size, GENERALES.length, 'hay una palabra suelta repetida');
  let worst = 0;
  const seen = new Set(), perWorld = []; // variedad: palabras distintas en total y por mundo
  for (let level = 1; level <= 300; level++) {
    const t0 = Date.now(), L = makeLevel(level), n = L.n, ms = Date.now() - t0;
    worst = Math.max(worst, ms);
    assert(ms < 500, `nivel ${level}: tarda demasiado en generarse (${ms} ms)`);
    assert(L.grid.length === n * n && L.grid.every(ch => ch.length === 1 && LETTERS.includes(ch)), `nivel ${level}: grilla incompleta`);
    assert(L.words.length === L.count && new Set(L.words.map(w => w.word)).size === L.count, `nivel ${level}: lista de palabras mal armada`);
    const theme = WORDS[L.world % WORDS.length], fromWorld = L.words.filter(w => theme.includes(w.word)).length;
    assert(fromWorld >= Math.ceil(L.count / 2), `nivel ${level}: quedaron pocas palabras del mundo (${fromWorld})`);
    (perWorld[L.world] = perWorld[L.world] || new Set());
    const found = L.words.map(() => false);
    L.words.forEach((w, i) => {
      seen.add(w.word); perWorld[L.world].add(w.word);
      assert.equal(w.cells.map(c => L.grid[c]).join(''), w.word, `nivel ${level}: ${w.word} no está donde dice`);
      assert.equal(occurrences(L.grid, n, w.word), 1, `nivel ${level}: ${w.word} aparece más de una vez`);
      const a = w.cells[0], b = w.cells[w.cells.length - 1];
      assert.deepEqual(snap(n, a, b), w.cells, `nivel ${level}: arrastrar sobre ${w.word} no la selecciona`);
      assert.equal(match(L, found, snap(n, b, a)), i, `nivel ${level}: ${w.word} no se acepta al revés`);
      found[i] = true;
      assert.equal(match(L, found, w.cells), -1, `nivel ${level}: ${w.word} se acepta dos veces`);
    });
  }
  // snap: se ajusta a la dirección más cercana y no se sale de la grilla (grilla de 5 × 5, desde el centro = 12)
  assert.deepEqual(snap(5, 12, 12), [12]);
  assert.deepEqual(snap(5, 12, 14), [12, 13, 14]);
  assert.deepEqual(snap(7, 24, 20), [24, 25, 26, 27], 'casi horizontal (3 a la derecha, 1 arriba) se ajusta a horizontal');
  assert.deepEqual(snap(5, 12, 9), [12, 8, 4], 'a mitad de camino (2 a la derecha, 1 arriba) gana la diagonal');
  assert.deepEqual(snap(5, 12, 4), [12, 8, 4], 'diagonal');
  assert.deepEqual(snap(5, 12, 2), [12, 7, 2], 'vertical hacia arriba');
  assert.deepEqual(snap(5, 23, 4), [23, 18, 13, 8, 3], 'casi vertical (1 a la derecha, 4 arriba) se ajusta a vertical');
  assert.deepEqual(snap(5, 23, 0), [23, 17, 11, 5], 'una diagonal que se saldría de la grilla se recorta en el borde');
  assert(perWorld.every(s => s.size >= 40), 'poca variedad de palabras dentro de un mundo');
  console.log(`ok: 300 sopas generadas; cada palabra está una sola vez y se puede seleccionar; ${seen.size} palabras distintas en total, entre ${Math.min(...perWorld.map(s => s.size))} y ${Math.max(...perWorld.map(s => s.size))} por mundo; la más lenta tardó ${worst} ms`);
}
