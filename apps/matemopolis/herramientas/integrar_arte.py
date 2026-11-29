#!/usr/bin/env python3
"""Integra en el juego las imágenes entregadas en arte/entrega/ y apunta los veredictos de Pablo.

Uso (desde apps/matemopolis/; necesita Pillow):

  python3 herramientas/integrar_arte.py [--borrar]
      Comprueba cada imagen de arte/entrega/, la convierte a .webp y la marca como «entregada».
      Con --borrar elimina de arte/entrega/ los originales ya integrados.

  python3 herramientas/integrar_arte.py --veredicto <id> <aprobada|editar|repetir|descartada> ["nota"] [--referencia]
      Apunta lo que ha decidido Pablo sobre una imagen. «editar» y «repetir» piden una nota (qué cambiar y qué
      conservar) y la imagen vuelve a salir en el encargo del lote, con su propio texto listo para pegar; con
      «editar», la imagen entregada se deja en PNG en arte/referencias/para-editar/ para adjuntarla. Con --referencia, una imagen aprobada se
      copia en PNG a arte/referencias/aprobadas/ para adjuntarla en los encargos siguientes.

Con --raiz <carpeta> trabaja sobre otra copia del juego (para pruebas).

Qué hace con cada imagen (igual que en La Lupa, con más comprobaciones antes de convertir):
- El nombre tiene que ser <id>.png, con <id> en datos/arte.json. Lo que no encaja se deja sin tocar y se avisa.
- Si hay arte/entrega/MANIFIESTO.json, la firma SHA-256 de cada archivo tiene que coincidir.
- Transparentes (edificios, personajes, hojas): canal alfa de verdad, esquinas transparentes, fondo suficiente,
  poco halo y margen libre. Si llegan sobre magenta liso (#FF00FF), se les quita el fondo y se avisa.
- Edificios: se mide dónde cae la punta delantera de la base y cuánto mide de ancho, y se compara con la plantilla
  y con el edificio de «comparar_con» (el nivel 1 del mismo lugar, o el edificio de referencia).
- Hojas: se recortan sus elementos uno a uno (<id>-1.webp, <id>-2.webp…) si salen tantos como dice el catálogo.
- Salida: arte/<id>.webp (o arte/lote-N/<id>.webp si el lote es de muestras), al tamaño de «final».
- Un RECHAZO deja la imagen sin integrar; un AVISO la integra y lo apunta para la revisión de Pablo.
Lo que ningún programa ve (letras coladas, parecido de estilo, que haga gracia) se revisa mirando: arte/revision.html.
"""
import hashlib
import json
import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageChops

import encargo_arte as ea

EXTENSIONES = (".png", ".jpg", ".jpeg", ".webp")
ALFA_OPACO, ALFA_VACIO = 235, 8      # como en La Lupa: algunas IA entregan el motivo al 99 % de opacidad
MIN_FONDO = 0.15                     # parte mínima de píxeles transparentes en una imagen con fondo transparente
MAX_HALO = 0.05                      # parte máxima de píxeles a medio transparentar (en La Lupa, del 0,7 al 1,8 %)
MIN_MARGEN = 0.03                    # margen libre mínimo por cada lado
ANCLA = (0.5, 0.94)                  # punta delantera de la base de un edificio (ver arte/GUIA-DE-ESTILO.md)
ANCHO_BASE = 900 / 1024
TOLERANCIA_ANCLA, TOLERANCIA_ANCHO = 0.02, 0.03
MAX_RONDAS = 3                       # la entrega y dos rondas de corrección


def firma(ruta):
    return hashlib.sha256(ruta.read_bytes()).hexdigest()


def leer_manifiesto(entrega):
    """Devuelve ({nombre: sha256}, {nombre: notas}) o (None, {}) si no hay manifiesto."""
    ruta = entrega / "MANIFIESTO.json"
    if not ruta.exists():
        return None, {}
    datos = json.loads(ruta.read_text(encoding="utf-8"))
    firmas, notas = {}, {}
    if isinstance(datos, dict) and isinstance(datos.get("archivos"), list):
        for a in datos["archivos"]:
            firmas[a["nombre"]] = str(a.get("sha256", "")).lower()
            if a.get("notas"):
                notas[a["nombre"]] = a["notas"]
    elif isinstance(datos, dict):
        firmas = {k: str(v).lower() for k, v in datos.items() if isinstance(v, str)}
    return firmas, notas


