# Mega fábricas satisfactorias — diseño técnico y visual

Estado: **propuesta, pendiente de aprobación**. No se ha implementado nada.

## 1. De dónde partimos

- El Valle de los Ovillos ya es una fábrica mínima: **recoger → almacén → telar → vender**, con una carretilla que recoge sola.
- Sus reglas están separadas de los gráficos y existen en JavaScript y en C# con las mismas pruebas. Es la base sobre la que se construye.
- Hoy las máquinas son números con un edificio quieto delante: el telar tiene una rueda que gira y poco más. No hay cintas ni objetos circulando.
- No existe inventario general ni más recursos que ovillos y fibra. Las fábricas necesitan los dos, y deben usar **el** inventario y **la** cartera del juego, no unos propios.

## 2. Idea central

**La fábrica es un número; lo que se ve es un espectáculo fiel a ese número.**

- Por dentro, cada máquina es una cuenta: tantas unidades por segundo entran, tantas salen. Millones de unidades cuestan lo mismo de calcular que diez.
- Por fuera se dibuja una muestra: unas decenas de objetos por cinta, que representan el caudal real. Cuando el caudal crece, los objetos van más juntos, más rápidos y más grandes (ovillo → paca → contenedor), no más numerosos.
- Así el móvil dibuja siempre lo mismo y el jugador ve una fábrica cada vez más bestia.

## 3. Máquinas

Todas comparten ficha: entradas, salidas, capacidad, velocidad, consumo y mejoras.

| Máquina | Qué hace | Por qué da gusto mirarla |
|---|---|---|
| Aspiradora industrial | Recoge sola de una zona del prado | Los ovillos se estiran y entran en espiral por la boca |
| Cinta transportadora | Lleva de una máquina a otra | Objetos en fila, con bamboleo; curvas y subidas |
| Clasificadora | Separa por color o calidad en varias salidas | Palas que desvían con un «clac» rítmico |
| Trituradora | Deshace ovillos en hebra | Rodillos que muerden, lluvia de hilos |
| Prensa | Compacta hebra en pacas | Golpe seco, la paca sale cuadrada y temblando |
| Telar (ya existe) | Hila fibra mágica | Rueda y lanzadera; el hilo brilla |
| Horno de tinte | Tiñe fibra y le sube el valor | Vapor de color, la fibra cambia de tono al salir |
| Multiplicador | Cada cierto tiempo duplica una tanda | Carga, destello y salen dos |
| Empaquetadora | Convierte producto en cajas para vender | Caja que se pliega, lazo y sello |
| Almacén automático | Guarda y sirve; es el inventario visto | Estanterías que se llenan a la vista |
| Robots de producción (gatos mecánicos) | Mueven carga donde no llega una cinta | Andan como gatos, cargan a la espalda |

Consumo: las máquinas grandes gastan **energía de ronroneo**, que producen gatos trabajadores descansados. Une las fábricas con los gatos en vez de añadir un recurso frío. (Decisión abierta.)

## 4. Cadenas de producción

Primera cadena propuesta, que amplía la actual sin romperla:

```
ovillos → [trituradora] → hebra → [telar] → fibra → [horno de tinte] → fibra teñida → [empaquetadora] → cajas → venta
                                     └──────────→ (se puede vender en cualquier punto, cada paso vale más)
```

- Vender antes es más rápido; llegar al final paga mucho más. El jugador decide.
- **Construcción guiada, no libre, en la primera versión:** cada zona tiene huecos preparados donde se compra y coloca la máquina, y las cintas se tienden solas. Es mucho más fácil de usar con el pulgar y de equilibrar. La construcción libre con cintas a mano se deja para más adelante, sobre la misma base.
- El cuello de botella se señala solo: la máquina que frena la cadena parpadea y enseña qué le falta.

## 5. Respuesta satisfactoria

Cada máquina cumple las cinco preguntas de la filosofía del juego.

- **Visual:** objetos que circulan de verdad por las cintas, transformación visible (entra una cosa, sale otra), partículas con forma (hilos, chispas, vapor de color), luz que late con el ritmo de trabajo, contador flotante de producción por segundo.
- **Sonora:** cada máquina tiene su sonido en bucle, corto y agradable, que **se acelera con su nivel**; los sonidos de varias máquinas están afinados entre sí para que la fábrica entera suene a música de fondo y no a ruido. Los eventos (paca prensada, caja sellada) llevan variaciones para no repetirse.
- **Recompensa:** al vender, las cajas salen volando y las monedas llegan en cascada al contador.
- **Con el dedo:** tocar una máquina le da un empujón breve (trabaja al doble unos segundos), para que estar presente compense sin ser obligatorio.

