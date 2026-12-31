// Tutorial del principio: se aprende haciendo. Se puede saltar y repetir desde el grimorio.
const PASOS = [
  { id: 'mira', t: 'Mira a tu alrededor', x: 'Arrastra el dedo por la pantalla.', g: 'M90 150H270' },
  { id: 'anda', t: 'Camina', x: 'Toca el suelo en el sitio al que quieras ir.', g: 'toque' },
  { id: 'centella', t: 'Tu primer hechizo: Centella', x: 'Dibuja una línea con el dedo, de un solo trazo. Enciende lo apagado y rompe la madera.', g: 'M110 220L250 80' },
  { id: 'egida', t: 'Tu escudo: Égida', x: 'Ahora dibuja un círculo. Te protege y aparta la bruma.', g: 'M180 80A70 70 0 1 1 179 80' },
  { id: 'rombo', t: 'Sigue los rombos', x: 'Un rombo flotando marca algo importante. Tócalo, o acércate y pulsa el botón naranja.', i: '<svg viewBox="0 0 60 60"><path d="M30 6L50 30 30 54 10 30Z" fill="#7ef0cf" stroke="#1d7a73" stroke-width="3"/><path d="M30 6V54M10 30H50" stroke="#1d7a73" stroke-width="2"/></svg>' },
  { id: 'retos', t: 'Dos pruebas en cada lugar', x: 'Una de acción y otra de ingenio. Elige por cuál empiezas. En los enigmas no hay reloj y siempre puedes pedir una pista. Si te caes, repites sin perder nada.', i: '<svg viewBox="0 0 120 60"><path d="M8 52L40 14" stroke="#e4592a" stroke-width="7" stroke-linecap="round"/><path d="M46 2Q48 10 56 12 48 14 46 22 44 14 36 12 44 10 46 2Z" fill="#f0a02e"/><path d="M80 30A17 17 0 1 1 100 30L98 40H82Z" fill="#59c8ff" stroke="#1d5a7a" stroke-width="3"/><path d="M83 47H97M86 54H94" stroke="#1d5a7a" stroke-width="4" stroke-linecap="round"/></svg>' },
  { id: 'botones', t: 'Si te pierdes', x: 'Arriba está siempre tu objetivo. A su lado, el telar con la historia, el mapa y el grimorio con los hechizos. La partida se guarda sola.', luz: true }];
export function creaTutorial({ $, son, manos, hechizos, aviso, modo }) {
  const T = { paso: null }; let luego = null, espera = 0;
  const pinta = () => { const p = PASOS[T.paso], c = $('tuto'), g = $('guia'); document.body.classList.toggle('luz', !!p?.luz); document.body.classList.toggle('aprende', !!p); c.hidden = !p; g.hidden = !p?.g; if (!p) return; modo(T.paso < 2 ? 'paseo' : 'tutorial');
    c.innerHTML = `<div class="ptos" aria-label="Paso ${T.paso + 1} de ${PASOS.length}">${PASOS.map((_, i) => `<i class="${i <= T.paso ? 'si' : ''}"></i>`).join('')}</div>${p.i || ''}<div role="status"><h3>${p.t}</h3><p>${p.x}</p></div><div class="fila">${p.g ? '' : `<button class="pral" id="tSigue">${T.paso === PASOS.length - 1 ? '¡A jugar!' : 'Entendido'}</button>`}${T.paso === PASOS.length - 1 ? '' : '<button id="tSalta">Saltar tutorial</button>'}</div>`;
    if (p.g) g.innerHTML = p.g === 'toque' ? '<svg viewBox="0 0 360 300" class="toque"><circle cx="180" cy="190" r="34"/><circle cx="180" cy="190" r="16"/></svg>' : `<svg viewBox="0 0 360 300"><path d="${p.g}" pathLength="100"/><circle r="17"><animateMotion dur="2.2s" repeatCount="indefinite" path="${p.g}" keyPoints="0;1;1" keyTimes="0;0.7;1" calcMode="linear"/></circle></svg>`;
    const s = $('tSigue'); if (s) s.onclick = () => { son.toque(); sigue(); }; const q = $('tSalta'); if (q) q.onclick = () => { son.toque(); T.paso = PASOS.length; fin(); }; };
  const sigue = () => { espera = 0; if (T.paso === null) return; T.paso++; T.paso >= PASOS.length ? fin() : pinta(); };
  const fin = () => { T.paso = null; clearTimeout(espera); espera = 0; pinta(); modo('paseo'); const f = luego; luego = null; f?.(); };
  const bien = (ms) => { if (espera) return; son.exito(); aviso('¡Muy bien!'); espera = setTimeout(sigue, ms); };
  T.empieza = (f) => { luego = f; T.paso = 0; espera = 0; pinta(); };
  T.anda = () => PASOS[T.paso]?.id === 'anda'; T.hecho = (id) => { if (T.paso !== null && PASOS[T.paso].id === id) bien(id === 'anda' ? 1300 : 500); };
  T.dibuja = (tipo) => { const p = PASOS[T.paso]; if (!p?.g || espera) return; if (tipo === p.id) { manos.color(hechizos[p.id].c); son[p.id](); p.id === 'egida' ? manos.escuda() : manos.lanza(); return bien(900); } son.fallo(); aviso(p.id === 'centella' ? 'Una línea recta, sin levantar el dedo' : 'Un círculo entero, sin levantar el dedo'); };
  return T;
}
