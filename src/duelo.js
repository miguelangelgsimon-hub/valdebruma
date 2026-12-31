// Prueba de acción: tres oleadas. Esquivar por casillas, bloquear y contraatacar con gestos.
import * as T from 'three';
import { brillo, halo } from './mundo.js';
import { son } from './sonido.js';
import { multi } from './historia.js';

export const HECHIZOS = { centella: { n: 'Centella', coste: 12, c: '#8ff0d0' }, egida: { n: 'Égida', coste: 22, c: '#ffd27a' }, escarcha: { n: 'Escarcha', coste: 26, c: '#9fdcff' } };
export const OLEADAS = [
  { t: 'Fuegos fatuos', txt: 'La bruma los ha despertado y no sueltan el Sello del Valor. Son pequeños, brillan y muerden. Dibuja una línea hacia ellos para lanzar Centella. ¿Suelo naranja? ¡Apártate!', e: [['fatuo', -27, -6.4], ['fatuo', -27, -1.6]] },
  { t: 'El gólem de pizarra', txt: 'Es pura roca y se ha levantado de mal humor. Tu nuevo hechizo, Escarcha, lo congela: dibuja una V. ¡Y entonces, Centella! ¿Suelo violeta? Dibuja un círculo y protégete.', e: [['golem', -25, -4]] },
  { t: 'El gólem mayor', txt: 'El gólem ha llamado a su hermano mayor. Recuerda: naranja, muévete; violeta, escudo. ¡Varita en alto!', e: [['mayor', -27, -5.9], ['fatuo', -27, -1.7]] }];

const matP = (c, e = '#000', i = 1) => new T.MeshLambertMaterial({ color: c, emissive: e, emissiveIntensity: i, flatShading: true });
function fatuo() {
  const g = new T.Group(), m = new T.MeshLambertMaterial({ color: '#38c9c0', emissive: '#19a79f', emissiveIntensity: 0.9 }), cl = new T.MeshBasicMaterial({ color: '#d9fff4' });
  const cuerpo = new T.Mesh(new T.LatheGeometry([[0, -0.7], [0.36, -0.6], [0.62, -0.25], [0.64, 0.1], [0.46, 0.5], [0.2, 0.95], [0, 1.45]].map((p) => new T.Vector2(...p)), 22), m); g.add(cuerpo);
  const pan = new T.Mesh(new T.SphereGeometry(0.42, 16, 12), cl); pan.scale.set(1, 1, 0.45); pan.position.set(0, -0.14, 0.38); g.add(pan);
  const ng = new T.MeshBasicMaterial({ color: '#0d2b2e' }); for (const s of [-1, 1]) { const o = new T.Mesh(new T.SphereGeometry(0.09, 12, 10), ng); o.scale.set(0.9, 1.4, 0.5); o.position.set(s * 0.17, -0.04, 0.57); const c = new T.Mesh(new T.BoxGeometry(0.2, 0.05, 0.05), ng); c.position.set(s * 0.18, 0.16, 0.56); c.rotation.z = s * 0.5; const l = new T.Mesh(new T.SphereGeometry(0.16, 10, 8), m); l.scale.set(0.8, 1.4, 0.8); l.position.set(s * 0.78, -0.15, 0.1); l.rotation.z = s * 0.6; g.add(o, c, l); }
  const b = new T.Mesh(new T.TorusGeometry(0.08, 0.025, 6, 12, Math.PI), ng); b.position.set(0, -0.3, 0.56); g.add(b);
  const h = brillo('#3fe0d2', 4, 0.5); g.add(h); g.userData = { mats: [m], h, base: 2.2, alto: 0.3 }; return g;
}
function golem(esc) {
  const g = new T.Group(), a = matP('#8296a3', '#1b2a31'), b = matP('#657985', '#15232a'), mu = matP('#5c8a45'), luz = new T.MeshBasicMaterial({ color: '#ffb04a' }), caja = (w, h, d, x, y, z, m, p = g) => { const q = new T.Mesh(new T.DodecahedronGeometry(0.62, 0), m); q.scale.set(w, h, d); q.position.set(x, y, z); p.add(q); return q; };
  caja(1.7, 1.45, 1.1, 0, 2.3, 0, a); caja(1.15, 0.75, 0.85, 0, 1.3, 0, b); caja(0.95, 0.72, 0.8, 0, 3.3, 0.2, b); caja(1.2, 0.28, 0.9, 0, 3.66, 0.12, mu);
  for (const s of [-1, 1]) { caja(0.62, 0.95, 0.7, s * 0.52, 0.5, 0, a); const o = new T.Mesh(new T.BoxGeometry(0.2, 0.1, 0.06), luz); o.position.set(s * 0.21, 3.34, 0.68); o.rotation.z = s * 0.3; g.add(o); }
  const br = []; for (const s of [-1, 1]) { const p = new T.Group(); p.position.set(s * 1.15, 2.85, 0); caja(0.85, 0.75, 0.85, s * 0.12, 0, 0, b, p); caja(0.55, 0.95, 0.6, s * 0.32, -0.8, 0.1, a, p); caja(0.85, 0.8, 0.85, s * 0.36, -1.6, 0.22, b, p); if (s > 0) caja(0.7, 0.2, 0.7, s * 0.12, 0.42, 0, mu, p); g.add(p); br.push(p); }
  const r = new T.Mesh(new T.TorusGeometry(0.26, 0.055, 6, 6), luz); r.position.set(0, 2.35, 0.7); g.add(r); const h = brillo('#ffa03c', 2.2, 0.55); h.position.set(0, 2.35, 0.8); g.add(h);
  g.scale.setScalar(esc); g.userData = { mats: [a, b, mu], br, h, base: 0, alto: 2.4 * esc }; return g;
}
const TIPOS = { fatuo: { vida: 5, crea: fatuo, ritmo: [2.6, 3.8], n: 'Fuego fatuo' }, golem: { vida: 10, crea: () => golem(1), ritmo: [2.4, 3.2], n: 'Gólem', piedra: 1 }, mayor: { vida: 17, crea: () => golem(1.35), ritmo: [2.2, 3], n: 'Gólem mayor', piedra: 1 } };