def quitar_magenta(img):
    """Si las cuatro esquinas son magenta liso, vuelve transparente todo el magenta. Devuelve la imagen o None."""
    rgb = img.convert("RGB")
    w, h = rgb.size

    def es_magenta(p):
        return p[0] > 200 and p[1] < 90 and p[2] > 200

    if not all(es_magenta(rgb.getpixel(p)) for p in ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1))):
        return None
    r, g, b = rgb.split()
    mascara = ImageChops.multiply(
        ImageChops.multiply(r.point(lambda v: 255 if v > 200 else 0), g.point(lambda v: 255 if v < 90 else 0)),
        b.point(lambda v: 255 if v > 200 else 0),
    )
    salida = rgb.convert("RGBA")
    salida.putalpha(ImageChops.invert(mascara))
    return salida


def limpiar_alfa(img):
    img = img.convert("RGBA")
    alfa = img.getchannel("A").point(lambda a: 255 if a >= ALFA_OPACO else (0 if a <= ALFA_VACIO else a))
    img.putalpha(alfa)
    return img


def medir_alfa(img):
    """Parte de fondo, parte de halo y caja del motivo (en tantos por uno) de una imagen RGBA ya limpia."""
    alfa = img.getchannel("A")
    w, h = img.size
    hist = alfa.histogram()
    total = w * h
    fondo = hist[0] / total
    halo = sum(hist[1:255]) / total
    caja = alfa.point(lambda a: 255 if a > ALFA_VACIO else 0).getbbox()
    return fondo, halo, caja


def medir_base(img):
    """De un edificio: punta delantera de la base y ancho máximo, en tantos por uno del lienzo."""
    alfa = img.getchannel("A").point(lambda a: 255 if a >= 128 else 0)
    w, h = img.size
    caja = alfa.getbbox()
    if not caja:
        return None
    izq, arriba, der, abajo = caja
    fila = alfa.crop((0, abajo - 1, w, abajo)).getbbox()        # la fila opaca más baja: la punta delantera
    punta_x = (fila[0] + fila[2]) / 2 if fila else (izq + der) / 2
    return {"ancla": [round(punta_x / w, 3), round(abajo / h, 3)], "ancho": round((der - izq) / w, 3),
            "caja": [round(izq / w, 3), round(arriba / h, 3), round(der / w, 3), round(abajo / h, 3)]}


def parecido_de_base(a, b):
    """Cuánto coinciden las mitades inferiores de la base de dos edificios (de 0 a 1): intersección entre unión."""
    tam = (256, 256)
    ma = a.getchannel("A").resize(tam).point(lambda v: 255 if v >= 128 else 0)
    mb = b.getchannel("A").resize(tam).point(lambda v: 255 if v >= 128 else 0)
    franja = (0, round(tam[1] * (1 - 62 / 1024 - 225 / 1024)), tam[0], tam[1])   # de la mitad del rombo hacia abajo
    ma, mb = ma.crop(franja), mb.crop(franja)
    union = ImageChops.lighter(ma, mb).histogram()[255]
    comun = ImageChops.darker(ma, mb).histogram()[255]
    return round(comun / union, 3) if union else 0.0


