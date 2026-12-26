using System;
using System.Globalization;

namespace Catopia.Nucleo
{
    /// <summary>Escribe cantidades grandes de forma corta: 1234 → «1234», 12 345 → «12,3 K», y sigue: M, B, T, aa, ab…</summary>
    public static class Cifras
    {
        static readonly string[] Unidades = { "", "K", "M", "B", "T" };

        public static string Texto(double v)
        {
            if (double.IsNaN(v) || v < 0) return "0";
            if (double.IsInfinity(v)) return "∞";
            if (v < 1e4) return Math.Floor(v).ToString(CultureInfo.InvariantCulture);
            int e = Math.Min((int)Math.Floor(Math.Log10(v) / 3), 104);
            double m = v / Math.Pow(10, e * 3);
            // Math.Log10 redondea justo por debajo de un salto de unidad (999 999 999 999 999 daría 15): se corrige aquí.
            if (m < 1 && e > 1) { e--; m = v / Math.Pow(10, e * 3); }
            else if (m >= 1000 && e < 104) { e++; m = v / Math.Pow(10, e * 3); }
            string u = e < Unidades.Length ? Unidades[e] : new string(new[] { (char)('a' + (e - 5) / 26), (char)('a' + (e - 5) % 26) });
            string n = m >= 100
                ? Math.Floor(m).ToString(CultureInfo.InvariantCulture)
                : (Math.Floor(m * 10) / 10).ToString("0.0", CultureInfo.InvariantCulture).Replace('.', ',');
            return n + " " + u;
        }
    }
}
