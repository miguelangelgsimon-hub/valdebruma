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

// ---------- Pantalla 4, enigma 1: el trueque. Cinco cambios posibles y un tarro que conseguir ----------
export const COSAS = ['botón', 'manzana', 'pluma', 'vela', 'tarro'];
export const puede = (e, t) => t.d.every((n, i) => e[i] >= n), cambia = (e, t) => e.map((n, i) => n - t.d[i] + t.r[i]);
export function resuelveTrueque(ini, ts, tope = 9) { const v = new Set([ini.join()]); let c = [[ini, []]]; while (c.length) { const s = []; for (const [e, h] of c) { if (e[4]) return h; ts.forEach((t, i) => { if (!puede(e, t)) return; const n = cambia(e, t), k = n.join(); if (v.has(k) || n.reduce((a, b) => a + b) > tope) return; v.add(k); s.push([n, [...h, i]]); }); } c = s; } return null; }
export function nuevoTrueque() { const uno = (i, n) => [0, 1, 2, 3, 4].map((k) => (k === i ? n : 0)), mas = (a, b) => a.map((x, i) => x + b[i]); for (;;) { const [a, b, c, d] = baraja([0, 1, 2, 3]), n = () => 1 + azar(2);
  const ts = [{ d: uno(a, n()), r: uno(b, n()) }, { d: uno(b, n()), r: uno(c, n()) }, { d: mas(uno(a, 1), uno(b, 1)), r: uno(d, n()) }, { d: uno(azar(2) ? c : d, n()), r: uno(azar(2) ? a : b, n()) }, { d: mas(uno(c, n()), uno(d, n())), r: uno(4, 1) }], ini = uno(a, 3 + azar(3)); if (ts.some((t) => t.d.join() === t.r.join())) continue;
  const s = resuelveTrueque(ini, ts); if (!s || s.length < 4 || s.length > 6 || new Set(s).size < 4) continue; const o = baraja([0, 1, 2, 3]), q = o.map((i) => ts[i]).concat(ts[4]); return { ini, ts: q, min: s.length }; } }

// ---------- Enigma 2: los faroles. Unir cada pareja sin que se crucen los cables ----------
export const LADO = 6, vecinas = (i) => { const x = i % LADO, r = []; if (x) r.push(i - 1); if (x < LADO - 1) r.push(i + 1); if (i >= LADO) r.push(i - LADO); if (i < LADO * (LADO - 1)) r.push(i + LADO); return r; };
export function nuevoFaroles() { let p = Array.from({ length: LADO * LADO }, (_, i) => { const y = Math.floor(i / LADO), x = i % LADO; return y * LADO + (y % 2 ? LADO - 1 - x : x); }); for (;;) { for (let k = 0; k < 260; k++) { if (azar(2)) p.reverse(); const v = baraja(vecinas(p[0]).filter((x) => x !== p[1]))[0], i = p.indexOf(v); p = [...p.slice(0, i).reverse(), ...p.slice(i)]; }
  const cor = baraja([...Array(LADO * LADO - 9).keys()].map((x) => x + 5)).slice(0, 4).sort((a, b) => a - b), tr = [0, ...cor, LADO * LADO].map((a, i, l) => p.slice(a, l[i + 1])).slice(0, 5); if (tr.every((s) => s.length >= 4 && !vecinas(s[0]).includes(s[s.length - 1]))) return { sol: tr, par: tr.map((s) => [s[0], s[s.length - 1]]) }; } }
export const unido = (c, par) => c.length > 1 && par.includes(c[0]) && par.includes(c[c.length - 1]) && c[0] !== c[c.length - 1];
export const farolesBien = (z, cs) => { const us = cs.flat(); return new Set(us).size === us.length && cs.every((c, i) => unido(c, z.par[i]) && c.every((x, k) => !k || vecinas(x).includes(c[k - 1]))) && z.par.every((q, i) => q.every((x) => cs[i].includes(x))); };

