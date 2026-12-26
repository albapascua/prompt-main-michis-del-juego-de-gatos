# CATOPIA WORLD — Visión consolidada y estado real

Documento de entrada al proyecto. Resume la dirección oficial, lo que existe de verdad y el orden propuesto. El detalle está en los documentos que se citan. Fecha: 26 de diciembre de 2026.

## 1. Visión general

**La gran idea.** El mundo de Catopia está destruido, abandonado y sin vida. Kira, Octavia y Esponjita llegan y empiezan una aventura para devolverle su esplendor. No se trata de conquistar ni de acumular por acumular: se trata de **recuperar un hogar para todos los animales**.

**Los cinco pilares** (dirección oficial):

1. **Restauración del mundo.** Bosques, ríos, montañas, ciudades, playas y ecosistemas.
2. **Bienestar animal.** Hogares, refugios y ecosistemas con alimento, agua, seguridad y libertad.
3. **Juego satisfactorio.** Recolección masiva, aspiración, destrucción, procesamiento, construcción y automatización, con respuesta visual y sonora en cada acción.
4. **Exploración e historia.** Qué destruyó Catopia, los cristales y el misterio del Árbol de la Vida Felina.
5. **Progresión.** Cada recurso y cada misión ayudan a recuperar el mundo y abren posibilidades.

**El mundo reacciona para siempre.** Al recuperar una zona vuelve la vegetación, regresan los animales, llegan habitantes, se levantan los edificios, arrancan las máquinas, cambian el paisaje y la luz, y se abren actividades. El jugador puede pararse a contemplar lo conseguido.

**Identidad visual.** Premium Stylized 3D: mágico, colorido y acogedor; zonas deterioradas al principio, ruinas cubiertas de vegetación y una transformación espectacular al restaurarlas. Kira, Octavia y Esponjita conservan su identidad.

**Cómo encajan los pilares en un solo ciclo:**

```
explorar una zona muerta → romper y aspirar lo que la ahoga → procesar lo recogido en fábricas
      → reconstruir hogares y refugios → vuelven los animales → se enciende un cristal → se abre la siguiente zona
```

El dinero y los recursos son el medio; la medida del éxito es **cuánto mundo vive y cuántos animales tienen hogar**.

## 2. Estado actual de desarrollo

**Hay un juego jugable, y es web**, no Unity: three.js y JavaScript, con una aplicación de prueba para Android que lo envuelve. De Unity existe solo el núcleo de reglas del valle en C#.

| Qué | Estado | Comprobado |
|---|---|---|
| Capítulo 1 de la historia en la calle del pueblo (misiones, diálogos, cuaderno, horno, final) | Jugable de principio a fin | Prueba automática completa |
| Valle de los Ovillos: recoger, mochila, aspiradora, almacén, telar, venta, 6 mejoras, carretilla | Jugable | 68 comprobaciones de reglas + prueba en el juego (móvil y escritorio emulados) |
| Moneda única, producción con el juego cerrado, misiones del valle | Jugable | Incluidas en las anteriores |
| Vida autónoma de los gatos, homenaje a Carbón y Trapito | Jugable | Probados; no repetidos tras los últimos cambios |
| Interfaz «Noche de cristal», juego sin conexión | Hecho | Capturas revisadas |
| Aplicación de Android de prueba (0.2) | Compila y está firmada | **Nunca ejecutada en un teléfono** |
| Núcleo del valle en C# | Mismas cifras que la web | 65 comprobaciones |
| Multijugador en la calle | Existe | **Sin probar con los cambios recientes** |
| Creador de michi | A medias, en la rama `claude/creador-michi` | **Sin probar** |
| Ritmo de la economía | Medido con un robot | **No probado con personas** |

**Frente a la visión nueva**, lo que hay hoy es un pueblo bonito desde el primer minuto y un valle que nace verde. No existe ningún estado «destruido», ni regiones, ni animales que no sean gatos, ni refugios.

