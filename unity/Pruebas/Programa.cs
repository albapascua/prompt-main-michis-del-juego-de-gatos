// Pruebas del núcleo de Catopia World, fuera de Unity: cd unity/Pruebas && dotnet run
// Son las mismas comprobaciones que pruebas/valle-nucleo.js hace sobre la versión web.
using System;
using System.Collections.Generic;
using System.Linq;
using Catopia.Nucleo;

static class Programa
{
    static int hechas;
    static void Ok(bool c, string m) { if (!c) throw new Exception("FALLA: " + m); hechas++; }
    static readonly Mejora[] Todas = (Mejora[])Enum.GetValues(typeof(Mejora));

    static int Main()
    {
        try { Cifra(); Reglas(); Guardado(); Grandes(); JuegoCerrado(); Misiones(); Ovillos(); Robot(); }
        catch (Exception e) { Console.WriteLine(e.Message); return 1; }
        Console.WriteLine(hechas + " comprobaciones · sin errores");
        return 0;
    }

    static void Cifra()
    {
        Ok(Cifras.Texto(0) == "0" && Cifras.Texto(9999.9) == "9999" && Cifras.Texto(12345) == "12,3 K" && Cifras.Texto(1e6) == "1,0 M" && Cifras.Texto(2.5e9) == "2,5 B" && Cifras.Texto(999e12) == "999 T", "cifras: " + Cifras.Texto(12345) + " " + Cifras.Texto(999e12));
        Ok(Cifras.Texto(1e15) == "1,0 aa" && Cifras.Texto(1e18) == "1,0 ab" && Cifras.Texto(1e300).Length < 9 && Cifras.Texto(double.PositiveInfinity) == "∞" && Cifras.Texto(double.NaN) == "0" && Cifras.Texto(-5) == "0", "cifras grandes: " + Cifras.Texto(1e15) + " " + Cifras.Texto(1e300));
        Ok(Cifras.Texto(999999999999999) == "999 T" && Cifras.Texto(999999) == "999 K" && Cifras.Texto(9999.99) == "9999", "cifras justo bajo un salto de unidad: " + Cifras.Texto(999999999999999));
    }

    static void Avanza(ValleNucleo v, double segundos) { for (int i = 0; i < segundos * 60; i++) v.Paso(1 / 60.0); }

    static void Reglas()
    {
        var c = new Cartera(); var v = new ValleNucleo(c); var ev = new List<EventoValle>();
        Ok(v.Campo.Count == ValleDatos.Ovillos, "ovillos en el campo: " + v.Campo.Count);
        Ok(v.Campo.All(o => o.X >= ValleDatos.PradoX0 && o.X <= ValleDatos.PradoX1 && o.Z >= ValleDatos.PradoZ0 && o.Z <= ValleDatos.PradoZ1), "ovillos dentro del prado");

        var o0 = v.Campo[0]; v.Paso(0.016, o0.X, o0.Z); Ok(v.Mochila >= 1 && !o0.Disponible, "recoge al pasar por encima");
        foreach (var o in v.Campo) v.Paso(0.016, o.X, o.Z);
        Ok(v.Mochila == v.Capacidad && v.Capacidad == 10, "la mochila no pasa de su tope: " + v.Mochila);
        v.Eventos(ev); Ok(ev.Any(e => e.Tipo == TipoEvento.Llena), "avisa de mochila llena");
        int cogidos = v.Campo.Count(o => !o.Disponible); Avanza(v, ValleDatos.TiempoOvillo + 1);
        Ok(cogidos == 10 && v.Campo.All(o => o.Disponible), "los ovillos vuelven a salir");

        for (int i = 0; i < 120; i++) v.Paso(1 / 60.0, ValleDatos.Descarga.X, ValleDatos.Descarga.Z);
        Ok(v.Mochila == 0, "descarga la mochila entera");
        Avanza(v, 10); Ok(v.Fibra == 10.0 / ValleDatos.PorFibra && v.Almacen == 0, "el telar hila 2 ovillos por fibra: " + v.Fibra);
        Ok(v.Vende() == 15 && c.Monedas == 15 && v.Fibra == 0 && v.Vende() == 0, "vende la fibra y cobra en la cartera: " + c.Monedas);

        Ok(!v.Puede(Mejora.Aspiradora) && v.Puede(Mejora.Mochila) && v.Compra(Mejora.Mochila) && c.Monedas == 3 && v.Capacidad == 13 && !v.Compra(Mejora.Mochila), "compra y sube la mochila");

        var m = v.Madejas[0];
        Ok(!v.Golpe(m.X - 1, m.Z, -1, 0), "de espaldas no golpea"); Ok(!v.Golpe(m.X - 5, m.Z, 1, 0), "de lejos no golpea");
        for (int i = 0; i < 3; i++) Ok(v.Golpe(m.X - 1, m.Z, 1, 0), "golpe " + i);
        Ok(m.Vida == 0 && v.Sueltos.Count == ValleDatos.Suelta && !v.Golpe(m.X - 1, m.Z, 1, 0), "la madeja revienta y suelta ovillos");
        int antes = v.Mochila; v.Paso(0.016, v.Sueltos[0].X, v.Sueltos[0].Z); Ok(v.Mochila > antes, "los sueltos se recogen");
        Avanza(v, ValleDatos.TiempoMadeja + 1); Ok(m.Vida == ValleDatos.Golpes, "la madeja vuelve a crecer");
        for (int k = 0; k < 12; k++) { foreach (var q in v.Madejas) q.Vida = 1; foreach (var q in v.Madejas) v.Golpe(q.X - 1, q.Z, 1, 0); }
        Ok(v.Sueltos.Count <= ValleDatos.MaxSueltos && v.Sueltos.Count > 40, "los ovillos sueltos tienen tope: " + v.Sueltos.Count);

        // la cartera es única: otro sistema puede gastar lo que ganó el valle
        var c2 = new Cartera(); int avisos = 0; c2.Cambio += _ => avisos++;
        c2.Gana(10); Ok(c2.Gasta(4) && !c2.Gasta(7) && c2.Monedas == 6 && c2.GanadoTotal == 10 && avisos == 2, "cartera: gana, gasta y avisa");
        c2.Gana(-5); c2.Gana(double.NaN); c2.Gana(double.PositiveInfinity); Ok(c2.Monedas == 6 && !c2.Puede(-1), "cartera: rechaza cantidades absurdas");
    }

