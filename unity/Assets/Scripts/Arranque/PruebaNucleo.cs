using Catopia.Nucleo;
using UnityEngine;

namespace Catopia.Arranque
{
    /// <summary>
    /// Comprobación de que el núcleo de reglas funciona dentro de Unity.
    /// Se pone en un objeto vacío de la escena de arranque y, al pulsar Play, enseña en pantalla
    /// el Valle de los Ovillos trabajando solo con una carretilla. No es el juego: es un panel de prueba.
    /// </summary>
    public sealed class PruebaNucleo : MonoBehaviour
    {
        Cartera cartera;
        ValleNucleo valle;

        void Awake()
        {
            cartera = new Cartera();
            valle = new ValleNucleo(cartera);
            // Empieza con la carretilla comprada (la sexta mejora) para que produzca sin jugador.
            valle.Carga(new ValleGuardado { niv = new[] { 0, 0, 0, 0, 0, 1 } });
        }

        void Update()
        {
            valle.Paso(Mathf.Min(Time.deltaTime, 0.1f));
        }

        void OnGUI()
        {
            float k = Mathf.Max(1f, Screen.height / 480f);
            GUI.matrix = Matrix4x4.Scale(new Vector3(k, k, 1f));
            GUILayout.BeginArea(new Rect(12, 12, 330, 300), GUI.skin.box);
            GUILayout.Label("CATOPIA WORLD · prueba del núcleo");
            GUILayout.Label("Almacén (ovillos): " + Cifras.Texto(valle.Almacen));
            GUILayout.Label("Fibra mágica: " + Cifras.Texto(valle.Fibra));
            GUILayout.Label("Monedas: " + Cifras.Texto(cartera.Monedas));
            var m = valle.Mision();
            GUILayout.Label("Misión: " + m.Texto + "  (" + Cifras.Texto(m.Va) + "/" + Cifras.Texto(m.Meta) + ")");
            if (GUILayout.Button("Vender la fibra")) valle.Vende();
            if (m.Hecha && GUILayout.Button("Cobrar la misión (+" + Cifras.Texto(m.Premio) + ")")) valle.Cobra();
            GUILayout.EndArea();
        }
    }
}
