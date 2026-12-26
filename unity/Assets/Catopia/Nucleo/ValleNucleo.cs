using System;
using System.Collections.Generic;

namespace Catopia.Nucleo
{
    public enum TipoEvento { Coge, Llena, Descarga, Venta, Golpe, Revienta, Madeja, MejoraComprada, MisionCobrada }

    /// <summary>Algo que ha pasado en el valle, para que la parte visual lo enseñe (un sonido, unas chispas, un número que sube).</summary>
    public readonly struct EventoValle
    {
        public readonly TipoEvento Tipo;
        public readonly double X, Z, Valor;
        public readonly int Dato;
        public EventoValle(TipoEvento tipo, double x = 0, double z = 0, double valor = 0, int dato = 0) { Tipo = tipo; X = x; Z = z; Valor = valor; Dato = dato; }
    }

    /// <summary>La misión en curso, lista para enseñarla.</summary>
    public readonly struct EstadoMision
    {
        public readonly string Texto; public readonly double Va, Meta, Premio; public readonly bool Hecha;
        public EstadoMision(string texto, double va, double meta, double premio, bool hecha) { Texto = texto; Va = va; Meta = meta; Premio = premio; Hecha = hecha; }
    }

    /// <summary>Lo que el valle hizo solo mientras el juego estaba cerrado.</summary>
    public readonly struct ResumenFuera
    {
        public readonly double Segundos, Ovillos, Fibra;
        public readonly bool Tope;
        public ResumenFuera(double segundos, double ovillos, double fibra, bool tope) { Segundos = segundos; Ovillos = ovillos; Fibra = fibra; Tope = tope; }
    }

    public sealed class Ovillo { public double X, Z, Espera; public int Color; public bool Disponible => Espera <= 0; }
    public sealed class Madeja { public double X, Z, Espera; public int Vida; }
    public sealed class Suelto { public double X, Z, Queda; public int Color; }

    /// <summary>Lo que se guarda del valle. Las monedas no están aquí: viven en la Cartera, que es de todo el juego.</summary>
    [Serializable]
    public sealed class ValleGuardado
    {
        public int v = ValleDatos.Version;
        public int moch;
        public double alm, fib;
        public int[] niv = new int[6];
        public double totOvillos, totFibra, totMonedas, totVentas, totMadejas;
        public int mis;
    }

    /// <summary>
    /// Reglas y economía del Valle de los Ovillos. No usa nada de Unity: se puede probar solo
    /// y funciona igual en Android y en PC. La escena solo lo llama y dibuja lo que cuenta.
    /// </summary>
    public sealed class ValleNucleo
    {
        public readonly Cartera Cartera;
        public readonly List<Ovillo> Campo = new List<Ovillo>();
        public readonly List<Madeja> Madejas = new List<Madeja>();
        public readonly List<Suelto> Sueltos = new List<Suelto>();
        public readonly int[] Nivel = new int[6];

        public int Mochila { get; private set; }
        public double Almacen { get; private set; }
        public double Fibra { get; private set; }
        public double TotalOvillos { get; private set; }
        public double TotalFibra { get; private set; }
        public double TotalMonedas { get; private set; }
        public double TotalVentas { get; private set; }
        public double TotalMadejas { get; private set; }
        /// <summary>Cuántas misiones se han cobrado ya.</summary>
        public int Misiones { get; private set; }
        public bool Hilando { get; private set; }
        public bool Descargando { get; private set; }

        readonly List<EventoValle> eventos = new List<EventoValle>();
        readonly long semilla;
        double restoTelar, restoCarretilla, restoDescarga;
        bool avisada;

        public ValleNucleo(Cartera cartera, long semilla = 7)
        {
            Cartera = cartera ?? throw new ArgumentNullException(nameof(cartera));
            this.semilla = semilla;
            Nuevo();
        }

        public int Capacidad => ValleDatos.Capacidad(Nivel[(int)Mejora.Mochila]);
        public bool Llena => Mochila >= Capacidad;
        public int NivelDe(Mejora m) => Nivel[(int)m];
        public double Coste(Mejora m) => ValleDatos.Coste(m, NivelDe(m));
        public bool Tope(Mejora m) => NivelDe(m) >= ValleDatos.De(m).NivelMaximo;
        public bool Puede(Mejora m) => !Tope(m) && Cartera.Puede(Coste(m));