    static void Guardado()
    {
        var c = new Cartera(); var v = new ValleNucleo(c);
        foreach (var o in v.Campo) v.Paso(0.016, o.X, o.Z);
        for (int i = 0; i < 120; i++) v.Paso(1 / 60.0, ValleDatos.Descarga.X, ValleDatos.Descarga.Z);
        Avanza(v, 3); c.Gana(500); v.Compra(Mejora.Telar); v.Compra(Mejora.Carretilla);
        var g = v.Guarda(); var w = new ValleNucleo(new Cartera()); Ok(w.Carga(g), "carga un guardado bueno");
        var g2 = w.Guarda();
        Ok(g.moch == g2.moch && g.alm == g2.alm && g.fib == g2.fib && g.niv.SequenceEqual(g2.niv) && g.totOvillos == g2.totOvillos && g.totFibra == g2.totFibra, "guardar y cargar da lo mismo");

        var malos = new[]
        {
            null, new ValleGuardado { v = 99 }, new ValleGuardado { niv = null },
            new ValleGuardado { moch = int.MaxValue, alm = double.NaN, fib = double.PositiveInfinity, niv = new[] { -4, 100000 }, totOvillos = -1, totVentas = double.NegativeInfinity },
            new ValleGuardado { moch = -7, alm = -3, fib = 1e308, niv = new[] { 1, 2, 3, 4, 5, 6, 7, 8, 9 } },
        };
        foreach (var malo in malos)
        {
            var z = new ValleNucleo(new Cartera()); z.Carga(malo); var s = z.Guarda();
            var numeros = new[] { s.moch, s.alm, s.fib, s.totOvillos, s.totFibra, s.totMonedas, s.totVentas }.Concat(s.niv.Select(n => (double)n));
            Ok(numeros.All(x => !double.IsNaN(x) && !double.IsInfinity(x) && x >= 0) && s.moch <= z.Capacidad && s.niv[1] <= 12, "guardado roto");
            z.Paso(0.1, 0, 0);
        }
        var car = new Cartera(); car.Carga(double.NaN, -3); Ok(car.Monedas == 0 && car.GanadoTotal == 0, "cartera: guardado roto");
        car.Carga(50, 10); Ok(car.Monedas == 50 && car.GanadoTotal == 50, "cartera: lo ganado nunca es menos que lo que hay");
    }

    static void Grandes()
    {
        var c = new Cartera(); c.Carga(1e300, 1e300); var big = new ValleNucleo(c);
        big.Carga(new ValleGuardado { alm = 1e300, fib = 1e300, niv = new[] { 0, 0, 0, 60, 60, 60 } });
        for (int i = 0; i < 600; i++) { big.Paso(0.1); big.Vende(); }
        Ok(!double.IsInfinity(c.Monedas) && !double.IsNaN(c.Monedas) && !double.IsInfinity(big.Fibra) && !double.IsInfinity(big.Almacen), "no desborda con cifras enormes");

        var rico = new Cartera(); rico.Carga(1e300, 1e300); var t = new ValleNucleo(rico);
        foreach (var k in Todas) { int n = 0; while (t.Compra(k) && n++ < 999) { } Ok(t.Tope(k) && !t.Puede(k) && !double.IsInfinity(t.Coste(k)), "tope de " + k); }
    }

