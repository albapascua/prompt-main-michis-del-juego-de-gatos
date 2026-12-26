# Restauración y renacer del mundo — diseño para aprobación

Estado: **propuesta, pendiente de aprobación**. No se ha implementado nada.

## 1. Auditoría: qué hay hoy que ya apunta aquí

- La historia actual ya es una restauración en pequeño: se llega a un pueblo donde «no queda nadie», el **Árbol de la Vida Felina** está marchito, tiene **siete huecos de cristal** y al recuperar el primero «sale una hoja verde».
- La calle tiene un medidor de **ronroneo** que sube al cuidarla, y el capítulo acaba con una fiesta.
- Los gatos tienen vida propia (rutinas, necesidades) y hay vecinos.
- Lo que **no** existe: estados visuales del mundo. La calle se ve igual de bonita al principio que al final, y el valle nace ya verde. Tampoco hay regiones, ni guardado por región.

Conclusión: no hace falta un sistema nuevo al lado de la historia. La restauración **es** la historia, y ordena todo lo demás (recolección, fábricas, destrucción, obras, regiones) bajo un solo objetivo.

## 2. Diseño del sistema

**Objetivo del jugador:** devolver la vida al mundo, región a región, hasta que el Árbol vuelva a florecer entero.

### Los cinco estados de cada zona

| Estado | Qué ve el jugador | Qué hace para avanzar |
|---|---|---|
| 1. Destruido | Suelo seco y agrietado, niebla parda, árboles muertos, ruinas, silencio y viento | Explorar, abrirse paso rompiendo obstáculos |
| 2. Limpieza | Montones de residuos que desaparecen; el suelo cambia de color donde se aspira | Aspirar residuos, destruir trastos y enredos |
| 3. Reconstrucción | Andamios, piezas que llegan y encajan, máquinas que arrancan a trompicones | Procesar materiales, pagar obras por fases |
| 4. Restaurado | Hierba, agua limpia, edificios en pie, luz cálida, música | Encender el cristal de la zona, devolver la energía |
| 5. Región viva | Flores, animales, habitantes de vuelta, mercados, fiesta | Atender lo que piden los habitantes; secretos |

Cada región se divide en **zonas** (entre 5 y 8). Cada zona tiene su propio porcentaje de restauración; la región suma los de sus zonas.

### Qué se restaura

Terreno seco o contaminado, bosques y árboles muertos, ríos sucios, edificios derrumbados, pueblos abandonados, puentes rotos, fábricas oxidadas, máquinas averiadas, cristales apagados y zonas sin energía. Cada tipo usa los mismos verbos del juego, combinados de forma distinta:

| Elemento | Cómo se restaura |
|---|---|
| Terreno contaminado | Aspirar la capa de residuos; el color vuelve por donde pasas |
| Árbol muerto | Limpiar su base, regarlo con agua limpia, darle fibra mágica |
| Río | Romper el tapón de enredos río arriba y limpiar el cauce; el agua baja y avanza a la vista |
| Edificio o puente | Obra por fases con materiales procesados |
| Fábrica oxidada | Desatascar (destruir), limpiar (aspirar), reparar (obra): al terminar es **tuya** y produce |
| Cristal apagado | Se enciende con la energía que da la región al llegar al estado 4 |

### Cambios permanentes y a la vista

Es la regla de oro de este sistema: **nada de lo restaurado vuelve atrás**, y cada acción deja huella en el sitio donde se hizo, en el momento.

- El color vuelve **desde donde está el gato hacia fuera**, como tinta sobre papel mojado.
- Al completar una zona hay un momento grande: la cámara se aparta, una onda de color recorre la zona, brota la hierba, se enciende la luz y suena la música de esa región.
- Al completar una región, la onda llega hasta el Árbol y le crece una rama.

### Mundo vivo

Con el avance de cada zona, por este orden: vegetación → agua → insectos y pájaros → luz y cielo → habitantes que regresan → máquinas en marcha → caminos y puentes abiertos → actividades nuevas (tiendas, minijuegos, encargos).

