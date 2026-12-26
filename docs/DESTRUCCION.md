# Destrucción, aspiración y reconstrucción — diseño para aprobación

Estado: **propuesta, pendiente de aprobación**. No se ha implementado nada.

## 1. Auditoría: qué hay hoy

| Pieza | Qué existe | Qué le falta |
|---|---|---|
| Destrucción | Las **madejas gigantes** del valle: 3 zarpazos, revientan y sueltan 8 ovillos; vuelven a los 38 s | Solo hay un tipo, no se rompe en trozos, no escala con mejoras |
| Herramienta de golpe | El **zarpazo** del gato (el mismo que se usa en la calle) | No tiene potencia ni mejoras |
| Aspiración | Mejora **Aspiradora** (12 niveles): amplía el radio de recogida. Los ovillos vuelan a la mochila | Es solo un radio: no se ve una aspiradora, no hay potencia ni velocidad |
| Capacidad | Mejora **Mochila** (40 niveles); los ovillos valen más según su nivel | — |
| Recogida automática | **Carretilla** (60 niveles): trae ovillos sola, como número | No se la ve limpiar una zona |
| Reconstrucción | En la historia se repara la calle (tablón, árbol) con escenas; no hay obras por fases | Todo el sistema |
| Eventos | Un «regalo» ocasional en la calle | Todo el sistema |
| Economía e inventario | Moneda única; mochila, almacén y fibra. No hay inventario general | El inventario único propuesto en `FABRICAS.md` |

Conclusión: los tres verbos ya existen en pequeño. Este diseño los **amplía**; no crea sistemas paralelos. La destrucción usa el zarpazo y las madejas; la aspiración, las mejoras Aspiradora y Mochila; la reconstrucción es la misma que proponen `MEGAPROYECTOS.md` y las fábricas.

## 2. El ciclo

**Romper → aspirar → transformar → reconstruir → se abre algo más grande que romper.**

Cada vuelta del ciclo deja el mundo visiblemente distinto: donde había un montón de trastos viejos hay una pradera limpia y, después, un edificio.

## 3. Destrucción

- **Qué se rompe:** madejas gigantes (ya están), nudos de lana vieja, cajas y bidones, muros de enredos que tapan zonas, y **colosos**: estructuras enormes (un ovillo del tamaño de una casa, una fábrica abandonada) que son el «jefe» de cada zona.
- **Vida y dureza.** Cada objeto tiene vida y una dureza mínima. Si tu herramienta no llega a esa dureza, el golpe rebota con un sonido hueco y un mensaje claro («Necesitas garras de nivel 3»). Así las mejoras abren puertas que se ven.
- **Herramientas**, todas a partir del zarpazo actual:
  - Garras (más daño por golpe).
  - Cola-mazo (golpe en área).
  - Rodillo de amasar gigante (carga y arrolla en línea).
  - Más adelante, máquinas: bola de demolición, cañón de ovillos.
- **Fragmentación:** el objeto se agrieta por etapas según pierde vida y al final estalla en trozos. Los trozos son siempre unos pocos modelos ya partidos y reutilizados, más partículas; nunca se calcula una rotura real en el teléfono.
- **Recompensa:** de lo roto salen recursos que hay que aspirar. Los colosos sueltan una **lluvia** y un premio único (pieza de edificio, cristal, gato rescatado).
- **Sensación:** parada de un instante en el golpe, sacudida breve de cámara (se apaga con «reducir movimiento»), número de daño, el objeto se deforma y vuelve.

## 4. Aspiración

La mejora Aspiradora pasa de ser un radio invisible a ser una herramienta que se ve.

- **Tres valores mejorables** (hoy solo existe el primero): **radio**, **potencia** (qué tamaño de trozo puede tragar) y **velocidad** (cuánto tarda en llegar lo aspirado). La capacidad sigue siendo la Mochila.
- **Se ve:** un cono de aire delante del gato; los objetos tiemblan, se estiran y entran en espiral; la mochila se hincha y rebota con cada tanda; el contador sube al ritmo.
- **Se oye:** un zumbido que sube de tono cuanto más está entrando, y un «pop» suave por objeto, con variaciones.
- **Trozos grandes:** lo que es demasiado grande para tu potencia se queda vibrando sin entrar. Vuelve a ser una puerta visible para la siguiente mejora.
- **Aspiradoras industriales:** máquinas fijas o que patrullan (la carretilla actual es la primera) y limpian zonas enteras. Se las ve dejar una franja limpia en el prado. Por dentro son un número por segundo, como ahora.

## 5. Reconstrucción