const escudoT = () => { const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d'); x.translate(256, 256); const g = x.createRadialGradient(0, 0, 120, 0, 0, 240); g.addColorStop(0, 'rgba(255,255,255,.04)'); g.addColorStop(1, 'rgba(255,255,255,.4)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, 238, 0, 7); x.fill(); x.strokeStyle = '#fff'; x.lineWidth = 9; x.beginPath(); x.arc(0, 0, 238, 0, 7); x.stroke(); x.lineWidth = 3; x.beginPath(); x.arc(0, 0, 196, 0, 7); x.stroke(); for (let i = 0; i < 12; i++) { x.rotate(Math.PI / 6); x.beginPath(); x.moveTo(204, -14); x.lineTo(228, 0); x.lineTo(204, 14); x.stroke(); } return new T.CanvasTexture(c); };

export function creaDuelo({ escena, cam, manos, ui, jugador, alGanar, alCaer, sacude }) {
  const tx = -7, D = { activo: false, pausa: true, oleada: 0, enemigos: [], egida: 0, mana: 100, vida: 5, golpes: 0, puntos: 0, racha: 0, base: 0 };
  const suma = (n) => { D.racha++; D.puntos += n * multi(D.racha); };
  let tiros = [], fx = [], suelo = [], tFin = 0;
  const cup = new T.Mesh(new T.PlaneGeometry(2.5, 2.5), new T.MeshBasicMaterial({ map: escudoT(), color: '#ffd27a', transparent: true, opacity: 0, depthWrite: false, depthTest: false, blending: T.AdditiveBlending })); escena.add(cup);
  const marca = (z, ancho, c) => { const m = new T.Mesh(new T.PlaneGeometry(1.8, ancho), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.2, depthWrite: false, blending: T.AdditiveBlending })); m.rotation.x = -Math.PI / 2; m.position.set(tx * 2, 0.12, z); escena.add(m); suelo.push(m); return m; };
  const quita = (l, x) => { escena.remove(x); const i = l.indexOf(x); if (i >= 0) l.splice(i, 1); };
  const chispas = (p, c, n = 16, v = 5) => { const g = new T.BufferGeometry(), a = new Float32Array(n * 3), vs = []; for (let i = 0; i < n; i++) { a.set([p.x, p.y, p.z], i * 3); vs.push(new T.Vector3().randomDirection().multiplyScalar(v * (0.4 + Math.random() * 0.6))); } g.setAttribute('position', new T.BufferAttribute(a, 3)); const o = new T.Points(g, new T.PointsMaterial({ map: halo, size: 0.45, color: c, transparent: true, depthWrite: false, blending: T.AdditiveBlending })); o.userData = { vs, t: 0.7 }; escena.add(o); fx.push(o); };
  const centro = (e) => e.g.position.clone().setY(e.g.position.y + e.g.userData.alto);
  const pant = (e) => { const v = centro(e).project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
  const limpia = () => { [...D.enemigos.map((e) => e.g), ...tiros, ...fx, ...suelo].forEach((o) => escena.remove(o)); D.enemigos = []; tiros = []; fx = []; suelo = []; };

  D.prepara = (i) => { limpia(); D.racha = 0; D.oleada = i; D.pausa = true; D.activo = true; D.mana = 100; D.egida = 0; tFin = 0;
    D.enemigos = OLEADAS[i].e.map(([t, x, z], k) => { const d = TIPOS[t], g = d.crea(); g.position.set(x, g.userData.base, z); g.rotation.y = Math.PI / 2; escena.add(g); return { t, d, g, x, z, vida: d.vida, max: d.vida, helado: 0, espera: 1.8 + k * 1.3, carga: 0, n: 0, flash: 0, id: k }; }); };
  D.empieza = () => { D.pausa = false; };
  D.acaba = () => { limpia(); D.egida = 0; D.activo = false; D.pausa = true; cup.material.opacity = 0; };

  // gesto: {tipo, precision}; fin: último punto del trazo en pantalla, o null si se lanza con el teclado
  D.lanza = (tipo, precision, ini, fin) => {
    if (!D.activo || D.pausa) return; const h = HECHIZOS[tipo]; if (!h) return;
    if (tipo === 'escarcha' && D.oleada === 0) { ui.aviso('Ese hechizo aún es un secreto'); return; }
    if (D.pulso > 0) return;
    if (D.mana < h.coste) { ui.aviso('Tu varita necesita un respiro'); son.fallo(); return; }
    let obj = null; const vivos = D.enemigos.filter((e) => e.vida > 0);
    if (tipo !== 'egida') {
      if (!fin) { // con el botón: Escarcha busca piedra sin congelar; Centella, piedra congelada y después lo que no es de piedra
        const val = (e) => (tipo === 'escarcha' ? (e.d.piedra && !(e.helado > 0) ? 0 : 1) : e.d.piedra ? (e.helado > 0 ? 0 : 2) : 1); obj = vivos.sort((a, b) => val(a) - val(b) || Math.abs(pant(a)[0] - innerWidth / 2) - Math.abs(pant(b)[0] - innerWidth / 2))[0]; }
      else { const tol = Math.max(70, Math.min(innerWidth, innerHeight) * 0.17); let md = 1e9; for (const e of vivos) { const [x, y] = pant(e); let d = Math.hypot(fin[0] - x, fin[1] - y);
        if (tipo === 'centella') { const vx = fin[0] - ini[0], vy = fin[1] - ini[1], l = Math.hypot(vx, vy), a = ((x - ini[0]) * vx + (y - ini[1]) * vy) / l; if (a > 0) d = Math.min(d, Math.abs((x - ini[0]) * vy - (y - ini[1]) * vx) / l); } else d *= 0.55;
        if (d < tol && d < md) { md = d; obj = e; } } }
    }
    if (tipo !== 'egida' && !obj && !fin) return; // con teclado hace falta un enemigo vivo
    D.pulso = 0.45; D.mana -= h.coste; manos.color(h.c); son[tipo]();
    if (tipo === 'egida') { D.egida = jugador.casa === 'aguamansa' ? 2.4 : 1.7; D.desde = 0; manos.escuda(); return; }
    manos.lanza(); const p = new T.Vector3(); manos.punta.getWorldPosition(p); const s = brillo(h.c, 1.1, 1); s.position.copy(p); s.add(brillo('#fff', 0.45, 1));
    let dest; if (obj) dest = null; else { const n = new T.Vector3(fin[0] / innerWidth * 2 - 1, 1 - fin[1] / innerHeight * 2, 0.5).unproject(cam).sub(cam.position).normalize(); dest = cam.position.clone().addScaledVector(n, 16); if (tipo === 'centella') ui.aviso('¡Casi! Apunta hacia el enemigo'); }
    s.userData = { mio: 1, tipo, obj, dest, fuerza: (fin ? 1 + (precision > 0.7 ? 0.5 : 0) : 0.8) + jugador.fuerza * 0.35 + (jugador.casa === 'ascuarriba' ? 0.25 : 0) }; escena.add(s); tiros.push(s);
  };
  const hiere = (e, u) => { const p = centro(e);
    if (u.tipo === 'escarcha') { e.helado = jugador.casa === 'nochealta' ? 5.2 : 4; if (e.carga) { e.carga = 0; e.marca && quita(suelo, e.marca); } e.espera = Math.max(e.espera, 1); chispas(p, '#bfeaff', 22); ui.flota(pant(e), '¡Congelado!', '#bfeaff'); son.escarcha(); if (e.d.piedra) return; u = { fuerza: 0.5 }; }
    let d = u.fuerza; if (e.d.piedra) d *= e.helado > 0 ? 1.6 : 0.2; e.vida -= d; if (!e.d.piedra || e.helado > 0) suma(10); e.flash = 0.18; chispas(p, e.d.piedra ? '#ffc98a' : '#8ff0d0', 14); son.golpe(); ui.flota(pant(e), e.d.piedra && !(e.helado > 0) ? '¡Congélalo antes!' : d > 1.4 ? '¡Certero!' : '¡Zas!', '#fff3cf');
    if (e.vida <= 0) { suma(50); chispas(p, '#ffe2a8', 46, 8); escena.remove(e.g); e.marca && quita(suelo, e.marca); if (!D.enemigos.some((x) => x.vida > 0)) tFin = 1.1; } };
  const recibe = (onda) => { if (D.egida > 0) { const perf = D.desde < 0.45; son.parada(); ui.aviso(perf ? '¡Escudo perfecto! Recuperas magia' : '¡Bloqueado!'); if (perf) suma(40); if (perf) D.mana = Math.min(jugador.manaMax, D.mana + 30); cup.material.opacity = 1; return; }
    D.vida--; D.golpes++; D.racha = 0; son.dano(); sacude(); ui.dano(); if (D.vida <= 0) { D.pausa = true; alCaer(); } };

  D.actualiza = (t, dt) => {
    cup.position.set(0, -0.05, -1.9).applyMatrix4(cam.matrixWorld); cup.quaternion.copy(cam.quaternion); cup.rotateZ(t * 0.8); cup.material.opacity += ((D.egida > 0 ? 0.75 : 0) - cup.material.opacity) * Math.min(1, dt * 7);
    for (const o of [...fx]) { const u = o.userData, a = o.geometry.attributes.position; u.t -= dt; u.vs.forEach((v, i) => { a.array[i * 3] += v.x * dt; a.array[i * 3 + 1] += v.y * dt; a.array[i * 3 + 2] += v.z * dt; v.y -= 7 * dt; }); a.needsUpdate = true; o.material.opacity = Math.max(0, u.t / 0.7); if (u.t <= 0) { quita(fx, o); o.geometry.dispose(); o.material.dispose(); } }
    if (!D.activo) return;
    for (const e of D.enemigos) { if (e.vida <= 0) continue; const u = e.g.userData; if (!D.pausa) e.helado = Math.max(0, e.helado - dt); e.flash = Math.max(0, e.flash - dt); const fr = e.helado > 0;
      u.mats.forEach((m) => { m.userData.c ??= m.color.clone(); m.userData.e ??= m.emissive.clone(); m.color.copy(m.userData.c); m.emissive.copy(m.userData.e); if (fr) { m.color.lerp(new T.Color('#d8f4ff'), 0.7); m.emissive.set('#2a7fa8'); } if (e.flash) m.emissive.set('#ffffff'); });
      if (!fr) { if (u.br) { const k = e.carga > 0 ? 1 - e.carga / e.tc : 0; u.br.forEach((b, i) => { b.rotation.x = -2.6 * Math.sin(Math.min(1, k * 1.15) * Math.PI / 2) * (e.onda || i ? 1 : 0.15) + Math.sin(t * 1.6 + i * 3) * 0.08; }); e.g.position.y = Math.abs(Math.sin(t * 1.2)) * 0.06; }
        else { e.g.position.y = u.base + Math.sin(t * 2.1 + e.id * 2) * 0.35; e.g.position.z = e.z + Math.sin(t * 0.8 + e.id * 3) * 1.8; e.g.rotation.z = Math.sin(t * 3 + e.id) * 0.1; } }
      e.g.rotation.y = Math.atan2(cam.position.x - e.g.position.x, cam.position.z - e.g.position.z); u.h.material.opacity = 0.45 + (e.carga > 0 ? 0.5 * Math.abs(Math.sin(t * 14)) : 0);
      if (D.pausa || fr) continue;
      if (e.carga > 0) { e.carga -= dt; e.marca.material.opacity = 0.25 + 0.45 * (1 - e.carga / e.tc);
        if (e.carga <= 0) { const s = brillo(e.onda ? '#b77bff' : '#ff8a3c', e.onda ? 3 : 1.7, 1); s.add(brillo('#fff', 0.7, 1)); s.position.copy(centro(e)); s.userData = { onda: e.onda, de: s.position.clone(), a: new T.Vector3(tx * 2, 1.5, e.marca.position.z), k: 0, vel: e.onda ? 1.05 : 1.15, marca: e.marca }; e.marca = null; escena.add(s); tiros.push(s); const [a, b] = e.d.ritmo; e.espera = a + Math.random() * (b - a); son.golpe(); } }
      else if ((e.espera -= dt) <= 0) { e.n++; e.onda = !!e.d.piedra && e.n % 2 === 1; e.tc = e.carga = e.onda ? 1.25 : 0.85; e.marca = marca(e.onda ? -4 : Math.round(cam.position.z / 2) * 2, e.onda ? 17 : 2.2, e.onda ? '#a15cff' : '#ff7a30'); son.carga(); }
    }
    if (D.pausa) return;
    D.pulso = Math.max(0, (D.pulso || 0) - dt); D.mana = Math.min(jugador.manaMax, D.mana + dt * (jugador.casa === 'vientoclaro' ? 16 : 13)); if (D.egida > 0) { D.egida -= dt; D.desde += dt; }
    for (const s of [...tiros]) { const u = s.userData;
      if (u.mio) { if (u.obj && u.obj.vida <= 0) { quita(tiros, s); continue; } const d = (u.obj ? centro(u.obj) : u.dest).clone().sub(s.position), l = d.length(), v = 24 * dt; if (l <= v + 0.3) { quita(tiros, s); if (u.obj) hiere(u.obj, u); else chispas(s.position, '#8ff0d0', 8, 3); } else s.position.addScaledVector(d, v / l); }
      else { u.k += dt * u.vel; s.position.lerpVectors(u.de, u.a, Math.min(1, u.k)); s.position.y += Math.sin(Math.min(1, u.k) * Math.PI) * (u.onda ? 0 : 1); if (u.onda) s.scale.set(3 + u.k * 14, 3, 1); if (u.marca) u.marca.material.opacity = 0.75;
        if (u.k >= 1) { quita(tiros, s); quita(suelo, u.marca); chispas(u.a, u.onda ? '#b77bff' : '#ff9a4a', 14); if (u.onda || Math.abs(cam.position.z - u.a.z) < 1.15) recibe(u.onda); if (D.pausa) return; } } }
    if (tFin > 0 && (tFin -= dt) <= 0) { D.pausa = true; for (const s of [...tiros]) { quita(tiros, s); if (s.userData.marca) quita(suelo, s.userData.marca); } alGanar(D.oleada); }
  };
  return D;
}