// ---------- Enigma 3: las doce máscaras. Cuatro pistas dejan una sola ----------
const TONO = ['roja', 'azul', 'dorada'], PM = [];
TONO.forEach((n, i) => { PM.push({ t: `No es ${n}.`, f: (m) => m.c !== i }, { t: `Si es ${n}, sonríe.`, f: (m) => m.c !== i || m.r }, { t: `Si es ${n}, lleva plumas.`, f: (m) => m.c !== i || m.f }, { t: `Si sonríe, no es ${n}.`, f: (m) => !m.r || m.c !== i }); });
PM.push({ t: 'Lleva pico o plumas, pero no las dos cosas.', f: (m) => m.p !== m.f }, { t: 'Si lleva pico, también lleva plumas.', f: (m) => !m.p || m.f }, { t: 'Si está triste, no lleva pico.', f: (m) => m.r || !m.p }, { t: 'Si sonríe, lleva pico.', f: (m) => !m.r || m.p }, { t: 'Si lleva plumas, está triste.', f: (m) => !m.f || !m.r }, { t: 'No tiene pico.', f: (m) => !m.p }, { t: 'Lleva plumas.', f: (m) => m.f }, { t: 'No sonríe.', f: (m) => !m.r });
export function nuevoMascaras() { const t = []; for (let c = 0; c < 3; c++) for (const p of [true, false]) for (const f of [true, false]) for (const r of [true, false]) t.push({ c, p, f, r }); for (;;) { const ms = baraja(t).slice(0, 12), s = azar(12), ps = baraja(PM.filter((q) => q.f(ms[s]))).slice(0, 4), n = (l) => ms.filter((m) => l.every((q) => q.f(m))).length; if (ps.length === 4 && n(ps) === 1 && ps.every((q) => n(ps.filter((x) => x !== q)) > 1)) return { ms, sol: s, ps }; } }

// ---------- Cerrojo del Mercadal: tres frases y solo una es verdad ----------
const CORTAS = REGLAS.filter((r) => !/justo/.test(r.t));
export const unaVerdad = (rs) => ORD.filter((o) => rs.filter((r) => r.f(o)).length === 1);
export function nuevoCerrojo4() { for (;;) { const rs = baraja(CORTAS).slice(0, 3), o = unaVerdad(rs); if (o.length === 1) return { orden: o[0], reglas: rs, texto: `Solo una frase es verdad. ${rs.map((r) => r.t).join(' ')}` }; } }

// ---------- Vuelos sobre el mercado ----------
export const VUELOS = [
  { t: 'Los tarros perdidos', txt: 'Arrastra el dedo para guiar al Tejebruma. <b>Atraviesa los tarros</b> para salvar los recuerdos que llevan dentro. Esquiva chimeneas y banderines.', meta: 9, vel: 9.5, sep: 2.3, cosas: ['torre', 'cuerda'] },
  { t: 'Las urracas', txt: 'Las urracas del tendero se llevan los tarros. Pulsa Centella y los soltarán. Cuando veas bruma delante, pulsa Égida antes de entrar.', meta: 12, vel: 10.5, sep: 2.15, cosas: ['torre', 'cuerda', 'niebla'], urraca: 5 },
  { t: 'Tormenta en el Mercadal', txt: 'El tendero ha soltado una tormenta. Pulsa Escarcha para helar las cortinas de agua. Y no sueltes el dedo: hoy vuelas de verdad.', meta: 15, vel: 11.5, sep: 2.1, cosas: ['torre', 'cuerda', 'niebla', 'agua'], urraca: 5.5 }];
// Siempre queda un hueco: una chimenea tapa una franja, los banderines tapan media altura; el resto se pasa con un hechizo
export const CIELO = { x: 4, y0: 1.6, y1: 6.4, medio: 1.75, corte: 4 };
export const choca = (o, x, y) => (o.k === 'torre' ? Math.abs(x - o.x) < CIELO.medio : o.k === 'cuerda' ? (o.alta ? y > CIELO.corte - 0.1 : y < CIELO.corte + 0.1) : true);