        /// <summary>Deja el valle como al empezar. No toca la Cartera.</summary>
        public void Nuevo()
        {
            Mochila = 0; Almacen = 0; Fibra = 0; TotalOvillos = TotalFibra = TotalMonedas = TotalVentas = TotalMadejas = 0; Misiones = 0;
            Array.Clear(Nivel, 0, Nivel.Length);
            Campo.Clear(); Madejas.Clear(); Sueltos.Clear(); eventos.Clear();
            restoTelar = restoCarretilla = restoDescarga = 0; avisada = false; Hilando = Descargando = false;

            // Generador sencillo y repetible: el mismo prado en todas las plataformas y en las pruebas.
            long r = semilla;
            double Azar() { r = r * 16807 % 2147483647; return r / 2147483647.0; }
            int seguro = 0;
            while (Campo.Count < ValleDatos.Ovillos && seguro++ < 4000)
            {
                double x = ValleDatos.PradoX0 + Azar() * (ValleDatos.PradoX1 - ValleDatos.PradoX0);
                double z = ValleDatos.PradoZ0 + Azar() * (ValleDatos.PradoZ1 - ValleDatos.PradoZ0);
                bool ocupado = false;
                foreach (var o in Campo) if (Dist(o.X, o.Z, x, z) < 1.05) { ocupado = true; break; }
                if (!ocupado) foreach (var m in ValleDatos.Madejas) if (m.Dist(x, z) < 1.6) { ocupado = true; break; }
                if (!ocupado) Campo.Add(new Ovillo { X = x, Z = z, Color = Campo.Count % 5 });
            }
            foreach (var m in ValleDatos.Madejas) Madejas.Add(new Madeja { X = m.X, Z = m.Z, Vida = ValleDatos.Golpes });
        }

        public bool Compra(Mejora m)
        {
            if (!Puede(m) || !Cartera.Gasta(Coste(m))) return false;
            Nivel[(int)m]++;
            eventos.Add(new EventoValle(TipoEvento.MejoraComprada, dato: (int)m));
            return true;
        }

        /// <summary>Zarpazo desde (x, z) mirando hacia (dx, dz). Al tercero la madeja revienta y suelta ovillos por el suelo.</summary>
        public bool Golpe(double x, double z, double dx, double dz)
        {
            foreach (var m in Madejas)
            {
                if (m.Vida <= 0) continue;
                double ax = m.X - x, az = m.Z - z, d = Math.Sqrt(ax * ax + az * az);
                if (d == 0) d = 1;
                if (d > 2.1 || (ax * dx + az * dz) / d < 0.2) continue;
                m.Vida--;
                eventos.Add(new EventoValle(TipoEvento.Golpe, m.X, m.Z, dato: m.Vida));
                if (m.Vida <= 0)
                {
                    m.Espera = ValleDatos.TiempoMadeja;
                    for (int i = 0; i < ValleDatos.Suelta && Sueltos.Count < ValleDatos.MaxSueltos; i++)
                    {
                        double a = (double)i / ValleDatos.Suelta * Math.PI * 2 + d, q = 1.1 + i % 3 * 0.55;
                        Sueltos.Add(new Suelto
                        {
                            X = Math.Max(ValleDatos.LimX0 + 0.6, Math.Min(ValleDatos.LimX1 - 0.6, m.X + Math.Sin(a) * q)),
                            Z = Math.Max(ValleDatos.LimZ0 + 0.6, Math.Min(ValleDatos.LimZ1 - 0.6, m.Z + Math.Cos(a) * q)),
                            Color = i % 5, Queda = ValleDatos.TiempoSuelto,
                        });
                    }
                    TotalMadejas++;
                    eventos.Add(new EventoValle(TipoEvento.Revienta, m.X, m.Z));
                }
                return true;
            }
            return false;
        }

        /// <summary>Vende toda la fibra. Devuelve las monedas ganadas.</summary>
        public double Vende()
        {
            double n = Math.Floor(Fibra);
            if (n < 1) return 0;
            double g = n * ValleDatos.Precio(NivelDe(Mejora.Mercado));
            Fibra -= n;
            Cartera.Gana(g);
            TotalMonedas = Math.Min(Cartera.Tope, TotalMonedas + g);
            TotalVentas++;
            eventos.Add(new EventoValle(TipoEvento.Venta, valor: g, dato: (int)Math.Min(n, int.MaxValue)));
            return g;
        }

        /// <summary>Avanza el valle sin jugador dentro: la carretilla y el telar siguen trabajando.</summary>
        public void Paso(double dt) => Paso(dt, false, 0, 0);

        /// <summary>Avanza el valle con el jugador en (x, z), en coordenadas del valle.</summary>
        public void Paso(double dt, double x, double z) => Paso(dt, true, x, z);

