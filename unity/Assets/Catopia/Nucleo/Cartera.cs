using System;

namespace Catopia.Nucleo
{
    /// <summary>La única moneda del juego. Todos los sistemas (historia, valle, obras, comercio) cobran y pagan aquí.</summary>
    public sealed class Cartera
    {
        public const double Tope = 1e300;

        public double Monedas { get; private set; }
        public double GanadoTotal { get; private set; }

        /// <summary>Se lanza con la cantidad ganada (positiva) o gastada (negativa).</summary>
        public event Action<double> Cambio;

        public bool Puede(double coste) => coste >= 0 && Monedas >= coste;

        public void Gana(double cuanto)
        {
            if (!(cuanto > 0) || double.IsInfinity(cuanto)) return;
            Monedas = Math.Min(Tope, Monedas + cuanto);
            GanadoTotal = Math.Min(Tope, GanadoTotal + cuanto);
            Cambio?.Invoke(cuanto);
        }

        public bool Gasta(double coste)
        {
            if (!Puede(coste)) return false;
            Monedas -= coste;
            Cambio?.Invoke(-coste);
            return true;
        }

        /// <summary>Solo para cargar una partida: acepta únicamente números razonables.</summary>
        public void Carga(double monedas, double ganado)
        {
            Monedas = Sano(monedas);
            GanadoTotal = Math.Max(Sano(ganado), Monedas);
        }

        static double Sano(double v) => double.IsNaN(v) || double.IsInfinity(v) || v < 0 ? 0 : Math.Min(v, Tope);
    }
}
