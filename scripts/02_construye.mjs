// Reúne código, modelos y tipografías en un único archivo que funciona sin conexión: Valdebruma.html
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import { build } from 'esbuild';
const R = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), lee = (f) => fs.readFileSync(path.join(R, f));
const r = await build({ entryPoints: [path.join(R, 'src/inicio.js')], bundle: true, minify: true, format: 'iife', target: 'es2021', loader: { '.png': 'dataurl' }, legalComments: 'inline', write: false });
const js = r.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const fuente = (n, p, e = 'normal', fam) => `@font-face{font-family:"${fam}";font-weight:${p};font-style:${e};font-display:swap;src:url(data:font/woff2;base64,${lee(`node_modules/@fontsource/${n}/files/${n}-latin-${p}-${e}.woff2`).toString('base64')}) format("woff2")}`;
const css = [fuente('grenze-gotisch', 700, 'normal', 'Grenze Gotisch'), fuente('alegreya-sans', 400, 'normal', 'Alegreya Sans'), fuente('alegreya-sans', 700, 'normal', 'Alegreya Sans'), lee('src/estilo.css')].join('\n');
const html = lee('src/index.html').toString().replace('/*CSS*/', () => css).replace('/*JS*/', () => js);
if (html.length < 1e6 || !html.includes('valdebruma')) throw new Error('Construcción incompleta');
fs.writeFileSync(path.join(R, 'Valdebruma.html.tmp'), html); fs.renameSync(path.join(R, 'Valdebruma.html.tmp'), path.join(R, 'Valdebruma.html')); console.log('Valdebruma.html', (html.length / 1048576).toFixed(2), 'MB');