- **Solares:** cada zona tiene sitios donde algo estuvo en pie. Al limpiar la zona aparecen los planos.
- **Por fases:** cada edificio tiene de 4 a 6 fases; cada una pide recursos concretos y, al pagarla, **las piezas llegan volando y se encajan una a una** con un golpe seco. Se puede pagar poco a poco: cada entrega coloca piezas, así que siempre se ve avance.
- **Final:** destello, confeti con forma de hilo, los gatos vecinos se acercan a mirar, y el edificio empieza a hacer algo (producir, vender, abrir una zona).
- **Mejoras visuales:** los edificios terminados suben de nivel con los mismos cinco aspectos que las máquinas (`FABRICAS.md`).
- Es **el mismo sistema** que los megaproyectos: un megaproyecto es un edificio con más fases y más grande. No hay dos sistemas de obra.

## 6. Eventos

Cortos, frecuentes y siempre a favor del jugador; ninguno castiga por no estar.

| Evento | Qué pasa | Duración |
|---|---|---|
| Lluvia de ovillos | Caen recursos del cielo sobre la zona | 30–60 s |
| Fiebre del oro | Todo lo que vendes vale el doble | 60 s |
| Coloso dorado | Aparece un objeto enorme con premio grande | Hasta que se rompa |
| Turno de noche | Las máquinas trabajan al triple y brillan | 60 s |
| Gran montón | Un rincón del mapa amanece cubierto hasta arriba | Hasta que se limpie |

- Un solo gestor de eventos decide cuál toca; se avisa con una ficha en pantalla y un sonido propio.
- Nada de azar de pago: no se compran ni se aceleran con dinero real. Si algún día hay anuncios con recompensa, serán opcionales y con el premio a la vista (`MONETIZACION.md`).

## 7. Que dé gusto mirar sin tocar

- Con las aspiradoras industriales y las fábricas puestas, la zona trabaja sola: caen cosas, se aspiran, circulan y se venden.
- Los gatos trabajadores reaccionan (se apartan, miran, celebran).
- Hay una **cámara de paseo** que recorre tus máquinas cuando dejas de tocar un rato.
- Los contadores no paran de subir y cada cierto tiempo salta un evento.

## 8. Diseño técnico

- **Núcleo sin motor** (`Catopia.Nucleo`), reutilizando lo que hay:
  - `Destructible` como dato: vida, dureza, botín, tiempo de reaparición. Las madejas actuales pasan a ser un destructible más, con sus mismos números.
  - `Herramienta`: daño, área, dureza que supera. El zarpazo actual es la herramienta de nivel 0.
  - Aspiradora: se añaden potencia y velocidad a la mejora existente; el radio no cambia.
  - `Obra`: fases y costes; consume del inventario único y de la cartera.
  - `Eventos`: calendario con semilla (reproducible en pruebas) y modificadores temporales que el resto del núcleo consulta en un único sitio.
- **Rendimiento en Android:**
  - Trozos y recursos sueltos: reutilizados y dibujados por tandas, con un máximo fijo en pantalla (hoy ya hay un tope de 48 ovillos sueltos). Si se supera, se funden en un trozo mayor que vale más.
  - Lo que no cabe en pantalla se cuenta como número y se «aspira» igual.
  - Sin física real: trayectorias calculadas a mano, como los ovillos que vuelan ahora.
  - Partículas del motor con presupuesto por nivel de calidad.
  - Edificios en construcción: piezas agrupadas por fase; al terminar se funden en un solo modelo.
- **Modular:** cada región aporta sus destructibles, su coloso, sus solares y sus eventos como fichas de datos, sin tocar código.
- **Pruebas:** dureza y daño, botín conservado entre romper y aspirar, obras pagadas a plazos, eventos con el reloj cambiado, números enormes, partidas antiguas.

## 9. Fases propuestas

1. Aspiradora visible (cono, espiral, sonido) con los números actuales. Es lo que más cambia la sensación con menos riesgo.
2. Destructibles con dureza y trozos, convirtiendo las madejas; primera herramienta mejorable.
3. Primer coloso y primer solar reconstruible en el valle.
4. Eventos (lluvia de ovillos y fiebre del oro primero).
5. Aspiradoras industriales visibles y cámara de paseo.

## 10. Riesgos

- **Demasiadas cosas en pantalla en móviles modestos:** por eso los topes fijos y el fundido en trozos mayores. Hay que medirlo en teléfonos reales.
- **Economía:** destrucción y eventos son dinero extra; hay que volver a medir el ritmo.
- **Tono:** la destrucción debe ser de trastos, enredos y cosas abandonadas, nunca de casas habitadas ni de nada vivo, para no chocar con la historia tranquila del Árbol.
- **Dónde se hace:** igual que las fábricas, lo visual depende de la decisión sobre Unity; el núcleo puede avanzar en C#.

## 11. Decisiones que necesito

1. ¿Te encaja el ciclo romper → aspirar → transformar → reconstruir como columna del juego?
2. ¿Aceptas el límite de tono (solo se destruyen trastos y enredos)?
3. ¿Empiezo por la aspiradora visible (fase 1)?
4. ¿Los megaproyectos pasan a ser el mismo sistema de obras, como propongo?
