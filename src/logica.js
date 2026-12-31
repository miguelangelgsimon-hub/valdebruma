// Lógica pura de los enigmas, los gestos y las rutas. Sin DOM ni 3D: se prueba con node.
export const azar = (n) => Math.floor(Math.random() * n);
export const baraja = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = azar(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };

// ---------- Enigma 1: los cinco frascos ----------
export const FRASCOS = [
  { id: 0, n: 'Luna', art: 'la Luna', c: '#5b8fd6' }, { id: 1, n: 'Brasa', art: 'la Brasa', c: '#e2573a' },
  { id: 2, n: 'Musgo', art: 'el Musgo', c: '#5d9c46' }, { id: 3, n: 'Ámbar', art: 'el Ámbar', c: '#e3a72f' },
  { id: 4, n: 'Ciruela', art: 'la Ciruela', c: '#8a4f9e' }];
const PERM = (() => { const r = [], f = (p, q) => q.length ? q.forEach((x, i) => f([...p, x], q.filter((_, j) => j !== i))) : r.push(p); f([], [0, 1, 2, 3, 4]); return r; })();
const may = (s) => s[0].toUpperCase() + s.slice(1), de = (s) => ('de ' + s).replace('de el ', 'del ');
const PISTAS = {
  pegado: { t: (a, b) => `${may(a)} está justo a la izquierda ${de(b)}.`, f: (p, a, b) => p.indexOf(b) - p.indexOf(a) === 1 },
  derecha: { t: (a, b) => `${may(a)} está en algún lugar a la derecha ${de(b)}.`, f: (p, a, b) => p.indexOf(a) > p.indexOf(b) },
  separa1: { t: (a, b) => `Entre ${a} y ${b} hay exactamente un frasco.`, f: (p, a, b) => Math.abs(p.indexOf(a) - p.indexOf(b)) === 2 },
  separa2: { t: (a, b) => `Entre ${a} y ${b} hay exactamente dos frascos.`, f: (p, a, b) => Math.abs(p.indexOf(a) - p.indexOf(b)) === 3 },
  lejos: { t: (a, b) => `${may(a)} y ${b} no se tocan.`, f: (p, a, b) => Math.abs(p.indexOf(a) - p.indexOf(b)) > 1 },
  extremo: { t: (a) => `${may(a)} no está en ningún extremo.`, f: (p, a) => ![0, 4].includes(p.indexOf(a)), uno: 1 },
  impar: { t: (a) => `${may(a)} ocupa un puesto impar.`, f: (p, a) => p.indexOf(a) % 2 === 0, uno: 1 }
};
export const cumple = (k, p) => PISTAS[k.tipo].f(p, k.a, k.b);
export const soluciones = (ks) => PERM.filter((p) => ks.every((k) => cumple(k, p)));
export function nuevoFrascos() {
  const sol = baraja([0, 1, 2, 3, 4]), todas = [];
  for (const [tipo, d] of Object.entries(PISTAS)) for (let a = 0; a < 5; a++) for (let b = 0; b < 5; b++) {
    if (d.uno ? b : a === b || (['separa1', 'separa2', 'lejos'].includes(tipo) && a > b)) continue;
    if (d.f(sol, a, b)) todas.push({ tipo, a, b });
  }
  let ks = [], pegados = 0;
  for (const k of baraja(todas)) {
    if (k.tipo === 'pegado' && ++pegados > 1) continue;
    if (soluciones([...ks, k]).length < (ks.length ? soluciones(ks).length : 120)) ks.push(k);
    if (soluciones(ks).length === 1) break;
  }
  for (const k of [...ks]) { const r = ks.filter((x) => x !== k); if (soluciones(r).length === 1) ks = r; }
  if (soluciones(ks).length !== 1 || ks.length < 4) return nuevoFrascos();
  let ini; do ini = baraja([0, 1, 2, 3, 4]); while (ini.every((x, i) => x === sol[i]));
  return { sol, ini, pistas: ks.map((k) => ({ ...k, texto: PISTAS[k.tipo].t(FRASCOS[k.a].art, FRASCOS[k.b].art) })) };
}

