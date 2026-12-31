// El misterio: cada prueba superada libera un hilo de memoria. Se deducen de la partida, no se guardan aparte.
// Se consiguen en cualquier orden: cada uno debe entenderse sin haber leído los demás.
export const HILOS = [
  { k: 'accion', p: 1, de: 'La Sala de duelos', t: 'Valdebruma tenía seis torres. La sexta era la mía.', c: '¿Seis? Qué tontería. Siempre han sido cinco… ¿Verdad?' },
  { k: 'frascos', p: 1, de: 'Los cinco frascos', t: 'Cambié los frascos de sitio. No era una travesura. Era la única forma de pedir ayuda.', c: 'Yo creía que había sido el gato.' },
  { k: 'calderos', p: 1, de: 'Los tres calderos', t: 'Hay algo que borra torres enteras. Se llama el Olvido. Y ha vuelto a despertar.', c: 'No me suena de nada. Que es justo lo que me preocupa.' },
  { k: 'runas', p: 1, de: 'El muro de runas', t: 'Nueve runas escriben mi nombre. Lo tengo delante y ya no sé leerlo.', c: 'He limpiado ese muro mil veces. Nunca vi un nombre.' },
  { k: 'gargolas', p: 2, de: 'Las tres gárgolas', t: 'Las gárgolas me vieron salir con mi varita. Es la que ahora llevas tú.', c: '¡El cajón! Sabía yo que ese cajón no era mío.' },
  { k: 'balanza', p: 2, de: 'La moneda falsa', t: 'El Olvido quería la escuela entera. Le pagué con mi nombre. Pesaba más de lo que creía.', c: 'Nadie debería pagar tanto. Y menos con tu edad.' },
  { k: 'trazo', p: 2, de: 'La ronda de noche', t: 'Cada noche hago la ronda. Recojo los recuerdos que se os caen y los guardo en la bruma.', c: 'Cada noche oigo unas alas. Pensaba que era el viento.' },
  { k: 'valor2', p: 2, de: 'La muralla', t: 'No huyo de ti, {n}. Te estoy enseñando el camino.', c: 'Espera. ¿El Tejebruma sabe tu nombre? ¿Y… nos está ayudando?' },
  { k: 'valor3', p: 3, de: 'El campanario', t: 'Cada toque borra un nombre. Yo los recojo al vuelo. Esta noche, por fin, éramos dos.', c: 'He oído mi nombre ahí arriba. Casi me quedo sin él.' },
  { k: 'roseton', p: 3, de: 'El rosetón roto', t: 'Aquí me dibujaron, con la varita en alto. El Olvido me borró la cara, vidrio a vidrio.', c: 'Tiene tu misma postura. Y la misma varita.' },
  { k: 'toque', p: 3, de: 'El toque secreto', t: 'Cinco campanas para cinco torres. Había una más. El gancho sigue ahí.', c: '¿El gancho? Yo colgaba ahí el abrigo. Bueno, la funda.' },
  { k: 'libro', p: 3, de: 'El libro de los nombres', t: 'Mi torre guardaba la memoria de las otras cinco. Por eso el Olvido vino primero a por ella.', c: '¡Claro! Se llevó justo a la que se acordaba de todo.' },
  { k: 'valor4', p: 4, de: 'El vuelo', t: 'Me has sacado de una jaula y no me has pedido nada. Con los regalos, el Olvido no sabe negociar.', c: 'Míralo. Al tendero se le ha caído la sonrisa. Bueno, la máscara.' },
  { k: 'trueque', p: 4, de: 'El trueque', t: 'Quise recomprar mi nombre. Cada noche pagué un poco más, y cada noche pidió otro poco. Pagando no se deshace el trato.', c: 'Así hace negocios quien no tiene ninguna prisa.' },
  { k: 'faroles', p: 4, de: 'Los faroles', t: 'Debajo de estos faroles hay un circo enterrado. Allí abajo firmé el trato.', c: 'Un circo. Enterrado. Y yo con esta cera.' },
  { k: 'mascaras', p: 4, de: 'Las doce máscaras', t: 'El tendero no tiene cara. Se pone las que le venden. Es el Olvido, {n}. No le compres nada.', c: 'Y yo que le iba a preguntar por una mecha nueva…' }];
// Lo que ya se puede saber al completar cada pantalla
export const RESUMEN = { 1: 'Cuatro recuerdos y una sola voz: alguien de una sexta torre pide ayuda. El Olvido la borró, y ahora vuelve a por la escuela.', 2: 'Ahora encaja todo. El Tejebruma no roba recuerdos: los guarda. Fue una niña de la sexta torre y dio su nombre para salvar la escuela.', 3: 'La sexta torre guardaba la memoria de las otras cinco. Sin ella, todo se va borrando: los nombres, las campanas, las caras. El Olvido no ha terminado su trabajo.', 4: 'El tendero es el Olvido. Su trato se puede deshacer, pero no pagando: cuanto más le das, más pide. Solo hay una cosa que no sabe vender: un regalo.' };
export const hilosDe = (E) => HILOS.filter((h) => E[h.k]);
export const frase = (h, n) => h.t.replace('{n}', n);
// Medallas por puntos en cada prueba de acción
export const METAS = { duelo: [['Bronce', 500], ['Plata', 900], ['Oro', 1300]], carrera: [['Bronce', 900], ['Plata', 1800], ['Oro', 2800]], campanas: [['Bronce', 900], ['Plata', 1500], ['Oro', 2200]], vuelo: [['Bronce', 500], ['Plata', 900], ['Oro', 1300]] };
export const medalla = (q, p) => { const m = METAS[q].filter(([, x]) => p >= x); return m.length; };
export const multi = (racha) => Math.min(5, 1 + Math.floor(racha / 4));
