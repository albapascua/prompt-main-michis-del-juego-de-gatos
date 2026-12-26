# Catopia World: modelo comercial y capa de monetización

Estado: propuesta, pendiente de aprobación. No se ha integrado ningún SDK ni se ha tocado el juego.

## 1. Modelo por plataforma

### Android: gratis con compras opcionales

| Vía | Qué es | Límite |
| --- | --- | --- |
| Anuncio recompensado | El jugador lo pide para duplicar una venta o acelerar una máquina un rato | Siempre voluntario; tope diario; la misma recompensa se puede ganar jugando |
| Intersticial | Pantalla completa entre zonas | Como mucho uno cada varios minutos; nunca durante recolección, minijuegos, escenas ni en la primera sesión |
| Quitar anuncios | Compra única | Elimina los intersticiales para siempre; los recompensados siguen siendo opcionales |
| Cosméticos | Collares, gorros, pelajes de fantasía, decoración | Sin efecto en la economía |
| Moneda premium | «Cascabeles» | También se gana jugando (misiones, logros); nunca compra progreso de historia |
| Packs de contenido | Regiones o historias extra | Compra directa, sin azar |

Fuera del modelo: cajas de azar de pago, temporizadores que solo se quitan pagando, ofertas con cuenta atrás falsa, anuncios disfrazados de botones del juego y cualquier bloqueo de la historia.

### Steam: de pago

- Precio único, sin anuncios, sin moneda premium de pago y sin tienda de compras.
- Los cosméticos y la moneda premium se consiguen jugando.
- Los packs de contenido de Android van incluidos o se venden como expansiones (DLC).
- La economía de PC se ajusta aparte: sin anuncios que dupliquen, las recompensas base suben para que el ritmo sea el mismo.

## 2. Arquitectura

Una capa `Comercio` separada del núcleo. El juego solo conoce esta interfaz:

- `catalogo()` → productos disponibles en esta plataforma.
- `comprar(id)` → resultado: concedido, cancelado o pendiente.
- `restaurar()` → devuelve las compras permanentes del jugador.
- `puedeAnuncio(tipo)` y `verAnuncio(tipo)` → concedido o no.
- `tiene(derecho)` → por ejemplo `sin_anuncios`, `pack_bosque`.

Implementaciones:

- **Android:** Google Play Billing y un SDK de anuncios, a través de complementos nativos del contenedor.
- **Steam:** sin anuncios ni compras dentro del juego; `tiene()` responde según el juego base y los DLC que posea el jugador.
- **Web y pruebas:** una versión simulada para probar la economía sin dinero real.

El núcleo concede recompensas solo por **derechos** (`tiene`) y **recibos** con identificador único. Así la lógica es la misma en todas las plataformas.

## 3. Puntos que hay que resolver antes de integrar

- **Google Play Billing.** Productos consumibles (moneda) y no consumibles (quitar anuncios, packs). Hay que confirmar cada compra o Google la reembolsa. La versión mínima exigida cambia cada año: revisar antes de integrar. No la he comprobado.
- **Anuncios.** Google Mobile Ads es la opción natural; alternativa, una mediación con varias redes. Revisar versión, peso y compatibilidad con el contenedor. Tampoco lo he comprobado.
- **Restauración.** Las compras permanentes se recuperan desde la tienda al reinstalar; la moneda gastada no.
- **Validación.** Lo seguro es validar los recibos en un servidor propio. Sin servidor, la validación en el dispositivo es más débil; hay que decidir si el riesgo compensa al principio.
- **Duplicación de recompensas.** Cada recibo y cada anuncio visto lleva un identificador que se guarda como «ya concedido» antes de dar la recompensa; si el guardado falla, no se concede dos veces.
- **Consentimiento y privacidad.** Formulario de consentimiento para anuncios en Europa, política de privacidad, ficha de seguridad de datos de Google Play y clasificación por edad. Un juego de gatos atrae a menores: si el público incluye niños, se aplican las normas de familias de Google Play, que limitan mucho la publicidad. **Hay que decidir el público objetivo antes que nada.**
- **Entre plataformas.** Regla propuesta: las compras no se trasladan de Android a Steam ni al revés. Si algún día hay cuenta común, se comparte el progreso, no la moneda de pago.

## 4. Equilibrio de la economía

- Todo el contenido de historia se completa gratis.
- Un anuncio recompensado ahorra tiempo, no abre nada exclusivo.
- La moneda premium tiene fuentes gratuitas regulares.
- Antes de poner precios: medir cuánto tarda un jugador gratuito en cada hito con la versión simulada.

## 5. Fases

1. Capa `Comercio` con la versión simulada y los puntos de recompensa en el juego (sin SDK).
2. Ajuste de la economía con datos de juego reales.
3. Decisiones de público, privacidad y validación.
4. Integración de Billing y anuncios en Android, con pruebas de compra, reembolso y restauración.
5. Página de Steam, precio y, más adelante, expansiones.
