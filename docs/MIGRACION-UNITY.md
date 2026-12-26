# Migración a Unity — Fase A: auditoría de la versión web

Estado: **auditoría entregada, pendiente de aprobación**. No se ha programado nada del juego en Unity ni se ha tocado la versión web para escribir este documento.

Versión auditada: la de la rama `main` (la misma que lleva la APK `CatopiaWorld-prueba-0.2`).

## 0. Lo más importante, en cinco líneas

1. **El juego no tiene archivos de modelos, texturas, animaciones ni sonidos.** Todo se fabrica con código cada vez que arranca: los gatos se esculpen con fórmulas, el pelo es un sombreador propio, las animaciones son cálculos y los sonidos se sintetizan. No hay nada que «importar» a Unity tal cual.
2. Por eso la migración no es un traslado de archivos: hay que **extraer** (convertir a archivos lo que hoy se genera) o **volver a escribir** en C#. Es el mayor riesgo y el mayor coste.
3. **Las reglas del Valle de los Ovillos ya están en C#** (`unity/Assets/Catopia/Nucleo`), con 65 comprobaciones que dan las mismas cifras que la web. Es lo único ya migrado y probado.
4. **Aquí no se puede ejecutar Unity.** Desde este entorno puedo escribir y probar C# que no dependa del motor, y preparar archivos. Abrir el proyecto, ver escenas, compilar para Android o Steam y probarlo tiene que hacerse en un ordenador con Unity instalado.
5. Kira, Octavia y Esponjita existen hoy como gatos hechos por código a partir de sus fotos. Su aspecto en Unity debe salir de **extraer esos mismos modelos**, no de rehacerlos a ojo.

## 1. Arquitectura actual

- Página web única (`index.html`) con three.js r160 incluido en local (`vendor/`), tipografías locales (`fuentes/`) y trece archivos de JavaScript sin empaquetador ni dependencias.
- Envoltorio de Android (`android/`): una aplicación mínima que muestra la página dentro de un WebView. Sin bibliotecas.
- Patrón que se sigue en lo nuevo: **reglas puras** (sin gráficos, comprobables solas) + **vista** aparte + **bloque propio en la partida guardada**. El valle lo cumple; la calle y la historia, que son anteriores, mezclan reglas y vista en `juego.js`.

| Archivo | Líneas | Qué contiene |
|---|---|---|
| `juego.js` | 322 | Bucle principal, estado de la historia, entrada, cámara, física simple, menú, multijugador, HUD |
| `gatos.js` | 299 | Modelo de gato: esculpido, pintura del pelo, sombreador de pelo, ojos, animación. Fichas de Kira, Octavia y Esponjita |
| `michi.js` | 53 | Fabricante de gatos a partir de opciones (pelo, dibujo, ojos, orejas, cuerpo, ropa). Lo usan Miga y los vecinos |
| `calle.js` | 87 | Escenario de la calle: casas, tejados, obrador, muebles |
| `piezas.js` | 19 | Utilidades para construir formas |
| `arbol.js` | 55 | Árbol de la Vida Felina y sus cristales |
| `horno.js` | 46 | Minijuego del horno |
| `historia.js` | 115 | Guion, planos de cámara, cuaderno, guardado |
| `recuerdo.js` | 55 | Homenaje a Carbón y Trapito |
| `vida.js` | 114 | Vida autónoma de los gatos (necesidades, rutinas) |
| `valle.js` | 146 | Reglas del Valle de los Ovillos (sin gráficos) |
| `valle3d.js` | 142 | Vista y HUD del valle |
| `sonido.js` | 29 | Sonidos sintetizados |

## 2. Inventario de recursos

Ningún recurso es un archivo; se indica de dónde sale cada uno.

### Personajes

| Personaje | Origen | Notas |
|---|---|---|
| Kira, Octavia, Esponjita | `gatos.js`: ficha de proporciones + función de pintura propia por gata, hechas a partir de sus fotos | Identidad visual a conservar. Carácter escrito en el juego: provisional |
| Miga (gatita), Candil y Flora (vecinos) | `michi.js` a partir de una lista de opciones | |
| Carbón y Trapito | `recuerdo.js`, modelos propios | Homenaje; no se toca sin permiso |
| Gato del jugador | Hoy se elige una de las tres. Hay un creador de michi a medias en la rama `claude/creador-michi` | Decisión de diseño abierta, ver §8 |