    static void JuegoCerrado()
    {
        var f = new ValleNucleo(new Cartera());
        Ok(f.Fuera(3600) == null, "sin carretilla ni almacén, fuera no pasa nada");
        f.Carga(new ValleGuardado { alm = 11 });
        Ok(f.Fuera(30) == null && f.Fuera(-5) == null && f.Fuera(double.NaN) == null, "menos de un minuto o tiempos absurdos no cuentan");
        var r = f.Fuera(600); Ok(r.HasValue && r.Value.Fibra == 5 && r.Value.Ovillos == 0 && f.Almacen == 1 && f.Fibra == 5 && !r.Value.Tope, "hila lo que había en el almacén");
        f.Carga(new ValleGuardado { niv = new[] { 0, 0, 0, 0, 0, 1 } }); r = f.Fuera(1000);
        Ok(r.Value.Ovillos == 800 && r.Value.Fibra == 400 && f.Almacen == 0 && f.Fibra == 400, "la carretilla trae y el telar hila: " + r.Value.Ovillos + "/" + r.Value.Fibra);

        foreach (var (nivel, seg) in new[] { (3, 900), (20, 300) })
        {
            var a = new ValleNucleo(new Cartera()); a.Carga(new ValleGuardado { niv = new[] { 0, 0, 0, 0, 0, nivel } });
            var b = new ValleNucleo(new Cartera()); b.Carga(new ValleGuardado { niv = new[] { 0, 0, 0, 0, 0, nivel } });
            for (int i = 0; i < seg * 30; i++) a.Paso(1 / 30.0);
            b.Fuera(seg);
            Ok(Math.Abs(a.Fibra - b.Fibra) <= 2 && Math.Abs(a.Almacen - b.Almacen) <= 4, "fuera da lo mismo que jugando (carretilla " + nivel + "): " + a.Fibra + "/" + a.Almacen + " y " + b.Fibra + "/" + b.Almacen);
        }
        var c = new Cartera(); var g = new ValleNucleo(c); g.Carga(new ValleGuardado { niv = new[] { 0, 0, 0, 0, 0, 1 } }); r = g.Fuera(1e12);
        Ok(r.Value.Tope && r.Value.Segundos == ValleDatos.FueraMax && r.Value.Ovillos == Math.Floor(0.8 * 7200), "un año fuera cuenta como dos horas");
        Ok(c.Monedas == 0, "fuera no vende ni da monedas");
    }

    static void Ovillos()
    {
        Ok(ValleDatos.Valor(0) == 1 && ValleDatos.Valor(3) == 1 && ValleDatos.Valor(10) == 4 && ValleDatos.Valor(40) > 2000, "valor del ovillo");
        foreach (int niv in new[] { 0, 5, 10, 20, 40 })
        {
            var w = new ValleNucleo(new Cartera()); w.Carga(new ValleGuardado { niv = new[] { niv, 0, 0, 0, 0, 0 } }); int rec = 0;
            foreach (var o in w.Campo) { if (w.Llena) break; w.Paso(0.016, o.X, o.Z); rec++; }
            Ok(w.Mochila == w.Capacidad && rec <= 30, "mochila de nivel " + niv + " llena tras " + rec + " pasadas");
        }
    }