// ---------- Pantalla 5, enigma 1: los carros atascados. Hay que sacar el dorado por la derecha ----------
// c: {l: largo, h: horizontal, f: fila o columna fija}; el estado es la posición de cada carro en su carril
export const FILA = 2;
const ocupa = (cs, e) => { const t = new Int8Array(36).fill(-1); cs.forEach((c, i) => { for (let k = 0; k < c.l; k++) t[c.h ? c.f * 6 + e[i] + k : (e[i] + k) * 6 + c.f] = i; }); return t; };
export const recorrido = (cs, e, i) => { const t = ocupa(cs, e), c = cs[i], at = (p) => t[c.h ? c.f * 6 + p : p * 6 + c.f]; let a = e[i], b = e[i]; while (a > 0 && at(a - 1) < 0) a--; while (b + c.l < 6 && at(b + c.l) < 0) b++; return [a, b]; };
export function resuelveCarros(cs, ini, tope = 9000) { const v = new Map([[ini.join(''), null]]); let q = [ini]; while (q.length) { const s = []; for (const e of q) { if (e[0] === 4) { const h = []; let k = e.join(''); while (v.get(k)) { const [a, i, p] = v.get(k); h.push([i, p]); k = a; } return h.reverse(); } for (let i = 0; i < cs.length; i++) { const [a, b] = recorrido(cs, e, i); for (let p = a; p <= b; p++) if (p !== e[i]) { const n = [...e]; n[i] = p; const k = n.join(''); if (!v.has(k)) { v.set(k, [e.join(''), i, p]); s.push(n); } } } } if (v.size > tope) return null; q = s; } return null; }
export function nuevoCarros() { for (;;) { const cs = [{ l: 2, h: true, f: FILA }], e = [azar(2)], n = 8 + azar(3); for (let k = 0; k < 60 && cs.length < n; k++) { const c = { l: azar(3) ? 2 : 3, h: azar(2) === 0, f: azar(6) }, p = azar(7 - c.l); if (c.h && c.f === FILA) continue; const t = ocupa(cs, e); let ok = true; for (let i = 0; i < c.l; i++) if (t[c.h ? c.f * 6 + p + i : (p + i) * 6 + c.f] >= 0) ok = false; if (ok) { cs.push(c); e.push(p); } } if (cs.length < 8) continue; const s = resuelveCarros(cs, e, 2500); if (s && s.length >= 5 && s.length <= 9) return { cs, ini: e, min: s.length }; } }

// ---------- Enigma 2: el mosaico. Los números dicen cuántas teselas seguidas lleva cada línea ----------
export const DIBUJOS = [
  { n: 'Una polilla con las alas abiertas.', d: ['##...##', '###.###', '#######', '.#####.', '..###..', '.##.##.', '.#...#.'] },
  { n: 'Una copa. Seguro que era para el que llegaba primero.', d: ['#######', '.#####.', '.#####.', '..###..', '...#...', '..###..', '.#####.'] },
  { n: 'Una corona, para quien ganaba la carrera.', d: ['...#...', '#..#..#', '##.#.##', '#######', '#######', '#######', '.......'] },
  { n: 'Una columna, de las que aguantan el techo. Menos mal.', d: ['#######', '.#####.', '..###..', '..###..', '..###..', '.#####.', '#######'] },
  { n: 'Un pez. Se habrá colado por el canal.', d: ['.......', '..###.#', '.######', '#.####.', '.######', '..###.#', '.......'] },
  { n: 'Un ánfora de aceite. Vacía desde hace dos mil años.', d: ['..###..', '...#...', '.#####.', '#.###.#', '..###..', '..###..', '...#...'] }];
export const tramos = (l) => { const r = []; let n = 0; for (const x of l) { if (x === 1) n++; else if (n) { r.push(n); n = 0; } } if (n) r.push(n); return r.length ? r : [0]; };
export const columna = (g, x) => [0, 1, 2, 3, 4, 5, 6].map((y) => g[y * 7 + x]), filaM = (g, y) => g.slice(y * 7, y * 7 + 7);
const LINEAS = Array.from({ length: 128 }, (_, m) => [0, 1, 2, 3, 4, 5, 6].map((i) => m >> i & 1));
// Avanza línea a línea, como lo haría una persona: solo marca lo que es seguro
export function deduceMosaico(fs, cs, g = Array(49).fill(null)) { g = [...g]; for (let cam = true; cam;) { cam = false; for (let k = 0; k < 14; k++) { const id = (i) => (k < 7 ? k * 7 + i : i * 7 + k - 7), pi = (k < 7 ? fs[k] : cs[k - 7]).join(), op = LINEAS.filter((l) => tramos(l).join() === pi && l.every((x, i) => g[id(i)] === null || g[id(i)] === x)); if (!op.length) return null; for (let i = 0; i < 7; i++) if (g[id(i)] === null && op.every((l) => l[i] === op[0][i])) { g[id(i)] = op[0][i]; cam = true; } } } return g; }
export function nuevoMosaico(primera) { const i = primera ? 0 : 1 + azar(DIBUJOS.length - 1), sol = DIBUJOS[i].d.join('').split('').map((x) => +(x === '#')); return { i, sol, fs: [0, 1, 2, 3, 4, 5, 6].map((y) => tramos(filaM(sol, y))), cs: [0, 1, 2, 3, 4, 5, 6].map((x) => tramos(columna(sol, x))) }; }

