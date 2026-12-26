# Catopia World: sistemas tycoon y progresión a largo plazo

Estado: propuesta (fases 1 y 2), pendiente de aprobación. No se ha tocado ningún sistema.
El juego es web (three.js), no Unity; ver `PLATAFORMAS.md`.

## Fase 1. Auditoría: qué existe, qué falta

| Sistema | Estado hoy | Qué necesita |
| --- | --- | --- |
| Monedas | Existe (`S.mon`): se ganan repartiendo bocados y se gastan en el tablón | Pasar a números grandes y a varias monedas |
| Recolección | No existe | Nuevo (Valle de los Ovillos) |
| Procesamiento y venta | Solo el horno, como minijuego | Máquinas con entrada, salida y ritmo |
| Mejoras | No existen | Catálogo con coste, nivel y efecto |
| Trabajadores | No existen. Los gatos autónomos (`vida.js`) son la base natural | Tareas asignables sobre la misma IA |
| Construcción | Solo el tablón de los tejados | Sistema de edificios |
| Misiones | 8 de historia, lista fija (`PASOS`) | Motor de misiones por datos |
| Mercado, expediciones, prestigio, producción offline | No existen | Nuevos |
| Guardado | Local, con versión | Formato ampliable, marcas de tiempo, migraciones |
| Datos | Todo escrito en el código | Tablas de datos separadas |

## Fase 2. Arquitectura

### Núcleo de economía (sin gráficos)

- **Recursos como contadores**, nunca un objeto por unidad. En pantalla, un número limitado de piezas visibles (instancias reutilizadas) representa el montón.
- **Números grandes:** mantisa y exponente propios o una biblioteca pequeña; formato abreviado único (mil, M, B, T y después aa, ab…).
- **Productores:** todo lo que produce (máquina, trabajador, edificio) es la misma pieza: `entrada`, `salida`, `ritmo`, `capacidad`, `nivel`. La producción se calcula por fórmula y tiempo, no fotograma a fotograma. Así mil productores cuestan lo mismo que uno.
- **Curvas:** costes geométricos (coste = base × r^nivel), producción lineal o suavemente creciente, hitos que multiplican cada cierto nivel.
- **Cadena:** recoger → descargar → procesar → vender → mejorar → automatizar → construir → proyecto de región → prestigio.
- **Prestigio:** reinicia la economía de la región, conserva historia, gatos, cuaderno y cosméticos, y da «ronroneo eterno», un multiplicador permanente. Se desbloquea tarde.
- **Tablas de datos:** recursos, productores, mejoras, misiones y pedidos en archivos de datos, para equilibrar sin tocar la lógica.

### Producción offline

- Al guardar se anota la hora. Al volver: tiempo = ahora − última hora, con tope (por ejemplo 8 horas, ampliable con mejoras).
- La ganancia se calcula con la misma fórmula de los productores, limitada por el almacén.
- Se muestra un resumen («Mientras dormías…») y se concede una sola vez: se guarda la nueva hora antes de dar la recompensa.
- Contra trampas de reloj: tiempo negativo cuenta como cero y los saltos se recortan al tope. Sin servidor no se puede impedir del todo cambiar la hora del dispositivo; con el tope, el daño es pequeño. Con servidor, se usa su hora.

### Misiones y recompensas sin obligación

- Motor único: condición + recompensa + caducidad opcional, definido por datos.
- **Encargos del día:** tres, se acumulan hasta nueve si no entras; nada se pierde por faltar.
- **Semanales:** objetivos largos que se completan jugando normal.
- Sin rachas que se rompan ni castigos por ausencia. Los eventos temporales dan cosméticos que vuelven en ediciones posteriores.
- Encargos de personajes, objetivos de producción y recompensas por descubrimientos usan el mismo motor.

### Mercado dinámico

- Precio = base × factor que oscila con una semilla diaria (determinista, sin conexión).
- Compradores especiales con pedidos grandes y plazo amplio, ofertas temporales y recursos raros.
- Vender mucho de golpe baja un poco el precio, para que almacenar tenga sentido.

### Expediciones y descubrimientos

- Primera versión: expediciones por tiempo. Envías gatos, eliges zona (cuevas, ruinas) y vuelven con hallazgos según su carácter.
- Los hallazgos (mapas, objetos, criaturas) entran en el cuaderno, que ya existe, y aportan fragmentos del mensaje del muro y pistas de los cristales.
- Zonas ocultas explorables a pie: más adelante, por región.

### Guardado entre Android y Steam

- Guardado local con versión, migraciones y comprobación de integridad.
- La sincronización no es automática: Steam Cloud y Google Play no se comunican. Hace falta un backend con cuenta de jugador, almacenamiento de partidas y hora de servidor (un servicio de terceros o uno propio).
- Regla de conflicto: se comparan las dos partidas y el jugador elige; nunca se suman.
- Monedas de pago y compras: ver `MONETIZACION.md`.

### Rendimiento y escalado

- Economía por fórmulas: coste constante con cualquier cantidad.
- Piezas visibles con instancias y reutilización; trabajadores lejanos piensan menos veces por segundo (ya lo hacen los gatos autónomos).
- Perfiles de calidad por plataforma (pelo, sombras, resolución).
- Guardado por partes y con escritura espaciada, no en cada cambio.
- Medir en teléfonos reales antes de ampliar: hoy el juego es pesado para gama baja.

## Hoja de ruta

| Paso | Qué se construye | Depende de |
| --- | --- | --- |
| 1 | Núcleo de economía: recursos, números grandes, productores, tablas de datos | Nada |
| 2 | Valle de los Ovillos: recoger, mochila, descargar, telar, vender, cinco mejoras, primera automatización | 1 |
| 3 | Producción offline con resumen de regreso | 1, 2 |
| 4 | Motor de misiones por datos; la historia actual migra a él | 1 |
| 5 | Trabajadores gatunos sobre `vida.js` | 2 |
| 6 | Mercado dinámico y pedidos | 2, 4 |
| 7 | Construcción y proyecto de región | 2, 5 |
| 8 | Expediciones y coleccionables | 4, 5 |
| 9 | Prestigio | 2 a 7 equilibrados |
| 10 | Backend y sincronización | Decisión de servicio |

## Riesgos

- **Equilibrio:** una economía de millones se rompe con facilidad; hace falta un simulador automático que juegue miles de partidas.
- **Guardados antiguos:** cada paso cambia el formato; migraciones probadas siempre.
- **Mezcla de tonos:** historia tranquila y tycoon frenético deben convivir; el tycoon se abre por regiones, sin invadir Isla Central.
- **Alcance:** son muchos sistemas. Cada paso debe quedar jugable y probado antes del siguiente.
