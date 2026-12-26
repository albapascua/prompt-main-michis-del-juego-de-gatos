# Catopia World en Unity

Estado: **inicio de la migración**. Aquí está solo el núcleo de reglas en C#. Todavía no hay escenas, modelos ni interfaz de Unity: eso hay que hacerlo con el editor abierto.

## Qué hay

`Assets/Catopia/Nucleo/` — C# puro, sin nada de `UnityEngine` (su `asmdef` lo impide):

| Archivo | Qué es |
|---|---|
| `Cartera.cs` | La única moneda del juego. Todos los sistemas cobran y pagan aquí. |
| `Cifras.cs` | Texto corto para cantidades grandes (12,3 K, 1,0 M, 1,0 aa…). |
| `ValleDatos.cs` | Constantes y fórmulas del Valle de los Ovillos. |
| `ValleNucleo.cs` | Reglas del valle: recoger, mochila, madejas, descarga, telar, venta, mejoras, guardado. |

Es una traducción fiel de `valle.js`. La única diferencia de diseño: las monedas ya no son del valle, son de la `Cartera` común.

## Cómo se prueba sin Unity

    cd unity/Pruebas && dotnet run

42 comprobaciones. La partida del robot da exactamente las mismas cifras que la versión web (`node pruebas/valle-nucleo.js`), así que las dos versiones juegan igual.

## Cómo abrirlo en Unity

1. Instalar Unity 6 LTS con Unity Hub, con los módulos de Android y de Windows.
2. Crear un proyecto nuevo con la plantilla 3D (URP) **dentro de esta carpeta `unity/`**, o crear el proyecto aparte y copiar `Assets/Catopia` dentro de su carpeta `Assets`.
3. Unity compilará el ensamblado `Catopia.Nucleo`. Si no hay errores en la consola, el núcleo está listo para usarse desde las escenas.

La carpeta `Pruebas/` queda fuera de `Assets`, así que Unity la ignora.

## Qué falta (y necesita el editor)

- Escenas, cámara, iluminación y el controlador del gato.
- Modelos, texturas y animaciones (el juego web los genera por código; en Unity hacen falta recursos de arte).
- La parte visual del valle: un `MonoBehaviour` que llame a `ValleNucleo.Paso` y dibuje lo que cuente.
- Interfaz, sonido, guardado en disco, entrada táctil y de mando.
- El resto del juego: historia, vida de los gatos, minijuego del horno, homenaje.

Nada de eso está hecho ni probado.
