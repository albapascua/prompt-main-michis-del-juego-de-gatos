# CATOPIA WORLD — Biblia de diseño y técnica

Versión 0.1 (borrador para aprobación). Es la referencia de todo el desarrollo: cada sistema nuevo debe respetarla, y lo marcado como **Confirmado** no se cambia sin autorización.

Cada punto lleva su estado:
- **Confirmado** — decidido por la dirección del estudio.
- **Vigente** — así está hecho hoy en el juego y funciona; no se ha pedido cambiarlo.
- **Propuesta** — criterio del equipo de desarrollo; necesita aprobación.
- **Abierto** — hay que decidirlo.

Visión consolidada y estado real del proyecto: `docs/VISION.md`.

Documentos de detalle (en `docs/` del repositorio): `MIGRACION-UNITY`, `SEGUIMIENTO`, `PLATAFORMAS`, `MONETIZACION`, `SISTEMAS-TYCOON`, `MEGAPROYECTOS`, `COLECCION-GATOS`, `OCEANO`, `COMERCIO`, `FABRICAS`, `DESTRUCCION`, `RESTAURACION`.

## 0. La gran idea y los cinco pilares

**Confirmado.** El mundo de Catopia está destruido, abandonado y sin vida. Kira, Octavia y Esponjita llegan para devolverle su esplendor. El fin no es conquistar ni acumular: es **recuperar un hogar para todos los animales**.

1. Restauración del mundo.
2. Bienestar animal: hogares, refugios y ecosistemas con alimento, agua, seguridad y libertad.
3. Juego satisfactorio.
4. Exploración e historia: qué destruyó Catopia, los cristales, el misterio del Árbol.
5. Progresión: todo lo conseguido contribuye a recuperar el mundo.

El mundo reacciona de forma permanente a lo que hace el jugador, y este puede contemplar lo conseguido.

**Reglas de desarrollo (Confirmado):** Unity como motor objetivo; Android y Steam; arquitectura modular; optimización desde el principio; guardado persistente; sistemas conectados y sin duplicar; **ningún sistema gigante sin validar antes un prototipo**; antes de implementar se analiza lo existente, se propone, se divide en tareas pequeñas, se implementa por etapas, se comprueba y se informa de archivos y pruebas. Nada se da por terminado sin comprobar. Ninguna migración o reestructuración importante sin aprobación.

## 1. Identidad

| Punto | Estado |
|---|---|
| Juego comercial de simulación, tycoon, exploración, construcción y coleccionismo protagonizado por gatos | Confirmado |
| Plataformas: Android y Steam/PC | Confirmado |
| Motor definitivo: Unity. La versión web se conserva como referencia y respaldo | Confirmado |
| Dirección artística: «Premium Stylized 3D», ni infantil en exceso ni hiperrealista | Confirmado |
| Es un **satisfying tycoon**, no un simulador tradicional de gatos (§2) | Confirmado |
| **Objetivo principal: restaurar un mundo destruido y abandonado.** Cada acción deja cambios visibles y permanentes. El Árbol de la Vida Felina es el símbolo de la recuperación global | Confirmado como dirección; el diseño (`RESTAURACION`) está en Propuesta |
| Hecho con mimo; dedicado a Carbón y Trapito, que tienen su homenaje dentro del juego | Confirmado |
| Las tres gatas del estudio —Esponjita, Octavia y Kira— son el corazón del juego | Confirmado |
| Una sola moneda para todo el juego | Confirmado |
| Público: puede incluir niños en móvil; en Steam, no se dirige a niños | Confirmado |
| Sin sistemas de pago por azar | Confirmado |
| Subtítulo actual: «El misterio del Árbol de la Vida Felina» | Vigente |

## 2. Filosofía de juego satisfactorio

**Confirmado.** Toda mecánica nueva se evalúa con cinco preguntas, y si falla alguna se rediseña antes de programarla:

1. ¿Es divertida de realizar?
2. ¿Es visualmente satisfactoria?
3. ¿Tiene buen sonido de respuesta?
4. ¿El progreso se nota?
5. ¿Invita a seguir jugando?

Reglas que se derivan:

- **Respuesta inmediata.** Toda acción importante responde con imagen y sonido en el mismo instante.
- **Prioridades de juego:** recolección masiva, aspiración, destrucción, transformación de materiales, máquinas y cintas, construcción por etapas, acumulación de millones, automatización vistosa.
- **Respuesta visual:** objetos que vuelan hacia el jugador, absorción, destrucción, partículas, estallidos de recompensa, contadores animados, barras de progreso, animaciones de mejora, máquinas que cambian de aspecto.
- **Identidad sonora propia, tipo ASMR:** agradable, variada (nunca el mismo sonido idéntico dos veces seguidas) y sincronizada con la acción.
- **El progreso se percibe:** cada mejora importante cambia algo que se ve o se oye, no solo un número.
- **Ritmo:** de acciones sencillas a operaciones industriales enormes. Sin esperas innecesarias, sin menús de más, sin tareas repetidas sin premio.
- **Rendimiento:** las grandes cantidades no se representan objeto a objeto (§8).
- Los gatos y su mundo son lo que le da personalidad a todo lo anterior.