// ---------- Enigma 2: los calderos ----------
export const CALDEROS = [{ cap: [8, 5, 3], meta: 4 }, { cap: [10, 7, 3], meta: 5 }, { cap: [12, 7, 5], meta: 6 }, { cap: [9, 5, 4], meta: 3 }, { cap: [11, 6, 5], meta: 8 }];
export const vierte = (e, cap, i, j) => { const q = Math.min(e[i], cap[j] - e[j]), r = [...e]; r[i] -= q; r[j] += q; return r; };
export function resuelveCalderos(e0, cap, meta) {
  const vis = new Set([e0.join()]); let cola = [[e0, []]];
  while (cola.length) { const sig = [];
    for (const [e, m] of cola) { if (e.includes(meta)) return m;
      for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (i !== j) { const r = vierte(e, cap, i, j), k = r.join(); if (!vis.has(k)) { vis.add(k); sig.push([r, [...m, [i, j]]]); } } }
    cola = sig; }
  return null;
}
export function nuevoCalderos() { const c = CALDEROS[azar(CALDEROS.length)], ini = [c.cap[0], 0, 0]; return { ...c, ini, min: resuelveCalderos(ini, c.cap, c.meta).length }; }

// ---------- Enigma 3: el muro de runas ----------
export const pulsaRuna = (e, i) => e.map((v, k) => { const d = Math.abs((k % 3) - (i % 3)) + Math.abs(((k / 3) | 0) - ((i / 3) | 0)); return d <= 1 ? 1 - v : v; });
export function resuelveRunas(e) { // conjunto mínimo de runas que hay que tocar para encenderlas todas
  let mejor = null;
  for (let m = 0; m < 512; m++) { let r = e; const s = []; for (let i = 0; i < 9; i++) if (m >> i & 1) { r = pulsaRuna(r, i); s.push(i); } if (r.every((x) => x) && (!mejor || s.length < mejor.length)) mejor = s; }
  return mejor;
}
export function nuevoRunas() { let e = Array(9).fill(1); const s = baraja([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 4 + azar(2)); s.forEach((i) => { e = pulsaRuna(e, i); }); return { ini: e, min: s.length }; }

// ---------- Gestos de varita ----------
export function reconoce(pts) {
  let L = 0; for (let i = 1; i < pts.length; i++) L += Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]);
  if (L < 45) return { tipo: 'toque' };
  const N = 40, r = [pts[0]]; let ac = 0;
  for (let i = 1; i < pts.length; i++) { let a = pts[i - 1]; const b = pts[i]; let d = Math.hypot(b[0] - a[0], b[1] - a[1]);
    while (d > 0 && ac + d >= L / N && r.length < N) { const t = (L / N - ac) / d; a = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]; r.push(a); d = Math.hypot(b[0] - a[0], b[1] - a[1]); ac = 0; } ac += d; }
  r.push(pts[pts.length - 1]);
  const n = r.length, D = Math.hypot(r[n - 1][0] - r[0][0], r[n - 1][1] - r[0][1]);
  if (D / L > 0.9) return { tipo: 'centella', precision: Math.min(1, (D / L - 0.9) / 0.09) };
  const giro = (k, w) => { const a = [r[k][0] - r[k - w][0], r[k][1] - r[k - w][1]], b = [r[k + w][0] - r[k][0], r[k + w][1] - r[k][1]]; return Math.atan2(a[0] * b[1] - a[1] * b[0], a[0] * b[0] + a[1] * b[1]); };
  let esquinas = 0, ult = -9; for (let k = 3; k < n - 3; k++) if (Math.abs(giro(k, 3)) > 1.25 && k - ult > 5) { esquinas++; ult = k; }
  const xs = r.map((p) => p[0]), ys = r.map((p) => p[1]), cx = (Math.min(...xs) + Math.max(...xs)) / 2, cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  let w = 0; for (let i = 1; i < n; i++) { let d = Math.atan2(r[i][1] - cy, r[i][0] - cx) - Math.atan2(r[i - 1][1] - cy, r[i - 1][0] - cx); if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI; w += d; }
  if (Math.abs(w) > 4.7 && D / L < 0.3) { const R = r.map((p) => Math.hypot(p[0] - cx, p[1] - cy)), m = R.reduce((a, b) => a + b) / n, s = Math.sqrt(R.reduce((a, b) => a + (b - m) ** 2, 0) / n); return { tipo: 'egida', precision: Math.max(0, 1 - 3 * s / m) }; }
  if (esquinas >= 1) return { tipo: 'escarcha', precision: Math.min(1, 0.4 + 0.3 * esquinas) };
  return { tipo: 'nada' };
}