        void Paso(double dt, bool hayJugador, double jx, double jz)
        {
            dt = Math.Max(0, Math.Min(dt, 0.25));
            foreach (var o in Campo) if (o.Espera > 0) o.Espera -= dt;
            foreach (var m in Madejas)
                if (m.Vida <= 0 && (m.Espera -= dt) <= 0) { m.Vida = ValleDatos.Golpes; eventos.Add(new EventoValle(TipoEvento.Madeja, m.X, m.Z)); }
            for (int i = Sueltos.Count - 1; i >= 0; i--) if ((Sueltos[i].Queda -= dt) <= 0) Sueltos.RemoveAt(i);

            Descargando = false;
            if (hayJugador)
            {
                double radio = ValleDatos.Radio(NivelDe(Mejora.Aspiradora));
                int cap = Capacidad, valor = ValleDatos.Valor(NivelDe(Mejora.Mochila));
                if (Mochila < cap)
                    foreach (var o in Campo)
                    {
                        if (o.Espera > 0 || Dist(o.X, o.Z, jx, jz) > radio) continue;
                        o.Espera = ValleDatos.TiempoOvillo; { var q = Math.Min(valor, cap - Mochila); Mochila += q; TotalOvillos += q; }
                        eventos.Add(new EventoValle(TipoEvento.Coge, o.X, o.Z, dato: o.Color));
                        if (Mochila >= cap) break;
                    }
                if (Mochila < cap)
                    for (int i = Sueltos.Count - 1; i >= 0; i--)
                    {
                        var o = Sueltos[i];
                        if (Dist(o.X, o.Z, jx, jz) > radio + 0.3) continue;
                        Sueltos.RemoveAt(i); { var q = Math.Min(valor, cap - Mochila); Mochila += q; TotalOvillos += q; }
                        eventos.Add(new EventoValle(TipoEvento.Coge, o.X, o.Z, dato: o.Color));
                        if (Mochila >= cap) break;
                    }
                if (Mochila >= cap && !avisada) { avisada = true; eventos.Add(new EventoValle(TipoEvento.Llena)); }
                if (Mochila < cap) avisada = false;

                if (Mochila > 0 && ValleDatos.Descarga.Dentro(jx, jz))
                {
                    Descargando = true;
                    restoDescarga += dt * Math.Max(12, cap * 0.9);
                    int n = (int)Math.Min(Mochila, Math.Floor(restoDescarga));
                    if (n > 0) { restoDescarga -= n; Mochila -= n; Almacen += n; eventos.Add(new EventoValle(TipoEvento.Descarga, dato: n)); }
                }
                else restoDescarga = 0;
            }

            // La carretilla trae ovillos sola; el telar convierte los del almacén en fibra.
            double ritmo = ValleDatos.RitmoCarretilla(NivelDe(Mejora.Carretilla));
            if (ritmo > 0)
            {
                restoCarretilla += ritmo * dt;
                double n = Math.Floor(restoCarretilla);
                if (n > 0) { restoCarretilla -= n; Almacen = Math.Min(Cartera.Tope, Almacen + n); TotalOvillos = Math.Min(Cartera.Tope, TotalOvillos + n); }
            }
            // El almacén y la fibra son siempre números enteros: lo que se ve es lo que se puede vender.
            double hay = Math.Floor(Almacen / ValleDatos.PorFibra);
            Hilando = hay > 0;
            if (hay > 0)
            {
                restoTelar += ValleDatos.RitmoTelar(NivelDe(Mejora.Telar)) * dt;
                double f = Math.Min(Math.Floor(restoTelar), hay);
                if (f > 0) { restoTelar -= f; Almacen -= f * ValleDatos.PorFibra; Fibra = Math.Min(Cartera.Tope, Fibra + f); TotalFibra = Math.Min(Cartera.Tope, TotalFibra + f); }
            }
            else restoTelar = 0;
        }

        /// <summary>
        /// Suma lo que el valle ha hecho solo durante ese tiempo con el juego cerrado o en segundo plano.
        /// Se calcula de una vez, sin simular: la carretilla trae ovillos y el telar hila lo que le da tiempo.
        /// No vende: eso lo hace el jugador. Devuelve null si no hay nada que contar.
        /// </summary>
        public ResumenFuera? Fuera(double segundos)
        {
            if (double.IsNaN(segundos) || segundos < ValleDatos.FueraMin) return null;
            double t = Math.Min(segundos, ValleDatos.FueraMax);
            double ov = Math.Floor(ValleDatos.RitmoCarretilla(NivelDe(Mejora.Carretilla)) * t);
            double fib = Math.Min(Math.Floor(ValleDatos.RitmoTelar(NivelDe(Mejora.Telar)) * t), Math.Floor((Almacen + ov) / ValleDatos.PorFibra));
            if (ov < 1 && fib < 1) return null;
            Almacen = Math.Min(Cartera.Tope, Almacen + ov - fib * ValleDatos.PorFibra);
            Fibra = Math.Min(Cartera.Tope, Fibra + fib);
            TotalOvillos = Math.Min(Cartera.Tope, TotalOvillos + ov);
            TotalFibra = Math.Min(Cartera.Tope, TotalFibra + fib);
            foreach (var o in Campo) o.Espera = 0;
            foreach (var m in Madejas) { m.Vida = ValleDatos.Golpes; m.Espera = 0; }
            return new ResumenFuera(t, ov, fib, segundos > ValleDatos.FueraMax);
        }