def islas(img):
    """Cajas de los elementos sueltos de una hoja, de izquierda a derecha y de arriba abajo."""
    w, h = img.size
    pw = 192
    ph = max(1, round(h * pw / w))
    mini = img.getchannel("A").resize((pw, ph), Image.BOX).point(lambda a: 255 if a > 24 else 0)
    px = mini.load()
    visto = [[False] * pw for _ in range(ph)]
    cajas = []
    for y0 in range(ph):
        for x0 in range(pw):
            if visto[y0][x0] or not px[x0, y0]:
                continue
            pila, x1, y1, x2, y2, area = [(x0, y0)], x0, y0, x0, y0, 0
            visto[y0][x0] = True
            while pila:
                x, y = pila.pop()
                area += 1
                x1, y1, x2, y2 = min(x1, x), min(y1, y), max(x2, x), max(y2, y)
                for dx in (-1, 0, 1):
                    for dy in (-1, 0, 1):
                        nx, ny = x + dx, y + dy
                        if 0 <= nx < pw and 0 <= ny < ph and not visto[ny][nx] and px[nx, ny]:
                            visto[ny][nx] = True
                            pila.append((nx, ny))
            if area >= pw * ph * 0.002:                           # las motas sueltas no cuentan
                cajas.append((x1, y1, x2 + 1, y2 + 1))
    filas = []
    for c in sorted(cajas, key=lambda c: (c[1] + c[3]) / 2):
        centro = (c[1] + c[3]) / 2
        if filas and centro < max(o[3] for o in filas[-1]):
            filas[-1].append(c)
        else:
            filas.append([c])
    escala = w / pw
    ordenadas = [c for fila in filas for c in sorted(fila)]
    return [(max(0, int((c[0] - 1) * escala)), max(0, int((c[1] - 1) * escala)),
             min(w, int((c[2] + 1) * escala)), min(h, int((c[3] + 1) * escala))) for c in ordenadas]


