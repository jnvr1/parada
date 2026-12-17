// Lógica pura de Rincones, sin DOM. `node rincones.js` corre el self-check.
// Reglas: en un tablero de n × n dividido en n zonas hay que ubicar n personajes, uno por fila, uno por columna
// y uno por zona, sin que dos se toquen (tampoco en diagonal). Cada tablero tiene una única solución.
const WORLD_LEN = 15; // niveles por mundo

function rng(seed) { // mulberry32, igual que en logic.js: mismo nivel => mismo tablero en los dos teléfonos
  return () => {
    seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

// Curva de dificultad: el tablero crece con los niveles y el último de cada mundo (desafío) es un tamaño más grande.
function params(level) {
  const world = (level - 1) / WORLD_LEN | 0, boss = level % WORLD_LEN === 0;
  const base = level < 6 ? 5 : level < 21 ? 6 : level < 46 ? 7 : level < 106 ? 8 : 9;
  return { world, boss, n: Math.min(base + boss, 9) };
}

// Hasta `limit` soluciones. Una solución es la columna del personaje de cada fila.
// Al ir fila por fila, "no tocarse" solo hay que mirarlo contra la fila anterior.
function solve(n, region, limit) {
  const out = [], cols = [], usedCol = Array(n).fill(false), usedZone = Array(n).fill(false);
  (function row(y) {
    if (out.length >= limit) return;
    if (y === n) { out.push([...cols]); return; }
    for (let x = 0; x < n; x++) {
      const z = region[y * n + x];
      if (usedCol[x] || usedZone[z] || (y && Math.abs(cols[y - 1] - x) < 2)) continue;
      usedCol[x] = usedZone[z] = true;
      cols[y] = x;
      row(y + 1);
      usedCol[x] = usedZone[z] = false;
    }
  })(0);
  return out;
}

function around(c, n) { // celdas vecinas por lado (sin diagonales)
  const out = [];
  if (c % n) out.push(c - 1);
  if (c % n < n - 1) out.push(c + 1);
  if (c >= n) out.push(c - n);
  if (c < n * n - n) out.push(c + n);
  return out;
}

function connected(region, z, n, from, without) { // ¿la zona z sigue de una pieza si le sacamos la celda `without`?
  const seen = new Set([from]), todo = [from];
  for (let c; (c = todo.pop()) !== undefined;)
    for (const d of around(c, n)) if (region[d] === z && d !== without && !seen.has(d)) { seen.add(d); todo.push(d); }
  return seen.size === region.filter((r, c) => r === z && c !== without).length;
}

function makeLevel(level) {
  const p = params(level), n = p.n;
  for (let attempt = 0; ; attempt++) {
    const r = rng(level * 1000 + attempt), pick = k => r() * k | 0;
    const shuffled = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = pick(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

    // 1. Una solución al azar: tablero sin zonas (todas distintas), tomando las columnas en orden mezclado
    const sol = [], used = Array(n).fill(false);
    if (!(function row(y) {
      if (y === n) return true;
      for (const x of shuffled([...Array(n).keys()])) {
        if (used[x] || (y && Math.abs(sol[y - 1] - x) < 2)) continue;
        used[x] = true; sol[y] = x;
        if (row(y + 1)) return true;
        used[x] = false;
      }
      return false;
    })(0)) continue;

    // 2. Zonas: cada personaje es la semilla de la suya (zona y = la del personaje de la fila y) y crecen al azar
    const region = Array(n * n).fill(-1);
    sol.forEach((x, y) => region[y * n + x] = y);
    for (let left = n * n - n; left; left--) {
      const edge = region.map((z, c) => z < 0 && around(c, n).some(d => region[d] >= 0) ? c : -1).filter(c => c >= 0);
      const c = edge[pick(edge.length)], next = around(c, n).filter(d => region[d] >= 0);
      region[c] = region[next[pick(next.length)]];
    }

    // 3. Única solución: mientras exista otra, se le pasa una de sus celdas a la zona de al lado. Esa otra solución
    //    queda con dos personajes en una zona (inválida) y la nuestra no cambia, porque la celda no era de las suyas.
    for (let fix = 0; fix < 120; fix++) {
      const found = solve(n, region, 2);
      if (found.length === 1) {
        const sizes = Array(n).fill(0);
        region.forEach(z => sizes[z]++);
        if (sizes.filter(k => k === 1).length > 1) break; // demasiadas zonas de una sola celda: regalado
        return { ...p, region, sol };
      }
      const alt = found.find(f => f.some((x, y) => x !== sol[y]));
      let moved = false;
      for (const y of shuffled([...Array(n).keys()])) {
        if (alt[y] === sol[y]) continue;
        const c = y * n + alt[y], z = region[c];
        const to = shuffled(around(c, n).map(d => region[d]).filter(o => o !== z));
        if (!to.length || !connected(region, z, n, z * n + sol[z], c)) continue;
        region[c] = to[0];
        moved = true;
        break;
      }
      if (!moved) break;
    }
  }
}

// Jugada: marks[celda] = 0 vacía, 1 marcada con ✕, 2 con personaje.
function conflicts(n, region, marks) { // celdas con personaje que rompen alguna regla
  const who = marks.map((m, c) => m === 2 ? c : -1).filter(c => c >= 0), bad = new Set();
  for (const a of who) for (const b of who) {
    if (a >= b) continue;
    const dx = Math.abs(a % n - b % n), dy = Math.abs((a / n | 0) - (b / n | 0));
    if (!dx || !dy || region[a] === region[b] || (dx < 2 && dy < 2)) { bad.add(a); bad.add(b); }
  }
  return bad;
}

const solved = (n, region, marks) => marks.filter(m => m === 2).length === n && !conflicts(n, region, marks).size;

if (typeof module !== 'undefined' && require.main === module) {
  const assert = require('assert');
  let worst = 0, sizes = {};
  for (let level = 1; level <= 300; level++) {
    const t0 = Date.now(), L = makeLevel(level), n = L.n, ms = Date.now() - t0;
    worst = Math.max(worst, ms);
    sizes[n] = (sizes[n] || 0) + 1;
    assert(ms < 500, `nivel ${level}: tarda demasiado en generarse (${ms} ms)`);
    assert(L.region.length === n * n && L.region.every(z => z >= 0 && z < n), `nivel ${level}: zonas mal armadas`);
    for (let z = 0; z < n; z++) assert(connected(L.region, z, n, z * n + L.sol[z], -1), `nivel ${level}: la zona ${z} está partida`);
    assert(solve(n, L.region, 2).length === 1, `nivel ${level}: no tiene una única solución`);
    const marks = Array(n * n).fill(0);
    L.sol.forEach((x, y) => marks[y * n + x] = 2);
    assert(solved(n, L.region, marks), `nivel ${level}: la solución guardada no cumple las reglas`);
    marks[marks.indexOf(2)] = 0;
    assert(!solved(n, L.region, marks), `nivel ${level}: da por resuelto un tablero incompleto`);
  }
  // las reglas, sobre un tablero armado a mano de 4 × 4 con zonas por columnas
  const cols4 = Array.from({ length: 16 }, (_, c) => c % 4), put = cells => Array.from({ length: 16 }, (_, c) => cells.includes(c) ? 2 : 0);
  assert.deepEqual([...conflicts(4, cols4, put([0, 5]))].sort(), [0, 5], 'dos en diagonal se tocan');
  assert.deepEqual([...conflicts(4, cols4, put([0, 3]))].sort(), [0, 3], 'dos en la misma fila');
  assert.deepEqual([...conflicts(4, cols4, put([1, 13]))].sort(), [1, 13], 'dos en la misma columna');
  assert.equal(conflicts(4, cols4, put([1, 7, 8, 14])).size, 0, 'una solución válida no tiene choques');
  console.log(`ok: 300 niveles con solución única; tamaños ${JSON.stringify(sizes)}; el más lento tardó ${worst} ms`);
}
