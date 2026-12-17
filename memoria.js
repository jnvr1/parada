// Lógica pura de Memoria, sin DOM. `node memoria.js` corre el self-check.
// Reglas: se dan vuelta dos cartas por jugada. Si son iguales quedan a la vista y, de a dos, el mismo jugador sigue;
// si no, se vuelven a tapar y pasa el turno. Gana quien junta más parejas.
const WORLD_LEN = 15; // niveles por mundo

function params(level) { // el tablero crece con los niveles: 6, 8, 10 y 12 parejas
  const [cols, rows] = level < 3 ? [3, 4] : level < 6 ? [4, 4] : level < 10 ? [4, 5] : [4, 6];
  return { world: (level - 1) / WORLD_LEN | 0, cols, rows, pairs: cols * rows / 2 };
}

// Elige `pairs` caras distintas entre `faces` y devuelve el mazo mezclado, con cada cara dos veces.
function deal(pairs, faces, rand) {
  const pool = [...Array(faces).keys()], deck = [];
  for (let i = 0; i < pairs; i++) { const f = pool.splice(rand() * pool.length | 0, 1)[0]; deck.push(f, f); }
  for (let i = deck.length - 1; i > 0; i--) { const j = rand() * (i + 1) | 0; [deck[i], deck[j]] = [deck[j], deck[i]]; }
  return deck;
}

// done[carta] = -1 si sigue en juego, o el jugador que se la llevó. up = cartas dadas vuelta en esta jugada (hasta 2).
const newState = (deck, players) => ({ deck, players, done: deck.map(() => -1), up: [], moves: 0, turn: 0, score: Array(players).fill(0) });

function flip(s, i) { // 'no' (no se puede), 'first' (primera de la jugada), 'match' o 'miss'
  if (!(i >= 0 && i < s.deck.length) || s.done[i] >= 0 || s.up.includes(i) || s.up.length === 2) return 'no';
  s.up.push(i);
  if (s.up.length === 1) return 'first';
  s.moves++;
  const [a, b] = s.up;
  if (s.deck[a] !== s.deck[b]) return 'miss'; // quedan a la vista hasta settle()
  s.done[a] = s.done[b] = s.turn;
  s.score[s.turn]++;
  s.up = [];
  return 'match';
}

function settle(s) { // tapa las dos cartas distintas y pasa el turno
  if (s.up.length < 2) return;
  s.up = [];
  s.turn = (s.turn + 1) % s.players;
}

const finished = s => s.done.every(d => d >= 0);

if (typeof module !== 'undefined' && require.main === module) {
  const assert = require('assert');
  let seed = 7;
  const rand = () => (seed = seed * 1103515245 + 12345 & 0x7fffffff) / 0x80000000;
  for (let level = 1; level <= 40; level++) {
    const p = params(level), deck = deal(p.pairs, 13, rand), count = {};
    assert.equal(deck.length, p.cols * p.rows, `nivel ${level}: el mazo no llena el tablero`);
    deck.forEach(f => count[f] = (count[f] || 0) + 1);
    assert(Object.values(count).every(k => k === 2) && Object.keys(count).length === p.pairs, `nivel ${level}: cada cara debe estar exactamente dos veces`);
    assert(deck.every(f => f >= 0 && f < 13), `nivel ${level}: cara inexistente`);
    // partida perfecta de un jugador: tantos intentos como parejas
    const s = newState(deck, 1), where = {};
    deck.forEach((f, i) => (where[f] = where[f] || []).push(i));
    for (const [a, b] of Object.values(where)) { assert.equal(flip(s, a), 'first'); assert.equal(flip(s, b), 'match'); }
    assert(finished(s) && s.moves === p.pairs && s.score[0] === p.pairs, `nivel ${level}: la partida perfecta no cierra`);
  }
  // turnos de a dos, con un mazo armado a mano
  const s = newState([0, 1, 0, 1], 2);
  assert.equal(flip(s, 0), 'first'); assert.equal(flip(s, 0), 'no', 'la misma carta dos veces');
  assert.equal(flip(s, 1), 'miss'); assert.equal(flip(s, 2), 'no', 'una tercera carta sin tapar las otras');
  assert.equal(s.turn, 0); settle(s); assert.equal(s.turn, 1, 'fallar pasa el turno');
  assert.equal(flip(s, 0), 'first'); assert.equal(flip(s, 2), 'match'); assert.equal(s.turn, 1, 'acertar no pasa el turno');
  assert.equal(flip(s, 0), 'no', 'una carta ya ganada');
  assert.equal(flip(s, 1), 'first'); assert.equal(flip(s, 3), 'match');
  assert(finished(s) && s.score[0] === 0 && s.score[1] === 2 && s.done.every(d => d === 1) && s.moves === 3);
  console.log('ok: 40 niveles repartidos y jugados; reglas de turnos comprobadas');
}