Estado de hoy frente a esta filosofía (Vigente): el valle ya tiene ovillos que vuelan a la mochila, madejas que revientan, contadores con salto y sonidos por acción. Le faltan partículas, variación de sonido, mejoras que se vean en el escenario y máquinas con vida.

## 3. Dirección visual

| Regla | Estado |
|---|---|
| Formas redondeadas y blandas; siluetas claras a distancia de móvil | Vigente |
| Personajes: lo más detallado de la pantalla. El escenario los acompaña, no compite | Propuesta |
| Color: paleta cálida de día en el mundo; interfaz en azules y violetas de noche con oro y cristal (§7) | Vigente |
| Materiales mates, sin brillos plásticos; el color manda sobre la textura | Vigente |
| Texturas pintadas a mano o color por vértice; nada fotográfico | Propuesta |
| Iluminación: un sol cálido, relleno suave de cielo, sombras blandas; ciclo de día y noche | Vigente (hay día y noche en la calle) |
| Vegetación estilizada, por masas, con movimiento suave | Propuesta |
| Arquitectura a escala de gato: tejados transitables, casas con carácter, nada recto del todo | Vigente |
| Efectos: partículas con forma (estrellas, hilos, huellas), no humo realista | Propuesta |
| La migración no puede rebajar la calidad visual actual | Confirmado |

## 4. Personajes

| Punto | Estado |
|---|---|
| Kira, Octavia y Esponjita conservan su identidad y sus referencias originales (sus fotos). No se inventa su aspecto | Confirmado |
| Sus modelos en Unity salen de los actuales, no de versiones genéricas | Confirmado |
| Proporciones: cabeza grande (aprox. un tercio del gato), cuerpo compacto, patas cortas | Vigente |
| Pelaje con volumen real (hoy, por capas), con manchas y dibujo propios de cada gato | Vigente |
| Ojos grandes y dibujados, con cuatro estados (abierto, entornado, enfadado, cerrado), parpadeo y mirada | Vigente |
| Animación natural de gato: orejas, cola y cabeza siempre vivas, incluso parado | Vigente |
| Cada gato tiene voz propia (tono y maullido) | Vigente |
| Personalidades escritas hoy (Kira «el mayor, y muy mimoso»; Octavia «quejica y tragona»; Esponjita «cariñoso y pesadísimo») | **Abierto**: son provisionales; las define la dirección |
| Protagonistas: Kira, Octavia y Esponjita llegan a Catopia | Confirmado (directiva de visión) |
| Michi personalizado por el jugador | **Abierto**: se pidió antes de la directiva; hay que decidir si se descarta o acompaña a las tres |
| Personajes secundarios: Miga (gatita), Candil y Flora (vecinos) | Vigente |
| Carbón y Trapito: su homenaje no se modifica sin permiso | Confirmado |
| Gatos coleccionables, rarezas y oficios | Propuesta (`COLECCION-GATOS`), sin aprobar |

## 5. El mundo

Regiones confirmadas por nombre: Isla Central, Bosque Bigotes, Costa Miau, Montañas Nube, Valle Florido, Isla Misteriosa, Isla Celestial. Cada una tendrá identidad visual, recursos, personajes, edificios y secretos propios (**Confirmado** como principio).

| Región | Qué hay decidido | Estado |
|---|---|---|
| Isla Central | La calle del pueblo, el obrador, el Árbol de la Vida. Existe y se juega | Vigente |
| Valle de los Ovillos | Zona de tycoon unida a la calle. Existe y se juega. No figura en la lista de regiones | **Abierto**: ¿es parte de Isla Central o es el Valle Florido? |
| Bosque Bigotes | Anunciado al final del capítulo 1 como siguiente destino. Recurso propuesto: madera | Propuesta |
| Costa Miau | Puerta natural al océano y al comercio | Propuesta |
| Montañas Nube, Valle Florido, Isla Misteriosa, Isla Celestial | Solo el nombre | Abierto |

Ficha que tendrá que rellenar cada región antes de construirse (Propuesta): paleta y luz, recurso principal y máquina propia, dos o tres personajes, edificio emblemático, un secreto, y qué desbloquea.

Historia: el Árbol de la Vida Felina tiene siete cristales; el capítulo 1 recupera el primero (Vigente). Un cristal por región es la propuesta natural (Propuesta).

## 6. Estándares de juego