Los habitantes que vuelven traen misiones y oficios; son la conexión con la colección de gatos y con los trabajadores de las fábricas.

### Progresión por regiones

- Cada región: objetivos por zona, nivel de restauración de 1 a 5, una recompensa por nivel, uno o dos secretos que solo aparecen en estado 5 y la puerta a la región siguiente.
- **El Árbol de la Vida Felina es el marcador global:** siete cristales, uno por región. Su aspecto refleja el estado del mundo entero y se ve desde lejos.
- Mapa del mundo en el que las regiones pasan de gris a color.

## 3. Primera región propuesta: Isla Central

Es la que ya existe; no hay que inventar otra para empezar.

| Zona | Estado 1 | Estado 5 |
|---|---|---|
| El muelle | Barca varada, redes podridas | Embarcadero con farolillos |
| La calle del obrador | Casas cerradas, tejas caídas, sin luz | La calle de hoy, con vecinos y fiesta |
| El obrador y el horno | Horno frío, harina vieja | Horno encendido, olor a pan, clientes |
| La plaza del Árbol | Árbol gris, suelo agrietado, cristales apagados | Árbol con hojas, primer cristal encendido |
| El Valle de los Ovillos | Prado seco cubierto de enredos, telar oxidado | El valle verde y trabajando de hoy |
| El camino al Bosque Bigotes | Puente roto | Puente reconstruido: se abre la siguiente región |

Ventaja: la calle y el valle actuales pasan a ser el **estado final**. Lo que hay que crear es su versión destruida y el camino entre ambas, y el trabajo hecho se aprovecha entero.

## 4. Ejemplo del antes y el después: el Valle de los Ovillos

No tengo imágenes que enseñar: lo describo para que lo apruebes antes de dibujar nada.

**Antes (estado 1).** Cielo pardo y bajo. El prado es tierra agrietada de color ceniza, cubierta de enredos de lana gris tan altos como el gato. La valla está caída. El telar es un armazón oxidado con la rueda rota en el suelo; el almacén no tiene tejado. No hay música: solo viento y algún crujido. Los únicos colores son los ojos del gato y un ovillo rosa medio enterrado.

**Durante.** Donde el gato aspira, queda un camino de tierra limpia y luego de brotes. Las madejas grises, al reventar, sueltan ovillos de color. La rueda del telar se levanta y encaja pieza a pieza; da la primera vuelta con un chirrido y la segunda ya suena bien.

**Después (estado 5).** Cielo azul con nubes redondas. Hierba alta que se mueve, flores, mariposas. Ovillos de colores rodando por el prado, el telar girando con su hilo brillante, la carretilla yendo y viniendo, humo blanco en la chimenea del almacén, gatos vecinos en el puesto de venta. Música y ronroneo de fondo.

## 5. Mecánicas, y cómo se conectan con lo ya diseñado

| Mecánica | Sistema que la da | Documento |
|---|---|---|
| Aspirar residuos | Aspiradora y Mochila actuales, ampliadas | `DESTRUCCION` |
| Romper obstáculos | Zarpazo, herramientas y colosos | `DESTRUCCION` |
| Procesar materiales | Telar y cadenas de máquinas | `FABRICAS` |
| Reconstruir | Obras por fases; los megaproyectos son las obras grandes | `DESTRUCCION`, `MEGAPROYECTOS` |
| Recuperar energía | Energía de ronroneo, cristales | `FABRICAS` |
| Explorar y abrir regiones | Puentes y caminos como obras | este documento |
| Misiones | La cadena de misiones actual, ahora por zona | — |
| Habitantes que vuelven | Vida autónoma actual, colección de gatos | `COLECCION-GATOS` |

Todo pasa por la moneda única y por el inventario único. Ningún sistema se duplica.

## 6. Arquitectura técnica

