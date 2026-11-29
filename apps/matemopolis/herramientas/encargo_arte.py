#!/usr/bin/env python3
"""Genera el encargo de imágenes de un lote (para ChatGPT) a partir de datos/arte.json.

Uso (desde apps/matemopolis/):

  python3 herramientas/encargo_arte.py 0             escribe arte/lote-0/ENCARGO.md y arte/lote-0/ISSUE.md
  python3 herramientas/encargo_arte.py               lo mismo para todos los lotes que tengan algo que pedir
  python3 herramientas/encargo_arte.py --comprobar   no escribe nada: avisa si el catálogo o los encargos están descuadrados
  python3 herramientas/encargo_arte.py --recomponer  vuelve a montar el texto completo («encargo») de cada imagen
  python3 herramientas/encargo_arte.py --elegir-estilo cartulina
                                                     fija el estilo y monta el texto de las imágenes «pendiente-del-estilo»
  python3 herramientas/encargo_arte.py --elegir-tono a
                                                     fija el tono (a o b) de los personajes y figuritas de la calle
  python3 herramientas/encargo_arte.py --subido 0     después de subir el encargo a GitHub: escribe en ISSUE.md el
                                                     repositorio, la rama y el commit, para que el issue salga completo
  python3 herramientas/encargo_arte.py --lanzado 0 23
                                                     apunta que el lote 0 se ha lanzado en el issue n.º 23
  python3 herramientas/encargo_arte.py --plantilla   dibuja arte/referencias/plantilla-base.png (necesita Pillow)
  python3 herramientas/encargo_arte.py --help        enseña esta ayuda y no hace nada más

Con --raiz <carpeta> trabaja sobre otra copia del juego (para pruebas). Una opción que no está en esta lista
no se ejecuta: el programa avisa y termina sin tocar nada.

Las rutas que se le dan a ChatGPT (`apps/matemopolis/arte/...` en el repo multiplicopolis) se sacan de git: si el
juego vive en otro repositorio o en otra carpeta, el encargo y el issue salen con las rutas de allí.

Cómo está pensado (igual que en La Lupa, con un encargo por lote):
- datos/arte.json es la única lista válida. Las claves que empiezan por «_» son comunes
  (estilos, vistas, prohibiciones, lotes); las demás son una imagen cada una.
- El texto completo de cada imagen («encargo») se monta siempre con componer(): estilo + mundo +
  tono + vista + qué se ve + imágenes de entrada + formato + lo que nunca debe aparecer.
  Nadie lo escribe a mano: si se cambia un trozo, se ejecuta --recomponer.
- El encargo solo lista lo que falta: lo entregado, aprobado o descartado no aparece.
- Lo que Pablo manda corregir sale en el encargo con su propio recuadro, también listo para pegar:
  «editar» pide cambiar solo lo de la nota sobre la imagen entregada (arte/referencias/para-editar/<id>.png);
  «repetir» es el texto de siempre con la corrección añadida al final.
"""
import hashlib
import json
import re
import subprocess
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parent.parent

# Estados de una imagen, en el orden en que los recorre.
ESTADOS = (
    "pendiente-del-estilo",   # descrita; su texto de encargo espera a que el lote 0 decida el estilo
    "lista-para-encargar",    # con texto completo; su lote todavía no se ha lanzado
    "encargada",              # el lote está lanzado (hay issue)
    "entregada",              # integrada como .webp; espera la revisión de Pablo
    "editar",                 # Pablo pide un cambio sobre la imagen entregada (ver nota_revision)
    "repetir",                # Pablo pide repetirla desde cero (ver nota_revision)
    "aprobada",               # vale
    "descartada",             # no se va a usar
)
SE_PIDEN = ("lista-para-encargar", "encargada", "editar", "repetir")
TIPOS = ("edificio", "personaje", "lamina", "hoja", "fondo", "objeto", "icono")
ID_VALIDO = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")


def leer(raiz=RAIZ):
    return json.loads((raiz / "datos" / "arte.json").read_text(encoding="utf-8"))


