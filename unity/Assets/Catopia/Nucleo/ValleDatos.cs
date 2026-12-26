using System;

namespace Catopia.Nucleo
{
    public enum Mejora { Mochila, Aspiradora, Patas, Telar, Mercado, Carretilla }

    public readonly struct Punto
    {
        public readonly double X, Z;
        public Punto(double x, double z) { X = x; Z = z; }
        public double Dist(double x, double z) => Math.Sqrt((X - x) * (X - x) + (Z - z) * (Z - z));
    }

    public readonly struct Zona
    {
        public readonly double X, Z, R;
        public Zona(double x, double z, double r) { X = x; Z = z; R = r; }
        public bool Dentro(double x, double z) => Math.Sqrt((X - x) * (X - x) + (Z - z) * (Z - z)) < R;
    }

    public sealed class DatosMejora
    {
        public readonly string Nombre, Descripcion;
        public readonly double CosteBase, Crecimiento;
        public readonly int NivelMaximo;
        public DatosMejora(string nombre, string descripcion, double costeBase, double crecimiento, int nivelMaximo)
        { Nombre = nombre; Descripcion = descripcion; CosteBase = costeBase; Crecimiento = crecimiento; NivelMaximo = nivelMaximo; }
    }

    /// <summary>
    /// Constantes del Valle de los Ovillos. Coordenadas locales: x de -13 a 13, z de -8 a 8.
    /// Los edificios van al fondo, a la izquierda; el prado, a la derecha.
    /// </summary>
    public static class ValleDatos
    {
        public const double LimX0 = -13.4, LimX1 = 13.4, LimZ0 = -8.4, LimZ1 = 8.4;
        public const double PradoX0 = 0.8, PradoX1 = 12.5, PradoZ0 = -7.5, PradoZ1 = 7.5;
        public static readonly Punto Entrada = new Punto(-12.2, 3.2), Almacen = new Punto(-8, -5.9), Telar = new Punto(-4.4, -5.9);
        public static readonly Zona Tienda = new Zona(-11.4, -3.3, 1.7), Descarga = new Zona(-8, -3.1, 1.5), Venta = new Zona(-1.2, -3.3, 1.5);
        public static readonly Punto[] Madejas = { new Punto(2.5, -5), new Punto(10, -3.5), new Punto(5.5, 4.5), new Punto(11, 6) };

        public const int Ovillos = 64, PorFibra = 2, Golpes = 3, Suelta = 8, MaxSueltos = 48, Version = 1;
        public const double TiempoOvillo = 14, TiempoMadeja = 38, TiempoSuelto = 60;
        /// <summary>Con el juego cerrado no cuenta menos de un minuto ni más de dos horas.</summary>
        public const double FueraMin = 60, FueraMax = 2 * 3600;

        public static readonly DatosMejora[] Mejoras =
        {
            new DatosMejora("Mochila", "Caben más ovillos en cada viaje", 12, 1.55, 40),
            new DatosMejora("Aspiradora", "Atrae los ovillos desde más lejos", 20, 1.75, 12),
            new DatosMejora("Patas ligeras", "Corres más por el valle", 30, 1.9, 8),
            new DatosMejora("Telar", "Hila fibra más deprisa", 25, 1.6, 60),
            new DatosMejora("Mercado", "Cada fibra se vende más cara", 45, 1.7, 60),
            new DatosMejora("Carretilla", "Recoge ovillos sola y los lleva al almacén", 150, 1.65, 60),
        };

        public static DatosMejora De(Mejora m) => Mejoras[(int)m];

        // Lo que da cada mejora según su nivel. Todo son fórmulas: no hay objetos que crezcan con la partida.
        public static int Capacidad(int n) => (int)Math.Round(10 * Math.Pow(1.38, n), MidpointRounding.AwayFromZero);
        public static double Radio(int n) => 0.85 + 0.32 * n;
        public static double Velocidad(int n) => 1 + 0.06 * n;
        /// <summary>Fibras por segundo.</summary>
        public static double RitmoTelar(int n) => 1.2 * Math.Pow(1.32, n);
        public static double Precio(int n) => Math.Round(3 * Math.Pow(1.3, n), MidpointRounding.AwayFromZero);
        /// <summary>Ovillos por segundo que trae la carretilla.</summary>
        public static double RitmoCarretilla(int n) => n > 0 ? 0.8 * Math.Pow(1.34, n - 1) : 0;
        public static double Coste(Mejora m, int nivel) => Math.Ceiling(De(m).CosteBase * Math.Pow(De(m).Crecimiento, nivel));
    }
}