## 3. Sistemas ya existentes

Movimiento y salto · cámara en tercera persona · entrada táctil, teclado y ratón · historia por escenas · misiones (calle y valle) · minijuego del horno · economía de moneda única · recolección por cercanía · mochila y aspiradora (como radio) · procesamiento (telar) · producción automática (carretilla) y con el juego cerrado · mejoras con costes crecientes · destrucción mínima (madejas) · gatos con vida propia · guardado local · sonidos sintetizados · interfaz y HUD.

Detalle y archivos: `MIGRACION-UNITY.md`, apartados 1 a 3.

## 4. Sistemas pendientes

Ordenados por lo que aportan a la visión:

| Sistema | Pilar | Diseño |
|---|---|---|
| Regiones, zonas y estados de restauración, con guardado por región | 1 | `RESTAURACION.md` (propuesta) |
| Animales, refugios y bienestar | 2 | **Sin diseñar** (ver §6) |
| Aspiradora visible, destructibles con dureza, obras por fases, eventos | 3 | `DESTRUCCION.md` (propuesta) |
| Inventario único, cadenas de máquinas, cintas | 3 | `FABRICAS.md` (propuesta) |
| Historia completa: qué destruyó Catopia, los siete cristales | 4 | Solo el capítulo 1 |
| Mapa, más regiones | 4 | Nombres confirmados; contenido abierto |
| Megaproyectos, colección de gatos, comercio, océano | 5 | Propuestas sin aprobar |
| Mando, ajustes, calidad gráfica por niveles, música | Técnica | Sin hacer |
| Compras, anuncios, logros, nube | Técnica | `MONETIZACION.md`, `PLATAFORMAS.md` (propuestas) |

## 5. Arquitectura recomendada

La misma para la web de hoy y para Unity mañana, porque es lo que permite pasar de una a otra sin rehacer:

