# Valdebruma, las seis pantallas

`Valdebruma.html` es el juego completo en un solo archivo. Es para móvil y funciona sin conexión. En ordenador se puede ver, con un aviso.

## Reproducir
- `npm install`
- `node scripts/01_modelos.mjs <carpeta Assets de KayKit>`: solo si cambian los modelos (el resultado ya está en `recursos/modelos.json`).
- `node scripts/01b_manos.mjs`: solo si cambia la pose de las manos.
- `node scripts/02_construye.mjs`: genera `Valdebruma.html`.
- `node scripts/03_prueba.mjs logica`, `partida` (pantalla 1), `portal` (pantalla 2), `catedral` (pantalla 3) y `mercadal` (pantalla 4) `circo` (pantalla 5) y `calahorra` (pantalla 6 y final). Con `dif` al final, las tres últimas miden la dificultad de su prueba de acción. Todas menos `logica` necesitan Playwright (variable `PLAYWRIGHT` con su ruta). `cortes` comprueba que cerrar el juego en mal momento no deja la partida atascada.

## Publicar
- `node scripts/04_web.mjs` copia el juego a `web/` con icono, manifiesto y uso sin conexión (`iconos` al final los vuelve a dibujar).
- Netlify sirve la carpeta `web/` (`netlify.toml`), sin construir nada. Cada cambio subido a `main` actualiza la web.
- La partida se guarda en cada móvil, no en internet.
- Dirección: https://valdebruma-w8dd.netlify.app. El plan gratuito de Netlify añade una insignia abajo a la derecha; si aparece, los controles suben para no quedar debajo (clase `insignia` en `src/estilo.css`).

## Licencias
- Modelos 3D: KayKit Dungeon Remastered 1.0, de Kay Lousberg. CC0. https://github.com/KayKit-Game-Assets/KayKit-Dungeon-Remastered-1.0
- Manos: malla `generic-hand` de WebXR Input Profiles 1.0.20 (npm `@webxr-input-profiles/assets`). MIT, © 2019 Amazon. Pose, uñas y sombreado: `scripts/01b_manos.mjs`.
- Motor 3D: three.js 0.180.0. MIT.
- Tipografías: Grenze Gotisch y Alegreya Sans. SIL Open Font License 1.1.
- Torres (nombres, animales, colores, lemas y emblemas): propias, en `src/torres.js`.
- Personajes, hechizos, runas, sonidos, mapa y textos: hechos para este juego. El retrato del personaje es un dibujo propio (`src/avatar.js`). No se usan nombres ni elementos de Harry Potter.