    static void Misiones()
    {
        var c = new Cartera(); var q = new ValleNucleo(c); var mi = q.Mision();
        Ok(mi.Texto == "Recoge 20 ovillos" && mi.Va == 0 && mi.Meta == 20 && !mi.Hecha && q.Cobra() == 0 && q.Misiones == 0, "la primera misión y no se cobra sin acabarla");
        q.Carga(new ValleGuardado { totOvillos = 25 }); mi = q.Mision();
        Ok(mi.Hecha && mi.Va == 20 && q.Cobra() == 10 && c.Monedas == 10 && q.Misiones == 1 && q.TotalMonedas == 0 && q.Cobra() == 0, "se cobra una sola vez y el premio va a la cartera");
        var ev = new List<EventoValle>(); q.Eventos(ev); Ok(ev.Any(e => e.Tipo == TipoEvento.MisionCobrada), "avisa al cobrar");
        q.Carga(new ValleGuardado { mis = 2 }); c.Gana(100); q.Compra(Mejora.Mochila); Ok(q.Mision().Hecha && q.Mision().Texto.Contains("mejora"), "la misión de comprar mira los niveles");
        q.Cobra(); var md = q.Madejas[0]; for (int i = 0; i < 3; i++) q.Golpe(md.X - 1, md.Z, 1, 0); Ok(q.TotalMadejas == 1 && q.Mision().Hecha, "reventar una madeja cuenta");
        var qq = new ValleNucleo(new Cartera()); qq.Carga(q.Guarda()); Ok(qq.Misiones == q.Misiones && qq.TotalMadejas == 1, "las misiones se guardan");

        var rica = new Cartera(); var fin = new ValleNucleo(rica);
        fin.Carga(new ValleGuardado { niv = new[] { 40, 12, 8, 60, 60, 60 }, totOvillos = 1e300, totFibra = 1e300, totMonedas = 1e300, totVentas = 1e300, totMadejas = 1e300 });
        int cob = 0; while (fin.Cobra() > 0 && cob++ < 500) { } var ult = fin.Mision();
        Ok(fin.Misiones > ValleDatos.Misiones.Length + 80 && !double.IsInfinity(rica.Monedas) && !double.IsInfinity(ult.Premio) && !double.IsInfinity(ult.Meta) && ult.Texto.Length < 40, "misiones sin fin: " + fin.Misiones + " cobradas");
        var sig = new ValleNucleo(new Cartera()); sig.Carga(new ValleGuardado { mis = ValleDatos.Misiones.Length });
        Ok(sig.Mision().Meta == 2000 && sig.Mision().Premio == 1200 && !sig.Mision().Hecha, "la primera misión sin fin: " + sig.Mision().Texto);
        var malo = new ValleNucleo(new Cartera()); malo.Carga(new ValleGuardado { mis = -9 }); Ok(malo.Misiones == 0, "guardado roto en misiones");
    }

    // Una partida jugada por un robot, para medir el ritmo. Debe dar lo mismo que la versión web.
    static void Robot()
    {
        var c = new Cartera(); var b = new ValleNucleo(c);
        double jx = ValleDatos.Entrada.X, jz = ValleDatos.Entrada.Z, dt = 1 / 30.0, T = 0, primera = -1, carretilla = -1;
        bool vacia = false, vende = false; var marcas = new[] { 60, 180, 300, 600 }; var hitos = new Dictionary<int, string>();
        while (T < 600)
        {
            double vel = 5.4 * ValleDatos.Velocidad(b.NivelDe(Mejora.Patas));
            // la mejora más barata entre las que no están al máximo (en el mismo orden que la versión web)
            Mejora barata = Todas.Where(k => !b.Tope(k)).OrderBy(k => b.Coste(k)).First();
            if (b.Puede(barata)) { b.Compra(barata); if (primera < 0) primera = T; if (barata == Mejora.Carretilla && carretilla < 0) carretilla = T; }
            if (b.Llena) vacia = true; if (b.Mochila == 0) vacia = false;
            if (b.Mochila == 0 && b.Fibra >= Math.Max(5, b.Capacidad / 2.0)) vende = true; if (b.Fibra < 1) vende = false;
            double dx, dz; bool aVenta = false;
            if (vacia) { dx = ValleDatos.Descarga.X; dz = ValleDatos.Descarga.Z; }
            else if (vende) { dx = ValleDatos.Venta.X; dz = ValleDatos.Venta.Z; aVenta = true; }
            else
            {
                Ovillo mejor = null; double bd = 1e9;
                foreach (var o in b.Campo) if (o.Disponible) { double d = Math.Sqrt((o.X - jx) * (o.X - jx) + (o.Z - jz) * (o.Z - jz)); if (d < bd) { bd = d; mejor = o; } }
                if (mejor != null) { dx = mejor.X; dz = mejor.Z; } else { dx = ValleDatos.Descarga.X; dz = ValleDatos.Descarga.Z; }
            }
            double ex = dx - jx, ez = dz - jz, dist = Math.Sqrt(ex * ex + ez * ez);
            if (dist >= 0.05) { double q = Math.Min(dist, vel * dt); jx += ex / dist * q; jz += ez / dist * q; }
            if (aVenta && ValleDatos.Venta.Dentro(jx, jz)) b.Vende();
            b.Paso(dt, jx, jz); T += dt;
            foreach (int m in marcas) if (!hitos.ContainsKey(m) && T >= m) hitos[m] = m + "s: ganado " + Cifras.Texto(b.TotalMonedas) + ", niveles " + string.Join("/", b.Nivel);
        }
        Console.WriteLine("primera mejora a los " + primera.ToString("0") + " s · carretilla a los " + (carretilla < 0 ? "no en 10 min" : carretilla.ToString("0") + " s"));
        foreach (int m in marcas) Console.WriteLine(hitos[m]);
        Ok(primera >= 0 && primera < 60, "la primera mejora llega en el primer minuto");
        Ok(b.TotalMonedas > 0 && !double.IsInfinity(b.TotalMonedas), "el robot gana dinero");
    }
}