// ---------- Enigma 3: el canal. Girar las piezas para que el agua llegue a las cinco fuentes ----------
export const CAN = 5, FUENTE = 10; // el agua entra por la izquierda, en la fila de en medio
const DIR = [[0, -1], [1, 0], [0, 1], [-1, 0]]; // arriba, derecha, abajo, izquierda
export const gira = (m) => (m << 1 | m >> 3) & 15;
export function moja(p) { const v = new Set(), c = p[FUENTE] & 8 ? [FUENTE] : []; while (c.length) { const i = c.pop(); if (v.has(i)) continue; v.add(i); DIR.forEach(([dx, dy], d) => { const x = i % CAN + dx, y = Math.floor(i / CAN) + dy; if (!(p[i] & 1 << d) || x < 0 || y < 0 || x >= CAN || y >= CAN) return; const j = y * CAN + x; if (p[j] & 1 << (d + 2) % 4) c.push(j); }); } return v; }
export function nuevoCanal() { for (;;) { const p = Array(CAN * CAN).fill(0), v = new Set([FUENTE]), pila = [FUENTE]; p[FUENTE] = 8; while (v.size < CAN * CAN) { const k = Math.random() < 0.72 ? pila.length - 1 : azar(pila.length), i = pila[k], op = DIR.map(([dx, dy], d) => { const x = i % CAN + dx, y = Math.floor(i / CAN) + dy; return x < 0 || y < 0 || x >= CAN || y >= CAN || v.has(y * CAN + x) ? null : [d, y * CAN + x]; }).filter(Boolean); if (!op.length) { pila.splice(k, 1); continue; } const [d, j] = op[azar(op.length)]; p[i] |= 1 << d; p[j] |= 1 << (d + 2) % 4; v.add(j); pila.push(j); }
  const una = (m) => [1, 2, 4, 8].includes(m), fu = p.map((m, i) => (una(m) ? i : -1)).filter((i) => i >= 0); if (fu.length !== 5 || p.includes(15)) continue; const ini = p.map((m) => { for (let k = azar(4); k > 0; k--) m = gira(m); return m; }), w = moja(ini); if (fu.some((i) => w.has(i)) || ini.filter((m, i) => m !== p[i]).length < 14) continue; return { sol: p, ini, fu }; } }

// ---------- Cerrojo del circo: cuatro signos, uno se repite ----------
export const CUATROS = []; for (const a of HZ) for (const b of HZ) for (const c of HZ) for (const d of HZ) if (new Set([a, b, c, d]).size === 3) CUATROS.push([a, b, c, d]);
const RC = [{ t: 'Los dos iguales van seguidos.', f: (o) => o.some((x, i) => i && x === o[i - 1]) }, { t: 'Los dos iguales no se tocan.', f: (o) => !o.some((x, i) => i && x === o[i - 1]) }, { t: 'Empieza y acaba igual.', f: (o) => o[0] === o[3] }];
for (const a of HZ) { RC.push({ t: `${may(LOQUE[a])} va dos veces.`, f: (o) => o.filter((x) => x === a).length === 2 }, { t: `Empieza por ${LOQUE[a]}.`, f: (o) => o[0] === a }, { t: `Acaba con ${LOQUE[a]}.`, f: (o) => o[3] === a }, { t: `${may(LOQUE[a])} no va al principio.`, f: (o) => o[0] !== a }); }
export const cuadran = (rs) => CUATROS.filter((o) => rs.every((r) => r.f(o)));
export function nuevoCerrojo5() { for (;;) { const rs = baraja(RC).slice(0, 3), o = cuadran(rs); if (o.length === 1 && rs.every((r) => cuadran(rs.filter((x) => x !== r)).length > 1)) return { orden: o[0], reglas: rs, texto: `Son cuatro signos: uno se repite. ${rs.map((r) => r.t).join(' ')}` }; } }