## Lugares reales y ficción
La Ciudadela, el Portal de Francia y la catedral (Pamplona), y el Paseo del Mercadal, el circo romano y la catedral (Calahorra) son lugares reales. El mapa es un dibujo propio, sin escala. La escuela y su historia son ficción.
El Portal de Francia real tiene un puente levadizo que se baja cada 5 de enero. La plaza, las gárgolas, la forma de la muralla y las torres del fondo son una recreación libre.
De la catedral de Pamplona se toman tres datos reales: el claustro gótico (siglos XIII y XIV), las dos torres de la fachada y la campana María, fundida en 1584 ([Cátedra de Patrimonio, Universidad de Navarra](https://www.unav.edu/web/catedra-patrimonio/itinerarios-visitas/catedral-pamplona/las-torres)). La planta, la puerta, el rosetón, las campanillas y el libro son inventados. La fachada real es neoclásica; aquí es gótica.

Del Mercadal de Calahorra se toma un dato real: el paseo está sobre el antiguo circo romano ([NueveCuatroUno, 14-3-2026](https://nuevecuatrouno.com/2026/03/14/calahorra-antiguo-circo-romano-calle-paletillas/); consultado solo a través del resumen del buscador). El mercado nocturno, los puestos, las fachadas, el arco y el tendero son inventados.

Del circo romano se toman dos datos reales: que estuvo donde hoy está el paseo y que se conserva un canal de desagüe ([Ayuntamiento de Calahorra, material didáctico](https://calahorra.es/wp-content/uploads/3.Historia-Antigua-Ninos-Calahorra.pdf); consultado solo a través del resumen del buscador). La arena, las gradas, la tribuna, el mosaico y la Puerta del Triunfo son inventados: del circo real quedan pocos restos. Que el canal llegue a la catedral también es ficción.

De la catedral de Calahorra se toma un dato real: está en el Arrabal, junto al río Cidacos y fuera del antiguo recinto amurallado ([Ayuntamiento de Calahorra, ficha de la catedral](https://calahorra.es/wp-content/uploads/2021/11/FICHA-DE-LA-CATEDRAL.pdf); consultado solo a través del resumen del buscador). La fachada se inspira en que la real es del siglo XVIII, entre barroca y neoclásica ([Guía Repsol](https://www.guiarepsol.com/es/fichas/monumento/catedral-de-santa-maria-76716/), también por el resumen), pero está dibujada sin copiarla. La plaza, las runas, las campanas y la sexta torre son inventadas.

## Tutorial
Sale en la primera partida, después de elegir torre. Se aprende haciendo: mirar, andar, dibujar una línea y un círculo; después, tres avisos. Se puede saltar y repetir desde el grimorio. Los pasos están en `src/tutorial.js`.

## Historia y repetición
Los veinticuatro hilos de memoria, las medallas y los puntos de cada una están en `src/historia.js`. No hay premios al azar, rachas diarias, avisos ni límites de tiempo para volver.

## Hechizos como llaves
Centella enciende y rompe, Égida protege y aparta la bruma, Escarcha duerme el agua y la piedra. Los obstáculos y los cerrojos están en `VELOS` (`src/main.js`) y su aspecto en `src/velos.js`. La escalera del campanario pide dos hechizos seguidos: Escarcha y después Centella. La jaula del Tejebruma, otros dos: Égida y después Centella. La tribuna del Olvido, los tres: Escarcha, Égida y Centella. Las campanas de Calahorra piden los mismos tres, y la última puerta, Escarcha, Centella y Égida.

## Dificultad del campanario (pantalla 3)
Las rondas están en `RONDAS` (`src/logica.js`). Cada caída ralentiza la prueba un 8 %, hasta tres veces. La prueba `catedral` comprueba que sin hacer nada se pierde y que con un gesto cada 0,65 s se gana.

## Dificultad del vuelo (pantalla 4)
Los vuelos están en `VUELOS` (`src/logica.js`). Cada caída lo ralentiza un 8 %, hasta tres veces. Medido con un jugador automático, 12 intentos por vuelo: con un gesto cada 0,65 s gana los 36; con uno cada 0,9 s y un 15 % de despistes, también los 36; con uno cada 1,1 s y un 15 % de despistes, 11, 6 y 7 de 12 al primer intento.

## Dificultad del combate con el Olvido (pantalla 5)
Los asaltos están en `CARAS` (`src/logica.js`). Cada caída lo ralentiza un 8 %, hasta tres veces, y un signo equivocado bloquea la varita un segundo. Medido con un jugador automático que recuerda siempre los signos, 12 intentos por asalto: con un gesto cada 1,1 s o cada 1,4 s, y un 15 % o un 20 % de despistes, gana todos; con uno cada 1,8 s y un 10 % de despistes, 11, 10 y 8 de 12. Lanzando signos al azar cada 0,5 s gana 12, 2 y 8 de 12.

## La pantalla 6
Las nueve runas son las del muro de la pantalla 1, en el mismo orden: `NOMBRE` en `src/logica.js`. Cada enigma aclara dos letras (`ACLARA`) y las tres últimas se deducen con dos pistas.

El toque del alba usa el reloj del juego y no el del sonido, así que se puede jugar sin oír nada. Las melodías son propias y están escritas en `ALBAS`. Medido con un jugador automático, 5 vidas y 12 intentos por toque: con un desvío típico de 0,15 s y un 10 % de signos perdidos gana todos; con 0,2 s, 10, 12 y 10 de 12; pulsando al azar, ninguno.
