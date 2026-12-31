// Escenario: la planta baja de Valdebruma, bajo la Ciudadela. Una casilla mide 2 unidades; las paredes van en líneas impares.
import datosManos from '../recursos/manos.json';
import * as T from 'three';
import DATOS from '../recursos/modelos.json';
import { CLAVES, pinta } from './torres.js';
import TEX from '../recursos/dungeon_texture.png';

const dec = (s, C) => { const b = atob(s), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new C(u.buffer); };
const cacheG = {};
export const geo = (n) => { if (cacheG[n]) return cacheG[n]; const d = DATOS[n], g = new T.BufferGeometry(); g.setAttribute('position', new T.BufferAttribute(dec(d.p, Float32Array), 3)); g.setAttribute('normal', new T.BufferAttribute(dec(d.n, Int8Array), 3, true)); g.setAttribute('uv', new T.BufferAttribute(dec(d.u, Float32Array), 2)); g.setIndex(new T.BufferAttribute(dec(d.i, Uint16Array), 1)); return (cacheG[n] = g); };
export const lienzo = (w, h, f) => { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; return t; };
export const halo = lienzo(128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, '#fff'); g.addColorStop(0.25, 'rgba(255,255,255,.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
export const llamaT = lienzo(64, 96, (c) => { const g = c.createRadialGradient(32, 66, 2, 32, 58, 40); g.addColorStop(0, '#fffbe0'); g.addColorStop(0.35, '#ffc65a'); g.addColorStop(0.75, '#ff6a22'); g.addColorStop(1, 'rgba(200,40,10,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(32, 2); c.bezierCurveTo(40, 30, 58, 44, 56, 68); c.bezierCurveTo(54, 90, 10, 90, 8, 68); c.bezierCurveTo(6, 48, 26, 38, 32, 2); c.fill(); });
export const brillo = (color, tam, op = 1) => { const s = new T.Sprite(new T.SpriteMaterial({ map: halo, color, transparent: true, opacity: op, blending: T.AdditiveBlending, depthWrite: false, fog: false })); s.scale.setScalar(tam); return s; };
export const letrero = (txt, w = 512, h = 128, tinta = '#f6e7bf', fuente = 84, tipo = 'Grenze Gotisch') => lienzo(w, h, (c) => { c.font = `700 ${fuente}px "${tipo}",serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillStyle = tinta; c.fillText(txt, w / 2, h / 2 + 4, w - 30); });

// Glifos propios para el muro de runas (trazos en una cuadrícula de 0 a 10)
export const GLIFOS = ['M5 2.500A2.500 2.500 0 1 0 5.010 2.500M5 0V.8M5 9.200V10M0 5H.8M9.200 5H10', 'M6.500 1A4.300 4.300 0 1 0 8.500 7A3.600 3.600 0 0 1 6.500 1Z', 'M5 1C7 4 8 5.500 8 6.500A3 3 0 0 1 2 6.500C2 5.500 3 4 5 1Z', 'M5 1.500L9 8.500H1Z', 'M1 4Q3 1.500 5 4T9 4M1 7.500Q3 5 5 7.500T9 7.500', 'M2 1H8L2 9H8Z', 'M1 5Q5 .5 9 5Q5 9.500 1 5ZM5 4V6', 'M5 9V4M5 4C1.500 4 2 1 2 1C5 1 5 4 5 4C5 4 5 1 8 1C8 1 8.500 4 5 4', 'M5 5.500A1 1 0 1 1 6 4.500A2.500 2.500 0 1 1 3 3.500A4 4 0 0 1 9 5'];
export const runaT = (i) => lienzo(128, 128, (c) => { c.scale(12.8, 12.8); c.lineWidth = 0.9; c.lineCap = c.lineJoin = 'round'; c.strokeStyle = '#fff'; c.translate(1, 1); c.scale(0.8, 0.8); c.stroke(new Path2D(GLIFOS[i])); });

let matC; export function material() { if (matC) return matC; const tex = new T.Texture(); const im = new Image(); im.onload = () => { tex.image = im; tex.needsUpdate = true; }; im.src = TEX; tex.colorSpace = T.SRGBColorSpace; tex.flipY = false;
  return (matC = new T.MeshLambertMaterial({ map: tex })); }
// Arco de piedra para un vano, en coordenadas de casilla
export function vanoDe(g, x, z, ry, k = 1) { const L = (c) => new T.MeshLambertMaterial({ color: c }), a = L('#6d7a80'), b = L('#8c989c'), q = new T.Group(), sh = new T.Shape(); sh.moveTo(-2, 0); sh.lineTo(-2, 4); sh.lineTo(2, 4); sh.lineTo(2, 0); sh.lineTo(1.25, 0); sh.lineTo(1.25, 2.1); sh.quadraticCurveTo(1.2, 3.1, 0, 3.55); sh.quadraticCurveTo(-1.2, 3.1, -1.25, 2.1); sh.lineTo(-1.25, 0); const m = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false, curveSegments: 10 }), a); m.position.z = -0.5; q.add(m); for (let i = 0; i <= 8; i++) { const t = Math.PI * i / 8, c = new T.Mesh(new T.BoxGeometry(0.55, 0.44, 1.2), i % 2 ? a : b); c.position.set(-Math.cos(t) * 1.42, 2.1 + Math.sin(t) * 1.5, 0); c.rotation.z = Math.PI / 2 - t; q.add(c); } q.position.set(x * 2, 0, z * 2); q.rotation.y = ry; q.scale.set(k, k, 1); g.add(q); return q; }

export function creaMundo(escena) {
  const mat = material();
  const lote = {}, pon = (n, x, y, z, ry = 0, s = 1) => { (lote[n] ??= []).push(new T.Matrix4().compose(new T.Vector3(x, y, z), new T.Quaternion().setFromEuler(new T.Euler(0, ry, 0)), new T.Vector3(s, s, s))); };
  const suelto = (n, x, y, z, ry = 0, s = 1) => { const m = new T.Mesh(geo(n), mat); m.position.set(x, y, z); m.rotation.y = ry; m.scale.setScalar(s); escena.add(m); return m; };
  const tapa = new Set(), bloquea = (...cs) => cs.forEach(([x, z]) => tapa.add(x + ',' + z));
  const P = Math.PI, llamas = [], anim = [];

  // Suelos
  const SALAS = { vestibulo: [-5, 5, -7, 3], duelo: [-15, -5, -7, 3], estudio: [5, 15, -7, 3] };
  for (const [s, [x0, x1, z0, z1]] of Object.entries(SALAS)) for (let x = x0 + 1; x < x1; x += 2) for (let z = z0 + 1; z < z1; z += 2) pon(s === 'estudio' ? 'floor_wood_large_dark' : s === 'duelo' && (x + z) % 4 === 0 ? 'floor_tile_large_rocks' : 'floor_tile_large', x * 2, 0, z * 2);
  // Las baldosas con cascotes solo van en los bordes de la sala de duelos
  lote.floor_tile_large_rocks = (lote.floor_tile_large_rocks || []).filter((m) => { const z = m.elements[14], x = m.elements[12], borde = z < -10 || z > 2 || x < -26; if (!borde) (lote.floor_tile_large ??= []).push(m); return borde; });

  // Paredes: dos pisos, con ventanas arriba
  const muroX = (z, x0, x1, abajo = {}, giro = 0, vent = true) => { for (let x = x0 + 1; x < x1; x += 2) { pon(abajo[x] || 'wall', x * 2, 0, z * 2, giro); pon(vent && (x / 2) % 2 === 0 ? 'wall_archedwindow_gated' : 'wall', x * 2, 4, z * 2, giro); } };
  const muroZ = (x, z0, z1, abajo = {}, giro = P / 2, vent = true) => { for (let z = z0 + 1; z < z1; z += 2) { pon(abajo[z] || 'wall', x * 2, 0, z * 2, giro); pon(vent && Math.abs(z / 2) % 2 === 1 ? 'wall_archedwindow_gated' : 'wall', x * 2, 4, z * 2, giro); } };
  muroX(-7, -5, 5, { 0: 'wall_doorway' }, 0); muroX(3, -5, 5, {}, P);
  muroX(-7, -15, -5); muroX(3, -15, -5, {}, P); muroX(-7, 5, 15); muroX(3, 5, 15, {}, P);
  muroZ(-15, -7, 3, { [-4]: 'wall_cracked' }); muroZ(15, -7, 3, {}, -P / 2);
  muroZ(-5, -7, 3, { [-2]: 'wall_doorway' }, P / 2, false); muroZ(5, -7, 3, { [-2]: 'wall_doorway' }, -P / 2, false);
  for (const x of [-15, -5, 5, 15]) for (const z of [-7, 3]) for (const y of [0, 4]) { const p = new T.Mesh(new T.BoxGeometry(1.5, 4, 1.5), new T.MeshLambertMaterial({ color: '#59646a' })); p.position.set(x * 2, y + 2, z * 2); escena.add(p); }

  // Los vanos: el marco se hace aquí, para que la casilla central quede libre
  const piedra = new T.MeshLambertMaterial({ color: '#6d7a80' }), clave = new T.MeshLambertMaterial({ color: '#8c989c' }), media = new T.MeshLambertMaterial({ color: '#76848a' });
  const vano = (x, z, ry) => { const g = new T.Group(), sh = new T.Shape(); sh.moveTo(-2, 0); sh.lineTo(-2, 4); sh.lineTo(2, 4); sh.lineTo(2, 0); sh.lineTo(1.25, 0); sh.lineTo(1.25, 2.1); sh.quadraticCurveTo(1.2, 3.1, 0, 3.55); sh.quadraticCurveTo(-1.2, 3.1, -1.25, 2.1); sh.lineTo(-1.25, 0);
    const m = new T.Mesh(new T.ExtrudeGeometry(sh, { depth: 1, bevelEnabled: false, curveSegments: 10 }), piedra); m.position.z = -0.5; g.add(m);
    for (let i = 0; i <= 8; i++) { const t = i / 8, a = P * t, b = new T.Mesh(new T.BoxGeometry(0.55, 0.44, 1.2), i % 2 ? media : clave); b.position.set(-Math.cos(a) * 1.42, 2.1 + Math.sin(a) * 1.5, 0); b.rotation.z = -a + P / 2 + P / 2 * 0; g.add(b); }
    for (const s of [-1, 1]) for (let y = 0; y < 4; y++) { const b = new T.Mesh(new T.BoxGeometry(y % 2 ? 0.4 : 0.56, 0.48, 1.2), y % 2 ? piedra : clave); b.position.set(s * 1.45, 0.27 + y * 0.52, 0); g.add(b); }
    g.position.set(x * 2, 0, z * 2); g.rotation.y = ry; escena.add(g); return g; };
  vano(0, -7, 0); vano(-5, -2, P / 2); vano(5, -2, P / 2);
  for (const k of ['wall_doorway']) delete lote[k];

  // Techo con vigas
  const techo = new T.Mesh(new T.PlaneGeometry(60, 20), new T.MeshLambertMaterial({ color: '#1c2a2e', side: T.DoubleSide })); techo.rotation.x = P / 2; techo.position.set(0, 8, -4); escena.add(techo);
  const viga = new T.MeshLambertMaterial({ color: '#4a3527' }); for (let x = -28; x <= 28; x += 4) { const b = new T.Mesh(new T.BoxGeometry(0.5, 0.6, 20), viga); b.position.set(x, 7.7, -4); escena.add(b); }

  // Luz de luna por las ventanas
  const lunaM = new T.MeshBasicMaterial({ color: '#79c9d0', fog: false }); for (const [x0, x1] of [[-30, 30]]) for (const z of [-14.7, 6.7]) { const p = new T.Mesh(new T.PlaneGeometry(x1 - x0, 4), lunaM); p.position.set(0, 6, z); if (z > 0) p.rotation.y = P; escena.add(p); }
  const hazT = lienzo(64, 128, (c) => { const g = c.createLinearGradient(0, 0, 0, 128); g.addColorStop(0, 'rgba(150,230,230,.55)'); g.addColorStop(1, 'rgba(150,230,230,0)'); c.fillStyle = g; c.beginPath(); c.moveTo(18, 0); c.lineTo(46, 0); c.lineTo(64, 128); c.lineTo(0, 128); c.fill(); });
  const hazM = new T.MeshBasicMaterial({ map: hazT, transparent: true, opacity: 0.35, blending: T.AdditiveBlending, depthWrite: false, side: T.DoubleSide });
  for (const x of [-24, -16, -8, 8, 16, 24, 0]) { const h = new T.Mesh(new T.PlaneGeometry(4.2, 8), hazM); h.position.set(x, 3.6, -11.2); h.rotation.x = -0.72; escena.add(h); }

  // Antorchas
  const luces = [];
  const antorcha = (x, y, z, ry, luz) => { pon('torch_mounted', x, y, z, ry, 1.3); const fx = x + Math.sin(ry) * 0.62, fz = z + Math.cos(ry) * 0.62; fuego(fx, y + 1.15, fz, 0.75); if (luz) { const l = new T.PointLight('#ff9a4a', 42, 19, 1.7); l.position.set(fx + Math.sin(ry) * 0.6, y + 1.5, fz + Math.cos(ry) * 0.6); escena.add(l); luces.push(l); } };
  const fuego = (x, y, z, s) => { const f = new T.Sprite(new T.SpriteMaterial({ map: llamaT, transparent: true, depthWrite: false, blending: T.AdditiveBlending, fog: false })); f.position.set(x, y, z); f.scale.set(s * 0.8, s * 1.2, 1); escena.add(f); const h = brillo('#ff8a3a', s * 4.5, 0.5); h.position.set(x, y, z); escena.add(h); llamas.push({ f, h, s, k: Math.random() * 9 }); return f; };
  antorcha(-4, 2, -13.5, 0, 1); antorcha(4, 2, -13.5, 0, 0); antorcha(9.5, 2, 0, -P / 2, 1); antorcha(-9.5, 2, 0, P / 2, 0); antorcha(9.5, 2, -8, -P / 2, 0); antorcha(-9.5, 2, -8, P / 2, 1);
  antorcha(-16, 2, -13.5, 0, 0); antorcha(-24, 2, -13.5, 0, 1); antorcha(-24, 2, 5.5, P, 1); antorcha(-16, 2, 5.5, P, 0);
  antorcha(29.5, 2, -10, -P / 2, 0); antorcha(29.5, 2, 2, -P / 2, 1); antorcha(20, 2, -13.5, 0, 1);

  // Vestíbulo
  const alf = new T.Mesh(new T.BoxGeometry(3, 0.06, 17), new T.MeshLambertMaterial({ color: '#8e2f34' })); alf.position.set(0, 0.06, -5); escena.add(alf);
  for (const s of [-1, 1]) { const o = new T.Mesh(new T.BoxGeometry(0.14, 0.07, 17), new T.MeshLambertMaterial({ color: '#dba545' })); o.position.set(s * 1.3, 0.07, -5); escena.add(o); }
  for (const [x, z] of [[-3, -5], [3, -5], [-3, 1], [3, 1]]) { pon('pillar_decorated', x * 2, 0, z * 2, x < 0 ? P / 2 : -P / 2); pon('pillar_decorated', x * 2, 4, z * 2, x < 0 ? P / 2 : -P / 2); bloquea([x, z]); }
  // Estandartes: a los lados del Portal, la torre elegida; detrás de la entrada, las cinco
  const estand = (x, y, z, ry, k, s) => { const tx = lienzo(256, 512, (c) => { if (k) pinta(c, k); }), m = new T.Mesh(new T.PlaneGeometry(1.7 * s, 3.4 * s), new T.MeshLambertMaterial({ map: tx, transparent: true, side: T.DoubleSide, emissive: '#fff', emissiveMap: tx, emissiveIntensity: 0.22 })); m.position.set(x, y, z); m.rotation.y = ry; m.visible = !!k; escena.add(m); return { m, tx }; };
  const propios = [-5.7, 5.7].map((x) => estand(x, 2.6, -13.3, 0, null, 1)); CLAVES.forEach((k, i) => estand((2 - i) * 2.6, 2.5, 5.3, P, k, 0.85));
  pon('barrel_large', -8.4, 0, 4.4); pon('crates_stacked', 8, 0, 4, 0.4); bloquea([-4, 2], [4, 2]); pon('trunk_large_A', -8.4, 0, -12, 0.3); bloquea([-4, -6]);
  // Candil, la vela que habla
  pon('table_small', 4, 0, -2); bloquea([2, -1]);
  const candil = new T.Group(); const cera = new T.Mesh(geo('candle_lit'), mat); cera.scale.setScalar(1.35); candil.add(cera);
  const ojoB = new T.MeshBasicMaterial({ color: '#fff' }), ojoN = new T.MeshBasicMaterial({ color: '#231714' }), esf = new T.SphereGeometry(1, 12, 10), parp = [];
  for (const s of [-1, 1]) { const o = new T.Group(), b = new T.Mesh(esf, ojoB), n = new T.Mesh(esf, ojoN); b.scale.set(0.075, 0.095, 0.05); n.scale.set(0.035, 0.05, 0.03); n.position.z = 0.04; o.add(b, n); o.position.set(s * 0.085, 0.68, 0.16); candil.add(o); parp.push(o); }
  const boca = new T.Mesh(new T.TorusGeometry(0.05, 0.014, 6, 12, P), ojoN); boca.rotation.z = P; boca.position.set(0, 0.55, 0.19); candil.add(boca);
  candil.position.set(4, 1, -2); candil.rotation.order = 'YXZ'; escena.add(candil); const lc = fuego(4, 2.45, -2, 0.42), lh = llamas[llamas.length - 1].h, apagada = new T.Mesh(geo('candle'), mat); apagada.scale.setScalar(1.35); candil.add(apagada);
  anim.push((t) => { const p = t % 4 > 3.86 ? 0.1 : 1; parp.forEach((o) => { o.scale.y = p; }); candil.position.y = 1 + Math.abs(Math.sin(t * 2)) * 0.03; candil.rotation.z = Math.sin(t * 1.3) * 0.04; lc.position.x = 4 - Math.sin(t * 1.3) * 0.05; });

  // Carteles de las dos salas
  const cartel = (txt, x, z, ry) => { const g = new T.Group(), b = new T.Mesh(new T.BoxGeometry(3, 0.8, 0.12), viga), p = new T.Mesh(new T.PlaneGeometry(2.8, 0.7), new T.MeshBasicMaterial({ map: letrero(txt), transparent: true })); p.position.z = 0.07; g.add(b, p); g.position.set(x, 4.4, z); g.rotation.y = ry; escena.add(g); return p; };
  cartel('Sala de duelos', -9.3, -4, P / 2); cartel('Sala de enigmas', 9.3, -4, -P / 2); cartel('Pasadizo al Portal', 0, -13.3, 0);

  // Verja y sellos de la torre
  const verja = new T.Group(), hierro = new T.MeshLambertMaterial({ color: '#39464b' }); for (let i = -2; i <= 2; i++) { const b = new T.Mesh(new T.CylinderGeometry(0.07, 0.07, 3.6, 8), hierro); b.position.set(i * 0.48, 1.8, 0); verja.add(b); } for (const y of [0.6, 1.6, 2.6]) { const b = new T.Mesh(new T.BoxGeometry(2.4, 0.12, 0.12), hierro); b.position.y = y; verja.add(b); } verja.position.set(0, 0, -14); escena.add(verja);
  const fondoTorre = new T.Mesh(new T.PlaneGeometry(5, 5), new T.MeshBasicMaterial({ color: '#6fcdbb', fog: false })); fondoTorre.position.set(0, 2, -20); escena.add(fondoTorre); const luzT = brillo('#8ff0d0', 9, 0.8); luzT.position.set(0, 2, -18); escena.add(luzT);
  for (const z of [-16, -20]) pon('floor_tile_large', 0, 0, z); for (const s of [-1, 1]) pon('wall', s * 2.4, 0, -16.5, P / 2);
  const sellos = {}; for (const [k, x, c] of [['accion', -2.75, '#ff7a45'], ['ingenio', 2.75, '#59c8ff']]) { const g = new T.Group(), aro = new T.Mesh(new T.TorusGeometry(0.42, 0.09, 8, 28), clave), d = new T.Mesh(new T.CircleGeometry(0.4, 24), new T.MeshBasicMaterial({ color: '#1b2528' })), h = brillo(c, 2.6, 0); g.add(aro, d, h); g.position.set(x, 3, -13.3); escena.add(g); sellos[k] = { d, h, c }; }

  // Sala de duelos
  const campana = new T.Group(); const pie = suelto('column', -14, 0, -4); pie.scale.set(1, 0.75, 1); const br = new T.MeshLambertMaterial({ color: '#e0a63c', emissive: '#4a2c05' });
  const cuerpo = new T.Mesh(new T.LatheGeometry([[0, 0.62], [0.12, 0.6], [0.2, 0.45], [0.24, 0.2], [0.36, 0], [0.32, 0]].map((p) => new T.Vector2(...p)), 20), br); cuerpo.material.side = T.DoubleSide; campana.add(cuerpo); campana.position.set(-14, 1.08, -4); escena.add(campana);
  const hCamp = brillo('#ffb04a', 2.2, 0.35); hCamp.position.set(-14, 1.4, -4); escena.add(hCamp); anim.push((t) => { hCamp.material.opacity = 0.25 + Math.sin(t * 2.5) * 0.12; });
  for (const z of [-10, -2, 6].map((v) => v - 2)) pon('banner_shield_red', -30, 0.2, z, P / 2); pon('barrel_large', -28, 0, 4.4); pon('crates_stacked', -12, 0, 4.2, 1); pon('barrel_large', -12, 0, -12.2); bloquea([-6, 2], [-6, -6], [-14, 2], [-7, -2]);
  const circ = new T.Mesh(new T.RingGeometry(3.6, 3.8, 48), new T.MeshBasicMaterial({ color: '#ff7a45', transparent: true, opacity: 0.35, depthWrite: false })); circ.rotation.x = -P / 2; circ.position.set(-24, 0.09, -4); escena.add(circ);

  // Sala de enigmas
  const libros = (x, z, ry) => { pon('wall_shelves', x, 0, z, ry); };
  for (const z of [-12, 4]) { lote.wall = lote.wall.filter((m) => !(Math.abs(m.elements[12] - 30) < 0.1 && m.elements[13] === 0 && Math.abs(m.elements[14] - z) < 0.1)); libros(30, z, -P / 2); }
  for (const x of [24, 28]) for (const [z, r] of [[-14, 0], [6, P]]) { lote.wall = lote.wall.filter((m) => !(Math.abs(m.elements[12] - x) < 0.1 && m.elements[13] === 0 && Math.abs(m.elements[14] - z) < 0.1)); libros(x, z, r); }
  const tapiz = new T.Mesh(new T.CircleGeometry(4.6, 40), new T.MeshLambertMaterial({ color: '#23555e' })); tapiz.rotation.x = -P / 2; tapiz.position.set(20, 0.07, -4); escena.add(tapiz); const ap = new T.Mesh(new T.RingGeometry(4, 4.2, 40), new T.MeshLambertMaterial({ color: '#dba545' })); ap.rotation.x = -P / 2; ap.position.set(20, 0.08, -4); escena.add(ap);
  // Mesa de los frascos
  pon('table_medium', 15, 0, -12.2); pon('table_medium', 17, 0, -12.2); bloquea([7, -6], [8, -6], [9, -6]);
  ['#5b8fd6', '#e2573a', '#5d9c46', '#e3a72f', '#8a4f9e'].forEach((c, i) => { const g = new T.Group(), v = new T.Mesh(new T.SphereGeometry(0.2, 14, 12), new T.MeshLambertMaterial({ color: c, emissive: c, emissiveIntensity: 0.45 })), k = new T.Mesh(new T.CylinderGeometry(0.07, 0.09, 0.3, 10), v.material), t = new T.Mesh(new T.CylinderGeometry(0.08, 0.07, 0.1, 8), viga); k.position.y = 0.27; t.position.y = 0.46; g.add(v, k, t); g.position.set(14.6 + i * 0.7, 1.2, -11.9); escena.add(g); });
  pon('candle_triple', 14.1, 1, -12.6); const cm = brillo('#ffc26a', 1.6, 0.6); cm.position.set(14.1, 2, -12.6); escena.add(cm);
  // Calderos
  const neg = new T.MeshLambertMaterial({ color: '#2f3a3f' }); [[14.4, 0.62], [16.1, 0.48], [17.4, 0.38]].forEach(([x, r]) => { const c = new T.Mesh(new T.SphereGeometry(r, 18, 12, 0, P * 2, P * 0.28, P * 0.72), neg), b = new T.Mesh(new T.TorusGeometry(r * 0.78, 0.07, 8, 20), neg), l = new T.Mesh(new T.CircleGeometry(r * 0.76, 20), new T.MeshBasicMaterial({ color: '#59e0b5' })), h = brillo('#59e0b5', r * 4, 0.4); c.position.set(x, r, 4.2); b.rotation.x = P / 2; b.position.set(x, r * 1.62, 4.2); l.rotation.x = -P / 2; l.position.set(x, r * 1.6, 4.2); h.position.set(x, r * 2, 4.2); escena.add(c, b, l, h); }); bloquea([7, 2], [8, 2], [9, 2]);
  // Muro de runas
  const runas = [], losa = new T.MeshLambertMaterial({ color: '#46545a' }), panel = new T.Mesh(new T.BoxGeometry(0.3, 4.1, 4.3), clave); panel.position.set(29.35, 2.15, -4); escena.add(panel);
  for (let i = 0; i < 9; i++) { const g = new T.Group(), b = new T.Mesh(new T.BoxGeometry(1.18, 1.18, 0.2), losa.clone()), r = new T.Mesh(new T.PlaneGeometry(0.95, 0.95), new T.MeshBasicMaterial({ map: runaT(i), transparent: true, color: '#8ca0a6' })), h = brillo('#7ef0cf', 1.9, 0); r.position.z = 0.11; h.position.z = 0.2; g.add(b, r, h); g.position.set(29.15, 3.45 - ((i / 3) | 0) * 1.3, -4 + ((i % 3) - 1) * 1.3); g.rotation.y = -P / 2; escena.add(g); runas.push({ g, b, r, h, v: 0, pista: 0 }); }
  bloquea([14, -3], [14, -2], [14, -1]); pon('table_long_tablecloth_decorated_A', 24, 0, 2.2, P / 2); bloquea([11, 1], [12, 1], [13, 1]); pon('chair', 24, 0, 0.4, 0); bloquea([12, 0]);
  const senal = (x, y, z, c = '#7ef0cf') => { const s = new T.Mesh(new T.OctahedronGeometry(0.16), new T.MeshBasicMaterial({ color: c })); s.position.set(x, y, z); escena.add(s); anim.push((t) => { s.rotation.y = t * 1.6; s.position.y = y + Math.sin(t * 2.2) * 0.08; }); return s; };

  // Volcado de los lotes
  for (const [n, ms] of Object.entries(lote)) { if (!ms.length) continue; const m = new T.InstancedMesh(geo(n), mat, ms.length); ms.forEach((x, i) => m.setMatrixAt(i, x)); m.frustumCulled = false; escena.add(m); }

  // Motas de polvo
  const N = 260, pg = new T.BufferGeometry(), pp = new Float32Array(N * 3); for (let i = 0; i < N; i++) { pp[i * 3] = (Math.random() - 0.5) * 58; pp[i * 3 + 1] = Math.random() * 7; pp[i * 3 + 2] = -14 + Math.random() * 20; } pg.setAttribute('position', new T.BufferAttribute(pp, 3)); const motas = new T.Points(pg, new T.PointsMaterial({ map: halo, size: 0.09, color: '#ffe2a8', transparent: true, opacity: 0.7, depthWrite: false, blending: T.AdditiveBlending })); escena.add(motas);

  escena.add(new T.HemisphereLight('#8fd0d8', '#3a2a22', 1.15)); const luna = new T.DirectionalLight('#9fe0ea', 0.7); luna.position.set(-6, 12, -10); escena.add(luna);

  const abierta = { torre: false }, salaDe = (x) => (x < -5 ? 'duelo' : x > 5 ? 'estudio' : 'vestibulo');
  let subeV = 0;
  const m = { grupo: escena, salida: -8, torre(k) { for (const e of propios) { pinta(e.tx.image.getContext('2d'), k); e.tx.needsUpdate = true; e.m.visible = true; } },
    enciende(on) { lc.visible = lh.visible = cera.visible = on; apagada.visible = !on; },
    miraCandil(x, z) { candil.rotation.y = Math.atan2(x - 4, z + 2); },
    runas, salaDe, senales: { candil: senal(4, 3.2, -2, '#ffd27a'), campana: senal(-14, 2.5, -4, '#ff7a45'), frascos: senal(16, 2.4, -11.9), calderos: senal(16, 2.3, 4.2), runas: senal(28.6, 4.75, -4) },
    libre(x, z) { if ((x === -5 || x === 5) && z === -2) return true; if (x === 0 && (z === -7 || z === -8)) return abierta.torre; if (tapa.has(x + ',' + z)) return false; return Object.values(SALAS).some(([a, b, c, d]) => x > a && x < b && z > c && z < d); },
    abreTorre(ya) { abierta.torre = true; subeV = ya ? 3.4 : 0.001; },
    sello(k, on) { const s = sellos[k]; s.d.material.color.set(on ? s.c : '#1b2528'); s.h.material.opacity = on ? 0.9 : 0; },
    pintaRuna(i, v) { runas[i].v = v; },
    cierra(b) { abierta.duelo = b; },
    actualiza(t, dt) {
      for (const l of llamas) { const k = 1 + Math.sin(t * 11 + l.k) * 0.09 + Math.sin(t * 17 + l.k * 2) * 0.06; l.f.scale.set(l.s * 0.8 * (2 - k), l.s * 1.2 * k, 1); l.h.material.opacity = 0.4 * k; }
      luces.forEach((l, i) => { l.intensity = 42 * (1 + Math.sin(t * 9 + i * 3) * 0.06 + Math.sin(t * 23 + i) * 0.03); });
      if (subeV && subeV < 3.4) subeV = Math.min(3.4, subeV + dt * 1.3); verja.position.y = subeV;
      for (const r of runas) { const o = r.h.material; o.opacity += ((r.v ? 0.55 : r.pista > 0 ? 0.35 + 0.3 * Math.sin(t * 8) : 0) - o.opacity) * Math.min(1, dt * 8); r.pista = Math.max(0, r.pista - dt); r.r.material.color.set(r.v ? '#c9fff0' : r.pista > 0 ? '#ffd27a' : '#7d9097'); r.b.material.color.set(r.v ? '#2f7f77' : '#46545a'); }
      for (let i = 0; i < N; i++) { pp[i * 3 + 1] -= dt * 0.12; pp[i * 3] += Math.sin(t * 0.4 + i) * dt * 0.08; if (pp[i * 3 + 1] < 0) pp[i * 3 + 1] = 7; } pg.attributes.position.needsUpdate = true;
      anim.forEach((f) => f(t, dt));
    }
  };
  return m;
}

// Manos de la maga, unidas a la cámara
// Manos: malla articulada de WebXR Input Profiles (MIT), posada por scripts/01b_manos.mjs
export function creaManos(cam) {
  const P = Math.PI, tela = new T.MeshLambertMaterial({ color: '#2c6e74', side: T.DoubleSide }), oro = new T.MeshLambertMaterial({ color: '#e3b04b', emissive: '#3a2706' }), forro = new T.MeshLambertMaterial({ color: '#16282b', side: T.BackSide }), mad = new T.MeshLambertMaterial({ color: '#6d4327' });
  const poro = lienzo(256, 256, (c) => { c.fillStyle = '#808080'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 2600; i++) { const v = 100 + Math.random() * 56 | 0; c.fillStyle = `rgba(${v},${v},${v},.5)`; c.fillRect(Math.random() * 256, Math.random() * 256, 1 + Math.random() * 2, 1 + Math.random() * 2); } }); poro.wrapS = poro.wrapT = T.RepeatWrapping; poro.colorSpace = T.NoColorSpace;
  const piel = new T.MeshStandardMaterial({ vertexColors: true, roughness: 0.58, metalness: 0, bumpMap: poro, bumpScale: 0.35 }), una = new T.MeshStandardMaterial({ color: '#f3c9b8', roughness: 0.5, metalness: 0, side: T.DoubleSide }), pintadas = [];
  const mano = (d, esp) => { const g = new T.Group(), N = d.p.length / 3, geom = (p, ix, n) => { const e = new T.BufferGeometry(), q = new Float32Array(p); if (esp) for (let k = 0; k < q.length; k += 3) q[k] *= -1; e.setAttribute('position', new T.BufferAttribute(q, 3)); const ii = esp ? ix.map((_, k) => ix[k - k % 3 + [0, 2, 1][k % 3]]) : ix; e.setIndex(ii); if (n) { const m = new Float32Array(n); if (esp) for (let k = 0; k < m.length; k += 3) m[k] *= -1; e.setAttribute('normal', new T.BufferAttribute(m, 3)); } else e.computeVertexNormals(); return e; };
    const e = geom(d.p, d.i, d.n), uv = new Float32Array(N * 2); for (let k = 0; k < N; k++) { uv[k * 2] = d.p[k * 3] * 7 + d.p[k * 3 + 2] * 5; uv[k * 2 + 1] = d.p[k * 3 + 1] * 7; } e.setAttribute('uv', new T.BufferAttribute(uv, 2)); e.setAttribute('color', new T.BufferAttribute(new Float32Array(N * 3), 3)); pintadas.push({ e, d }); g.add(new T.Mesh(e, piel)); for (const u of d.u) g.add(new T.Mesh(geom(u.p, u.i), una)); return g; };
  const tinta = (hex) => { const b = new T.Color(hex), ros = b.clone().multiply(new T.Color('#f2a596')), som = b.clone().multiply(new T.Color('#8a4636')), c = new T.Color(); for (const { e, d } of pintadas) { const a = e.attributes.color; for (let k = 0; k < a.count; k++) { c.copy(b).lerp(ros, d.r[k] * 0.5).lerp(som, Math.min(1, (1 - d.ao[k]) * 1.15)); a.setXYZ(k, c.r, c.g, c.b); } a.needsUpdate = true; } una.color.copy(b).lerp(new T.Color('#ffc9bd'), 0.5); una.emissive.copy(una.color).multiplyScalar(0.2); piel.emissive.copy(b).multiply(new T.Color('#5a2a1e')); };
  // Manga con pliegues suaves y antebrazo
  const manga = (esp) => { const g = new T.Group(), tubo = (r) => { const e = new T.CylinderGeometry(0.12, 0.2, 0.9, 48, 14, true), a = e.attributes.position; for (let i = 0; i < a.count; i++) { const x = a.getX(i), y = a.getY(i), z = a.getZ(i), an = Math.atan2(z, x), h = (0.45 - y) / 0.9, k = r * (1 + (Math.sin(an * 5 + h * 5) * 0.035 + Math.sin(an * 3 - h * 9) * 0.03) * Math.min(1, h * 2.5)); a.setXYZ(i, x * k, y, z * k); } e.computeVertexNormals(); return e; }, a = new T.Mesh(tubo(1), tela), b = new T.Mesh(tubo(0.97), forro), c = new T.Mesh(new T.TorusGeometry(0.122, 0.011, 10, 40), oro), d = new T.Mesh(new T.TorusGeometry(0.128, 0.005, 8, 40), oro); a.position.y = b.position.y = -0.45; c.rotation.x = d.rotation.x = P / 2; d.position.y = -0.05; g.add(a, b, c, d);
    const e = new T.CylinderGeometry(1, 1, 1, 32, 6, true), va = datosManos.varita.p, y0 = Math.min(...va.filter((_, i) => i % 3 === 1)), an = [0, 2].map((k) => { const l = va.filter((_, i) => i % 3 === k && va[i - k + 1] < y0 + 0.012); return [(Math.max(...l) + Math.min(...l)) / 2, (Math.max(...l) - Math.min(...l)) / 2]; }), pe = e.attributes.position; for (let i = 0; i < pe.count; i++) { const h = 0.5 - pe.getY(i), k = 1.005 + h * 0.45; pe.setXYZ(i, an[0][0] * esp + pe.getX(i) * an[0][1] * k, 0.07 + y0 + 0.01 - h * 0.34, an[1][0] + pe.getZ(i) * an[1][1] * k); } e.computeVertexNormals(); const n = e.attributes.position.count; e.setAttribute('color', new T.BufferAttribute(new Float32Array(n * 3), 3)); pintadas.push({ e, d: { ao: Array(n).fill(0.9), r: Array(n).fill(0) } }); const br = new T.Mesh(e, piel); g.add(br); return g; };
  const der = new T.Group(); der.add(manga(1)); const md = mano(datosManos.varita, false); md.position.y = 0.07; der.add(md);
  const varita = new T.Group(); const pv = [[0, -0.2], [0.012, -0.198], [0.0155, -0.18], [0.011, -0.15], [0.0125, -0.05], [0.0115, 0.04], [0.015, 0.06], [0.0095, 0.09], [0.0045, 0.62], [0, 0.625]].map((p) => new T.Vector2(...p)); varita.add(new T.Mesh(new T.LatheGeometry(pv, 20), mad)); for (const y of [-0.155, 0.06]) { const a = new T.Mesh(new T.TorusGeometry(0.0135, 0.003, 8, 20), oro); a.rotation.x = P / 2; a.position.y = y; varita.add(a); }
  const punta = new T.Object3D(); punta.position.y = 0.64; const hp = brillo('#8ff0d0', 0.22, 0.9); hp.material.depthTest = false; punta.add(hp); varita.add(punta); { const v = (i) => new T.Vector3(...datosManos.varita.j.slice(i * 3, i * 3 + 3)), a = v(4).add(v(8)).multiplyScalar(0.5), dir = new T.Vector3(-0.2, 0.84, -0.5).normalize(); varita.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), dir); varita.position.copy(a); } md.add(varita);
  const izq = new T.Group(); izq.add(manga(-1)); const mi = mano(datosManos.abierta, true); mi.position.y = 0.07; izq.add(mi);
  cam.add(der, izq); der.scale.setScalar(0.98); izq.scale.setScalar(0.98);
  const luz = new T.PointLight('#ffe2c4', 1.6, 9, 1.6); luz.position.set(0, 0.5, -1.7); cam.add(luz);
  let lan = 0, esc = 0; const dir = [0, 0];
  return { punta, tunica: (c) => tela.color.set(c), ribete: (c) => { oro.color.set(c); oro.emissive.set(c).multiplyScalar(0.12); }, piel: tinta, lanza() { lan = 1; }, escuda() { esc = 1; }, sigue(x, y) { dir[0] = x; dir[1] = y; }, color(c) { hp.material.color.set(c); },
    actualiza(t, dt, paso, asp, baja) { izq.visible = !baja; const bj = 0.14 * baja; lan = Math.max(0, lan - dt * 3.2); esc = Math.max(0, esc - dt * 0.9); const ab = Math.min(0.42, 0.2 + asp * 0.17), k = Math.sin(lan * P), e = Math.min(1, esc * 3), b = Math.sin(paso * P) * 0.018, r = Math.sin(t * 1.5) * 0.006;
      der.position.set(ab + dir[0] * 0.13 - k * 0.08, -0.45 - bj + b + r + dir[1] * 0.1 + k * 0.07, -0.82 - k * 0.14); der.rotation.set(-0.72 - k * 0.45, 0.12 - dir[0] * 0.25, 0.26 - dir[0] * 0.3);
      izq.position.set(-ab - 0.02 + e * 0.12, -0.56 + b - r + e * 0.26, -0.82 - e * 0.1); izq.rotation.set(-0.55 + e * 0.35, -0.1, -0.24 + e * 0.1); luz.intensity = 1.6 + k * 7; hp.scale.setScalar(0.2 + k * 0.35 + Math.sin(t * 5) * 0.015); } };
}
