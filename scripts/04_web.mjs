// Prepara web/ para publicar: el juego con icono, instalable y con uso sin conexión. Uso: node scripts/04_web.mjs [iconos]
// «iconos» vuelve a dibujar los iconos y necesita Playwright (variable PLAYWRIGHT con su ruta).
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { createRequire } from 'module';
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), W = path.join(R, 'web'), lee = (f) => fs.readFileSync(path.join(R, f), 'utf8');
let h = lee('Valdebruma.html'); const pon = (a, b) => { if (h.split(a).length !== 2) throw new Error('No encuentro un único ' + a); h = h.replace(a, () => b); };
pon('<meta name="robots"', `<meta name="theme-color" content="#0d2024">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Valdebruma">
<meta name="apple-mobile-web-app-status-bar-style" content="black">
<link rel="manifest" href="manifest.webmanifest">
<link rel="icon" href="icono-192.png">
<link rel="apple-touch-icon" href="icono-180.png">
<meta name="robots"`);
const fin = h.lastIndexOf('</body>'); if (fin < 0) throw new Error('Falta </body>');
h = h.slice(0, fin) + "<script>if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});new MutationObserver((l,o)=>{if(document.getElementById('nl-badge-frame')){document.documentElement.classList.add('insignia');o.disconnect()}}).observe(document.body,{childList:true})</script>\n" + h.slice(fin);
fs.writeFileSync(path.join(W, 'index.html'), h);
fs.writeFileSync(path.join(W, 'LICENCIAS.txt'), `Valdebruma usa estos materiales de terceros.

Modelos 3D: KayKit Dungeon Remastered 1.0, de Kay Lousberg. CC0 1.0.

=== Malla de las manos: WebXR Input Profiles, generic-hand. MIT. Copyright (c) 2019 Amazon ===
El texto de la licencia MIT es el mismo que el de three.js, justo debajo.

=== three.js ===
${lee('node_modules/three/LICENSE')}
=== Grenze Gotisch ===
${lee('node_modules/@fontsource/grenze-gotisch/LICENSE')}
=== Alegreya Sans ===
${lee('node_modules/@fontsource/alegreya-sans/LICENSE')}`);
if (process.argv[2] === 'iconos') { const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT || 'playwright'), b = await chromium.launch(), p = await b.newPage();
  const est = (x, y, r, c) => `<path d="M0-10Q1.500-1.500 10 0 1.500 1.500 0 10-1.500 1.500-10 0-1.500-1.500 0-10Z" transform="translate(${x} ${y}) scale(${r})" fill="${c}"/>`;
  const svg = (esc) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512" width="100%" height="100%"><defs><radialGradient id="c" cx=".62" cy=".32" r=".8"><stop offset="0" stop-color="#2f7f86"/><stop offset=".55" stop-color="#17454d"/><stop offset="1" stop-color="#0d2024"/></radialGradient><radialGradient id="h"><stop offset="0" stop-color="#fff3c4"/><stop offset=".35" stop-color="#ffd27a" stop-opacity=".55"/><stop offset="1" stop-color="#ffd27a" stop-opacity="0"/></radialGradient></defs><rect width="512" height="512" fill="url(#c)"/><g transform="translate(256 256) scale(${esc}) translate(-256 -256)">
<path d="M-90 640V384H40V300H22L70 232 118 300H100V356H150V262H128L186 178 244 262H222V384H330V330H312L356 268 400 330H382V400H640V640Z" fill="#081619"/><g fill="#ffb866"><path d="M174 320v-22a12 12 0 0 1 24 0v22ZM62 350v-18a9 9 0 0 1 18 0v18ZM348 384v-18a8 8 0 0 1 16 0v18Z"/></g>
<circle cx="336" cy="158" r="140" fill="url(#h)"/><path d="M118 474L326 170" stroke="#2b1710" stroke-width="34" stroke-linecap="round"/><path d="M118 474L326 170" stroke="#a5653a" stroke-width="20" stroke-linecap="round"/><path d="M118 474L176 389" stroke="#5a3020" stroke-width="30" stroke-linecap="round"/><path d="M168 372L194 390M154 392L180 410" stroke="#f0b02e" stroke-width="8" stroke-linecap="round"/>
${est(336, 156, 9.5, '#fff6d6')}${est(430, 250, 3.2, '#8ff0d0')}${est(232, 96, 3.6, '#ffd27a')}${est(436, 84, 2.6, '#fff6d6')}</g></svg>`;
  for (const [n, t, e] of [['icono-180', 180, 1], ['icono-192', 192, 1], ['icono-512', 512, 1], ['icono-mask-512', 512, 0.78]]) { await p.setViewportSize({ width: t, height: t }); await p.setContent(`<style>*{margin:0}svg{display:block}</style>${svg(e)}`); await p.screenshot({ path: path.join(W, n + '.png') }); } await b.close(); }
console.log('web/ lista:', fs.readdirSync(W).join(', '));