Cada gato: cuerpo, cabeza, orejas, patas, cola y pies esculpidos con funciones de distancia; color por vértice; pelo por capas (entre 3 y 10 capas según el dispositivo); ojos dibujados en lienzo (abierto, entornado, enfadado, cerrado); boca, bigotes y complementos (cascabel, pañuelo, pajarita, flor).

### Animaciones

No hay clips. `GatoVisto.anima` calcula cada fotograma: andar, correr, saltar, sentarse, dormir, zarpazo, maullar, parpadeo, orejas, cola, comer, mimo, aturdido. No hay esqueleto: se mueven grupos de piezas.

### Escenarios

- Calle del pueblo con obrador, casas, tejados transitables, horno, camita, cuencos, tablón (`calle.js`).
- Árbol de la Vida con siete huecos de cristal (`arbol.js`).
- Valle de los Ovillos: prado, colinas, valla, almacén, telar, tienda, puesto de venta, arcos, carretilla (`valle3d.js`).

### Objetos, máquinas y edificios

Ovillos (64 en el prado, dibujados en una sola tanda), ovillos sueltos, madejas gigantes, almacén, telar con rueda, carretilla, puesto de venta, tienda; bocados y sabores del horno; cristales; huellas.

### Materiales y texturas

Materiales estándar de three.js con color por vértice, un sombreador de pelo propio, y texturas pintadas en lienzo en el momento (ojos, etiquetas, brillo de sombras). Ninguna imagen en disco.

### Interfaz e iconos

HTML y CSS. Sistema visual «Noche de cristal» (aprobado): variables de color, tipografías Unbounded (títulos) y Manrope (texto). Iconos hechos con CSS o SVG en línea. HUD de la calle, HUD del valle, tienda, misiones, cuaderno, diálogos, menú, resumen «Mientras no estabas».

### Sonido y música

Diecisiete efectos sintetizados con la API de audio del navegador (maullidos, ronroneo, golpes, premio…). **No hay música.**

## 3. Sistemas existentes

| Sistema | Dónde | Estado | Pruebas |
|---|---|---|---|
| Movimiento y salto | `juego.js` | Funciona | Indirectas |
| Cámara en tercera persona | `juego.js` | Funciona; planos fijos en escenas | Indirectas |
| Entrada (teclado, ratón, táctil con palo virtual) | `juego.js` | Funciona; sin mando | Táctil probado en emulación, no en teléfono |
| Historia, fase 1 (misiones de la calle, diálogos, cuaderno) | `historia.js`, `juego.js` | Completa | Automática, de principio a fin |
| Horno (minijuego) | `horno.js` | Funciona | Dentro de la prueba de historia |
| Vida autónoma de gatos | `vida.js` | Funciona | Automática (no repetida tras los últimos cambios) |
| Homenaje | `recuerdo.js` | Completo | Automática (no repetida tras los últimos cambios) |
| Economía: moneda única | `juego.js`, `valle.js` | Funciona | Automática |
| Recolección, mochila, aspiradora | `valle.js` | Funciona | 68 comprobaciones |
| Procesamiento (telar), almacén | `valle.js` | Funciona | Incluidas |
| Carretilla y producción automática | `valle.js` | Funciona | Incluidas |
| Producción con el juego cerrado (máx. 2 h) | `valle.js` | Funciona | Incluidas; no probada en teléfono |
| Venta, mejoras (6) y progresión | `valle.js` | Funciona; ritmo medido con robot, no con personas | Incluidas |
| Misiones del valle (12 + sin fin) | `valle.js` | Funciona | Incluidas |
| Guardado | `historia.js` (almacenamiento local del navegador) | Funciona; un solo hueco, sin nube | Automática |
| Multijugador en la calle | `juego.js` | Existe; **sin probar con los cambios recientes** | Ninguna reciente |
| Inventario general | — | **No existe**: solo mochila, almacén y fibra del valle | — |
| Construcción | — | **No existe** | — |
| Ajustes, mapa, pantalla de carga con arte, música | — | **No existen** | — |

## 4. Qué se reutiliza y qué hay que rehacer

**Se reutiliza casi tal cual**
- Reglas del valle: ya están en C# y probadas.
- Todas las cifras de equilibrio, textos de misiones y guion: son datos.
- Sistema visual de la interfaz (colores, tipografías, medidas): se traslada como tema de Unity.
- Las pruebas: sirven de contrato para comprobar que Unity se comporta igual.
- El diseño de la partida guardada.

