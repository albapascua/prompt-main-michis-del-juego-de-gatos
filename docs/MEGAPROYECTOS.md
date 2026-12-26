# Megaconstrucciones — propuesta

Estado: **propuesta pendiente de aprobación**. No se ha tocado nada del juego.

Nota de partida: Catopia World no es un proyecto de Unity, es un juego web con three.js. Todo lo que sigue está pensado para ese motor; los principios (contadores en vez de objetos) son los mismos.

## 1. Auditoría: qué existe hoy

| Sistema | Estado real | Sirve de base para |
|---|---|---|
| Construcción | Solo un caso: el tablón de la calle (pagas 25 monedas y aparece). No hay fases. | Nada reutilizable; el sistema es nuevo. |
| Recursos | Valle de los Ovillos: ovillos → fibra mágica → monedas del valle. Enteros, con formato de cifras grandes (K, M, B, T, aa…). | Primer material y moneda de las obras. |
| Economía | `valle.js`: fórmulas por nivel (`ValleF`), seis mejoras, costes exponenciales. Las monedas de la historia van aparte. | Mismo patrón de fórmulas para las obras. |
| Trabajadores | Solo la carretilla del valle (un ritmo de ovillos por segundo y un adorno que se mueve). | Mismo patrón: un número, no un agente simulado. |
| Automatización | Telar y carretilla, calculados con fórmula en cada paso. | Igual para las máquinas de obra. |
| Producción con el juego cerrado | **No existe.** Está propuesta en `docs/SISTEMAS-TYCOON.md`, sin aprobar. | Las obras la necesitan: es un requisito previo. |
| Exploración y regiones | Solo la Isla Central (la calle) y el valle. El guion anuncia el Bosque Bigotes. | Las obras serían la forma de abrir regiones. |
| Historia | Misiones `PASOS`, escenas `GUION`, cuaderno, siete cristales del Árbol (uno despierto). | Cada megaproyecto puede custodiar un cristal. |
| Guardado | Un solo objeto en `localStorage`, con bloques por sistema (`s`, `vida`, `valle`) y carga tolerante a fallos. | Un bloque nuevo `obras`. |

Conclusión: el sistema de megaconstrucciones es nuevo, pero encaja sobre el patrón que ya funciona en el valle (núcleo de reglas sin gráficos + vista aparte + bloque propio en el guardado).

## 2. Arquitectura

Dos piezas, igual que el valle:

- **`obras.js` — núcleo.** Solo datos y reglas. Sin three.js ni DOM. Se prueba con Node.
- **`obras3d.js` — vista.** Dibuja el estado de cada obra, las animaciones y los paneles.

### Datos: una obra es una tabla, no código

```
OBRAS = {
  castillo: {
    nombre, region, requiere: { cristales, obra },
    fases: [
      { nombre: 'Cimientos',  pide: { piedra: 2e3, monedas: 5e3 },  trabajo: 600,  premio: {...} },
      { nombre: 'Estructura', pide: { piedra: 2e4, madera: 8e3 },   trabajo: 3600, premio: {...} },
      ...
    ],
    alAcabar: { desbloquea: [...] }
  }
}
```

Añadir un séptimo megaproyecto es añadir una entrada a la tabla y su modelo 3D. No se toca el núcleo.

### Estado guardado por obra (cuatro números)

```
{ fase: 2, entregado: { piedra: 15400, madera: 2000 }, hecho: 1830.5, cuadrilla: { albanil: 3, ... } }
```

Eso es todo lo que existe de una obra que pide diez millones de piedras: **un contador**, no diez millones de objetos.

### Cómo avanza una fase

1. **Entregar.** El jugador (o una máquina) aporta materiales al acopio de la obra. Se puede entregar poco a poco.
2. **Trabajar.** Con materiales en el acopio, la cuadrilla convierte materiales en avance: `avance por segundo = suma de la cuadrilla × máquinas`. Sin materiales, la obra se para (y se ve parada).
3. **Rematar.** Al llegar al 100 %, se cobra el premio de la fase y cambia el aspecto.

El avance se calcula con una fórmula sobre el tiempo transcurrido, así que funciona igual con el juego abierto, en otra región o cerrado (con tope).

## 3. Cómo se ve crecer (sin millones de objetos)

Cada megaproyecto es un único modelo dividido en **cinco capas**: cimientos, estructura, paredes, decoración y acabado.

- Cada capa se compone de piezas (bloques, vigas, torres). Una capa tiene entre 20 y 80 piezas, dibujadas con instancias (una sola llamada de dibujo por tipo de pieza).
- El porcentaje de la fase decide **cuántas piezas están colocadas**. Al 37 % de «Paredes», el 37 % de los bloques de pared está puesto.
- Cada pieza nueva llega con una animación corta: baja con una grúa, cae con polvo y un golpe.
- Mientras hay trabajo: andamios, una grúa que gira, gatos obreros con casco que van y vienen (de 3 a 6 figuras, da igual que la cuadrilla sea de 5 o de 5.000), chispas y sonido de martillo.
- Parada por falta de material: la grúa se detiene y sale un cartel «Falta piedra».
- De lejos y en móvil: menos piezas por capa y sin obreros animados (perfil de calidad).

Presupuesto por obra visible: unas 300 instancias y menos de 10 llamadas de dibujo. Solo se anima la obra que está en pantalla.

## 4. Materiales, trabajadores y máquinas

**Materiales** (contadores, como los ovillos):

| Material | De dónde sale | Lo usan sobre todo |
|---|---|---|
| Fibra mágica | Valle de los Ovillos (ya existe) | Todas, en decoración |
| Madera | Bosque Bigotes | Castillo, Parque |
| Piedra | Cantera | Castillo, Santuario |
| Metal | Mina / fundición | Parque, Aeropuerto, Estación |
| Vidrio de mar | Costa | Ciudad submarina |
| Polvo de estrella | Expediciones | Estación espacial, Santuario |

