# Catopia World

Juego de gatos en 3D para navegador (three.js, sin paso de compilación). Primera parte de la historia: **Isla Central y el misterio del Árbol de la Vida Felina**.

Llegas con Kira, Octavia y Esponjita a una calle abandonada junto a un árbol enorme y marchito. Amasas su raíz, sigues huellas antiguas, horneas bocados, los repartes por los tejados, te ganas a una gatita callejera y despiertas el primer cristal.

## Archivos

| Archivo | Qué hace |
|---|---|
| `index.html` | Página, estilos e interfaz. Carga three.js 0.160 desde jsdelivr. |
| `juego.js` | El juego: estado, misiones, acciones, física, cámara, multijugador y bucle. |
| `historia.js` | Textos del guion, huellas, planos de cámara, escenas habladas, cuaderno y partida guardada. |
| `arbol.js` | El Árbol de la Vida: tronco, copa que reverdece, siete cristales, raíces y mensaje del muro. |
| `calle.js` | El escenario: casas, obrador, callejón, farolas, flores, fuente y tablón. |
| `gatos.js` | Los tres protagonistas (forma, pelo, animación). Lo genera un script aparte: no editar a mano. |
| `michi.js` | Creador de gatos por opciones; de aquí salen Candil, Flora y Miga. |
| `horno.js` | Minijuego de la hornada. |
| `piezas.js` | Formas y materiales compartidos. |
| `sonido.js` | Sonidos sintetizados con WebAudio. |

## Jugar en local

Sirve la carpeta con cualquier servidor estático, por ejemplo `npx serve .`, y abre la dirección que indique.

El modo «Con amigos» usa la sala de los artifacts de Claude (`claude.use('room')`); fuera de ahí el botón avisa de que no se puede conectar. La partida se guarda en `localStorage`, es decir, solo en ese navegador.

## Prueba automática

`pruebas/prueba.js` juega una partida completa con Playwright y guarda capturas en `pruebas/capturas/`.

```
npm install --no-save three@0.160.0 playwright
node pruebas/prueba.js          # escritorio
node pruebas/prueba.js movil    # tamaño de móvil
```

La prueba da por hechos el minijuego del horno, las entregas y los pasos de Miga; no los juega a mano. Tampoco cubre el modo «Con amigos».

## Estado

Hecha la Fase 1 (misiones 1 a 8 de Isla Central). Pendiente: el resto de regiones, construcción, materiales, gatos trabajadores y colección.

## Gatos con vida propia (`vida.js`)

Kira, Octavia, Esponjita y Miga deciden solos qué hacer según cinco necesidades (sueño, hambre, juego, curiosidad y mimos) y su carácter. Juegan al pilla-pilla, duermen juntos, hacen carreras, se enfadan si les das un zarpazo y recuerdan tus mimos. El cariño y los recuerdos se guardan con la partida y se ven en el cuaderno.

Prueba: `node pruebas/vida.js` simula ocho minutos de calle y comprueba variedad de actividades, límites del mapa, relaciones y guardado.

## Homenaje (`recuerdo.js`)

Trapito duerme en la rama más baja del Árbol desde que despierta el primer cristal, y Carbón se deja ver en los tejados cuando se encienden las farolas. Cada uno tiene su escena y su página en el cuaderno. Prueba: `node pruebas/recuerdo.js`.

## Sin conexión y licencias

El juego no pide nada a internet: three.js está en `vendor/` (licencia MIT, ver `vendor/three-LICENSE.txt`) y las fuentes Unbounded, Manrope y Grandstander en `fuentes/` (SIL Open Font License). Es el primer paso para empaquetarlo en Android y PC; el plan está en `docs/PLATAFORMAS.md`.

La interfaz sigue el sistema de diseño «Noche de cristal»: sus colores, radios y fuentes son las variables del bloque final de estilos de `index.html`.

## Valle de los Ovillos (`valle.js` y `valle3d.js`)

Primer prototipo del modo tycoon. Se entra por el arco del final de la calle. Dentro: recoger ovillos (la mochila tiene tope), reventar madejas gigantes a zarpazos, descargar en el almacén, el telar convierte 2 ovillos en 1 fibra mágica, la fibra se vende en el puesto y con las monedas se compran seis mejoras en la tienda (mochila, aspiradora, patas, telar, mercado y la carretilla, que recoge sola).

- `valle.js` son las reglas y la economía, sin three.js ni DOM. Prueba: `node pruebas/valle-nucleo.js`.
- `valle3d.js` es el escenario, el HUD y la tienda. Prueba dentro del juego: `node pruebas/valle.js`.
- Hay una sola moneda en todo el juego: lo que se gana en el valle sirve en la calle y al revés. El progreso del valle se guarda en la misma partida (`valle`); las partidas antiguas cargan bien y, si traían monedas del valle aparte, se suman a la moneda única.
- Con el juego cerrado o en segundo plano, la carretilla y el telar siguen trabajando: al volver se suma lo hecho (entre 1 minuto y un máximo de 2 horas) y se enseña un resumen. No vende solo.
- Misiones en cadena (doce, y después sin fin), sin plazo ni castigo: se cobran tocando la ficha del HUD.
- Con amigos no se puede entrar todavía.

## Android (`android/`)

Envoltorio mínimo: una pantalla con un WebView que carga el juego desde los archivos de la propia aplicación, sin red y sin dependencias. El juego se copia desde la raíz al construir, no hay dos copias.

Construir una APK de prueba (hace falta el SDK de Android, con `ANDROID_HOME` apuntando a él, y Java 17 o superior):

    cd android && gradle assembleDebug

Sale en `android/app/build/outputs/apk/debug/app-debug.apk`. Es una compilación de depuración: sirve para instalarla a mano en un teléfono, no para Google Play. Para la tienda faltan la firma propia, el formato AAB, el icono definitivo y la ficha.