def escribir(arte, raiz=RAIZ):
    (raiz / "datos" / "arte.json").write_text(json.dumps(arte, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")


CARPETA_POR_DEFECTO = "apps/matemopolis/"   # dónde está el juego en el repo multiplicopolis


def git(raiz, *orden):
    """Ejecuta una orden de git en la carpeta del juego. Devuelve su salida, o None si falla o no hay git."""
    try:
        r = subprocess.run(["git", "-C", str(raiz), *orden], capture_output=True, text=True)
    except OSError:
        return None
    return r.stdout.strip() if r.returncode == 0 else None


def carpeta_del_juego(raiz=RAIZ):
    """La ruta del juego dentro de su repositorio, tal como la ve ChatGPT en GitHub: «apps/matemopolis/» en
    multiplicopolis y «» si el juego está en la raíz de su propio repo. Fuera de git (copias de prueba), la de
    multiplicopolis."""
    prefijo = git(raiz, "rev-parse", "--show-prefix")
    return CARPETA_POR_DEFECTO if prefijo is None else prefijo


def huella(texto):
    return hashlib.sha256(texto.encode("utf-8")).hexdigest()


def imagenes(arte, lote=None):
    """Las entradas que son imágenes, en el orden del catálogo (o las de un lote, por su «orden»)."""
    pares = [(i, e) for i, e in arte.items() if not i.startswith("_")]
    if lote is None:
        return pares
    return sorted((p for p in pares if p[1]["lote"] == lote), key=lambda p: p[1].get("orden", 0))


def estilo_de(arte, e):
    """Clave del estilo con el que se dibuja esta imagen: el suyo o, si no dice nada, el elegido."""
    return e.get("estilo") or arte.get("_estilo_elegido")


LLEVAN_TONO = ("personaje", "hoja-figuritas")   # lo que tiene cara: los personajes y las hojas de figuritas
                                                # (salvo lo marcado «sin_tono»: Céntimo, que es un gato)


def tono_de(arte, e):
    """Clave del tono de esta imagen: el suyo (las muestras del lote 0) o, para lo que tiene cara y se dibuja
    con el estilo elegido (la calle), el tono que Pablo eligió en el lote 0. None si no lleva tono."""
    if e.get("tono"):
        return e["tono"]
    if e.get("estilo") or e.get("sin_tono"):  # las muestras del lote 0 no heredan nada; el gato, tampoco
        return None
    if (e.get("vista") or e.get("tipo")) in LLEVAN_TONO:
        return arte.get("_tono_elegido")
    return None


def texto_formato(arte, e):
    ancho, alto = e["tamano"]
    forma = "cuadrada" if ancho == alto else ("apaisada" if ancho > alto else "vertical")
    return (
        f"Imagen {forma} de {ancho} × {alto} píxeles; si no puedes dar ese tamaño exacto, la misma proporción "
        f"y como mínimo ese tamaño. " + arte["_vistas"]["transparente" if e["transparente"] else "opaco"]
    )


def texto_entradas(e):
    refs = e.get("referencias") or []
    if not refs:
        return None
    return " ".join(f"Imagen {n}: `{r['archivo']}` ({r['funcion']})." for n, r in enumerate(refs, 1))


def componer(arte, id_, e):
    """Texto completo del encargo de una imagen, listo para pegarlo en ChatGPT.

    Devuelve None si todavía no se puede montar (no hay estilo decidido para esa imagen).
    """
    clave = estilo_de(arte, e)
    if not clave:
        return None
    estilo = arte["_estilos"][clave]["texto"]
    partes = []
    if e.get("modo") == "edicion":
        partes.append(
            f"ARCHIVO: `{id_}.png`. Es una EDICIÓN de la imagen `{e['desde']}.png` (adjúntala o usa la que acabas "
            f"de generar): no la dibujes de nuevo desde cero. Juego: {arte['_juego']['en_una_linea']}"
        )
        partes.append("CAMBIA SOLO ESTO: " + e["descripcion"])
        partes.append("CONSERVA EXACTAMENTE: " + e["conserva"])
        partes.append("ESTILO (el mismo de la imagen original): " + estilo)
    else:
        partes.append(f"ARCHIVO: `{id_}.png`. Juego: {arte['_juego']['en_una_linea']}")
        partes.append("ESTILO: " + estilo)
        partes.append("MUNDO: " + arte["_estilo"])
        tono = tono_de(arte, e)
        if tono:
            partes.append("TONO: " + arte["_tonos"][tono]["texto"])
        partes.append("VISTA: " + arte["_vistas"][e.get("vista") or e["tipo"]])
        que = e["descripcion"]
        if e.get("celdas"):
            que += " Elementos, en este orden: " + " ".join(f"({n}) {c}" for n, c in enumerate(e["celdas"], 1))
        partes.append("QUÉ SE VE: " + que)
    entradas = texto_entradas(e)
    if entradas:
        partes.append("IMÁGENES DE ENTRADA: " + entradas)
    partes.append("FORMATO: " + texto_formato(arte, e))
    partes.append("NUNCA: " + arte["_nunca"])
    return "\n\n".join(partes)


def ruta_para_editar(id_):
    """Dónde deja el integrador, en PNG, la imagen entregada que Pablo ha mandado editar."""
    return f"arte/referencias/para-editar/{id_}.png"


def texto_a_pegar(arte, id_, e):
    """El texto del recuadro de una imagen en el encargo. Casi siempre es su «encargo»; si Pablo ha pedido una
    corrección, es un texto completo distinto, también listo para pegar:
    - «editar»: una edición de la imagen entregada que cambia solo lo de la nota y conserva lo demás;
    - «repetir»: el texto de siempre, desde cero, con la corrección añadida al final.
    """
    nota = e.get("nota_revision", "")
    ronda = e.get("ronda", 2)
    if e["estado"] == "repetir":
        return (e["encargo"] + f"\n\nCORRECCIÓN (ronda {ronda}): la versión anterior no valió. Dibújala de nuevo desde "
                f"cero con todo lo anterior y, además, esto: {nota}")
    if e["estado"] == "editar":
        estilo = arte["_estilos"][estilo_de(arte, e)]["texto"]
        return "\n\n".join([
            f"ARCHIVO: `{id_}.png`. Es una EDICIÓN de la imagen adjunta, `{ruta_para_editar(id_)}`, que es la que "
            f"entregaste antes (corrección, ronda {ronda}): no la dibujes de nuevo desde cero. "
            f"Juego: {arte['_juego']['en_una_linea']}",
            "CAMBIA SOLO ESTO: " + nota,
            "CONSERVA EXACTAMENTE: todo lo demás. La misma composición, la misma cámara, la misma luz, los mismos "
            "colores, el mismo tamaño y la misma posición en la imagen; en los edificios, la base de rombo en su "
            "sitio; en los personajes, la misma cara, el mismo pelo y la misma ropa.",
            "ESTILO (el mismo de la imagen adjunta): " + estilo,
            "FORMATO: " + texto_formato(arte, e),
            "NUNCA: " + arte["_nunca"],
        ])
    return e["encargo"]


def recomponer(arte):
    """Monta de nuevo el «encargo» de todas las imágenes que ya tienen estilo. Devuelve cuántas cambian."""
    cambios = 0
    for id_, e in imagenes(arte):
        nuevo = None if e["estado"] == "pendiente-del-estilo" else componer(arte, id_, e)
        if e.get("encargo") != nuevo:
            e["encargo"] = nuevo
            cambios += 1
    return cambios


def problemas(arte):
    """Lista de descuadres del catálogo (vacía si todo está bien)."""
    fallos = []
    for clave in ("_juego", "_estilo", "_estilos", "_tonos", "_vistas", "_nunca", "_lotes", "_estados"):
        if clave not in arte:
            fallos.append(f"falta la clave común {clave}")
    if fallos:
        return fallos
    elegido = arte.get("_estilo_elegido")
    if elegido is not None and elegido not in arte["_estilos"]:
        fallos.append(f"_estilo_elegido «{elegido}» no es uno de los estilos")
    tono = arte.get("_tono_elegido")
    if tono is not None and tono not in arte["_tonos"]:
        fallos.append(f"_tono_elegido «{tono}» no es uno de los tonos")
    ordenes = {}
    for id_, e in imagenes(arte):
        if not ID_VALIDO.match(id_):
            fallos.append(f"{id_}: el nombre solo puede llevar minúsculas sin tilde, cifras y guiones")
        for campo in ("lote", "tipo", "nombre", "tamano", "final", "transparente", "descripcion", "uso", "estado"):
            if campo not in e:
                fallos.append(f"{id_}: falta «{campo}»")
        if e.get("tipo") not in TIPOS:
            fallos.append(f"{id_}: tipo desconocido «{e.get('tipo')}»")
        if e.get("estado") not in ESTADOS:
            fallos.append(f"{id_}: estado desconocido «{e.get('estado')}»")
        if str(e.get("lote")) not in arte["_lotes"]:
            fallos.append(f"{id_}: el lote {e.get('lote')} no está en _lotes")
        if e.get("estilo") and e["estilo"] not in arte["_estilos"]:
            fallos.append(f"{id_}: estilo desconocido «{e['estilo']}»")
        if e.get("tono") and e["tono"] not in arte["_tonos"]:
            fallos.append(f"{id_}: tono desconocido «{e['tono']}»")
        if (e.get("vista") or e.get("tipo")) not in arte["_vistas"]:
            fallos.append(f"{id_}: no hay vista para «{e.get('vista') or e.get('tipo')}»")
        if e.get("modo") == "edicion" and (e.get("desde") not in arte or not e.get("conserva")):
            fallos.append(f"{id_}: una edición necesita «desde» (una imagen del catálogo) y «conserva»")
        if e.get("tipo") == "hoja" and not e.get("celdas"):
            fallos.append(f"{id_}: una hoja necesita la lista «celdas»")
        if e.get("estado") == "pendiente-del-estilo":
            if e.get("encargo") is not None:
                fallos.append(f"{id_}: está pendiente del estilo y ya tiene texto de encargo")
        elif e.get("encargo") != componer(arte, id_, e):
            fallos.append(f"{id_}: el texto del encargo no coincide con sus piezas (ejecuta --recomponer)")
        clave_orden = (e.get("lote"), e.get("orden"))
        if clave_orden in ordenes:
            fallos.append(f"{id_}: mismo «orden» que {ordenes[clave_orden]} en el lote {e.get('lote')}")
        ordenes[clave_orden] = id_
    return fallos


def lo_que_se_pide(arte, lote):
    return [(i, e) for i, e in imagenes(arte, lote) if e["estado"] in SE_PIDEN]


def titulo_issue(arte, lote, n):
    return f"Matemópolis · Lote {lote}: {arte['_lotes'][str(lote)]['titulo']} ({n} imágenes)"


def ficha(e):
    ancho, alto = e["tamano"]
    return f"{ancho} × {alto} · fondo {'transparente' if e['transparente'] else 'opaco'}"


def encargo_md(arte, lote, carpeta=CARPETA_POR_DEFECTO):
    datos = arte["_lotes"][str(lote)]
    pedidas = lo_que_se_pide(arte, lote)
    n = len(pedidas)
    lin = [
        f"# Encargo de imágenes · {titulo_issue(arte, lote, n)}",
        "",
        "> Archivo generado por `herramientas/encargo_arte.py` a partir de `datos/arte.json`. No lo edites a mano: "
        "cambia `arte.json` y vuelve a generarlo. Las dudas del ilustrador van en el campo `notas` del manifiesto "
        "o en un comentario del issue, no aquí.",
        "",
        "## Para quien dibuja (ChatGPT)",
        "",
        arte["_juego"]["presentacion"],
        "",
        datos["presentacion"],
        "",
        "## Cómo se usa este encargo",
        "",
        "1. Cada imagen tiene abajo su **texto completo** en un recuadro. Se copia tal cual, uno por imagen: "
        "lleva dentro el estilo, la vista, lo que se ve, el formato y lo que nunca debe aparecer.",
        "2. Genera las imágenes **en el orden de la lista**: las primeras sirven de referencia a las siguientes.",
        "3. Guarda cada una como PNG con el **nombre exacto** que encabeza su recuadro. Un nombre distinto se rechaza.",
        "4. Si una imagen no te sale tras tres intentos, entrégala igualmente y cuéntalo en las notas: "
        "es más útil que una imagen inventada.",
        "",
    ]
    if datos.get("cuidar"):
        lin += ["## Tres cosas a cuidar en este lote", ""] + [f"- {c}" for c in datos["cuidar"]] + [""]
    lin += ["## Reglas de siempre", ""] + [f"{k}. {r}" for k, r in enumerate(arte["_reglas"], 1)] + [""]
    refs = []
    for i, e in pedidas:
        archivos = [ruta_para_editar(i)] if e["estado"] == "editar" else [r["archivo"] for r in e.get("referencias") or []]
        for archivo in archivos:
            if archivo not in refs:
                refs.append(archivo)
    if refs:
        lin += [
            "## Imágenes de entrada",
            "",
            "Estas imágenes se adjuntan cuando el texto de una imagen las nombra. Las que empiezan por "
            f"`arte/referencias/` están en el repositorio ({f'carpeta `{carpeta}`' if carpeta else 'en su raíz'}); "
            "las demás son imágenes de este mismo lote, que se generan antes.",
            "",
        ] + [f"- `{r}`" for r in refs] + [""]
    correcciones = [(i, e) for i, e in pedidas if e["estado"] in ("editar", "repetir")]
    if correcciones:
        lin += ["## Correcciones pedidas por Pablo", "", "| Archivo | Qué hacer | Qué cambiar y qué conservar |", "|---|---|---|"]
        for i, e in correcciones:
            que = "EDITAR la imagen ya entregada" if e["estado"] == "editar" else "REPETIR desde cero"
            lin.append(f"| `{i}.png` | {que} (ronda {e.get('ronda', 2)}) | {e.get('nota_revision', '')} |")
        lin.append("")
    lin += ["## Las imágenes, en orden", "", "| N.º | Archivo | Qué es | Tamaño y fondo |", "|---|---|---|---|"]
    lin += [f"| {k} | `{i}.png` | {e['nombre']} | {ficha(e)} |" for k, (i, e) in enumerate(pedidas, 1)]
    lin.append("")
    for k, (i, e) in enumerate(pedidas, 1):
        lin += [f"### {k} · `{i}.png` · {e['nombre']}", ""]
        if e.get("prueba"):
            lin += [f"*Para qué sirve en este lote:* {e['prueba']}", ""]
        if e["estado"] in ("editar", "repetir"):
            lin += [f"*Corrección pedida:* {e.get('nota_revision', '')}", ""]
        lin += ["```text", texto_a_pegar(arte, i, e), "```", ""]
    lin += [
        "## Entrega",
        "",
        f"Los PNG van en `{carpeta}arte/entrega/`, con su nombre exacto, en una rama tuya "
        f"`{datos['rama']}` (nunca en `main` ni en la rama de Claude), junto a un `MANIFIESTO.json` con esta forma:",
        "",
        "```json",
        '{ "lote": %s, "archivos": [ { "nombre": "%s.png", "sha256": "…", "ancho": %d, "alto": %d, "notas": "" } ] }'
        % ((lote, pedidas[0][0], *pedidas[0][1]["tamano"]) if pedidas else (lote, "nombre", 1024, 1024)),
        "```",
        "",
        "Toca solo esa carpeta: los `.webp`, `arte.json` y este encargo los genera Claude. "
        "Si no puedes escribir en el repositorio, dale a Pablo un zip con los PNG y el manifiesto, y él los sube.",
        "",
        "## Antes de entregar, comprueba cada PNG",
        "",
        "- Ábrelo sobre un fondo oscuro: ¿el fondo es transparente de verdad, sin tablero de cuadros, sin halo y sin sombra en el suelo?",
        "- ¿Queda margen libre por los cuatro lados? Nada toca el borde.",
        "- ¿Hay alguna letra o algún número, aunque sea pequeño? Entonces no vale.",
        "- En los edificios: ¿la base es el rombo de la plantilla, en su sitio y de su tamaño?",
        "",
        "---",
        f"Quedan **{n}** imágenes por entregar en este lote.",
        "",
    ]
    return "\n".join(lin)


def sin_escribir(datos):
    """True si los textos del lote para ChatGPT (saludo, presentación, orden) son todavía el hueco «(Se escribe…)»."""
    return any(str(datos.get(c, "")).startswith("(") for c in ("saludo", "presentacion", "orden"))


def estado_de_subida(arte, lote, carpeta=CARPETA_POR_DEFECTO):
    """Dónde está subido el encargo del lote: el apunte de --subido si el ENCARGO.md de hoy es el que se subió;
    None si no se ha subido o si ha cambiado después (y entonces el issue no puede apuntar a ese commit)."""
    subido = arte["_lotes"][str(lote)].get("subido")
    if subido and subido.get("encargo_sha256") == huella(encargo_md(arte, lote, carpeta)):
        return subido
    return None


def issue_md(arte, lote, carpeta=CARPETA_POR_DEFECTO):
    datos = arte["_lotes"][str(lote)]
    pedidas = lo_que_se_pide(arte, lote)
    n = len(pedidas)
    subido = estado_de_subida(arte, lote, carpeta)
    if subido:
        donde = (f"en el repositorio `{subido['repositorio']}`, rama `{subido['rama']}` "
                 f"(commit `{subido['commit'][:7]}`)")
        desde = f"`{subido['rama']}`"
    else:
        donde = "(el repositorio, la rama y el commit los escribe aquí Claude al subir el encargo)"
        desde = "la rama del encargo"
    cuerpo = [
        datos["saludo"],
        "",
        f"**Qué leer:** `{carpeta}arte/lote-{lote}/ENCARGO.md` {donde}, con el texto completo de cada imagen, listo "
        f"para copiar. El estilo y las medidas están explicados en `{carpeta}arte/GUIA-DE-ESTILO.md`, y cómo funciona "
        f"la zona, en `{carpeta}arte/README.md`.",
        "",
    ]
    grupos = {}
    for i, e in pedidas:
        grupos.setdefault(e.get("grupo", ""), []).append((i, e))
    for g in sorted(grupos):
        titulo = datos.get("grupos", {}).get(g, {}).get("titulo", "Imágenes")
        nota = datos.get("grupos", {}).get(g, {}).get("nota")
        cuerpo += [f"### {g + ' · ' if g else ''}{titulo} ({len(grupos[g])})", ""]
        if nota:
            cuerpo += [nota, ""]
        cuerpo += ["| Archivo | Qué es | Tamaño y fondo |", "|---|---|---|"]
        cuerpo += [f"| `{i}.png` | {e['nombre']} | {ficha(e)} |" for i, e in grupos[g]]
        cuerpo.append("")
    if datos.get("cuidar"):
        cuerpo += ["Tres cosas a cuidar en este lote:"] + [f"- {c}" for c in datos["cuidar"]] + [""]
    cuerpo += ["### Reglas de siempre", ""] + [f"- {r}" for r in arte["_reglas"]] + [""]
    cuerpo += [
        f"**Entrega:** los PNG en `{carpeta}arte/entrega/`, en una rama tuya `{datos['rama']}` creada desde "
        f"{desde}, con un `MANIFIESTO.json` de SHA-256 (la forma exacta está al final del encargo). Toca solo esa "
        "carpeta. Si no puedes escribir en el repo, dale un zip a Pablo.",
        "",
        "Orden sugerido: " + datos["orden"],
        "",
        "¡Gracias!",
    ]
    if datos.get("issue"):
        estado = f"**Issue creado:** n.º {datos['issue']}."
    elif sin_escribir(datos):
        estado = ("**Todavía no se puede lanzar:** faltan el saludo, la presentación y el orden de este lote "
                  f"(`_lotes.{lote}` en `datos/arte.json`). Se escriben al cerrar el lote 0, con el estilo ya elegido.")
    elif subido:
        estado = ("**Listo para crear.** Lleva ya el repositorio, la rama y el commit del encargo. El issue todavía "
                  "no está creado: lo crea Claude, o Pablo copiando tal cual el título y el cuerpo.")
    else:
        estado = ("**Todavía no se puede crear.** Falta un paso de Claude: subir el encargo a GitHub y ejecutar "
                  f"`python3 herramientas/encargo_arte.py --subido {lote}`, que escribe aquí el repositorio, la rama "
                  "y el commit. Nadie tiene que cambiar este texto a mano.")
        if datos.get("subido"):
            estado += (f" El encargo ha cambiado desde que se subió (commit `{datos['subido']['commit'][:7]}`): hay "
                       "que volver a subirlo.")
    return "\n".join([
        f"# Texto del issue · Lote {lote}",
        "",
        "> Archivo generado por `herramientas/encargo_arte.py`. Es el texto para abrir el issue en GitHub, con el "
        "mismo formato que los de La Lupa.",
        "",
        "> " + estado,
        "",
        "## Título",
        "",
        "```text",
        titulo_issue(arte, lote, n),
        "```",
        "",
        "## Cuerpo",
        "",
        "<!-- cuerpo:inicio -->",
        *cuerpo,
        "<!-- cuerpo:fin -->",
        "",
    ])


def generar(arte, lote, raiz=RAIZ, solo_comprobar=False):
    """Escribe (o solo compara) el encargo y el issue de un lote. Devuelve la lista de archivos descuadrados."""
    carpeta = raiz / "arte" / f"lote-{lote}"
    del_juego = carpeta_del_juego(raiz)
    distintos = []
    for nombre, texto in (("ENCARGO.md", encargo_md(arte, lote, del_juego)), ("ISSUE.md", issue_md(arte, lote, del_juego))):
        ruta = carpeta / nombre
        actual = ruta.read_text(encoding="utf-8") if ruta.exists() else None
        if actual != texto:
            distintos.append(str(ruta.relative_to(raiz)))
            if not solo_comprobar:
                carpeta.mkdir(parents=True, exist_ok=True)
                ruta.write_text(texto, encoding="utf-8")
    return distintos


def apuntar_subida(arte, lote, raiz=RAIZ):
    """Apunta en _lotes el repositorio, la rama y el commit donde está subido el ENCARGO.md del lote, para que el
    issue salga completo. Solo lo apunta si ese commit está en GitHub y lleva el encargo de hoy. Devuelve el apunte
    o un texto con lo que falta."""
    del_juego = carpeta_del_juego(raiz)
    rama = git(raiz, "rev-parse", "--abbrev-ref", "HEAD")
    commit = git(raiz, "rev-parse", "HEAD")
    if not rama or not commit:
        return "la carpeta del juego no está en un repositorio git"
    if rama == "HEAD":
        return "git no está en ninguna rama: cámbiate a la rama del encargo"
    esperado = encargo_md(arte, lote, del_juego)
    subido = git(raiz, "show", f"HEAD:{del_juego}arte/lote-{lote}/ENCARGO.md")
    if subido is None or subido != esperado.strip():
        return (f"el ENCARGO.md del lote {lote} que hay en el último commit no es el de hoy: genera el encargo, "
                "haz commit y súbelo, y vuelve a ejecutar --subido")
    if not git(raiz, "branch", "-r", "--contains", commit):
        return f"el commit {commit[:7]} no está en GitHub todavía: súbelo (git push) y vuelve a ejecutar --subido"
    url = git(raiz, "remote", "get-url", "origin") or ""
    trozos = re.search(r"([^/:]+)/([^/]+?)(?:\.git)?/?$", url)
    repositorio = f"{trozos[1]}/{trozos[2]}" if trozos else url
    apunte = {"repositorio": repositorio, "rama": rama, "commit": commit, "encargo_sha256": huella(esperado)}
    arte["_lotes"][str(lote)]["subido"] = apunte
    return apunte


def lotes_con_encargo(arte, raiz=RAIZ):
    """Los lotes que tienen algo que pedir y los que ya tienen su encargo escrito (para ponerlo al día)."""
    return [int(n) for n in arte["_lotes"]
            if lo_que_se_pide(arte, int(n)) or (raiz / "arte" / f"lote-{n}" / "ENCARGO.md").exists()]


# Medidas de la base de todo edificio, en una imagen de 1024 × 1024 (ver arte/GUIA-DE-ESTILO.md).
LIENZO = 1024
BASE_ANCHO, BASE_ALTO, MARGEN = 900, 450, 62
PLANTA = 180  # alto de una planta: la quinta parte del ancho de la base


def vertices_base():
    """Los cuatro vértices del rombo: izquierdo, trasero, derecho y delantero."""
    cx = LIENZO // 2
    abajo = LIENZO - MARGEN
    medio = abajo - BASE_ALTO // 2
    return [(cx - BASE_ANCHO // 2, medio), (cx, abajo - BASE_ALTO), (cx + BASE_ANCHO // 2, medio), (cx, abajo)]


def dibujar_plantilla(raiz=RAIZ):
    """Dibuja la plantilla de la base: el rombo y, encima, la caja del volumen máximo (dos plantas)."""
    from PIL import Image, ImageDraw

    img = Image.new("RGB", (LIENZO, LIENZO), "white")
    d = ImageDraw.Draw(img)
    izq, tras, der, delante = vertices_base()
    d.polygon([izq, tras, der, delante], fill=(217, 212, 199), outline=(60, 60, 60))
    d.line([izq, tras, der, delante, izq], fill=(60, 60, 60), width=4)
    # Huella del edificio: el rombo encogido al 80 % alrededor de su centro.
    cx, cy = LIENZO // 2, izq[1]
    huella = [(round(cx + (x - cx) * 0.8), round(cy + (y - cy) * 0.8)) for x, y in (izq, tras, der, delante)]
    for plantas, gris in ((0, 150), (1, 175), (2, 150)):
        nivel = [(x, y - plantas * PLANTA) for x, y in huella]
        d.line(nivel + [nivel[0]], fill=(gris, gris, gris), width=3)
    for x, y in huella:
        d.line([(x, y), (x, y - 2 * PLANTA)], fill=(150, 150, 150), width=3)
    destino = raiz / "arte" / "referencias" / "plantilla-base.png"
    destino.parent.mkdir(parents=True, exist_ok=True)
    img.save(destino, "PNG", optimize=True)
    return destino


# Las órdenes que entiende el programa y cuántos valores lleva cada una detrás.
ORDENES = {"--comprobar": 0, "--recomponer": 0, "--elegir-estilo": 1, "--elegir-tono": 1, "--lanzado": 2,
           "--subido": 1, "--plantilla": 0}


def leer_argumentos(args):
    """Separa la carpeta (--raiz), la orden y los números de lote. Lanza ValueError si algo no se entiende,
    para que una opción mal escrita no acabe escribiendo los encargos."""
    raiz, orden, valores, lotes = RAIZ, None, [], []
    k = 0
    while k < len(args):
        a = args[k]
        if a == "--raiz":
            if k + 1 >= len(args):
                raise ValueError("--raiz necesita una carpeta detrás")
            raiz, k = Path(args[k + 1]).resolve(), k + 2
            continue
        if a.startswith("-"):
            if a not in ORDENES:
                raise ValueError(f"no conozco la opción «{a}»")
            if orden:
                raise ValueError(f"solo se puede dar una orden cada vez («{orden}» y «{a}»)")
            n = ORDENES[a]
            valores = args[k + 1:k + 1 + n]
            if len(valores) < n or any(v.startswith("--") for v in valores):
                raise ValueError(f"«{a}» necesita {n} {'valor' if n == 1 else 'valores'} detrás")
            orden, k = a, k + 1 + n
            continue
        if not a.isdigit():
            raise ValueError(f"no entiendo «{a}»: un lote se da con su número (0, 1, 2…)")
        lotes.append(int(a))
        k += 1
    if orden and lotes:
        raise ValueError(f"los números de lote no van con «{orden}»")
    return raiz, orden, valores, lotes


def principal(args):
    if "--help" in args or "-h" in args:
        print(__doc__)
        return 0
    try:
        raiz, orden, valores, numeros = leer_argumentos(args)
    except ValueError as error:
        print(f"Orden no válida: {error}. No se ha tocado nada. La ayuda: python3 herramientas/encargo_arte.py --help")
        return 2
    if orden == "--plantilla":
        print("Plantilla dibujada:", dibujar_plantilla(raiz).relative_to(raiz))
        return 0
    arte = leer(raiz)
    for n in numeros:
        if str(n) not in arte["_lotes"]:
            print(f"No hay lote {n}. Los que hay: {', '.join(arte['_lotes'])}")
            return 2

    if orden == "--recomponer":
        print(f"Textos de encargo que cambian: {recomponer(arte)}")
        escribir(arte, raiz)
    elif orden == "--elegir-estilo":
        clave = valores[0]
        if clave not in arte["_estilos"]:
            print(f"«{clave}» no es un estilo. Los que hay: {', '.join(arte['_estilos'])}")
            return 1
        arte["_estilo_elegido"] = clave
        n = 0
        for id_, e in imagenes(arte):
            if e["estado"] == "pendiente-del-estilo":
                e["estado"] = "lista-para-encargar"
                n += 1
        recomponer(arte)
        for datos in arte["_lotes"].values():
            if datos["estado"] == "pendiente del estilo":
                datos["estado"] = "listo para lanzar"
        escribir(arte, raiz)
        print(f"Estilo elegido: {arte['_estilos'][clave]['nombre']}. Imágenes que pasan a «lista-para-encargar»: {n}")
        if not arte.get("_tono_elegido"):
            print("AVISO: todavía no hay tono elegido. Fíjalo con --elegir-tono antes de lanzar la calle, "
                  "o los personajes se encargarán sin tono.")
    elif orden == "--elegir-tono":
        clave = valores[0]
        if clave not in arte["_tonos"]:
            print(f"«{clave}» no es un tono. Los que hay: {', '.join(arte['_tonos'])}")
            return 1
        arte["_tono_elegido"] = clave
        cambian = recomponer(arte)
        escribir(arte, raiz)
        print(f"Tono elegido: {arte['_tonos'][clave]['nombre']}. Textos de encargo que cambian: {cambian}")
    elif orden in ("--lanzado", "--subido"):
        if not all(v.isdigit() for v in valores) or valores[0] not in arte["_lotes"]:
            print(f"«{orden}» necesita el número de un lote que exista{' y el número del issue' if orden == '--lanzado' else ''}")
            return 2
        lote = int(valores[0])
        if orden == "--lanzado":
            issue = int(valores[1])
            n = 0
            for id_, e in imagenes(arte, lote):
                if e["estado"] == "lista-para-encargar":
                    e["estado"] = "encargada"
                    n += 1
            arte["_lotes"][str(lote)].update(estado="lanzado", issue=issue)
            escribir(arte, raiz)
            print(f"Lote {lote} lanzado en el issue n.º {issue}: {n} imágenes pasan a «encargada»")
        else:
            apunte = apuntar_subida(arte, lote, raiz)
            if isinstance(apunte, str):
                print(f"No se ha apuntado nada: {apunte}.")
                return 1
            escribir(arte, raiz)
            print(f"Lote {lote}: encargo subido a {apunte['repositorio']}, rama {apunte['rama']}, commit "
                  f"{apunte['commit'][:7]}. ISSUE.md ya lleva esos datos: sube este cambio y crea el issue con su "
                  "título y su cuerpo.")
        numeros = [lote]

    fallos = problemas(arte)
    comprobar = orden == "--comprobar"
    lotes = numeros or lotes_con_encargo(arte, raiz)
    if not fallos:
        for lote in lotes:
            distintos = generar(arte, lote, raiz, solo_comprobar=comprobar)
            n = len(lo_que_se_pide(arte, lote))
            if comprobar:
                fallos += [f"{d} no está al día con arte.json (vuelve a generar el encargo)" for d in distintos]
            else:
                print(f"Lote {lote}: arte/lote-{lote}/ENCARGO.md e ISSUE.md generados · {n} imágenes por entregar")
                if n and sin_escribir(arte["_lotes"][str(lote)]):
                    print(f"   AVISO: el lote {lote} no se puede lanzar todavía: escribe su saludo, presentación y orden en _lotes")
    if fallos:
        print("El catálogo de arte está descuadrado:")
        for f in fallos:
            print("  -", f)
        return 1
    if comprobar:
        total = len(imagenes(arte))
        print(f"Catálogo de arte correcto: {total} imágenes, encargos al día en los lotes {lotes}")
    return 0


if __name__ == "__main__":
    sys.exit(principal(sys.argv[1:]))