// ---------- El Olvido ----------
export const CARAS = [
  { t: 'Caras robadas', txt: 'El Olvido te lanza las caras que ha robado. Cada una lleva <b>signos</b>: dibújalos en orden, de izquierda a derecha, y se romperá. Tres caras rotas encienden una <b>torre</b>. Tócala y vendrá a ayudarte.', meta: 9, largo: [1, 2], junto: 2, dura: 7, nace: 1.2, carga: 3 },
  { t: 'Lo que se borra', txt: 'Ahora borra los signos poco después de enseñarlos. <b>Míralos bien y recuérdalos.</b> Si dudas, falla una vez: volverán a verse un momento.', meta: 10, largo: [2, 3], junto: 2, dura: 10, nace: 1.4, borra: 2.4, carga: 3 },
  { t: 'Las cinco torres', txt: 'Tus hechizos no le hacen daño. Nadie le ha ganado en solitario. Rompe caras para encender las torres y <b>llámalas a las cinco</b>: a ellas no puede hacer que te olviden.', meta: 5, largo: [2, 2], junto: 3, dura: 11, nace: 1.2, borra: 3, carga: 3 }];
export const seriesDe = (n) => { const r = []; while (r.length < n) { const k = HZ[azar(3)]; if (k !== r[r.length - 1]) r.push(k); } return r; };
export const vecinas5 = (i) => DIR.map(([dx, dy]) => [i % CAN + dx, Math.floor(i / CAN) + dy]).filter(([x, y]) => x >= 0 && y >= 0 && x < CAN && y < CAN).map(([x, y]) => y * CAN + x);

// ---------- Pantalla 6. Las nueve runas del muro, en su orden, y las letras que ocultan ----------
export const NOMBRE = 'LUMBREINA';
// Cada enigma aclara dos runas. Las tres últimas se deducen leyendo
export const ACLARA = { polillas: [0, 4], barca: [1, 5], espejos: [2, 3] };

// ---------- Enigma 1: las seis polillas. Una por fila, por columna y por color, sin tocarse ----------
export const PN = 6;
const PERM6 = []; (function sig(p) { if (p.length === PN) { PERM6.push(p); return; } for (let x = 0; x < PN; x++) if (!p.includes(x) && (!p.length || Math.abs(p[p.length - 1] - x) > 1)) sig([...p, x]); })([]);
export const polillasDe = (reg) => PERM6.filter((p) => new Set(p.map((x, y) => reg[y * PN + x])).size === PN);
const chocanP = (reg, a, b) => { const ax = a % PN, ay = Math.floor(a / PN), bx = b % PN, by = Math.floor(b / PN); return a !== b && (ax === bx || ay === by || reg[a] === reg[b] || (Math.abs(ax - bx) < 2 && Math.abs(ay - by) < 2)); };
export const chocan = chocanP;
const gruposP = (reg) => Array.from({ length: PN * 3 }, (_, k) => reg.map((_, i) => i).filter((i) => (k < PN ? Math.floor(i / PN) === k : k < PN * 2 ? i % PN === k - PN : reg[i] === k - PN * 2)));
// Un paso seguro: una casilla que se descarta porque dejaría sin sitio a una fila, columna o color; o la única que queda
export function pasoPolillas(reg, puestas, fuera) { const gs = gruposP(reg), vale = (i) => !puestas.includes(i) && !fuera.has(i) && !puestas.some((p) => chocanP(reg, i, p)); for (const [k, g] of gs.entries()) { if (g.some((i) => puestas.includes(i))) continue; const l = g.filter(vale); if (l.length === 1) return { pon: l[0], k }; if (!l.length) return null; } for (let i = 0; i < PN * PN; i++) { if (!vale(i)) continue; const k = gs.findIndex((g) => !g.includes(i) && !g.some((j) => puestas.includes(j)) && !g.some((j) => vale(j) && !chocanP(reg, i, j))); if (k >= 0) return { quita: i, k }; } return null; }
export function deducePolillas(reg) { const p = [], f = new Set(); for (;;) { if (p.length === PN) return p.sort((a, b) => a - b); const s = pasoPolillas(reg, p, f); if (!s) return null; if (s.pon !== undefined) p.push(s.pon); else f.add(s.quita); } }
export function nuevoPolillas() { for (;;) { const p = PERM6[azar(PERM6.length)], reg = Array(PN * PN).fill(-1); p.forEach((x, y) => { reg[y * PN + x] = y; }); const peso = p.map(() => 0.3 + Math.random()); while (reg.includes(-1)) { const l = []; reg.forEach((r, i) => { if (r >= 0) return; for (const j of vecinas6(i)) if (reg[j] >= 0) l.push([i, reg[j]]); }); const [i, r] = l[azar(l.length)]; if (Math.random() < peso[r]) reg[i] = r; } if (polillasDe(reg).length === 1 && deducePolillas(reg)) return { reg, sol: p.map((x, y) => y * PN + x) }; } }
function vecinas6(i) { const x = i % PN, y = Math.floor(i / PN), r = []; if (x) r.push(i - 1); if (x < PN - 1) r.push(i + 1); if (y) r.push(i - PN); if (y < PN - 1) r.push(i + PN); return r; }