// ---------- Rutas por casillas, en ocho direcciones y sin cortar esquinas ----------
export function ruta(libre, a, b) {
  const K = (x, z) => x + ',' + z, de0 = new Map([[K(...a), null]]); let cola = [[a, 0]];
  const dist = new Map([[K(...a), 0]]);
  while (cola.length) { cola.sort((p, q) => p[1] - q[1]); const [[x, z], d] = cola.shift();
    if (x === b[0] && z === b[1]) { const r = []; let c = [x, z]; while (c) { r.push(c); c = de0.get(K(...c)); } return r.reverse().slice(1); }
    if (d > dist.get(K(x, z))) continue;
    for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) { if (!dx && !dz) continue; const nx = x + dx, nz = z + dz;
      if (!libre(nx, nz) || (dx && dz && (!libre(nx, z) || !libre(x, nz)))) continue;
      const c = d + (dx && dz ? 1.41 : 1), k = K(nx, nz); if (c < (dist.get(k) ?? 1e9)) { dist.set(k, c); de0.set(k, [x, z]); cola.push([[nx, nz], c]); } } }
  return null;
}

// ---------- Pantalla 2, enigma 1: las gárgolas (unas dicen siempre la verdad y otras mienten siempre) ----------
export const GARGOLAS = ['Pico', 'Cuerno', 'Colmillo'];
const DICHOS = [{ t: () => 'La llave la tengo yo.', f: (w, i) => w.llave === i }, { t: () => 'Yo no tengo la llave.', f: (w, i) => w.llave !== i }];
for (let k = 0; k < 3; k++) DICHOS.push({ de: k, t: () => `La llave la tiene ${GARGOLAS[k]}.`, f: (w) => w.llave === k }, { de: k, t: () => `${GARGOLAS[k]} no tiene la llave.`, f: (w) => w.llave !== k }, { de: k, t: () => `${GARGOLAS[k]} miente.`, f: (w) => !w.v[k] }, { de: k, t: () => `${GARGOLAS[k]} dice la verdad.`, f: (w) => w.v[k] });
DICHOS.push({ t: () => 'Solo una de nosotras miente.', f: (w) => w.v.filter((x) => !x).length === 1 }, { t: () => 'Dos de nosotras mienten.', f: (w) => w.v.filter((x) => !x).length === 2 });
const MUNDOS = []; for (let l = 0; l < 3; l++) for (let m = 0; m < 8; m++) MUNDOS.push({ llave: l, v: [!!(m & 1), !!(m & 2), !!(m & 4)] });
export const mundosGargolas = (ds) => MUNDOS.filter((w) => ds.every((d, i) => DICHOS[d].f(w, i) === w.v[i]));
export function nuevoGargolas() { for (;;) { const ds = [0, 1, 2].map((i) => { let d; do d = azar(DICHOS.length); while (DICHOS[d].de === i); return d; }); if (new Set(ds).size < 3) continue; const w = mundosGargolas(ds); if (w.length === 1 && w[0].v.some((x) => x) && w[0].v.some((x) => !x)) return { ds, textos: ds.map((d) => DICHOS[d].t()), sol: w[0] }; } }

// ---------- Enigma 2: la balanza. Nueve monedas, una pesa más, dos pesadas ----------
// La respuesta deja siempre el mayor número de sospechosas posible: no se puede acertar por suerte
export function pesa(sosp, izq, der) { const a = sosp.filter((x) => izq.includes(x)), b = sosp.filter((x) => der.includes(x)), c = sosp.filter((x) => !izq.includes(x) && !der.includes(x)); const m = Math.max(a.length, b.length, c.length); const r = baraja([[a, -1], [b, 1], [c, 0]].filter(([x]) => x.length === m))[0]; return { sosp: r[0], lado: r[1] }; }

// ---------- Enigma 3: la ronda. Recorrer la muralla de un solo trazo ----------
export const PUNTOS = [...Array.from({ length: 5 }, (_, i) => { const a = i * 2 * Math.PI / 5; return [150 + 128 * Math.sin(a), 156 - 128 * Math.cos(a)]; }), ...Array.from({ length: 5 }, (_, i) => { const a = (i + 0.5) * 2 * Math.PI / 5; return [150 + 66 * Math.sin(a), 156 - 66 * Math.cos(a)]; }), [150, 156]];
const FUERA = [], DENTRO = []; for (let i = 0; i < 5; i++) { FUERA.push([i, 5 + i], [5 + i, (i + 1) % 5]); DENTRO.push([5 + i, 5 + (i + 1) % 5], [10, 5 + i]); }
export const impares = (es) => PUNTOS.map((_, n) => n).filter((n) => es.filter((e) => e.includes(n)).length % 2);
export function resuelveTrazo(es, usadas, n) { // siguiente recorrido completo desde n, o null
  if (usadas.length === es.length) return []; for (let k = 0; k < es.length; k++) if (!usadas.includes(k) && es[k].includes(n)) { const m = es[k][0] === n ? es[k][1] : es[k][0], r = resuelveTrazo(es, [...usadas, k], m); if (r) return [m, ...r]; } return null; }
