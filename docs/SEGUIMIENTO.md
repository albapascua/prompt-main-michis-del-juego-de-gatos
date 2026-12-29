# Catopia World — seguimiento del proyecto

Documento vivo. Se actualiza al cerrar cada tarea. Última revisión: 26 de diciembre de 2026.

## Decisiones tomadas (26 de diciembre de 2026)

- **Motor: se sigue en web por ahora; se pasará a Unity cuando el juego esté fino.** El núcleo de reglas se mantiene también en C# (`unity/`) para que el salto sea barato.
- **Una sola moneda para todo el juego.** Hecha en la versión web y en el núcleo de C#.

## 0. Aviso sobre el motor

La hoja de ruta dice «Motor: Unity». **El proyecto real no es de Unity.** Es un juego web hecho con three.js (JavaScript), que se ejecuta en el navegador y se empaqueta para Android con un envoltorio. No existe ningún proyecto de Unity.

Esto exige una decisión (sección 9). Todo lo demás de este documento describe lo que existe de verdad.

## 1. Estado actual del juego

Un juego 3D jugable de principio a fin en su primer capítulo:

- Una calle (Isla Central) con historia de 8 misiones, escenas, cuaderno y final de capítulo.
- Cuatro gatos jugables o acompañantes con vida propia.
- Un prototipo de tycoon: el Valle de los Ovillos.
- Interfaz con sistema de diseño propio («Noche de cristal»).
- Funciona sin conexión. Hay una primera APK de prueba para Android.

Duración aproximada del contenido actual: 20 a 30 minutos de historia más el valle.

## 2. Sistemas que ya funcionan

| Sistema | Archivos | Prueba automática |
|---|---|---|
| Movimiento, saltos, colisiones, cámara | `juego.js`, `calle.js` | `pruebas/prueba.js` |
| Gatos: modelo, pelo y animación | `michi.js`, `gatos.js` | Indirecta |
| Historia, misiones, escenas, cuaderno | `historia.js`, `juego.js` | `pruebas/prueba.js` |
| Minijuego de amasar y hornear | `horno.js` | `pruebas/prueba.js` |
| Pedidos de vecinos y monedas | `juego.js` | `pruebas/prueba.js` |
| Rescate de Miga | `juego.js` | `pruebas/prueba.js` |
| Gatos con vida propia (necesidades, afinidad, recuerdos) | `vida.js` | `pruebas/vida.js` |
| Homenaje a Carbón y Trapito | `recuerdo.js` | `pruebas/recuerdo.js` |
| Valle de los Ovillos: reglas | `valle.js` | `pruebas/valle-nucleo.js` |
| Valle de los Ovillos: escenario, HUD y tienda | `valle3d.js` | `pruebas/valle.js` |
| Guardado y carga tolerante a fallos | `historia.js`, `juego.js` | En las anteriores |
| Controles táctiles y de teclado | `juego.js` | Parcial |
| Sonido generado por código | `sonido.js` | No |
| Interfaz «Noche de cristal» | `index.html` | Capturas revisadas a mano |
| Funcionamiento sin conexión | `vendor/`, `fuentes/` | Comprobado: cero peticiones externas |
| Envoltorio de Android | `android/` | Se construye; **sin probar en un teléfono** |

## 3. Sistemas incompletos

| Sistema | Qué falta |
|---|---|
| Modo con amigos | Solo funciona dentro de Claude (depende de su servicio de salas). No vale para Android ni Steam. Sin probar con los cambios recientes. |
| Interfaz | Faltan iconos dibujados, animaciones de recompensa, mapa, ajustes, pantalla de carga y HUD de PC. |
| Android | APK de depuración. Faltan firma, formato de tienda, icono definitivo y prueba en dispositivos reales. |
| Valle | escenario de formas básicas, equilibrio sin ajustar con jugadores. |
| Controles | Sin mando. Sin ajustes de sensibilidad. |
| Regalos entre gatos | Programado; nunca se disparó en las pruebas. |

## 4. Sistemas que todavía no existen

Por fase de la hoja de ruta:

- **Fase 1:** capa de plataforma (guardado, entrada y tienda separados), ajustes gráficos, PC/Steam, idiomas.
- **Fase 2:** economía unificada, almacén único, producción con el juego cerrado, misiones de tycoon, mercado, prestigio.
- **Fase 3:** más regiones, viaje entre ellas, construcción por fases, megaproyectos.
- **Fase 4:** colección, rarezas, niveles, profesiones, equipos.
- **Fase 5:** océano, expediciones, criaturas.
- **Fase 6:** investigación, inventos, eventos, sistemas sociales propios.
- **Fase 7:** monetización, analítica, fichas de tienda, lanzamiento.

## 5. Problemas de arquitectura