## 6. Evolución visual

Cada máquina tiene cinco aspectos, que cambian en los niveles 1, 10, 25, 50 y 100:

1. Madera y cuerda, hecha a mano.
2. Refuerzos de metal y una chimenea.
3. Doble de grande, con tuberías.
4. Acabado en oro y cristal, luces.
5. Versión «mágica»: piezas flotando, estela de brillo.

El cambio de aspecto es un momento en sí: la máquina se sacude, estalla en partículas y aparece la nueva.

## 7. Diseño técnico

- **Núcleo sin motor** (`Catopia.Nucleo`), ampliando lo que hay:
  - `Recurso` y un **inventario único** (el almacén y la fibra del valle pasan a ser entradas de ese inventario; las partidas actuales se convierten al cargar).
  - `Maquina` como dato: receta (entradas → salidas), ritmo por nivel, capacidad de entrada y salida, consumo, coste de mejora.
  - `Cadena`: grafo de máquinas. Cada paso reparte caudales entre máquinas con cantidades y restos, como ya hace el telar. Sin objetos por unidad.
  - **Producción con el juego cerrado:** se calcula de golpe hallando el cuello de botella de la cadena, igual que ahora con carretilla y telar.
  - Cifras enormes con el mismo formato y los mismos topes que ya usa el juego.
- **Vista:** objetos de cinta reutilizados y dibujados por tandas; número fijo por cinta según la calidad gráfica; partículas del motor; nivel de detalle por distancia (lejos, la máquina solo late).
- **Datos:** cada máquina y cada receta son fichas editables, para equilibrar sin tocar código.
- **Pruebas:** conservación (nada se crea ni se pierde entre máquinas), cuello de botella, igualdad entre calcular de golpe y simular paso a paso, números enormes, partidas antiguas.
- **Presupuesto propuesto en móvil:** como mucho unos 300 objetos de cinta visibles y unas pocas llamadas de dibujado por tipo de objeto, sea cual sea la producción.

## 8. Cómo encaja con lo demás

- **Economía:** misma moneda y misma regla de costes (crecen más deprisa que lo que dan).
- **Misiones:** las de fábrica entran en la cadena de misiones existente.
- **Megaproyectos y comercio** (propuestas aparte): las fábricas son quienes producen sus materiales y sus mercancías.
- **Gatos trabajadores** (propuesta de colección): atienden máquinas y dan energía de ronroneo.
- **Regiones:** cada región aporta su recurso y una o dos máquinas propias.

## 9. Fases propuestas

1. Inventario único y recursos en el núcleo, con conversión de partidas. Sin nada visible nuevo.
2. Una cinta de verdad entre el almacén y el telar actuales: probar la sensación antes de construir más.
3. Trituradora y empaquetadora: primera cadena de cuatro pasos, con huecos guiados.
4. Evolución visual por niveles y sonido afinado.
5. Resto de máquinas, energía de ronroneo, cuello de botella señalado.
6. Construcción libre (si se aprueba).

## 10. Riesgos

- **La sensación no se puede comprobar con pruebas automáticas.** Las cifras sí; que dé gusto, solo jugándolo. La fase 2 existe para eso.
- **Dónde se construye.** Con la migración a Unity en marcha y la versión web congelada, lo visual de las fábricas tendría que esperar a Unity; el núcleo puede avanzar ya en C#.
- **Equilibrio:** más pasos en la cadena multiplican el dinero; hay que volver a medir el ritmo con el robot de pruebas.
- **Sonido:** hoy todo es sintetizado y no hay música; una identidad sonora de este nivel pide un diseñador de sonido o una biblioteca con licencia.

## 11. Decisiones que necesito

1. ¿Construcción guiada primero (recomendado) o libre desde el principio?
2. ¿Energía de ronroneo como consumo de las máquinas?
3. ¿La primera cadena propuesta (hebra, fibra, fibra teñida, cajas) te encaja?
4. ¿Empiezo por el núcleo en C# (fase 1) mientras se decide lo de Unity?