export function nuevoTrazo() { for (;;) { const es = [...FUERA, ...baraja(DENTRO).slice(0, 6 + azar(3))], g = PUNTOS.map((_, n) => es.filter((e) => e.includes(n)).length); if (g[10] === 1 || impares(es).length !== 2) continue; if (resuelveTrazo(es, [], impares(es)[0])) return { es }; } }

// ---------- Pantalla 2, acción: tramos de la carrera. Siempre queda libre al menos un carril ----------
export const TRAMOS = [
  { t: 'Tras el Tejebruma', txt: '¡Se escapa por la muralla! Corres sin parar: cambia de carril para esquivar cajas y barriles. ¿Una barricada? Dibuja una línea y pártela con Centella.', vel: 8, largo: 176, hueco: 2, pool: ['caja', 'caja', 'barricada'] },
  { t: 'Telas de bruma', txt: 'Ahora teje cortinas de bruma. No se rompen: dibuja un círculo justo antes y crúzalas con el escudo.', vel: 9.5, largo: 214, hueco: 1.7, pool: ['caja', 'barricada', 'niebla', 'caja'] },
  { t: 'La gran tormenta', txt: 'Cae agua a chorros. Congélala con una V antes de pasar. Mira el dibujo que flota en cada obstáculo: es tu hechizo.', vel: 11, largo: 262, hueco: 1.45, pool: ['caja', 'barricada', 'niebla', 'agua'] }];
export function trazado(i) { const t = TRAMOS[i], l = []; let ant = ''; for (let s = 30; s < t.largo - 14; s += t.vel * (t.hueco + Math.random() * 0.35)) { let k; do k = t.pool[Math.floor(Math.random() * t.pool.length)]; while (k === ant && k !== 'caja'); ant = k; const lib = Math.floor(Math.random() * 3) - 1, una = i === 0 && Math.random() < 0.4; l.push({ s, k, c: k !== 'caja' ? null : [-1, 0, 1].filter((x) => (una ? x === lib : x !== lib)) }); } return l; }

// ---------- Pantalla 3, enigma 1: el rosetón. Trece vidrios, cuatro colores, dos vidrios que se tocan nunca iguales ----------
export const TOCA = (() => { const v = Array.from({ length: 13 }, () => []), une = (a, b) => { v[a].push(b); v[b].push(a); }; for (let i = 0; i < 6; i++) { une(0, 1 + i); une(1 + i, 1 + (i + 1) % 6); une(7 + i, 1 + i); une(7 + i, 1 + (i + 1) % 6); une(7 + i, 7 + (i + 1) % 6); } return v; })();
export const posibles = (c, i) => [0, 1, 2, 3].filter((k) => TOCA[i].every((j) => c[j] !== k));
// Solo rellena vidrios en los que cabe un único color: si llega al final, se resuelve razonando, sin probar a ciegas
export function deduceRoseton(ini) { const c = [...ini]; for (;;) { const i = c.findIndex((x, k) => x === null && posibles(c, k).length === 1); if (i < 0) return c; c[i] = posibles(c, i)[0]; } }
export function cuentaRoseton(c, max = 2) { const i = c.indexOf(null); if (i < 0) return 1; let n = 0; for (const k of posibles(c, i)) { n += cuentaRoseton(c.map((x, j) => (j === i ? k : x)), max); if (n >= max) break; } return n; }
export function nuevoRoseton() { const llena = (c) => { const i = c.indexOf(null); if (i < 0) return c; for (const k of baraja(posibles(c, i))) { const r = llena(c.map((x, j) => (j === i ? k : x))); if (r) return r; } return null; }; const sol = llena(Array(13).fill(null)); let ini = [...sol]; for (const i of baraja([...Array(13).keys()])) { const p = ini.map((x, j) => (j === i ? null : x)); if (!deduceRoseton(p).includes(null)) ini = p; } return ini.filter((x) => x !== null).length > 6 ? nuevoRoseton() : { sol, ini }; }

// ---------- Enigma 2: el toque secreto. Cuatro campanas distintas de cinco, en orden ----------
export const TOQUES = (() => { const r = [], f = (p) => { if (p.length === 4) return r.push(p); for (let i = 0; i < 5; i++) if (!p.includes(i)) f([...p, i]); }; f([]); return r; })();
export const compara = (sol, t) => { const a = t.filter((x, i) => sol[i] === x).length; return [a, t.filter((x) => sol.includes(x)).length - a]; };
export const nuevoToque = () => TOQUES[azar(TOQUES.length)];
export const quedan = (hist) => TOQUES.filter((s) => hist.every(({ t, r }) => compara(s, t).join() === r.join()));