// ---------- Enigma 2: la barca del Cidacos. Cinco animales, dos por viaje, y parejas que reñido si las dejas solas ----------
// e: [máscara de los que siguen en la orilla de salida, orilla de la barca (0 salida, 1 llegada)]
export const TODOS = 31, reñido = (par, m) => par.find(([a, b]) => m >> a & 1 && m >> b & 1);
export const cruzaBarca = (par, [m, s], van) => { const n = m ^ van; return reñido(par, s ? TODOS ^ n : n) ? null : [n, 1 - s]; };
const GRUPOS = Array.from({ length: 32 }, (_, m) => m).filter((m) => [0, 1, 2, 3, 4].filter((i) => m >> i & 1).length <= 2);
export function resuelveBarca(par, ini = [TODOS, 0]) { const v = new Map([[ini.join(), null]]); let q = [ini]; while (q.length) { const s = []; for (const e of q) { if (!e[0] && e[1]) { const h = []; let k = e.join(); while (v.get(k)) { const [a, g] = v.get(k); h.push(g); k = a; } return h.reverse(); } const aqui = e[1] ? TODOS ^ e[0] : e[0]; for (const g of GRUPOS) { if ((g & aqui) !== g) continue; const n = cruzaBarca(par, e, g); if (n && !v.has(n.join())) { v.set(n.join(), [e.join(), g]); s.push(n); } } } q = s; } return null; }
export function nuevoBarca() { const t = []; for (let a = 0; a < 5; a++) for (let b = a + 1; b < 5; b++) t.push([a, b]); for (;;) { const par = baraja(t).slice(0, 4 + azar(3)), s = resuelveBarca(par), sal = GRUPOS.filter((g) => g && !reñido(par, TODOS ^ g)).length; if (s && s.length >= 7 && sal <= 4) return { par, min: s.length }; } }