**Necesita adaptación (extraer y retocar)**
- **Modelos de gatos y escenarios:** se pueden exportar desde la versión web a archivos glTF con el exportador de three.js, de modo que la forma y el color exactos de Kira, Octavia y Esponjita lleguen a Unity sin rehacerlos. Hay que comprobar qué sobrevive a la exportación (el color por vértice sí; el pelo no).
- **Sonidos:** se pueden grabar a archivos de audio desde la versión web.
- **Tipografías:** los archivos sirven; hay que revisar su licencia para distribución en aplicación.

**Hay que reconstruir en Unity**
- **Pelo:** el sombreador por capas hay que reescribirlo para Unity (URP). Es la pieza que más pesa en la identidad visual.
- **Animaciones:** o se porta el cálculo a C# (mismo aspecto, sin esqueleto), o se les pone esqueleto y se animan de nuevo (más estándar, más trabajo, permite más adelante mezclar animaciones). Decisión abierta.
- **Ojos y expresiones:** hoy son lienzos pintados; en Unity serán texturas o un sombreador.
- Movimiento, cámara, entrada (con mando), física.
- Toda la interfaz (de HTML a la interfaz de Unity).
- Historia, horno, vida autónoma, homenaje: su lógica está mezclada con la vista y hay que separarla al portarla.
- Guardado (a archivos, con versión y copia de seguridad) y multijugador (desde cero, más adelante).

## 5. Arquitectura técnica recomendada

- **Unity 6 LTS con URP**, un solo proyecto para Android y Steam.
- **Núcleo de reglas sin motor** (ensamblado `Catopia.Nucleo`, ya empezado): economía, valle, misiones, producción, guardado. Se prueba sin abrir Unity. Todo sistema futuro (megaproyectos, comercio, océano, colección) entra aquí primero.
- **Datos en ScriptableObjects** para lo que ajusta diseño: mejoras, misiones, regiones, gatos.
- **Capa de entrada propia** sobre el Input System de Unity: la lógica pide «moverse», «acción», «zarpazo»; debajo hay táctil, teclado y ratón, o mando.
- **Vistas** que solo leen el núcleo y reaccionan a sus eventos (ya funciona así en el valle).
- **Interfaz** con un tema único y dos disposiciones (móvil y PC).
- **Guardado** con versión, migraciones, copia de seguridad y una interfaz de almacenamiento, para añadir nube o Steam Cloud sin rehacerlo.
- **Plataformas** detrás de interfaces (logros, compras, nube), vacías al principio.
- **Calidad gráfica por niveles** (capas de pelo, sombras, distancia de dibujado).
- Una sola cartera de monedas (`Cartera`, ya existe). Sin sistemas duplicados.

## 6. Estructura del proyecto Unity

Se respeta la estructura pedida, con el código agrupado por responsabilidad:

```
Assets/
  Art/            (arte original editable)
  Characters/     (Kira, Octavia, Esponjita, Miga, vecinos, Carbón, Trapito, michi del jugador)
  Environments/   (Calle, Arbol, ValleOvillos)
  Animations/
  Materials/      (incluye el pelo)
  Textures/
  Audio/
  Prefabs/
  Scenes/         (Arranque, Menu, Calle, ValleOvillos)
  Scripts/
    Nucleo/       (reglas sin motor: el actual Catopia.Nucleo se muda aquí)
    Entrada/
    Personajes/
    Camara/
    Produccion/
    Construccion/
    Guardado/
    Plataformas/
  UI/
  Systems/        (arranque, servicios, calidad gráfica)
  Data/           (ScriptableObjects)
  Resources/      (solo lo imprescindible)
  Tests/          (pruebas del núcleo y de escena)
Docs/             (Biblia y documentación de cada sistema)
```

## 7. Plan de migración

| Fase | Qué se hace | Cómo se comprueba | Dónde se puede hacer |
|---|---|---|---|
| A. Auditoría | Este documento | Tu aprobación | Aquí |
| B. Inventario y extracción | Exportar gatos y escenarios a glTF, grabar sonidos, pasar guion y cifras a datos | Comparar capturas web / modelo exportado | Aquí |
| C. Arquitectura | Proyecto Unity, carpetas, ensamblados, capa de entrada, pruebas automáticas | El proyecto abre y las pruebas pasan | Parte aquí; abrirlo, en tu ordenador |
| D. Personajes y escenarios | Importar modelos, sombreador de pelo, ojos, iluminación | Comparación lado a lado con la web | Ordenador con Unity |
| E. Movimiento, cámara, animación | Control, cámara, animaciones | Jugar en PC y en un teléfono | Ordenador con Unity |
| F. Economía y recolección | Conectar el núcleo del valle a la escena | Mismas cifras que la web | Núcleo aquí; escena en Unity |
| G. Máquinas y automatización | Telar, carretilla, producción con el juego cerrado | Pruebas del núcleo + escena | Igual |
| H. Interfaz y guardado | HUD, tienda, misiones, menús; guardado nuevo e importación | Pruebas de guardado; revisión en móvil y PC | Guardado aquí; interfaz en Unity |
| I. Pruebas Android y PC | Rendimiento, controles, mando, compilaciones | Lista de comprobación en dispositivos reales | Dispositivos reales |