| Sistema | Estándar | Estado |
|---|---|---|
| Movimiento | Respuesta inmediata, sin inercia molesta; salto generoso; nunca se pierde el control del gato | Vigente |
| Cámara | Tercera persona, gira con el dedo o el ratón, no atraviesa paredes, planos fijos en escenas | Vigente |
| Recolección | Por cercanía, sin pulsar; lo recogido vuela al jugador; llenar la mochila cuesta siempre unas 25 recogidas | Vigente |
| Inventario | Uno solo para todo el juego. Hoy solo existen mochila, almacén y fibra del valle | Abierto (hay que diseñarlo) |
| Economía | Moneda única. El coste de las mejoras crece más deprisa que lo que dan | Confirmado / Vigente |
| Producción | Las máquinas trabajan solas; con el juego cerrado, hasta un tope de tiempo y con resumen al volver | Vigente (tope de 2 h: Propuesta) |
| Construcción | Por etapas visibles, pagadas con recursos | Propuesta (`MEGAPROYECTOS`) |
| Automatización y fábricas | Ver `FABRICAS` | Propuesta |
| Restauración del mundo | Cinco estados por zona (destruido, limpieza, reconstrucción, restaurado, región viva); lo restaurado nunca retrocede | Propuesta (`RESTAURACION`) |
| Destrucción, aspiración y reconstrucción | Ver `DESTRUCCION`. Solo se destruyen trastos y enredos, nunca nada vivo ni habitado | Propuesta |
| Exploración | Las regiones se abren con la historia y con las obras | Propuesta |
| Misiones | En cadena, sin plazo ni castigo; se cobran con un toque | Vigente |
| Coleccionismo | Sin azar de pago | Confirmado como límite; diseño en Propuesta |
| Números grandes | Formato corto (K, M, B, T, aa…) igual en todo el juego | Vigente |

## 7. Interfaz

Sistema visual «Noche de cristal» (**Confirmado**).

- **Colores:** fondo noche `#17133f` / `#2a2470`, más oscuro `#0e0b2a`; bordes `#5f56cf` / `#8f86f0`; oro `#e8c26a` / `#ffe596`; texto `#f6f0ff`, secundario `#c5bef5`; cristal `#7ff0d8`; magia `#b48cff`; aviso `#ff8a9a`.
- **Tipografía:** Unbounded para títulos y cifras, Manrope para texto.
- **Botones:** principal en oro con relieve; secundario oscuro con borde. Zona táctil mínima de 44 puntos. Estado de foco visible.
- **Paneles:** oscuros translúcidos, esquinas redondeadas, borde fino; el borde de oro se reserva para premios y momentos importantes.
- **HUD:** fichas compactas con icono, etiqueta y cifra; la misión en curso siempre a la vista.
- **Recompensas:** siempre con animación y sonido; resumen al volver al juego.
- **Dos disposiciones, un solo tema:** móvil (pulgar, vertical y horizontal) y PC (ratón, teclado y mando).
- **Pendiente:** iconos dibujados, inventario, mapa, ajustes, pantalla de carga, HUD de PC (Abierto).

## 8. Estándares técnicos

| Área | Estándar | Estado |
|---|---|---|
| Arquitectura | Reglas sin motor (`Catopia.Nucleo`) + vistas + datos. Ningún sistema duplicado: una cartera, un inventario, un guardado | Vigente en el valle; Propuesta para el resto |
| Pruebas | Ningún sistema se da por terminado sin probar. Cada regla del núcleo tiene pruebas automáticas | Confirmado |
| Grandes cantidades | Simulación agregada (números, no objetos), dibujado por tandas, reutilización de objetos, partículas. Nunca miles de objetos individuales | Confirmado |
| Móvil | Objetivo propuesto: 30 fotogramas por segundo estables en gama media; calidad gráfica por niveles | Propuesta |
| PC | Objetivo propuesto: 60 fotogramas por segundo, resoluciones configurables | Propuesta |
| Memoria y tamaño | Presupuestos por escena, por definir cuando haya medidas reales | Abierto |
| Guardado | Con versión, migraciones y copia de seguridad; datos saneados al cargar; preparado para nube | Vigente en parte; Propuesta |
| Controles | Capa de entrada independiente: táctil, teclado y ratón, mando | Confirmado |
| Accesibilidad | Respeta «reducir movimiento», foco visible, texto legible, nada depende solo del color, sin límites de tiempo en misiones | Vigente en parte; Propuesta |
| Plataformas | Compras, anuncios, logros y nube detrás de interfaces (`MONETIZACION`, `PLATAFORMAS`) | Propuesta |
| Idioma | Español; preparado para traducir | Propuesta |

## 9. Cómo se mantiene esta Biblia

- Vive en `unity/Docs/BIBLIA.md`. Cada sistema nuevo añade su documento y una línea aquí.
- Cambiar algo **Confirmado** requiere autorización expresa; se anota la fecha y el motivo.
- Las **Propuestas** pasan a Confirmado solo cuando la dirección las aprueba.

## 10. Decisiones que esta versión necesita

1. Michi personalizado: ¿se descarta o acompaña a las tres?
9. Principios de bienestar animal y primer animal que regresa (`VISION` §6).
2. Personalidades reales de Kira, Octavia y Esponjita.
3. El Valle de los Ovillos: ¿dentro de Isla Central o es el Valle Florido?
4. Identidad de las cuatro regiones que solo tienen nombre.
5. Objetivos de rendimiento (30 en móvil, 60 en PC).
6. Tope de producción con el juego cerrado (hoy 2 horas).
7. Aprobar o corregir las reglas visuales marcadas como Propuesta.
8. Tono del mundo destruido: «abandonado y sin color», no arrasado.