// ---------- Enigma 3: el rayo del alba. Girar espejos para que la luz pase por las cuatro velas ----------
export const EN = 5; // espejos: 1 es «/», 2 es «\»
export function rayo(esp, fila) { let x = 0, y = fila, dx = 1, dy = 0; const c = []; while (x >= 0 && y >= 0 && x < EN && y < EN && c.length < 200) { const i = y * EN + x; c.push(i); const m = esp[i]; if (m === 1) [dx, dy] = [-dy, -dx]; else if (m === 2) [dx, dy] = [dy, dx]; x += dx; y += dy; } return { c, sale: [x, y] }; }
export function resuelveEspejos(esp, fila, velas) { const l = esp.map((m, i) => (m ? i : -1)).filter((i) => i >= 0); let me = null; for (let k = 0; k < 1 << l.length; k++) { const g = l.filter((_, j) => k >> j & 1); if (me && g.length >= me.length) continue; const e = [...esp]; g.forEach((i) => { e[i] = 3 - e[i]; }); const { c } = rayo(e, fila); if (velas.every((v) => c.includes(v))) me = g; } return me; }
export function nuevoEspejos() { for (;;) { const fila = azar(EN), sol = Array(EN * EN).fill(0); baraja(sol.map((_, i) => i)).slice(0, 8).forEach((i) => { sol[i] = 1 + azar(2); }); const { c } = rayo(sol, fila), toc = new Set(c.filter((i) => sol[i])), lib = [...new Set(c.filter((i) => !sol[i]))]; if (toc.size < 5 || lib.length < 6) continue; const velas = [lib[lib.length - 1], ...baraja(lib.slice(1, -1)).slice(0, 3)], ini = sol.map((m) => (m && azar(2) ? 3 - m : m)), d = rayo(ini, fila).c; if (velas.filter((v) => d.includes(v)).length > 1) continue; const s = resuelveEspejos(ini, fila, velas); if (s && s.length >= 3) return { fila, ini, velas, min: s.length }; } }

// ---------- El toque del alba: notas de una melodía propia. Cada carril es un hechizo ----------
// Partitura: «altura:tiempos», con «+» para dos a la vez y «-» para un silencio. l: notas graves, medias y agudas
const TEMA = 'd1 f1 a2 g1 f1 d2 f1 a1 c2 a1 g1 f2', VUELTA = 'd1 f1 g1 a1 c2 a2 g1 a1 f1 g1 d2 -1 a1';
const VIVO = 'd1 f1 a1 a1 g1 f1 d1 f1 a+d2 g.5 a.5 c1 a1 g1 f+c2 d.5 f.5 g1 a1 c1 a.5 g.5 f1 d+a2';
const NOMBRE6 = 'd1 f.5 g.5 a+d2 c1 a.5 g.5 f+c2 g.5 a.5 c1 a1 f1 d+a2 f.5 g.5 a.5 c.5 a+d1 f+c1 d1 f1 a+d2';
const ALTO = { d: 293.66, f: 349.23, g: 392, a: 440, c: 523.25 }, CARRIL = { d: 0, f: 0, g: 1, a: 1, c: 2 };
const partitura = (s, ppm, vuelta) => { const b = 60 / ppm, r = []; let t = 0, ant = -1, n = 0; for (const x of s.split(' ')) { const [, q, d] = x.match(/^([a-g+-]+?)([\d.]+)$/); if (q !== '-') { const l = q.split('+'), usados = []; for (const h of l) { let c = CARRIL[h]; if (l.length === 1 && c === ant && n >= 1) c = (c + 1 + (r.length + vuelta) % 2) % 3; while (usados.includes(c)) c = (c + 1) % 3; usados.push(c); r.push({ t, c, f: ALTO[h] }); } n = usados[0] === ant ? n + 1 : 0; ant = usados[0]; } t += d * b; } return { notas: r, dura: t }; };
const enlaza = (l, ppm) => { let t = 0; const r = []; l.forEach((s, k) => { const p = partitura(s, ppm, k); p.notas.forEach((n) => r.push({ ...n, t: n.t + t })); t += p.dura; }); return r; };
export const ALBAS = [
  { t: 'La primera campana', txt: 'Hay que despertar a las campanas. Los signos bajan hacia tres aros. Toca cada hechizo <b>justo cuando su signo llega al aro</b>. Si fallas mucho, pierdes una vida.', notas: enlaza([TEMA, VUELTA], 84), viaje: 2.3 },
  { t: 'Las cinco torres', txt: 'Las cinco torres se suman al toque. Va más deprisa y a veces bajan <b>dos signos a la vez</b>: usa los dos pulgares.', notas: enlaza([VIVO, TEMA, VIVO], 104), viaje: 2 },
  { t: 'Su canción', txt: 'Esta es la canción de la sexta torre. Nadie la ha tocado en cien años. Cada tramo enciende <b>una runa</b> en el cielo. Que se oiga hasta en el río.', notas: enlaza([NOMBRE6, VIVO, NOMBRE6], 116), viaje: 1.8 }];
for (const r of ALBAS) r.meta = Math.ceil(r.notas.length * 0.6);
