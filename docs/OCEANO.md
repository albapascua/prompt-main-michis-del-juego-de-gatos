# Expansión oceánica — propuesta

Estado: **propuesta pendiente de aprobación**. No se ha tocado nada del juego.

Nota: Catopia World es un juego web con three.js, no un proyecto de Unity.

## 1. Cómo encaja sin duplicar sistemas

El océano no trae sistemas nuevos de base: usa los que existen o están propuestos.

| Necesidad del océano | Sistema que se reutiliza | Estado de ese sistema |
|---|---|---|
| Recoger recursos marinos | Núcleo del Valle de los Ovillos (`valle.js`): campo de recursos, mochila con tope, descarga, conversión, venta | Hecho. Hay que generalizarlo a «región con recurso». |
| Mejoras de barco, traje y submarino | Tienda de mejoras por niveles con fórmulas (`ValleF`) | Hecho en el valle. |
| Oxígeno y energía | La barra de la mochila: un contador con tope que se rellena en un punto | Mismo patrón. |
| Colección de criaturas | Pantalla y datos de la colección de gatos (`docs/COLECCION-GATOS.md`) | Propuesto. |
| Ciudad submarina | Megaconstrucciones (`docs/MEGAPROYECTOS.md`), proyecto 3 | Propuesto. |
| Criaturas con comportamiento | Rutinas de `vida.js`, simplificadas | Hecho para gatos. |
| Secretos narrativos | Escenas, huellas y cuaderno (`historia.js`) | Hecho. |
| Guardado | Bloques por sistema | Hecho. |

Lo único de verdad nuevo: **moverse en tres dimensiones bajo el agua** (hoy el gato anda sobre un suelo) y el **aspecto submarino**.

Requisito previo: el océano depende de tres cosas que aún no existen. Son el viaje entre regiones, una economía unificada y los megaproyectos. No tiene sentido empezarlo antes.

## 2. Regiones

Siete zonas, ordenadas por profundidad. Cada una pide un equipo para entrar.

| # | Región | Profundidad | Acceso | Recurso | Secreto |
|---|---|---|---|---|---|
| 1 | Arrecifes tropicales | 0–15 m | Barca | Coral, conchas | Un mosaico felino entre los corales |
| 2 | Bosques de algas | 10–40 m | Traje básico | Algas, perlas | Una cría perdida que pide ayuda |
| 3 | Cuevas submarinas | 30–80 m | Linterna | Cristal de sal, vidrio de mar | Pinturas rupestres de gatos |
| 4 | Barcos hundidos | 60–150 m | Traje reforzado | Metal antiguo, tesoros | El diario de una capitana |
| 5 | Ruinas antiguas | 120–300 m | Submarino | Piedra rúnica | La ciudad de los primeros gatos |
| 6 | Llanuras abisales | 300–1.000 m | Submarino mejorado + dron | Polvo abisal | Una raíz del Árbol que llega hasta el fondo |
| 7 | Zona misteriosa | más de 1.000 m | Todo lo anterior + un cristal | Luz viva | El sexto cristal |

## 3. Criaturas marinas

Colección aparte de la de gatos, con la misma pantalla y el mismo formato de ficha.

| Categoría | Cuántas (meta) | Ejemplo | Cómo se registra |
|---|---|---|---|
| Peces comunes | 30 | Pez payaso bigotudo | Verlo de cerca |
| Especies raras | 15 | Caballito dormilón | Hora o condición concreta |
| Bioluminiscentes | 10 | Medusa farol | Solo en la oscuridad |
| Criaturas gigantes | 6 | Ballena tranquila | Acompañarla un rato |
| Legendarias | 4 | Tortuga de las mil lunas | Cadena de pistas |
| Jefes marinos | 3 | El Gran Pulpo de las ruinas | Encuentro especial |

- Cada ficha: hábitat, rareza, tamaño, comportamiento y horario.
- **Jefes sin violencia gráfica:** son retos de habilidad o de acertijo (esquivar tentáculos, devolverle algo que perdió). Encaja con un juego donde nadie muere y con el público infantil del móvil.
- Se descubre observando o fotografiando, no cazando. La pesca da recursos, no criaturas de colección.

**Gestión eficiente:** los bancos de peces son una sola malla con instancias movida por una fórmula, no cien objetos. Solo las criaturas raras y grandes son personajes individuales, y solo existen cerca del jugador. Límite en móvil: unas 150 instancias de peces y 6 criaturas individuales a la vez.

## 4. Exploración

| Elemento | Qué hace | Mejoras |
|---|---|---|
| Barca | Navegar por la superficie y elegir dónde bajar | Velocidad, bodega, sonar |
| Traje de buceo | Bucear a mano | Oxígeno, profundidad, aletas |
| Submarino | Bajar más allá de 120 m | Casco, batería, brazo recolector |
| Dron ROV | Explorar grietas y recoger solo | Alcance, carga, autonomía |

