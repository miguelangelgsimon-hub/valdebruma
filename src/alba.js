// Prueba de acción de la pantalla 6: el toque del alba. Los signos bajan hacia tres aros y hay que lanzar cada hechizo a tiempo.
// El reloj es el del juego, no el del sonido: cada acierto toca su nota, así que se puede jugar sin oír nada.
import * as T from 'three';
import { brillo, runaT } from './mundo.js';
import { cielos, agua } from './calahorra.js';
import { campana } from './catedral.js';
import { telaBruma, signo } from './velos.js';
import { HECHIZOS } from './duelo.js';
import { TORRES, CLAVES } from './torres.js';
import { ALBAS } from './logica.js';
import { son } from './sonido.js';
import { multi } from './historia.js';
export const CARRILES = ['centella', 'egida', 'escarcha'], AJUSTE = 0.1, MARGEN = 0.25, CERCA = 0.42;
const DON = { ascuarriba: 0, aguamansa: 1, nochealta: 2 };
export function creaAlba({ escena, cam, manos, ui, jugador, alGanar, alCaer, sacude }) {
  const g = new T.Group(); g.visible = false; escena.add(g); const D = { activo: false, pausa: true, oleada: 0, vida: 5, mana: 100, egida: 0, golpes: 0, puntos: 0, racha: 0, base: 0, salvados: 0, caidas: 0, notas: [], t: 0, fallos: 0, luces: 0 };
  let montado = false, aros = [], bells = [], run = [], bru = [], fx = [], tx, amanece, rio, golpe = 0; const TX = {}, libres = [];
  function monta() { montado = true; amanece = cielos(g); g.add(new T.HemisphereLight('#c4c9f2', '#5a4636', 1.5)); const d = new T.DirectionalLight('#ffe2b0', 1.1); d.position.set(3, 10, 8); g.add(d); for (const [k, h] of Object.entries(HECHIZOS)) TX[k] = signo(k, h.c);
    rio = agua(); rio.repeat.set(4, 6); const a = new T.Mesh(new T.PlaneGeometry(90, 90), new T.MeshLambertMaterial({ map: rio, emissive: '#16384a' })); a.rotation.x = -Math.PI / 2; a.position.set(0, -1.4, -30); g.add(a);
    CLAVES.forEach((k, i) => { const b = campana(i === 2 ? 1.7 : 1.25, new T.MeshLambertMaterial({ color: '#d89a3a', emissive: '#3a2205' })); b.position.set((i - 2) * 4.3, 6.4 - Math.abs(i - 2) * 0.5, -23); g.add(b); const h = brillo(TORRES[k].c, 6, 0.12); h.position.set(b.position.x, 7.6, -22); g.add(h); bells.push({ b, h, v: 0, x: b.position.y }); }); const v = new T.Mesh(new T.BoxGeometry(23, 1.9, 0.6), new T.MeshLambertMaterial({ color: '#5a3b26' })); v.position.set(0, 10, -23.4); g.add(v);
    CARRILES.forEach((k, i) => { const c = HECHIZOS[k].c, m = new T.Mesh(new T.TorusGeometry(0.56, 0.055, 10, 40), new T.MeshBasicMaterial({ color: c, fog: false })), h = brillo(c, 2.8, 0.15); m.position.set((i - 1) * 1.6, 0.95, -6); h.position.copy(m.position); const pts = [new T.Vector3((i - 1) * 1.6, 0.95, -6), new T.Vector3((i - 1) * 4.2, 6.6, -30)], l = new T.Mesh(new T.TubeGeometry(new T.LineCurve3(...pts), 1, 0.035, 5), new T.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.32, fog: false })); g.add(m, h, l); aros.push({ m, h, de: pts[1], a: pts[0], k: 0 }); });
    for (let i = 0; i < 9; i++) { const s = new T.Sprite(new T.SpriteMaterial({ map: runaT(i), color: '#c9a27a', transparent: true, fog: false, depthWrite: false })), h = brillo('#7ef0cf', 2.6, 0); s.position.set((i - 4) * 2.25, 10, -22.7); s.scale.setScalar(1.45); h.position.copy(s.position); g.add(s, h); run.push({ s, h }); }
    tx = telaBruma(); tx.wrapS = tx.wrapT = T.RepeatWrapping; bru = [[-20, 2, 46, 9], [-34, 6, 80, 16]].map(([z, y, w, h]) => { const m = new T.Mesh(new T.PlaneGeometry(w, h), new T.MeshBasicMaterial({ map: tx, transparent: true, opacity: 0.6, depthWrite: false, fog: false })); m.position.set(0, y, z); g.add(m); return m; }); }
  const pant = (o) => { const v = o.position.clone().project(cam); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
  const chispas = (p, c, n) => { for (let i = 0; i < n; i++) { const s = brillo(c, 0.42, 1); s.position.copy(p); s.userData = { v: new T.Vector3((Math.random() - 0.5) * 5, 1 + Math.random() * 4, (Math.random() - 0.5) * 3), t: 0.55 }; g.add(s); fx.push(s); } };
  const suelta = (n) => { if (n.s) { n.s.visible = false; libres.push(n.s); n.s = null; } };
  const toma = (c) => { const s = libres.pop() || new T.Sprite(new T.SpriteMaterial({ transparent: true, depthWrite: false, fog: false })); if (!s.parent) g.add(s); s.material.map = TX[CARRILES[c]]; s.material.needsUpdate = true; s.visible = true; s.renderOrder = 4; return s; };
  const limpia = () => { D.notas.forEach(suelta); fx.forEach((s) => g.remove(s)); fx = []; };
  const tope = () => Math.round(jugador.manaMax / 25), margen = (c) => MARGEN + (DON[jugador.casa] === c ? 0.03 : 0) + Math.min(3, jugador.fuerza) * 0.01;
  const llama = () => { D.mana = jugador.manaMax * (1 - D.fallos / tope()); };
  const falla = () => { D.racha = 0; D.fallos++; if (D.fallos >= tope()) { D.fallos = 0; D.vida--; D.golpes++; son.dano(); sacude(); ui.dano(); if (D.vida <= 0) { llama(); D.pausa = true; D.caidas++; alCaer(); return; } } else son.fallo(); llama(); };
  D.prepara = (i) => { if (!montado) monta(); limpia(); g.visible = true; const R = ALBAS[i]; Object.assign(D, { oleada: i, activo: true, pausa: true, egida: 0, salvados: 0, racha: 0, fallos: 0, luces: 0, t: -1.6, R, notas: R.notas.map((n) => ({ ...n, hecha: false })) }); llama(); run.forEach((r) => { r.s.visible = r.h.visible = i === 2; }); };
  D.empieza = () => { D.pausa = false; }; D.acaba = () => { limpia(); D.activo = false; D.pausa = true; g.visible = false; }; D.lado = () => {}; D.toca = () => {};
  D.lanza = (tipo) => { const c = CARRILES.indexOf(tipo); if (!D.activo || D.pausa || c < 0) return; const a = aros[c]; a.k = 1; let n = null, md = CERCA; for (const x of D.notas) { if (x.hecha || x.c !== c) continue; const d = Math.abs(x.t - D.t); if (d <= md) { md = d; n = x; } }
    // Demasiado pronto: se gasta ese signo y cuenta como un solo fallo
    if (n && md > margen(c)) { n.hecha = true; suelta(n); ui.flota(pant(a.m), '¡Pronto!', '#ff9a7a'); return falla(); }
    if (!n) { if (D.notas.some((x) => !x.hecha)) { ui.flota(pant(a.m), 'Aún no', '#cdbb93'); falla(); } return; }
    n.hecha = true; suelta(n); D.racha++; D.salvados++; const per = md <= AJUSTE; D.puntos += (per ? 4 : 2) * multi(D.racha); ui.flota(pant(a.m), per ? '¡Justo!' : 'Bien', HECHIZOS[tipo].c); manos.color(HECHIZOS[tipo].c); manos.lanza(); son.tañe(n.f, per ? 0.16 : 0.11); chispas(a.m.position, HECHIZOS[tipo].c, per ? 9 : 5); const b = bells[D.oleada ? (D.salvados * 2 + c) % 5 : 2]; b.v = 1; golpe = 0.3;
    if (D.racha % 10 === 0 && D.fallos) { D.fallos = 0; llama(); } if (D.oleada === 2) { const l = Math.min(9, Math.floor(D.salvados / D.R.meta * 9)); if (l > D.luces) { D.luces = l; son.runa(); } } };
  D.actualiza = (t, dt) => { if (!D.activo) return; rio.offset.y = t * 0.05; tx.offset.x = t * 0.02; golpe = Math.max(0, golpe - dt); const k = Math.min(1, D.salvados / D.R.meta), al = (D.oleada + k) / 3 * 0.75; amanece(al); bru.forEach((m, i) => { m.material.opacity = (0.62 - al * 0.6) * (i ? 0.8 : 1); });
    for (const b of bells) { b.v = Math.max(0, b.v - dt * 0.7); b.b.rotation.z = Math.sin(t * 7) * b.v * 0.35; b.b.userData.bad.rotation.z = -Math.sin(t * 7 - 0.6) * b.v * 0.5; b.h.material.opacity = 0.1 + b.v * 0.5; } run.forEach((r, i) => { const on = i < D.luces; r.s.material.color.set(on ? '#d9fff2' : '#a5805c'); r.h.material.opacity = on ? 0.45 : 0; });
    for (const a of aros) { a.k = Math.max(0, a.k - dt * 4); a.m.scale.setScalar(1 + a.k * 0.18); a.h.material.opacity = 0.15 + a.k * 0.7; }
    for (const s of [...fx]) { const u = s.userData; u.t -= dt; s.position.addScaledVector(u.v, dt); u.v.y -= 9 * dt; s.material.opacity = Math.max(0, u.t / 0.55); if (u.t <= 0) { g.remove(s); s.material.dispose(); fx.splice(fx.indexOf(s), 1); } }
    if (!D.pausa) { D.t += dt * Math.max(0.76, 1 - D.caidas * 0.08); for (const n of D.notas) { if (n.hecha || D.t <= n.t + margen(n.c)) continue; n.hecha = true; ui.flota(pant(aros[n.c].m), '¡Se escapa!', '#ff9a7a'); suelta(n); falla(); if (D.pausa) return; }
      if (D.t > D.notas[D.notas.length - 1].t + 1.1) { D.pausa = true; if (D.salvados >= D.R.meta) setTimeout(() => D.activo && alGanar(D.oleada), 500); else { ui.aviso(`Faltan campanadas: ${D.salvados} de ${D.R.meta}`); D.caidas++; alCaer(); } return; } }
    for (const n of D.notas) { if (n.hecha) continue; const u = 1 - (n.t - D.t) / D.R.viaje; if (u < 0) continue; n.s ??= toma(n.c); const a = aros[n.c], e = Math.min(1.035, u); n.s.position.lerpVectors(a.de, a.a, e); n.s.position.z += 0.05; n.s.scale.setScalar(1.12 + (1 - Math.min(1, e)) * 0.9); n.s.material.opacity = u > 1.05 ? 0.45 : Math.min(1, u * 5); } };
  Object.defineProperty(D, 'avance', { get: () => Math.min(1, D.salvados / ALBAS[D.oleada].meta) }); return D;
}
