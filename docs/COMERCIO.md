# Comercio y logística — propuesta

Estado: **propuesta pendiente de aprobación**. No se ha tocado nada del juego.

Nota: Catopia World es un juego web con three.js, no un proyecto de Unity.

## 1. Auditoría

| Sistema | Qué hay hoy |
|---|---|
| Economía | Monedas de la historia (entregar bocados) y, aparte, monedas del valle (vender fibra). Precio fijo por nivel de mejora. |
| Inventario | No hay inventario general. Hay contadores sueltos: bocados en cestas, mochila, almacén y fibra del valle. |
| Recursos | Ovillos y fibra mágica. |
| Transporte | Solo la carretilla del valle: un ritmo por segundo con un adorno que se mueve. |
| Construcción | Nada con fases (ver `docs/MEGAPROYECTOS.md`). |
| Regiones | La calle y el valle. Una puerta fija entre ambos. |
| Pedidos | Los vecinos piden bocados concretos y pagan monedas: es un sistema de pedidos pequeño que ya funciona. |

Falta lo esencial para comerciar: **más de una región productora** y **un almacén común**. Por eso este sistema va después del núcleo de regiones y de la economía unificada.

## 2. Pieza central: un solo almacén

Para no duplicar inventario ni economía, todo el juego usa un único libro de cuentas:

```
almacen = { region: { recurso: cantidad } }   // números, nada más
```

- La mochila, el almacén del valle, el acopio de una obra y la bodega de un barco son **vistas del mismo libro**, no inventarios distintos.
- Mover mil millones de piedras es restar en un sitio y sumar en otro.

## 3. Comercio entre regiones

Cada región se describe con datos:

```
region = { produce: [...], especialidad, necesita: [...], demanda: { recurso: nivel } }
```

- **Precio = precio base × demanda.** La demanda sube con el tiempo si nadie abastece y baja cuando vendes mucho. Se recalcula cada pocos minutos, no en cada fotograma.
- **Sin pérdidas injustas:** el precio nunca baja de un suelo; vender siempre da algo.
- **Trueque:** intercambiar un recurso por otro a un tipo de cambio visible.
- Ejemplo: el valle produce fibra y necesita madera; el bosque produce madera y necesita fibra. Llevar de uno a otro es el primer negocio.

## 4. Transporte

Un vehículo es una fila de datos, no un objeto con física:

```
vehiculo = { tipo, nivel, ruta, carga, salida }   // dónde está = fórmula sobre el tiempo
```

| Tipo | Capacidad | Velocidad | Dónde | Se desbloquea con |
|---|---|---|---|---|
| Cinta transportadora | Flujo continuo, bajo | — | Dentro de una región | Primeras mejoras |
| Camión | Baja | Media | Misma isla | Almacén |
| Tren | Alta | Media | Misma isla, con vía | Estación |
| Barco | Muy alta | Baja | Entre islas | Puerto |
| Dirigible | Media | Alta | Cualquier isla | Aeropuerto Felino |
| Vehículo automático | Media | Media | Cualquiera, sin atención | Investigación |

- **Mejoras:** capacidad, velocidad y fiabilidad, con las mismas fórmulas por nivel del valle.
- **Mantenimiento sin castigo:** un vehículo sin revisar va más lento, pero nunca se rompe ni pierde la carga. Se revisa con un toque o lo hace un gato mecánico.
- **Miles de unidades:** una flota de 5.000 camiones en la misma ruta es **una fila con cantidad 5.000**. En pantalla se ven como mucho unos 20 vehículos de adorno por región, con instancias.

## 5. Infraestructura

| Edificio | Función |
|---|---|
| Almacén | Sube el tope de recursos de la región |
| Mercado | Vender y comprar en la región; muestra la demanda |
| Estación | Permite trenes |
| Puerto | Permite barcos y abre rutas entre islas |
| Centro logístico | Más rutas simultáneas y reglas de prioridad |

Se construyen con el sistema de fases de los megaproyectos, en pequeño.

## 6. Contratos

Amplían el sistema de pedidos de los vecinos que ya existe.

| Escala | Ejemplo | Plazo | Premio |
|---|---|---|---|
| Pedido pequeño | 20 fibras para Candil | Sin plazo | Monedas |
| Contrato regional | 5.000 de madera para el Bosque | Días | Monedas y reputación |
| Gran contrato | 1 millón de piedra para un puerto | Una semana | Un vehículo o un edificio |
| Contrato especial | Entrega con condiciones (solo dirigible) | Evento | Cosmético o gato visitante |
| Proyecto legendario | Abastecer un megaproyecto entero | Sin plazo | Desbloqueo único |

Sin castigo por no cumplir: un contrato vencido se retira y aparece otro. La reputación solo sube.

## 7. Automatización

Una ruta es: **origen → destino, recurso, vehículos asignados, prioridad y condición**.

- Condiciones sencillas: «enviar cuando haya más de X», «mantener al menos Y en origen», «solo si el precio supera Z».
- Prioridades: obras antes que venta, o al revés.
- Pantalla de rutas: lista con origen, destino, flujo por minuto y un aviso si algo la frena (falta carga, almacén lleno).
- PC: tabla completa y mapa. Móvil: tarjetas y un asistente de tres pasos.

## 8. Progresión

- **Monedas:** el comercio pasa a ser la mayor fuente de ingresos a media partida.
- **Reputación** por región: abre contratos mayores, mejores precios y edificios.
- **Trabajadores:** los gatos de Comercio mejoran precios; los de Exploración abren rutas.
- **Megaproyectos:** se abastecen con rutas; el Aeropuerto da los dirigibles.
- **Expansión:** un puerto abre la isla siguiente.

## 9. Arquitectura y rendimiento

- **Núcleo `comercio.js`**, sin gráficos, probado en Node.
- **Paso por lotes:** las rutas se resuelven una vez por segundo, no por fotograma. Cada ruta es una suma y una resta.
- **Compatible con producción con el juego cerrado:** como todo son flujos por unidad de tiempo, calcular ocho horas es multiplicar, con tope por la capacidad de los almacenes.
- **Android y Steam:** mismos datos; cambia cuánto adorno se dibuja.

## 10. Dependencias

1. Economía unificada (una moneda).
2. Almacén único.
3. Núcleo de región genérico y segunda región.
4. Viaje entre regiones.
5. Megaproyectos (para infraestructura con fases).

## 11. Hoja de ruta

| Paso | Entrega |
|---|---|
| 1 | Almacén único; el valle lo usa sin cambiar cómo se juega |
| 2 | Mercado con demanda variable en dos regiones |
| 3 | Cinta y camión; primera ruta automática |
| 4 | Contratos pequeños y regionales; reputación |
| 5 | Puerto y barcos; comercio entre islas |
| 6 | Tren, dirigible, centro logístico y contratos grandes |

## 12. Riesgos

- **Complejidad para móvil y para niños:** la pantalla de rutas puede abrumar. Debe poder jugarse sin tocarla, con rutas sugeridas.
- **Equilibrio:** una demanda mal ajustada permite dinero infinito. Se prueba con simulación.
- **Orden:** sin segunda región no hay nada que comerciar.

## 13. Decisiones que necesito

1. ¿Apruebas el almacén único como base común (también para obras y océano)?
2. ¿El comercio es opcional para avanzar en la historia, o parte obligatoria?