def recortar_al_formato(img, final):
    """Recorte centrado a la proporción de «final» y cambio de tamaño (imágenes opacas)."""
    w, h = img.size
    objetivo = final[0] / final[1]
    if w / h > objetivo:
        nw = round(h * objetivo)
        img = img.crop(((w - nw) // 2, 0, (w - nw) // 2 + nw, h))
    else:
        nh = round(w / objetivo)
        img = img.crop((0, (h - nh) // 2, w, (h - nh) // 2 + nh))
    return img.resize(tuple(final), Image.LANCZOS)


def destino_de(arte, raiz, id_, e):
    carpeta = raiz / "arte"
    if arte["_lotes"][str(e["lote"])].get("muestras"):
        carpeta = carpeta / f"lote-{e['lote']}"
    return carpeta / f"{id_}.webp"


def revisar(arte, id_, e, ruta, firmas):
    """Comprueba una entrega. Devuelve (imagen preparada o None, rechazos, avisos, medida)."""
    rechazos, avisos, medida = [], [], {}
    if e["estado"] == "pendiente-del-estilo":
        return None, ["esta imagen todavía no se ha encargado (está pendiente del estilo)"], avisos, medida
    if e["estado"] == "aprobada":
        return None, ["ya está aprobada: si hay que sustituirla, apunta antes un veredicto «repetir»"], avisos, medida
    if firmas is not None:
        if ruta.name not in firmas:
            avisos.append("no figura en el manifiesto")
        elif firmas[ruta.name] != firma(ruta):
            return None, ["su firma SHA-256 no coincide con la del manifiesto"], avisos, medida
    try:
        img = Image.open(ruta)
        img.load()
    except Exception as error:  # un archivo roto no debe parar la integración de los demás
        return None, [f"no se puede abrir como imagen ({error})"], avisos, medida
    if img.format == "JPEG" and e["transparente"]:
        return None, ["es un JPEG: no puede llevar fondo transparente"], avisos, medida
    if img.format != "PNG":
        avisos.append(f"el archivo es {img.format}, no PNG")
    w, h = img.size
    pw, ph = e["tamano"]
    if min(w, h) < min(pw, ph) / 2:
        return None, [f"mide {w} × {h}: menos de la mitad de lo pedido ({pw} × {ph})"], avisos, medida
    if min(w, h) < min(pw, ph):
        avisos.append(f"mide {w} × {h}, menos de lo pedido ({pw} × {ph})")
    if abs((w / h) / (pw / ph) - 1) > 0.02:
        avisos.append(f"su proporción ({w} × {h}) no es la pedida ({pw} × {ph})")
    medida["entregada"] = [w, h]

    if not e["transparente"]:
        if "A" in img.getbands() and img.getchannel("A").getextrema()[0] < 250:
            avisos.append("tiene zonas transparentes y debería ser opaca: se ha puesto sobre blanco")
            fondo = Image.new("RGBA", img.size, "white")
            fondo.alpha_composite(img.convert("RGBA"))
            img = fondo
        return recortar_al_formato(img.convert("RGB"), e["final"]), rechazos, avisos, medida

    esquinas = ((0, 0), (w - 1, 0), (0, h - 1), (w - 1, h - 1))
    tiene_alfa = "A" in img.getbands() or "transparency" in img.info
    rgba = img.convert("RGBA")
    if not tiene_alfa or any(rgba.getpixel(p)[3] > ALFA_VACIO for p in esquinas):
        sin_magenta = quitar_magenta(img)
        if sin_magenta is None:
            return None, ["no tiene fondo transparente (las esquinas son opacas): puede ser un tablero dibujado o un fondo de color"], avisos, medida
        avisos.append("llegó sobre fondo magenta: se ha quitado por programa; mira bien los bordes")
        rgba = sin_magenta
    rgba = limpiar_alfa(rgba)
    fondo, halo, caja = medir_alfa(rgba)
    if caja is None:
        return None, ["está vacía: todo es transparente"], avisos, medida
    if fondo < MIN_FONDO:
        return None, [f"solo el {fondo:.0%} es fondo transparente (mínimo, el {MIN_FONDO:.0%})"], avisos, medida
    if halo > MAX_HALO:
        avisos.append(f"el {halo:.1%} de la imagen está a medio transparentar: puede llevar halo, brillo o sombra en el suelo")
    margen = min(caja[0] / w, caja[1] / h, (w - caja[2]) / w, (h - caja[3]) / h)
    if margen < MIN_MARGEN:
        avisos.append(f"el motivo queda a menos del {MIN_MARGEN:.0%} de un borde: puede estar cortado")
    medida.update(fondo=round(fondo, 3), halo=round(halo, 3), margen=round(margen, 3))
    if e["tipo"] == "edificio" and pw == ph:
        base = medir_base(rgba)
        medida.update(base)
        if abs(base["ancla"][0] - ANCLA[0]) > TOLERANCIA_ANCLA or abs(base["ancla"][1] - ANCLA[1]) > TOLERANCIA_ANCLA:
            avisos.append(f"la punta delantera de la base cae en {base['ancla']} y debería caer en {list(ANCLA)}")
        if abs(base["ancho"] - ANCHO_BASE) > TOLERANCIA_ANCHO:
            avisos.append(f"la base ocupa el {base['ancho']:.1%} del ancho y debería ocupar el {ANCHO_BASE:.1%}")
    return rgba, rechazos, avisos, medida


def integrar(raiz, borrar=False):
    arte = ea.leer(raiz)
    entrega = raiz / "arte" / "entrega"
    firmas, notas = leer_manifiesto(entrega)
    hechas, rechazadas, raras, lotes = [], [], [], set()
    preparadas = {}
    for f in sorted(entrega.iterdir()) if entrega.exists() else []:
        if f.suffix.lower() not in EXTENSIONES:
            continue
        id_ = f.stem
        if id_.startswith("_") or id_ not in arte:
            raras.append(f.name)
            continue
        e = arte[id_]
        img, rechazos, avisos, medida = revisar(arte, id_, e, f, firmas)
        if rechazos:
            rechazadas.append((f.name, rechazos))
            continue
        destino = destino_de(arte, raiz, id_, e)
        destino.parent.mkdir(parents=True, exist_ok=True)
        if e["transparente"]:
            final = img.copy()
            final.thumbnail(tuple(e["final"]), Image.LANCZOS)
        else:
            final = img
        final.save(destino, "WEBP", quality=80 if e["tipo"] == "lamina" else 85, method=6)
        if e["tipo"] == "hoja":
            cajas = islas(img)
            if len(cajas) == len(e["celdas"]):
                for n, caja in enumerate(cajas, 1):
                    img.crop(caja).save(destino.with_name(f"{id_}-{n}.webp"), "WEBP", quality=85, method=6)
                medida["recortes"] = len(cajas)
            else:
                avisos.append(f"en la hoja se distinguen {len(cajas)} elementos y el catálogo dice {len(e['celdas'])}: no se ha recortado")
        if notas.get(f.name):
            medida["notas_del_ilustrador"] = notas[f.name]
        medida["peso_kb"] = round(destino.stat().st_size / 1024)
        if e["estado"] in ("editar", "repetir"):
            e.pop("nota_revision", None)
            para_editar = raiz / ea.ruta_para_editar(id_)
            if para_editar.exists():
                para_editar.unlink()                              # la corrección ya ha llegado: no hace falta

        e.update(estado="entregada", ronda=e.get("ronda", 1), medida=medida, avisos=avisos)
        preparadas[id_] = img
        lotes.add(e["lote"])
        hechas.append((f, destino, avisos))

    # Comparaciones entre edificios: el nivel 2 con su nivel 1, y el edificio generado aparte con el de referencia.
    for id_, e in ea.imagenes(arte):
        otro = e.get("comparar_con")
        if id_ not in preparadas or not otro or e["tipo"] != "edificio":
            continue
        ruta_otro = destino_de(arte, raiz, otro, arte[otro])
        img_otro = preparadas.get(otro) or (Image.open(ruta_otro).convert("RGBA") if ruta_otro.exists() else None)
        if img_otro is None:
            e["avisos"].append(f"no se ha podido comparar con {otro}: todavía no está integrada")
            continue
        parecido = parecido_de_base(preparadas[id_], img_otro)
        e["medida"]["parecido_de_base_con"] = {otro: parecido}
        if parecido < 0.9:
            e["avisos"].append(f"su base coincide con la de {otro} solo en un {parecido:.0%} (se pide al menos un 90 %)")

    for n, datos in arte["_lotes"].items():
        de_lote = [e for _, e in ea.imagenes(arte, int(n))]
        if int(n) in lotes and de_lote and all(e["estado"] in ("entregada", "aprobada", "descartada") for e in de_lote):
            datos["estado"] = "entregado, en revisión"
    ea.escribir(arte, raiz)
    if borrar:
        for f, _, _ in hechas:
            f.unlink()
        manifiesto = entrega / "MANIFIESTO.json"
        if manifiesto.exists() and not any(f.suffix.lower() in EXTENSIONES for f in entrega.iterdir()):
            manifiesto.unlink()                                   # sin imágenes pendientes, el manifiesto ya no hace falta
    regenerar(raiz)

    print(f"Manifiesto: {'no hay (entrega a mano)' if firmas is None else f'{len(firmas)} archivos firmados'}")
    print(f"Integradas: {len(hechas)}")
    for f, destino, avisos in hechas:
        print(f"   {f.name} → {destino.relative_to(raiz)}")
        for a in avisos:
            print(f"      AVISO: {a}")
    if rechazadas:
        print(f"Rechazadas (siguen en arte/entrega/, sin tocar): {len(rechazadas)}")
        for nombre, motivos in rechazadas:
            print(f"   {nombre}: {'; '.join(motivos)}")
    if raras:
        print("Nombres que no están en arte.json (no se han tocado):")
        for r in raras:
            print("  ", r)
    return 1 if rechazadas or raras else 0


def veredicto(raiz, id_, estado, nota, referencia):
    arte = ea.leer(raiz)
    if id_ not in arte or id_.startswith("_"):
        print(f"«{id_}» no está en arte.json")
        return 1
    if estado not in ("aprobada", "editar", "repetir", "descartada"):
        print("El veredicto tiene que ser: aprobada, editar, repetir o descartada")
        return 1
    e = arte[id_]
    if e["estado"] not in ("entregada", "aprobada", "editar", "repetir", "descartada"):
        print(f"{id_} está «{e['estado']}»: todavía no se ha entregado y no admite veredicto")
        return 1
    if estado in ("editar", "repetir"):
        if not nota:
            print("«editar» y «repetir» necesitan una nota: qué cambiar y qué conservar")
            return 1
        ronda = e.get("ronda", 1) + 1
        if ronda > MAX_RONDAS:
            print(f"{id_} ya lleva dos rondas de corrección: a la tercera se cambia el texto del encargo o se simplifica la imagen")
            return 1
        webp = destino_de(arte, raiz, id_, e)
        if estado == "editar" and webp.exists():
            # La imagen que hay que editar se adjunta al encargo: en PNG y entera, porque ChatGPT no admite .webp.
            para_editar = raiz / ea.ruta_para_editar(id_)
            para_editar.parent.mkdir(parents=True, exist_ok=True)
            Image.open(webp).save(para_editar, "PNG")
            print(f"Imagen para editar: {ea.ruta_para_editar(id_)}")
        if estado == "repetir" and webp.exists():
            carpeta = raiz / "arte" / "referencias" / "rechazadas"
            carpeta.mkdir(parents=True, exist_ok=True)
            copia = Image.open(webp)
            copia.thumbnail((768, 768), Image.LANCZOS)
            copia.save(carpeta / f"{id_}-ronda-{ronda - 1}.png", "PNG")
        e.update(estado=estado, ronda=ronda, nota_revision=nota)
    else:
        e["estado"] = estado
        if nota:
            e["nota_revision"] = nota
        else:
            e.pop("nota_revision", None)
        if referencia and estado == "aprobada":
            webp = destino_de(arte, raiz, id_, e)
            carpeta = raiz / "arte" / "referencias" / "aprobadas"
            carpeta.mkdir(parents=True, exist_ok=True)
            copia = Image.open(webp)
            copia.thumbnail((768, 768), Image.LANCZOS)
            copia.save(carpeta / f"{id_}.png", "PNG")       # en PNG: ChatGPT no admite .webp como imagen de entrada
            print(f"Referencia guardada: arte/referencias/aprobadas/{id_}.png")
    de_lote = [x for _, x in ea.imagenes(arte, e["lote"])]
    datos = arte["_lotes"][str(e["lote"])]
    if all(x["estado"] in ("aprobada", "descartada") for x in de_lote):
        datos["estado"] = "cerrado"
    elif any(x["estado"] in ("editar", "repetir") for x in de_lote):
        datos["estado"] = "en corrección"
    ea.escribir(arte, raiz)
    regenerar(raiz)
    print(f"{id_}: {estado}" + (f" (ronda {e['ronda']}: {nota})" if estado in ("editar", "repetir") else ""))
    return 0


def regenerar(raiz):
    """Vuelve a escribir los encargos, igual que hace el integrador de La Lupa."""
    subprocess.run([sys.executable, str(Path(__file__).parent / "encargo_arte.py"), "--raiz", str(raiz)], check=True)


def principal(args):
    if "--help" in args or "-h" in args:
        print(__doc__)
        return 0
    raiz = ea.RAIZ
    if "--raiz" in args:
        k = args.index("--raiz")
        if k + 1 >= len(args):
            print("Orden no válida: --raiz necesita una carpeta detrás. No se ha tocado nada.")
            return 2
        raiz = Path(args[k + 1]).resolve()
        args = args[:k] + args[k + 2:]
    desconocidas = [a for a in args if a.startswith("-") and a not in ("--borrar", "--veredicto", "--referencia")]
    resto = [a for a in args if not a.startswith("-")]
    if "--veredicto" in args:
        if desconocidas or "--borrar" in args or not 2 <= len(resto) <= 3:
            print("Orden no válida. Se escribe así: --veredicto <id> <aprobada|editar|repetir|descartada> [\"nota\"] "
                  "[--referencia]. No se ha tocado nada.")
            return 2
        return veredicto(raiz, resto[0], resto[1], resto[2] if len(resto) > 2 else "", "--referencia" in args)
    if desconocidas or resto or "--referencia" in args:
        print(f"Orden no válida: no entiendo «{' '.join(desconocidas + resto) or '--referencia'}». No se ha tocado nada. "
              "La ayuda: python3 herramientas/integrar_arte.py --help")
        return 2
    return integrar(raiz, borrar="--borrar" in args)


if __name__ == "__main__":
    sys.exit(principal(sys.argv[1:]))