        /// <summary>La misión en curso. Acabada la lista, siguen misiones de hilar cada vez más, sin fin.</summary>
        public EstadoMision Mision()
        {
            string texto; Medida mira; double meta, premio;
            if (Misiones < ValleDatos.Misiones.Length) { var d = ValleDatos.Misiones[Misiones]; texto = d.Texto; mira = d.Mira; meta = d.Meta; premio = d.Premio; }
            else
            {
                int n = Math.Min(Misiones - ValleDatos.Misiones.Length, 90);
                meta = 2000 * Math.Pow(3, n); premio = Math.Round(meta * 0.6, MidpointRounding.AwayFromZero);
                texto = "Hila " + Cifras.Texto(meta) + " fibras en total"; mira = Medida.Fibra;
            }
            double va;
            switch (mira)
            {
                case Medida.Ovillos: va = TotalOvillos; break;
                case Medida.Ventas: va = TotalVentas; break;
                case Medida.Madejas: va = TotalMadejas; break;
                case Medida.Fibra: va = TotalFibra; break;
                case Medida.Monedas: va = TotalMonedas; break;
                case Medida.NivelMochila: va = NivelDe(Mejora.Mochila); break;
                case Medida.NivelCarretilla: va = NivelDe(Mejora.Carretilla); break;
                default: va = 0; foreach (int x in Nivel) va += x; break;
            }
            return new EstadoMision(texto, Math.Min(va, meta), meta, premio, va >= meta);
        }

        /// <summary>Cobra la misión acabada y pasa a la siguiente. El premio no cuenta como «ganado vendiendo».</summary>
        public double Cobra()
        {
            var m = Mision();
            if (!m.Hecha) return 0;
            Cartera.Gana(m.Premio);
            Misiones++;
            eventos.Add(new EventoValle(TipoEvento.MisionCobrada, valor: m.Premio));
            return m.Premio;
        }

        /// <summary>Devuelve lo que ha pasado desde la última llamada y vacía la lista. Reutiliza el búfer que se le pasa.</summary>
        public void Eventos(List<EventoValle> destino)
        {
            destino.Clear();
            destino.AddRange(eventos);
            eventos.Clear();
        }

        public ValleGuardado Guarda()
        {
            var g = new ValleGuardado { moch = Mochila, alm = Almacen, fib = Fibra, totOvillos = TotalOvillos, totFibra = TotalFibra, totMonedas = TotalMonedas, totVentas = TotalVentas, totMadejas = TotalMadejas, mis = Misiones };
            Array.Copy(Nivel, g.niv, Nivel.Length);
            return g;
        }

        /// <summary>Acepta solo números razonables: un guardado roto o de otra versión no rompe la partida.</summary>
        public bool Carga(ValleGuardado d)
        {
            Nuevo();
            if (d == null || d.v != ValleDatos.Version) return false;
            for (int i = 0; i < Nivel.Length; i++)
                Nivel[i] = d.niv != null && i < d.niv.Length ? Math.Max(0, Math.Min(d.niv[i], ValleDatos.Mejoras[i].NivelMaximo)) : 0;
            Mochila = Math.Max(0, Math.Min(d.moch, Capacidad));
            Almacen = Math.Floor(Sano(d.alm)); Fibra = Math.Floor(Sano(d.fib));
            TotalOvillos = Sano(d.totOvillos); TotalFibra = Sano(d.totFibra); TotalMonedas = Sano(d.totMonedas); TotalVentas = Sano(d.totVentas);
            TotalMadejas = Sano(d.totMadejas); Misiones = Math.Max(0, Math.Min(d.mis, 1000000));
            return true;
        }

        static double Sano(double v) => double.IsNaN(v) || double.IsInfinity(v) || v < 0 ? 0 : Math.Min(v, Cartera.Tope);
        static double Dist(double ax, double az, double bx, double bz) => Math.Sqrt((ax - bx) * (ax - bx) + (az - bz) * (az - bz));
    }
}
