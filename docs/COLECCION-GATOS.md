# Colección de gatos y progresión de personajes — propuesta

Estado: **propuesta pendiente de aprobación**. No se ha tocado nada del juego.

Nota: Catopia World es un juego web con three.js, no un proyecto de Unity. La auditoría es de lo que existe de verdad.

## 1. Auditoría: qué hay hoy sobre personajes

| Pieza | Archivo | Qué hace | Se reutiliza para |
|---|---|---|---|
| Fichas | `gatos.js` (`FICHAS`) | Nombre, colores de pelo, tamaño, velocidad, tono de voz, frase. Hoy: Kira, Octavia, Esponjita, Miga y los vecinos. | Base de la ficha de colección: se amplía, no se sustituye. |
| Modelo y animación | `michi.js` | Un único esqueleto de gato con pelo por capas; la ficha cambia colores, tamaño y proporciones. Poses: andar, sentado, tumbado, comer, zarpazo, enfado. | Todos los gatos de colección comparten esqueleto y animaciones. |
| Vida propia | `vida.js` | Necesidades (sueño, hambre, juego, mimo, mundo), rasgos de personalidad, afinidad entre gatos y con el jugador, recuerdos, rutinas y eventos (carreras, regalos, mimos). | Es ya el sistema de «personalidad y vida» pedido. Se extiende a los gatos nuevos. |
| Cuaderno | `historia.js` | Páginas que se desbloquean, con corazones de cariño por gato. | Base de la pantalla de colección. |
| Guardado | `historia.js` | Bloques por sistema, carga tolerante. | Bloque nuevo `coleccion`. |

No existen: rarezas, niveles, habilidades, profesiones, equipamiento, equipos ni forma de conseguir gatos nuevos (salvo Miga, que se gana por historia).

## 2. Principios

1. **Un gato es un personaje, no una herramienta.** Todos viven en el mundo con `vida.js`: duermen, juegan, se hacen amigos. Trabajar es una de sus actividades, no la única.
2. **Ningún gato es inútil.** La rareza da variedad y techo, no obliga. Un equipo de comunes bien llevado rinde.
3. **Nada de pagar por azar.** Los gatos se consiguen jugando. Ver la sección 7.
4. **Kira, Octavia y Esponjita son únicas.** Fuera del sistema de rarezas, con papel narrativo. Su aspecto no se inventa: se usa lo que ya hay en el juego hasta que lleguen tus referencias.

## 3. Rarezas

| Rareza | Cuántos (meta) | Atributos base | Habilidades | Cómo se distingue |
|---|---|---|---|---|
| Common | 30 | ×1,0 | 1 | Pelajes naturales |
| Uncommon | 24 | ×1,1 | 1 + 1 pasiva | Marcas poco habituales |
| Rare | 18 | ×1,25 | 2 | Accesorio propio |
| Epic | 12 | ×1,45 | 2 + 1 pasiva | Animación de reposo propia |
| Legendary | 8 | ×1,7 | 3 | Efecto visual suave (brillo, estela) |
| Mythic | 4 | ×2,0 | 3 + habilidad única | Ligado a un cristal del Árbol |
| Secret | 4 | variable | única | No aparecen en la lista hasta descubrirlos |

Contrapeso: el nivel máximo es el mismo para todos, y un común al máximo iguala a un épico a medio subir. Las rarezas altas cuestan más de subir y de mantener contentas.

## 4. Atributos, profesiones y habilidades

**Atributos** (cuatro, fáciles de leer): Fuerza, Agilidad, Ingenio y Encanto.

**Profesiones** (cada gato tiene una principal y una afición):

| Profesión | Atributo | Qué aporta |
|---|---|---|
| Minería | Fuerza | Piedra y metal |
| Construcción | Fuerza | Avance de megaproyectos |
| Producción | Ingenio | Ritmo de telares y máquinas |
| Investigación | Ingenio | Desbloquea mejoras y recetas |
| Exploración | Agilidad | Expediciones más rápidas y lejanas |
| Pesca | Agilidad | Recursos marinos |
| Comercio | Encanto | Mejores precios |
| Aventuras | Encanto | Misiones de historia y hallazgos raros |

**Por qué nadie sobra:**

- Cada puesto de trabajo admite un número limitado de gatos, así que hacen falta muchos.
- Rendimiento decreciente: el tercer minero aporta menos que el primero. Conviene repartir.
- Los gatos se cansan (ya existe la necesidad de sueño en `vida.js`): hay que rotar.
- Las sinergias premian mezclar rarezas y personalidades, no acumular legendarios.

**Habilidades:** activas (se usan a mano, con espera) y pasivas (siempre). Ejemplos: «Olfato de veta» (+20 % de metal durante 30 s), «Regateo» (la primera venta del día vale doble), «Siesta contagiosa» (los gatos cercanos descansan antes).

## 5. Progresión

