// Los carteles se dibujan con la tipografía del juego: hay que tenerla cargada antes de crear el escenario.
Promise.resolve(document.fonts?.load('700 40px "Grenze Gotisch"')).catch(() => {}).then(() => import('./main.js'));