**Tres límites, todos con el patrón de la mochila:**

- **Oxígeno:** baja al bucear y se rellena en la barca o en burbujas del fondo.
- **Energía:** la del submarino y el dron.
- **Profundidad máxima:** la marca el equipo; más abajo no se puede.

Sin castigo: si se acaba el oxígeno, el gato sube solo a la superficie con lo recogido. No se pierde nada.

**Descubrimientos:** cofres, piezas de mapa, objetos para el cuaderno y planos de decoración para la ciudad.

## 5. Economía

- Recursos marinos → fabricación (vidrio de mar, perlas talladas, metal restaurado) → venta o megaproyectos.
- El vidrio de mar es el material clave de la Ciudad Submarina; el metal antiguo, del Aeropuerto; el polvo abisal, de la Estación.
- Los gatos con profesión de Pesca y Exploración rinden más aquí.
- Con el juego cerrado: el dron y la barca siguen recogiendo, con tope de horas.

## 6. Ciudad submarina

Es el megaproyecto 3, así que usa su sistema de fases. Además del edificio principal, tiene **módulos** que se añaden después:

| Módulo | Función |
|---|---|
| Cúpula central | Vivienda; los gatos pasean dentro |
| Almacén | Sube el tope de recursos marinos |
| Laboratorio | Investiga mejoras de traje y submarino |
| Centro de investigación | Revela pistas de criaturas legendarias |
| Muelle de submarinos | Base del submarino y los drones |
| Invernadero de algas | Producción automática |

Cada módulo se ve crecer por fases, igual que los megaproyectos.

## 7. Historia

El océano explica **de dónde vienen los gatos de Catopia y por qué el Árbol se marchitó**.

- Los primeros gatos vivían en una ciudad junto al mar, alrededor del Árbol original.
- Una gran marea la hundió. Las ruinas de la región 5 son esa ciudad.
- Las raíces del Árbol actual llegan hasta el fondo: las siete islas son siete brotes de un mismo árbol.
- El sexto cristal está en la zona misteriosa, custodiado por la criatura más antigua del mar.
- Cada región deja una página del cuaderno; juntas cuentan esta historia.

Es una propuesta de argumento: tiene que cuadrar con la biblia de historia antes de escribirse en el juego.

## 8. Arquitectura técnica

- **Región genérica.** Convertir el núcleo del valle en un núcleo de región configurable por datos (qué recurso, qué tope, qué conversión). El valle pasa a ser una región más. Es el cambio más importante y beneficia a todas las expansiones.
- **Movimiento bajo el agua.** Un modo de movimiento nuevo para el jugador (arriba y abajo, con inercia), separado del de andar. Cámara más lejana.
- **Aspecto submarino:** niebla azul que oscurece con la profundidad, rayos de luz como planos transparentes, partículas en suspensión y burbujas con el sistema de partículas que ya hay. Nada de efectos de pantalla completa caros en móvil.
- **Carga por zonas:** solo existe en memoria la región en la que estás.
- **Android y Steam:** mismos datos; en PC más peces, más distancia de visión y sombras.
- **Controles:** en móvil, el palo mueve y dos botones suben y bajan; en PC, teclado y ratón o mando.

## 9. Hoja de ruta

| Paso | Entrega | Depende de |
|---|---|---|
| 0 | Núcleo de región genérico (el valle sigue funcionando igual) | — |
| 1 | Viaje entre regiones y barca | Paso 0 |
| 2 | Arrecifes: bucear, oxígeno, primer recurso, 10 peces | Paso 1 |
| 3 | Colección de criaturas | Pantalla de colección |
| 4 | Bosques de algas y cuevas | Paso 2 |
| 5 | Submarino, barcos hundidos y ruinas | Paso 4 |
| 6 | Ciudad submarina | Megaproyectos |
| 7 | Abismo, zona misteriosa y cierre de historia | Paso 5 y 6 |

## 10. Riesgos

- **Es la expansión más cara en arte:** siete regiones, casi setenta criaturas, vehículos y una ciudad. Con formas básicas por código no alcanza la calidad comercial.
- **El movimiento bajo el agua es nuevo** y hay que acertar con el tacto en móvil.
- **Rendimiento:** el agua y la transparencia son lo que peor llevan los móviles modestos.
- **Orden:** depende de tres sistemas que aún no están aprobados.

## 11. Decisiones que necesito

1. ¿Apruebas empezar por el paso 0 (núcleo de región genérico)? Sirve también para megaproyectos y nuevas regiones.
2. ¿Te vale la historia propuesta de la ciudad hundida, o tienes otra?
3. ¿Jefes como retos sin combate, como propongo?