La historia, el horno, la vida autónoma y el homenaje no aparecen en tus fases. Propongo una fase **J** para ellos después de la I, y no dar la migración por equivalente hasta completarla.

### Migración de partidas

La partida web vive en el navegador (o dentro de la aplicación de prueba) como un texto JSON. Se puede leer y convertir al formato nuevo, pero **no hay camino automático del navegador a Unity**: haría falta que el jugador la exporte. Como el juego no está publicado, propongo no gastar esfuerzo en importar partidas y sí en que el guardado nuevo sea sólido desde el principio.

## 8. Riesgos y problemas

1. **Pelo y aspecto de las gatas.** Si el sombreador de Unity no iguala al actual, se pierde identidad. Mitigación: hacerlo lo primero (fase D) con comparación lado a lado, y no seguir si no convence.
2. **No hay Unity en este entorno.** Todo lo visual queda sin probar hasta abrirlo en un ordenador. Mitigación: conectar tu ordenador a la sesión o que alguien del estudio abra el proyecto en cada fase.
3. **Animación sin esqueleto.** Portarla tal cual es rápido pero poco estándar; rehacerla con esqueleto es mejor base y más cara.
4. **Dos juegos a la vez.** Mientras dure la migración, cada cambio en la web habría que repetirlo en Unity. Tu regla 6 (no tocar la web) lo evita, a costa de parar las novedades.
5. **Contradicción de diseño por resolver.** Este encargo pide «selección de personaje» entre Kira, Octavia y Esponjita. Hace poco decidiste lo contrario: el jugador personaliza su michi y va conociendo a las tres en la historia.
6. **Rendimiento en móvil del pelo por capas** en Unity: desconocido hasta medirlo.
7. **Tamaño y tiempos de carga:** hoy el juego pesa 0,4 MB porque todo es código. Con modelos y audio en archivos crecerá mucho; es normal, pero conviene vigilarlo.
8. **Licencias** de tipografías y de Unity según ingresos: revisar antes de publicar.
9. **Multijugador:** el actual depende de la plataforma web y no se puede portar; se diseña de nuevo cuando toque.
10. **Lo que hoy no está probado** (teléfono real, multijugador, ritmo con jugadores) seguirá sin estarlo tras migrar.

## 9. Complejidad y tiempo por fase

Estimación orientativa para una persona con experiencia en Unity a jornada completa. No son plazos comprometidos: las fases D y E dependen de decisiones que aún no están tomadas.

| Fase | Complejidad | Tiempo orientativo |
|---|---|---|
| A. Auditoría | Baja | Hecha |
| B. Inventario y extracción | Media | 3–5 días |
| C. Arquitectura | Media | 3–5 días |
| D. Personajes y escenarios (con pelo) | **Muy alta** | 3–5 semanas |
| E. Movimiento, cámara, animación | Alta | 2–4 semanas (más si se rehace con esqueleto) |
| F. Economía y recolección | Baja-media (el núcleo ya existe) | 1 semana |
| G. Máquinas y automatización | Baja-media | 1 semana |
| H. Interfaz y guardado | Alta | 2–3 semanas |
| I. Pruebas Android y PC | Media | 1–2 semanas |
| J. Historia, horno, vida autónoma, homenaje | Alta | 3–4 semanas |

Total orientativo: entre tres y cinco meses para igualar lo que hoy hace la versión web, antes de añadir nada nuevo.

## 10. Decisiones que necesito de ti

1. ¿Apruebas esta auditoría y paso a la fase B (extraer modelos y sonidos a archivos)?
2. ¿Quién abre Unity? Hace falta un ordenador con Unity 6 para las fases C en adelante.
3. Protagonista: ¿michi personalizado que conoce a las tres, o elegir entre Kira, Octavia y Esponjita?
4. Animaciones: ¿portar el cálculo actual o rehacer con esqueleto?
5. ¿La versión web se congela del todo durante la migración? El creador de michi está aparcado, sin terminar, en la rama `claude/creador-michi`.
