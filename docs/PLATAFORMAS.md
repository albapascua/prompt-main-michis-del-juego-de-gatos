# Catopia World en Android y Steam: auditoría y plan

Estado: propuesta, pendiente de aprobación. No se ha cambiado la arquitectura.

## 1. Estado actual del proyecto

- **No es un proyecto Unity.** Es un juego web: three.js r160, JavaScript sin empaquetar, diez archivos (`juego.js`, `vida.js`, `historia.js`, `arbol.js`, `calle.js`, `gatos.js`, `michi.js`, `horno.js`, `piezas.js`, `sonido.js`) y un `index.html` con toda la interfaz en HTML y CSS.
- Hoy se juega dentro de un artefacto de Claude. No existe compilación Android ni de PC.
- Lo que ya funciona: historia de Isla Central (8 misiones), escenas, cuaderno, minijuego del horno, gatos autónomos, guardado local, interfaz artesanal.
- Entrada: teclado, mando y táctil ya conviven, pero mezclados dentro de `juego.js`.
- Guardado: `localStorage`, una clave, con versión (`v:1`).
- Estado del juego: un objeto plano `S` y una función `hecho()` que valida cada cambio. Es una buena base para separar lógica y presentación.
- Carga medida en la prueba automática: unos 320 dibujados y 1,1 millones de triángulos por fotograma con el pelo al máximo. Es alto para móviles modestos.

## 2. Compatibilidad

| Asunto | Android | PC (Steam) |
| --- | --- | --- |
| Motor | Funciona en WebView (WebGL) | Funciona en Chromium |
| Empaquetado | Falta: Capacitor (contenedor nativo con WebView) | Falta: Electron |
| Controles | Táctil hecho | Teclado y mando hechos; faltan ratón para la cámara y teclas configurables |
| Interfaz | Hecha para móvil | Se ve, pero es la móvil ampliada |
| Dependencias | three.js y fuentes vienen de internet: hay que incluirlas en el paquete | Igual |
| Modo con amigos | Usa una función propia de los artefactos de Claude: fuera no existe | Igual |
| Guardado | `localStorage` del WebView (se pierde al borrar datos) | `localStorage` de Electron; falta archivo en disco |

## 3. Decisión de base: seguir en web o pasar a Unity

- **Seguir en web (recomendado).** Una sola base de código, Capacitor para Android y Electron para Steam. Conserva todo lo hecho y cumple «no rehacer el proyecto».
- **Pasar a Unity.** Es rehacer el juego entero: modelos de los gatos, pelo, calle, historia e interfaz. Solo compensa si el rendimiento en Android resulta insalvable tras optimizar.

Esta decisión es tuya y condiciona todo lo demás.

## 4. Cambios necesarios (si se sigue en web)

1. **Capas.** Partir `juego.js` en: núcleo (estado `S`, `hecho()`, economía, inventario, misiones; sin DOM ni three.js), presentación 3D, interfaz, entrada y plataforma.
2. **Capa de entrada.** Acciones abstractas (`mover`, `actuar`, `saltar`, `zarpa`, `miau`, `menu`). Tres orígenes: táctil, teclado y ratón, mando. Mapa de teclas guardado en ajustes.
3. **Capa de plataforma.** Una interfaz única (`guardar`, `cargar`, `logro`, `estadistica`, `comprar`, `anuncio`, `calidadInicial`) con tres implementaciones: web, Android y Steam. El núcleo no sabe en cuál corre.
4. **Dos HUD.** Mismo sistema de diseño, dos disposiciones: móvil (pulgares, botones grandes) y PC (barra inferior de acciones con tecla visible, paneles laterales, tooltips, navegación con mando).
5. **Calidad gráfica.** Perfiles bajo, medio, alto y ultra: capas de pelo, sombras, resolución interna, partículas. Android arranca en bajo o medio con resolución adaptativa; PC añade resolución, pantalla completa y límite de fotogramas.
6. **Guardado.** Formato único con versión y migraciones. Android: archivo en almacenamiento de la app. Steam: archivo en disco dentro de la carpeta que sincroniza Steam Cloud.
7. **Empaquetado.** Incluir three.js y fuentes en local, y añadir un paso de construcción.
8. **Modo con amigos.** Queda solo en la versión web hasta decidir un servicio de red propio.

## 5. Steam

Preparar, sin integrar todavía: logros y estadísticas a través de la capa de plataforma, Steam Cloud por archivo, Steam Input para mandos, ajustes de pantalla y paquetes de distribución. Requiere cuenta de Steamworks (cuota de alta por juego) y revisar la versión de la biblioteca que conecte Electron con Steamworks antes de elegirla. No he comprobado versiones ni requisitos actuales.

## 6. Sincronización entre Android y Steam

Steam Cloud y las partidas guardadas de Google Play no se hablan entre sí. Para partida compartida hace falta un servicio propio o de terceros con cuenta de jugador, más una regla para conflictos (por ejemplo, gana la partida con más progreso, preguntando al jugador). Queda sin implementar hasta fijar requisitos; el formato de guardado único lo deja preparado.

## 7. Riesgos técnicos

- **Rendimiento en Android de gama baja.** Es el mayor. El pelo por capas y los dibujados actuales son caros. Hay que medir en teléfonos reales pronto.
- **WebView.** Su versión depende del teléfono; puede haber diferencias de WebGL y de audio.
- **Tamaño y memoria en PC.** Electron añade unos 100 MB o más al paquete.
- **Partir `juego.js`.** Es el archivo más grande y delicado; hay que hacerlo con las pruebas automáticas pasando en cada paso.
- **Compras y anuncios en WebView.** Dependen de complementos nativos; ver `MONETIZACION.md`.
- **Recolección masiva.** Debe diseñarse con contadores agregados e instancias, no con un objeto por unidad.

## 8. Plan por fases

1. **Base común.** Separar núcleo, entrada y plataforma sin cambiar el comportamiento; incluir dependencias en local; pruebas en verde.
2. **Prototipo Android.** Contenedor Capacitor, perfiles de calidad y medición en dos o tres teléfonos reales. Aquí se confirma o se descarta seguir en web.
3. **Prototipo PC.** Electron, ratón, teclas configurables, HUD de PC y ajustes gráficos.
4. **Guardado definitivo.** Archivo con migraciones en ambas plataformas.
5. **Steam.** Steamworks: logros, estadísticas, nube, Steam Input y paquete.
6. **Sincronización entre plataformas.** Solo tras definir requisitos y servicio.