1. **`juego.js` es un único archivo de más de 300 líneas muy densas** que mezcla reglas, dibujo, entrada, red e interfaz. Los sistemas nuevos (vida, valle) ya van separados; el núcleo antiguo no.
2. **Estado global plano** (`S`) pensado para la historia; no escala a un tycoon.
3. **Guardado en `localStorage`**: suficiente hoy, limitado en tamaño y sin copia en la nube.
4. ~~Dos economías que no se hablan.~~ Resuelto: moneda única.
5. **Sin capa de plataforma:** el guardado, la entrada y el sonido llaman directamente al navegador.
6. **Modelos hechos con formas básicas por código.** No hay canal para arte hecho por artistas (archivos de modelo, texturas, animaciones).
7. **El modo con amigos depende de un servicio ajeno** al juego.
8. **Sin sistema de construcción** (empaquetado, minificado, versiones).

Ninguno impide seguir; el 1, el 4 y el 5 conviene resolverlos antes de crecer.

## 6. Riesgos para Android y Steam

| Riesgo | Plataforma | Gravedad |
|---|---|---|
| Rendimiento del pelo por capas en móviles modestos | Android | Alta, sin medir |
| Nada probado en un dispositivo real | Android | Alta |
| El motor del navegador integrado varía entre teléfonos | Android | Media |
| Normas de familias de Google Play si el público incluye niños | Android | Media: limita publicidad y datos |
| No hay versión de PC ni integración con Steam | Steam | Alta: está por hacer |
| Expectativa de calidad de un juego de pago en Steam frente al arte actual | Steam | Alta |
| Sin mando ni ajustes gráficos | Steam | Media |
| Hacen falta cuentas de desarrollador (de pago) en ambas tiendas | Ambas | Trámite |

## 7. Pruebas realizadas

| Prueba | Último resultado |
|---|---|
| Historia completa (`pruebas/prueba.js`) | Pasa |
| Reglas del valle (`pruebas/valle-nucleo.js`) | 39 comprobaciones, pasa |
| Valle en el juego, móvil y escritorio (`pruebas/valle.js`) | Pasa |
| Vida de los gatos (`pruebas/vida.js`) | Pasó; no repetida tras los últimos cambios |
| Homenaje (`pruebas/recuerdo.js`) | Pasó; no repetida tras los últimos cambios |
| Mandos: soltar dedo o tecla y pérdida de foco | Pasa (prueba manual en tiempo real) |
| Revisión de código independiente del valle | 7 hallazgos, corregidos |

Todas se ejecutan en un navegador de pruebas con gráficos por software. **Ninguna en un teléfono real ni en un PC con tarjeta gráfica.**

## 8. Problemas conocidos

- Aviso de un jugador: «el gato se queda andando solo». No reproducido. Se añadió una red de seguridad en los mandos; pendiente de confirmar.
- El arreglo de Miga al entrar al valle y el de la caída de conexión no tienen prueba propia.
- Al continuar una partida guardada dentro del valle, se aparece en la calle.
- El gato no lleva mochila visible.

## 9. Decisión pendiente: el motor

| Opción | A favor | En contra |
|---|---|---|
| **A. Seguir en web (three.js)** | Todo lo hecho sirve. Ya hay APK. Se itera rápido y se prueba aquí. | Menos herramientas para arte y animación. Steam con un envoltorio de escritorio. Techo gráfico más bajo. |
| **B. Pasar a Unity** | Estándar del sector para Android y Steam. Mejor canal de arte, animación, rendimiento y servicios de tienda. | Hay que rehacer el juego. En este entorno no hay Unity: puedo escribir el código, pero **no ejecutarlo ni probarlo**. Hace falta alguien con Unity abierto. |

Recomendación: **A por ahora**, manteniendo las reglas separadas de los gráficos (como en `valle.js`) para que, si un día se pasa a Unity, el diseño y las fórmulas se trasladen sin rehacer el diseño. Si el objetivo es «Premium Stylized 3D» para Steam con un equipo de arte, B es la opción seria, y conviene decidirlo antes de construir más.

## 10. Hoja de ruta y dónde estamos

| Fase | Contenido | Estado |
|---|---|---|
| 1 | Fundamentos y arquitectura | **En curso.** Hecho: juego base, sin conexión, envoltorio Android, sistema de diseño. Falta: decisión de motor, capas, PC. |
| 2 | Tycoon, economía y automatización | Empezada con un prototipo (valle). Propuesta: `SISTEMAS-TYCOON.md`. |
| 3 | Mundo abierto, construcción y megaproyectos | Propuesta: `MEGAPROYECTOS.md`. |
| 4 | Coleccionismo y ecosistema de gatos | Vida propia hecha. Propuesta: `COLECCION-GATOS.md`. |
| 5 | Exploración, océano y aventuras | Propuesta: `OCEANO.md`. |
| 6 | Investigación, eventos y sistemas sociales | Sin diseñar. |
| 7 | Optimización, monetización y lanzamiento | Propuestas: `MONETIZACION.md`, `PLATAFORMAS.md`. |

Propuesta relacionada con varias fases: `COMERCIO.md`.

## 11. Dependencias entre sistemas