- **Nivel y experiencia.** Sube por hacer cosas, no solo por trabajar: jugar, explorar y recibir mimos también dan experiencia. Nivel máximo 50.
- **Habilidades desbloqueables.** En los niveles 5, 15 y 30 se elige entre dos opciones, y se puede cambiar.
- **Evoluciones visuales.** Tres etapas (cachorro, adulto, veterano) que cambian tamaño, pelaje y un detalle. Son hitos de nivel y cariño, no compras.
- **Equipamiento.** Tres huecos: collar, herramienta y sombrero. Se fabrican o se encuentran; se ven puestos en el gato.
- **Afinidad.** Ya existe en `vida.js`: se usa tal cual. Dos gatos que se llevan bien rinden más juntos; dos que se llevan mal, menos.
- **Equipos y sinergias.** Equipos de hasta 4. Ejemplos: «Camada» (mismo pelaje), «Opuestos» (un dormilón y un inquieto), «Las tres de casa» (Kira, Octavia y Esponjita juntas).
- **Entrenamiento.** Minijuegos cortos por atributo, con límite diario suave. Nunca obligatorio.

## 6. Descubrimiento

| Vía | Ejemplo |
|---|---|
| Exploración | Un gato que solo aparece de noche en el Bosque Bigotes |
| Rescate | Como Miga: ganarse su confianza con paciencia |
| Misiones | Recompensa de un megaproyecto o de la historia |
| Secretos | Seguir unas huellas, resolver un acertijo del cuaderno |
| Acontecimientos | Visitantes de temporada, que vuelven cada año |

Cada gato tiene una **pista** visible en la colección antes de conseguirlo («Dicen que le gusta el pescado a medianoche»). La forma de conseguirlo es siempre conocida y alcanzable.

Carbón y Trapito no entran en la colección: su lugar es el homenaje.

## 7. Monetización compatible

- No hay cajas, sobres ni tiradas de pago.
- Lo que se puede vender: accesorios cosméticos y gatos concretos **con nombre y precio a la vista**, nunca al azar, y nunca los de mayor rareza.
- Los Mythic y Secret solo se consiguen jugando.
- En móvil el público puede incluir niños: sin presión de tiempo ni ofertas con cuenta atrás.

## 8. Interfaz de colección

Una pantalla nueva, con el sistema de diseño Noche de cristal:

- **Cuadrícula** de retratos con marco del color de la rareza. Los no descubiertos son una silueta con su pista.
- **Filtros** por rareza, profesión y región, y un contador «37 / 100 descubiertos».
- **Ficha**: el gato en 3D girable, nombre, rareza, personalidad en una frase, los cuatro atributos, habilidades, equipo puesto, amigos y enemistades, y qué está haciendo ahora mismo.
- **PC**: cuadrícula ancha con ficha al lado. **Móvil**: cuadrícula de 3 columnas y ficha a pantalla completa.
- Los retratos se generan una vez desde el propio modelo 3D y se guardan, para no dibujar cien gatos a la vez.

## 9. Arquitectura de datos

```
// Definición (fija, viene con el juego)
GATOS = { id: { nombre, rareza, profesion, aficion, base: {f,a,i,e}, pelaje: {...},
                habilidades: [...], rasgos: {...}, pista, origen } }

// Estado (se guarda), solo de los gatos que tienes
coleccion = { tengo: { id: { nivel, xp, etapa, equipo: [..], elegidas: [..], puesto } },
              vistos: [ids], equipos: [[ids]] }
```

- La afinidad y los recuerdos siguen en `vida.js`, sin duplicar.
- **Colecciones grandes:** con cien gatos, solo los de la región actual existen como personajes en escena (unos 8 a 12). El resto son datos: su trabajo y su vida se calculan con fórmulas, y cuando llegas se colocan donde «estaban».
- Móvil: menos gatos en escena y menos capas de pelo (ya existe ese ajuste).

## 10. Plan de implementación

1. **Datos y núcleo** (`coleccion.js`): definiciones, nivel, experiencia, guardado. Pruebas en Node. Los cuatro gatos actuales pasan a tener ficha sin cambiar su comportamiento.
2. **Pantalla de colección** con los gatos que ya existen y siluetas con pista.
3. **Primeros 8 gatos nuevos** (comunes y poco comunes), cada uno con su forma de conseguirlo.
4. **Profesiones** conectadas al valle (producción y comercio primero).
5. **Habilidades, equipamiento y sinergias.**
6. **Evoluciones, entrenamiento y rarezas altas**, por tandas.

## 11. Riesgos

- **Cien gatos con identidad propia es mucho contenido.** Con un solo esqueleto se pueden variar pelaje, tamaño y accesorios, pero «animaciones propias» para cada uno no es realista; propongo animación propia solo desde Epic.
- **Equilibrio** entre rarezas y profesiones: necesita simulación.
- **Retratos e ilustraciones:** si queréis ilustración dibujada por gato, es trabajo de un artista.

## 12. Decisiones que necesito

1. ¿Cuántos gatos para la primera versión? Propongo 20, no 100.
2. ¿Los protagonistas trabajan como los demás, o solo dan ventajas de equipo y de historia?
3. ¿Retratos generados desde el modelo 3D, o ilustraciones dibujadas?