- **Reglas sin motor**, comprobables solas (`Catopia.Nucleo` en C#, su gemelo en la web). Todo sistema nuevo nace aquí, con pruebas.
- **Datos aparte del código:** regiones, zonas, máquinas, misiones y animales son fichas.
- **Vistas** que solo leen las reglas y reaccionan a sus eventos.
- **Una sola cosa de cada:** una cartera, un inventario, un sistema de obras, un guardado con versión y un bloque por región.
- **Grandes cantidades como números**, con una muestra dibujada por tandas.
- **Entrada y plataformas** detrás de capas propias (táctil, teclado, mando; Android, Steam).
- **Prototipo antes que sistema grande:** cada diseño empieza por su pieza más pequeña que se pueda jugar y juzgar.

Estructura de carpetas de Unity y detalle: `MIGRACION-UNITY.md` §5–6 y `unity/Docs/BIBLIA.md` §8.

## 6. Primera región jugable y su restauración

**Isla Central**, la que ya existe. La calle y el valle de hoy pasan a ser el **estado final**; lo que se crea es su versión abandonada y el camino entre ambas. Zonas: muelle, calle del obrador, obrador y horno, plaza del Árbol, Valle de los Ovillos, camino al Bosque Bigotes. Detalle: `RESTAURACION.md` §3–4.

**Primer prototipo propuesto: una sola zona, el Valle de los Ovillos.** Es donde ya están la recolección, la aspiradora y las máquinas.

1. El valle empieza seco, gris y cubierto de enredos.
2. Aspirar y romper devuelve el color por donde pasas, para siempre.
3. Reparar el telar y el almacén por fases.
4. Al completar la zona: onda de color, hierba, luz, música.
5. **Bienestar animal, en pequeño:** al restaurar el prado se construye un primer refugio y regresa un primer animal (propuesta: unas ovejas, que encajan con la lana), con agua, comida y sitio para moverse.

Con eso se pueden juzgar los pilares 1, 2, 3 y 5 en diez minutos de juego antes de invertir en nada más.

**Bienestar animal: principios propuestos** (no hay diseño aprobado):

- Los animales **vuelven solos** cuando su hábitat está sano; no se capturan, no se compran, no se encierran.
- Cada refugio muestra cuatro necesidades: alimento, agua, seguridad y espacio. Si están cubiertas, el animal se queda y la zona gana vida.
- **Nunca hay castigo ni sufrimiento** por no jugar: un animal desatendido se marcha un rato y regresa, no enferma ni muere.
- Los animales no son mano de obra ni mercancía. Los que trabajan en las fábricas son gatos y máquinas.
- La destrucción es de trastos, enredos y contaminación; nunca de nada vivo ni habitado.

## 7. Orden de implementación

Cada paso es pequeño, se prueba y espera aprobación antes del siguiente.

| Paso | Qué | Se comprueba con |
|---|---|---|
| 0 | Decisiones de §9 | — |
| 1 | Reglas de regiones, zonas y tareas de restauración, con guardado | Pruebas automáticas |
| 2 | Prototipo del valle abandonado → vivo (una zona) | Jugarlo; capturas antes y después |
| 3 | Aspiradora visible y destructibles con dureza en esa zona | Pruebas + jugarlo |
| 4 | Primer refugio y primer animal | Pruebas + jugarlo |
| 5 | Momento de «zona completada» y Árbol como marcador | Jugarlo |
| 6 | Resto de zonas de Isla Central y guion nuevo del capítulo 1 | Prueba de historia completa |
| 7 | Inventario único y primera cadena de fábrica | Pruebas |
| 8 | Segunda región | — |

**Dónde se hace cada paso** depende de la decisión sobre Unity. El paso 1 se puede hacer ya en C# sin abrir Unity. Los pasos visuales (2 a 5) se pueden hacer **hoy** en la versión web, que es donde está el juego, o esperar a que el proyecto de Unity tenga personajes y escenario (fases B a E de la migración, varios meses).

## 8. Riesgos técnicos

1. **No hay recursos en archivos:** gatos, escenarios, animaciones y sonidos son código. Llevarlos a Unity es extraer o reescribir (`MIGRACION-UNITY.md`).
2. **Unity no se puede ejecutar en el entorno donde trabaja la IA.** Lo visual de Unity queda sin comprobar hasta abrirlo en un ordenador.
3. **Cada sitio hay que hacerlo dos veces** (abandonado y vivo): el mayor coste de arte.
4. **Rendimiento en móvil** del pelo por capas, del terreno que cambia y de los efectos: sin medir en teléfonos reales.
5. **Alcance.** Hay nueve documentos de sistemas grandes. Sin un prototipo que valide el ciclo central, el riesgo es construir mucho y que no dé gusto jugarlo.
6. **Dos bases a la vez** si se sigue en web mientras se migra: cada cosa se haría dos veces.
7. **La historia cambia de arranque** (de pueblo dormido a mundo abandonado): reescritura del capítulo 1, conservando el homenaje.
8. **Sonido:** una identidad sonora de este nivel y la música no salen de sonidos sintetizados; hace falta producción de audio.
9. **Sin probar todavía:** teléfono real, multijugador, ritmo con jugadores.

## 9. Decisiones que desbloquean el trabajo

1. **Dónde se construye el prototipo de restauración:** en la web ahora (se juega en días) o en Unity (después de migrar personajes y escenario). Recomendación: prototipo en web para validar la idea, reglas en C# a la vez, y Unity cuando haya quien lo abra.
2. **Quién abre Unity** y en qué ordenador.
3. **Protagonistas.** La dirección dice que llegan Kira, Octavia y Esponjita. ¿Se descarta entonces el michi personalizado, o es un cuarto personaje que las acompaña?
4. **Tono del mundo destruido:** abandonado, descolorido y cubierto de vegetación, no arrasado.
5. **Primer animal que regresa** y principios de bienestar de §6.
6. Aprobación de la auditoría de migración (fase A).