```
Decisión de motor
  └─ Capas (núcleo / vista / plataforma)
       ├─ Economía unificada + almacén único
       │    ├─ Producción con el juego cerrado
       │    ├─ Núcleo de región genérico ── Viaje entre regiones
       │    │      ├─ Megaproyectos ── Ciudad submarina
       │    │      ├─ Océano
       │    │      └─ Comercio y logística
       │    └─ Colección de gatos ── Profesiones (alimentan todo lo anterior)
       └─ PC / Steam, ajustes gráficos, mando
```

## 12. Próxima tarea recomendada

**Cerrar la Fase 1 antes de añadir contenido:**

1. Decidir el motor (sección 9).
2. Probar la APK en teléfonos reales y medir rendimiento.
3. Unificar la economía y crear el almacén único.

## 13. Plan de trabajo detallado (si se sigue en web)

| # | Tarea | Fase | Se da por hecha cuando |
|---|---|---|---|
| 1 | Prueba de la APK en 2 o 3 teléfonos; medir fotogramas | 1 | Hay cifras y lista de fallos |
| 2 | Perfiles de calidad gráfica (bajo, medio, alto) | 1 | 30 fotogramas estables en un móvil modesto |
| 3 | Capa de plataforma: guardado, entrada, sonido | 1 | El juego no llama al navegador fuera de esa capa |
| 4 | Versión de PC con envoltorio de escritorio, teclado, ratón y mando | 1 | Arranca en Windows con HUD de PC |
| 5 | Economía unificada y almacén único | 2 | El valle y la historia comparten moneda; partidas antiguas cargan |
| 6 | ~~Producción con el juego cerrado, con tope~~ **Hecho** | 2 | Resumen al volver; probado con relojes manipulados |
| 7 | Núcleo de región genérico; el valle pasa a ser una región | 2 | Las pruebas del valle siguen pasando |
| 8 | Misiones de tycoon y resto de la interfaz | 2 | Fase 2 jugable de principio a fin |
| 9 | Segunda región y viaje | 3 | — |
| 10 | Megaproyectos: núcleo y Castillo | 3 | — |

Reglas de trabajo: una fase a la vez, cada tarea probada antes de la siguiente, este documento actualizado al cerrar cada una, y nada que funciona se elimina sin permiso.

## Ritmo del valle (ajuste del 26 de diciembre de 2026)

- Cada ovillo del prado cuenta por más ovillos según el nivel de la mochila, para que llenarla cueste siempre unas 25 recogidas o menos. Antes, a partir del nivel 6 o 7 la mochila ya no se podía llenar.
- Lo que da cada mejora crece ×1,25 por nivel (precio de venta ×1,18) y lo que cuesta crece ×1,55–1,9. Es la regla habitual del género: el coste crece más deprisa que la producción.
- Medido con un robot que juega sin parar: a los 10 min lleva 15 K monedas; a la hora, unos 23 M y niveles 29/12/8/25/21/20 de un máximo de 40/12/8/60/60/60. Un jugador lento va a la mitad. Con las curvas anteriores el valle se acababa entero en 30 min.
- Falta por decidir qué pasa al llegar al máximo (renacer con ventaja, zonas nuevas). Aspiradora y Patas se acaban pronto (12 y 8 niveles).

## Encargos de diseño del 26 de diciembre de 2026 (tarde)

Entregados como documentos, **todos pendientes de aprobación** y sin nada implementado:

- `MIGRACION-UNITY.md`: auditoría de la versión web (fase A de la migración).
- `unity/Docs/BIBLIA.md`: Biblia de diseño y técnica, versión 0.1.
- `FABRICAS.md`, `DESTRUCCION.md`, `RESTAURACION.md`.

Decisiones nuevas de la dirección: Unity pasa a ser el motor definitivo y la versión web se congela como referencia; el juego es un «satisfying tycoon»; el objetivo principal es restaurar el mundo. El creador de michi queda aparcado, sin terminar ni probar, en la rama `claude/creador-michi`.

## Prototipo: el valle abandonado (rama `claude/valle-abandonado`, pendiente de decidir si entra)

- Qué hace: el valle empieza gris y enterrado bajo un millón de pelusas. Se limpia andando, los nudos se rompen a zarpazos, se reparan el almacén y el telar con ovillos, el valle florece, se levanta el refugio con fibra y vuelven tres ovejas.
- Archivos: `restaura.js` (reglas), `restaura3d.js` (lo que se ve), cambios en `valle.js`, `valle3d.js`, `juego.js`, `index.html`. Pruebas: `pruebas/restaura-nucleo.js` y `pruebas/restaura.js`.
- Partidas de antes: conservan su valle restaurado; solo les queda por levantar el refugio.
- Arreglo en `juego.js`: con una carga lenta, el primer fotograma podía traer tiempo negativo y el gato desaparecía. También ocurre en `main`.
- Sin comprobar: teléfono real, ritmo con personas, sonido escuchado por alguien. Falta pasar las reglas a C#.
- Tras probarlo el usuario («no se nota nada» y «sigue cogiendo con la mochila llena»): cada 8 celdas limpias hacen un ovillo que va a la mochila; llena, no se limpia más. Bola de lana en el lomo que crece, «+1» con sonido que sube, flechas hacia donde vaciarla. Los ovillos del prado brotan al florecer.