- **Núcleo sin motor** (`Catopia.Nucleo`):
  - `Region` y `Zona` como datos: lista de tareas de restauración (aspirar tanto, romper tal cosa, terminar tal obra), recompensas y qué desbloquean.
  - El **progreso de cada zona es un número de 0 a 1** que se deriva de sus tareas; el estado (1 a 5) sale de ese número. Nunca retrocede.
  - **Guardado por región:** un bloque por región con el avance de cada tarea, dentro de la partida única y con versión. Las partidas actuales se convierten: quien ya terminó el capítulo 1 recibe Isla Central en el estado que le corresponda.
- **Vista, sin miles de objetos:**
  - Cada zona tiene **dos aspectos hechos a mano** (destruido y vivo) y una **máscara** que dice qué parte está ya restaurada. El paso de uno a otro lo hace el sombreador del terreno, no objetos sueltos. La máscara se pinta donde el jugador actúa, y es lo que se guarda (una imagen pequeña por zona, o una cuadrícula).
  - Vegetación y detalles: dibujados por tandas, con densidad gobernada por la máscara.
  - Residuos: unos pocos montones visibles que representan una cantidad (número), como los ovillos.
  - Edificios: piezas por fase que se funden en un solo modelo al terminar.
  - Luz, niebla, color del cielo y música: se mezclan según el progreso de la zona en la que está el jugador.
  - Animales y habitantes: pocos, reutilizados, solo en zonas cercanas.
- **Carga:** una región en memoria cada vez; las vecinas, en versión lejana y barata.
- **Ampliable:** una región nueva es un paquete de datos y arte, sin tocar el núcleo.
- **Pruebas:** el progreso nunca baja, el guardado por región sobrevive a recargas y a partidas antiguas, las tareas se completan una sola vez, las recompensas no se duplican.

## 7. Plan por etapas

1. Núcleo de regiones, zonas y tareas, con guardado y pruebas. Nada visible.
2. **Una zona de prueba completa:** el Valle de los Ovillos con sus dos aspectos y la máscara de restauración. Sirve para decidir si la sensación es la buscada antes de seguir.
3. El momento de «zona completada» (onda de color, luz, música) y el Árbol como marcador.
4. Resto de zonas de Isla Central, reescribiendo el capítulo 1 sobre este sistema.
5. Habitantes que vuelven, animales, secretos de estado 5.
6. Mapa del mundo y segunda región (Bosque Bigotes).

## 8. Riesgos

- **Hay que hacer cada sitio dos veces** (destruido y vivo). Es el mayor coste de arte del juego y multiplica el trabajo por región.
- **La historia cambia de arranque.** Hoy el pueblo está «dormido» pero bonito; con esto empieza en ruinas. El guion del capítulo 1 hay que reescribirlo, conservando el homenaje a Carbón y Trapito tal cual.
- **Tono:** un mundo destruido puede resultar triste para un juego adorable. Propuesta: que esté abandonado y descolorido, no arrasado ni violento, y que se sepa pronto por qué (los cristales se apagaron).
- **Rendimiento del terreno con máscara** en móviles modestos: hay que medirlo.
- **Dónde se hace:** lo visual depende de la decisión sobre Unity; el núcleo (etapa 1) puede avanzar ya en C#.
- **Protagonista:** este encargo dice que llegan Kira, Octavia y Esponjita; antes se decidió que el jugador crea su michi y las va conociendo. Las dos cosas son compatibles (las tres pueden ser a quienes encuentras en ese mundo), pero hay que elegir.

## 9. Decisiones que necesito

1. ¿Apruebas que la restauración sea el objetivo principal y la columna de la historia?
2. ¿Isla Central como primera región, con la calle y el valle actuales como estado final?
3. ¿Tono «abandonado y sin color», no arrasado?
4. ¿Quién llega a ese mundo: tu michi, las tres gatas, o tu michi que las encuentra allí?
5. ¿Empiezo por el núcleo de regiones en C# (etapa 1)?
