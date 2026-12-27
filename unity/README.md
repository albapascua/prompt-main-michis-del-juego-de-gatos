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

65 comprobaciones. La partida del robot da exactamente las mismas cifras que la versión web (`node pruebas/valle-nucleo.js`), así que las dos versiones juegan igual.

## Cómo abrirlo en Unity

La carpeta `unity/` ya tiene la estructura de carpetas acordada (`docs/MIGRACION-UNITY.md` §6), pero **todavía no se ha abierto nunca con Unity**: los ajustes del proyecto los crea el editor la primera vez.

1. Instalar Unity 6 LTS con Unity Hub, con el módulo de Android.
2. En Unity Hub: **Add → Add project from disk** y elegir esta carpeta `unity/`. Unity avisará de que no tiene versión asignada: elegir Unity 6 y aceptar.
3. Esperar a que importe. Si la consola no enseña errores, el ensamblado `Catopia.Nucleo` ha compilado.
4. Instalar el paquete **Universal RP** desde *Window → Package Manager* y crear su configuración (o pedírselo a la IA que trabaje en ese ordenador).
5. Crear una escena, guardarla como `Assets/Scenes/Arranque`, añadir un objeto vacío y ponerle el componente **PruebaNucleo**. Al pulsar Play debe verse un panel con el almacén y la fibra subiendo solos.

`Assets/Scripts/Arranque/PruebaNucleo.cs` es solo ese panel de prueba. Se ha comprobado que compila contra las firmas de Unity, **no** que funcione dentro del editor.

La carpeta `Pruebas/` queda fuera de `Assets`, así que Unity la ignora.

## Qué falta (y necesita el editor)

- Escenas, cámara, iluminación y el controlador del gato.
- Modelos, texturas y animaciones (el juego web los genera por código; en Unity hacen falta recursos de arte).
- La parte visual del valle: un `MonoBehaviour` que llame a `ValleNucleo.Paso` y dibuje lo que cuente.
- Interfaz, sonido, guardado en disco, entrada táctil y de mando.
- El resto del juego: historia, vida de los gatos, minijuego del horno, homenaje.

Nada de eso está hecho ni probado.