Cada región nueva es, en el fondo, otro «valle» con su recurso: la recolección masiva alimenta las obras.

**Trabajadores especializados** (un número por oficio, con nivel):

- Albañiles: cimientos y paredes.
- Carpinteros: estructura.
- Herreros: máquinas y metal.
- Buzos: solo ciudad submarina.
- Pilotos: aeropuerto y estación.
- Artistas: decoración y acabado.

Cada fase dice qué oficio cuenta. Un oficio que no toca rinde al 25 %. Los gatos de la casa (Kira, Octavia, Esponjita, Miga) pueden ser capataces: un multiplicador según el cariño que ya mide `vida.js`.

**Máquinas** (se compran una vez y se mejoran):

- Grúa: multiplica el avance.
- Cinta transportadora: lleva sola materiales del almacén de una región a la obra.
- Hormigonera, sierra, fundición: convierten un material en otro más valioso.

## 5. Los seis megaproyectos

Cifras orientativas; el ajuste fino se hace con un robot de pruebas, como en el valle.

| # | Proyecto | Región | Se abre con | Coste total aproximado | Al terminarlo |
|---|---|---|---|---|---|
| 1 | Castillo Felino | Isla Central | 1 cristal | miles | Sala del trono (decorable), oficio de capataz, abre el Bosque Bigotes |
| 2 | Parque de atracciones | Bosque Bigotes | Castillo + 2 cristales | decenas de miles | Minijuegos de feria, ingresos pasivos por visitantes |
| 3 | Ciudad submarina | Costa | Parque + 3 cristales | cientos de miles | Región bajo el agua, buzos, vidrio de mar en masa |
| 4 | Aeropuerto Felino | Meseta | Ciudad + 4 cristales | millones | Expediciones a islas lejanas, viaje rápido entre regiones |
| 5 | Estación espacial | Órbita | Aeropuerto + 5 cristales | cientos de millones | Polvo de estrella, vista del mundo desde arriba |
| 6 | Santuario del Árbol | Isla Central | Las cinco + 6 cristales | miles de millones | Despierta el séptimo cristal: final de la historia y nuevo ciclo (prestigio) |

Cada proyecto tiene las cinco fases (cimientos, estructura, paredes, decoración, acabado). Cada fase cuesta unas 6 veces más que la anterior y da un premio propio:

- Fases 1 a 4: monedas, un trabajador o una máquina, y una página del cuaderno.
- Fase 5: el desbloqueo exclusivo, una escena de historia y un cristal.

## 6. Integración

- **Economía:** las obras son el gran destino del dinero y los materiales; evitan que la moneda se acumule sin uso.
- **Recolección masiva:** cada región produce el material de la obra siguiente.
- **Producción con el juego cerrado:** la obra avanza mientras tenga materiales, con un tope de horas. Al volver, un resumen: «Mientras no estabas: Paredes 41 % → 68 %».
- **Trabajadores:** se contratan con monedas y se asignan por obra.
- **Exploración:** las expediciones traen materiales raros y planos de decoración.
- **Historia:** cada obra custodia un cristal; el Santuario cierra el misterio del Árbol.
- **Regiones:** terminar una obra abre la siguiente región.

## 7. Requisitos previos (lo que hay que tener antes)

1. **Decidir la moneda.** Hoy hay dos: monedas de la historia y monedas del valle. Las obras necesitan una economía única o un cambio claro entre ambas.
2. **Producción con el juego cerrado**, con tope (está en `docs/SISTEMAS-TYCOON.md`, sin aprobar).
3. **Viajar entre regiones.** Hoy solo hay una puerta fija al valle; hace falta un mapa o un sistema de puertas.
4. **Un sitio físico** para la primera obra en la Isla Central.

## 8. Propuesta de implementación por pasos

Cada paso se entrega probado y jugable antes de empezar el siguiente.

1. **Núcleo de obras** con una sola obra de prueba y sus pruebas en Node (fases, entregas, avance, premios, guardado, cifras enormes).
2. **Castillo Felino, visible.** Las cinco capas, la colocación de piezas por porcentaje, grúa y obreros. Solo pide fibra y monedas del valle.
3. **Trabajadores y una máquina** (grúa), con su panel en la interfaz Noche de cristal.
4. **Avance con el juego cerrado** y resumen al volver.
5. **Segundo material y segunda región** (madera, Bosque Bigotes), y con ellos el Parque.
6. El resto de proyectos, uno por entrega, cada uno con su región.

## 9. Riesgos

- **Arte.** Seis megaproyectos con cinco capas cada uno son treinta estados visuales. Hoy los modelos se hacen con formas básicas por código; para calidad comercial harán falta modelos hechos por un artista 3D. Es el mayor coste del sistema.
- **Ritmo.** De miles a miles de millones exige que la producción crezca al mismo paso; hay que ajustarlo con simulación antes de dibujar nada.
- **Alcance.** Cada proyecto arrastra una región entera. Es contenido para muchos meses, no para una entrega.
- **Móvil.** Varias obras visibles a la vez no caben en el presupuesto gráfico; solo se dibuja la de la región actual.

## 10. Decisiones que necesito

1. ¿Una sola moneda para todo el juego, o se mantienen separadas con un cambio?
2. ¿Empiezo por los pasos 1 y 2 (núcleo + Castillo con fibra y monedas del valle)?
3. ¿Los modelos de las obras los hago yo con formas sencillas por ahora, o esperáis a tener arte propio?