// ---------- Enigma 3: el libro cifrado. Cada letra es un signo; las tres palabras conocidas dan la clave ----------
export const CIFRAS = [{ s: 'MEMORIA', ws: ['TORRE', 'AMIGA', 'TIGRE'] }, { s: 'RECUERDO', ws: ['TORRE', 'DUDAR', 'CERCA'] }, { s: 'ESTRELLA', ws: ['TORRE', 'SALSA', 'LETRA'] }, { s: 'CAMPANA', ws: ['CAMPO', 'PANDA', 'MOMIA'] }, { s: 'LINTERNA', ws: ['TINTA', 'LETRA', 'ARENA'] }, { s: 'MARIPOSA', ws: ['PRISA', 'MOMIA', 'ROSAS'] }];
export function nuevoLibro(primera) { const c = CIFRAS[primera ? 0 : 1 + azar(CIFRAS.length - 1)], letras = [...new Set(c.ws.join(''))], sig = baraja([...Array(14).keys()]), clave = Object.fromEntries(letras.map((l, i) => [l, sig[i]])), cod = (w) => [...w].map((l) => clave[l]); return { s: c.s, ws: baraja(c.ws), filas: baraja(c.ws).map((w) => ({ w, c: cod(w) })), sec: cod(c.s), clave, letras: letras.sort() }; }
// Formas de casar las palabras con las filas sin que un signo valga por dos letras ni una letra por dos signos
export function casaLibro({ ws, filas }) { let n = 0; for (const p of [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]]) { const a = new Map(), b = new Map(); if (filas.every((f, i) => f.c.every((g, k) => { const l = ws[p[i]][k]; if ((a.has(g) && a.get(g) !== l) || (b.has(l) && b.get(l) !== g)) return false; a.set(g, l); b.set(l, g); return true; }))) n++; } return n; }

// ---------- Cerrojo de la catedral: dos pistas que dejan un único orden ----------
const HZ = ['centella', 'egida', 'escarcha'], LOQUE = { centella: 'lo que enciende', egida: 'lo que protege', escarcha: 'lo que duerme el agua' }, ORD = [[0, 1, 2], [0, 2, 1], [1, 0, 2], [1, 2, 0], [2, 0, 1], [2, 1, 0]].map((p) => p.map((i) => HZ[i]));
const REGLAS = []; for (const a of HZ) { REGLAS.push({ t: `${may(LOQUE[a])} no va al principio.`, f: (o) => o[0] !== a }, { t: `${may(LOQUE[a])} no va al final.`, f: (o) => o[2] !== a }); for (const b of HZ) if (a !== b) REGLAS.push({ t: `${may(LOQUE[a])} va justo después de ${LOQUE[b]}.`, f: (o) => o.indexOf(a) - o.indexOf(b) === 1 }, { t: `${may(LOQUE[a])} va antes que ${LOQUE[b]}.`, f: (o) => o.indexOf(a) < o.indexOf(b) }); }
export const ordenes = (rs) => ORD.filter((o) => rs.every((r) => r.f(o)));
export function nuevoCerrojo() { for (;;) { const rs = baraja(REGLAS).slice(0, 2), o = ordenes(rs); if (o.length === 1 && rs.every((r) => ordenes([r]).length > 1)) return { orden: o[0], reglas: rs, texto: rs.map((r) => r.t).join(' ') }; } }

// ---------- Rondas del campanario ----------
export const RONDAS = [
  { t: 'Los nombres que huyen', txt: 'Cada toque borra un nombre de la escuela. <b>Toca los nombres</b> antes de que se apaguen. Cuando la campana brille en violeta, dibuja un círculo: el golpe de sonido viene hacia ti.', meta: 8, nace: 1.7, dura: 5.4, toque: 6, borron: 0 },
  { t: 'Los borrones', txt: 'El Olvido manda borrones de tinta que se pegan a los nombres. No podrás salvarlos hasta que lances Centella contra el borrón.', meta: 11, nace: 1.65, dura: 6.2, toque: 5.4, borron: 5 },
  { t: 'La campana María', txt: 'La más grande no para de sonar. Congélala con una V y tendrás un respiro. Y atención al último nombre: lo conoces muy bien.', meta: 14, nace: 1.65, dura: 6.6, toque: 3, borron: 6 }];
