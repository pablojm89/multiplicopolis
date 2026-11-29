"""Comprueba las reglas de datos/textos-calle-1.json y que el documento 05 dice lo mismo.

Uso: python3 comprobar_textos.py datos/textos-calle-1.json diseno/05-mundo-y-guion.md
"""
import json
import re
import sys

ruta_json, ruta_md = sys.argv[1], sys.argv[2]
d = json.load(open(ruta_json, encoding='utf-8'))
md = open(ruta_md, encoding='utf-8').read()
errores = []
avisos = []

T = d['textos']
claves = [t['clave'] for t in T]
por_clave = {t['clave']: t for t in T}

# 1. Claves únicas y claves citadas que existen.
repes = {c for c in claves if claves.count(c) > 1}
if repes:
    errores.append(f'claves repetidas: {sorted(repes)}')


def recorrer(x, camino=''):
    if isinstance(x, dict):
        for k, v in x.items():
            yield from recorrer(v, f'{camino}.{k}')
    elif isinstance(x, list):
        for i, v in enumerate(x):
            yield from recorrer(v, f'{camino}[{i}]')
    elif isinstance(x, str):
        yield camino, x


citadas = set()
for bloque, valor in d.items():
    if bloque == 'textos':
        continue
    for camino, s in recorrer(valor, bloque):
        if re.fullmatch(r'(c1|tono)\.[a-z0-9_.]+', s):
            citadas.add(s)
            if s not in por_clave:
                errores.append(f'{camino} cita «{s}», que no está en «textos»')
sin_citar = [c for c in claves if c not in citadas]

# 2. Palabras.
def palabras(s):
    return [w for w in s.split() if re.search(r'[0-9A-Za-zÁÉÍÓÚÜÑáéíóúüñ]', w)]


M = d['marcadores']
for nombre, m in M.items():
    if not isinstance(m.get('palabras_max'), int):
        errores.append(f'el marcador {{{nombre}}} no tiene palabras_max entero')


def contar(s):
    marcas = re.findall(r'\{([A-Za-z_]+)\}', s)
    resto = re.sub(r'\{[A-Za-z_]+\}', ' ', s)
    n = len(palabras(resto))
    for mk in marcas:
        if mk not in M:
            errores.append(f'marcador sin declarar {{{mk}}} en «{s}»')
            continue
        n += M[mk]['palabras_max'] or 0
    return n


topes = d['reglas']['tope_de_palabras']
mas_largo = {}
for t in T:
    tope = t.get('tope', topes.get(t['tipo']))
    if tope is None:
        errores.append(f'{t["clave"]}: tipo «{t["tipo"]}» sin tope')
        continue
    texto = t['texto'] + ((' ' + t['pregunta']) if t['tipo'] == 'pedido' and 'pregunta' in t else '')
    n = contar(texto if t['tipo'] != 'pedido' else t['texto'])
    if t['tipo'] == 'pedido':
        n_total = contar(texto)
        if n_total > 30:
            errores.append(f'{t["clave"]}: pedido con pregunta de {n_total} palabras')
    if n > tope:
        errores.append(f'{t["clave"]}: {n} palabras y su tope es {tope}: «{t["texto"]}»')
    if mas_largo.get(t['tipo'], (0,))[0] < n:
        mas_largo[t['tipo']] = (n, t['clave'])
    if t['tipo'] in ('carta', 'pedido'):
        frases = [f for f in re.split(r'(?<=[.!?])\s+', t['texto']) if f.strip()]
        if len(frases) > 3 and t['clave'] not in ('c1.papel4.cuerpo', 'c1.papel4.cuerpo_4', 'c1.papel6.cuerpo', 'c1.papel6.cuerpo_hojas', 'c1.papel6.cuerpo_4'):
            errores.append(f'{t["clave"]}: {len(frases)} frases')

# 3. Nadie anuncia la operación.
prohibidas = re.compile(r'\b(sum\w*|rest\w*|multiplic\w*|divid\w*|veces)\b|[+×÷=]|\d\s*[-*/]\s*\d', re.I)
vigilar = {'tarea', 'pregunta', 'carta', 'pedido'}
revisadas = 0
for t in T:
    vecino = t['grupo'] == 'vecino' or t['quien'] in ('angustias', 'mellizas', 'evaristo', 'quique', 'nora', 'fermin')
    pista = 'pista' in t['clave']
    if t['tipo'] in vigilar or vecino or pista:
        revisadas += 1
        for campo in ('texto', 'pregunta'):
            s = t.get(campo)
            if not s:
                continue
            for m in prohibidas.finditer(s):
                # «restaurante» o «resto» no aparecen; «>» en el contrato es un signo de comparación, no de operación.
                errores.append(f'{t["clave"]}: «{m.group(0)}» anuncia la operación: «{s}»')

# 4. Números: sin decimales, sin fracciones y hasta 9 999.
mayor = 0
for t in T:
    for campo in ('texto', 'pregunta', 'respuesta', 'datos'):
        s = t.get(campo)
        if not isinstance(s, str):
            continue
        if re.search(r'\d[.,]\d', s):
            errores.append(f'{t["clave"]}: decimal en «{s}»')
        if re.search(r'\d\s*/\s*\d', s):
            errores.append(f'{t["clave"]}: fracción en «{s}»')
        for m in re.finditer(r'(?<![\d:])\d{1,3}(?: \d{3})*(?![\d:])', s):
            v = int(m.group(0).replace(' ', ''))
            mayor = max(mayor, v)
            if v > 9999:
                errores.append(f'{t["clave"]}: {v} pasa de 9 999')
texto_entero = json.dumps(d, ensure_ascii=False)
if re.search(r'cuarto y mitad', texto_entero, re.I):
    for t in T:
        if re.search(r'cuarto y mitad', t['texto'], re.I):
            errores.append(f'{t["clave"]}: «cuarto y mitad»')

# 5. Las cuentas.
n_cuentas = 0
def evaluar(e):
    assert re.fullmatch(r'[\d\s+\-*()]+', e), e
    return eval(e, {'__builtins__': {}})
for camino, s in recorrer(d):
    pass
def buscar_cuentas(x, camino=''):
    global n_cuentas
    if isinstance(x, dict):
        if 'expresion' in x and 'valor' in x:
            n_cuentas += 1
            try:
                v = evaluar(x['expresion'])
                if v != x['valor']:
                    errores.append(f'{camino}: {x["expresion"]} da {v} y pone {x["valor"]}')
                if v > 9999 or x['valor'] > 9999:
                    errores.append(f'{camino}: {x["expresion"]} pasa de 9 999')
            except AssertionError:
                errores.append(f'{camino}: expresión con signos no permitidos «{x["expresion"]}»')
        for k, v in x.items():
            buscar_cuentas(v, f'{camino}.{k}')
    elif isinstance(x, list):
        for i, v in enumerate(x):
            buscar_cuentas(v, f'{camino}[{i}]')
buscar_cuentas(d)
for nombre in ('primera_ronda_de_obra', 'primera_ronda_de_obra_cuarto'):
    for c in d.get(nombre, []):
        e = c['cuenta'].replace('−', '-').replace('×', '*').replace(' 000', '000')
        if evaluar(e) != c['respuesta']:
            errores.append(f'{nombre}: {c["cuenta"]} no da {c["respuesta"]}')
        n_cuentas += 1

# Respuestas de las tareas que tienen su cuenta repasada.
repasadas = {}
for c in d['otras_cuentas_repasadas']:
    clave = c['de'].split(' ')[0]
    repasadas.setdefault(clave, []).append(c)
for t in T:
    if t['tipo'] == 'tarea' and t['clave'] not in repasadas and t['grupo'] in ('min5', 'vecino'):
        avisos.append(f'{t["clave"]}: tarea sin cuenta repasada')

# 6. Palabras que no pueden salir.
reproche = ['por fin', 'cuánto tiempo', 'echar de menos', 'echamos de menos', 'ya era hora', 'has faltado', 'días sin', 'racha']
for t in T:
    if t['grupo'] in ('vuelta', 'timbre', 'talleres', 'reto', 'titulos', 'parejas'):
        for p in reproche:
            if p in t['texto'].lower():
                errores.append(f'{t["clave"]}: reproche «{p}»')
for t in T:
    if t['grupo'] == 'talleres':
        for p in ['fecha', 'pendiente', 'hecho', 'plazo', 'hasta el', 'porque', 'nuevo']:
            if re.search(r'\b' + p + r'\b', t['texto'].lower()):
                errores.append(f'{t["clave"]}: «{p}» en el cartel')
    if t['grupo'] == 'reto':
        for p in ['clase', 'compañero', 'los demás', 'otros', 'clasificación', 'puesto', 'récord', 'ganador']:
            if p in t['texto'].lower():
                errores.append(f'{t["clave"]}: «{p}» en el reto')
for t in T:
    for p in ['hay que', 'debes', 'tienes que', 'lo importante es']:
        if p in t['texto'].lower():
            errores.append(f'{t["clave"]}: moraleja «{p}»')
# El timbre no enseña aciertos ni corregidas.
for t in T:
    if t['grupo'] in ('timbre', 'parejas') and re.search(r'a la primera|corregid|acert|{a}|{c}', t['texto']):
        errores.append(f'{t["clave"]}: el timbre enseña aciertos: «{t["texto"]}»')
# La segunda pregunta de los papeles no delata el veredicto.
for t in T:
    if t['tipo'] == 'pregunta' and (t['grupo'].startswith('papel') or t['grupo'] == 'contrato'):
        if re.search(r'falta|de verdad|sobra', t['texto'].lower()):
            errores.append(f'{t["clave"]}: la pregunta delata el veredicto: «{t["texto"]}»')

# 7. Los papeles: trampas y verdades por curso.
for curso in ('3', '4'):
    falsas = verdades = 0
    for p in d['papeles_de_tachon']:
        cuela = p['cuela']
        verdades += cuela
        falsas += not cuela
    for l in d['contrato_de_la_jornada_11']['lineas']:
        cu = l['cuarto']['cuela'] if curso == '4' and isinstance(l.get('cuarto'), dict) else l['cuela']
        verdades += cu
        falsas += not cu
    avisos.append(f'curso {curso}: {falsas} trampas y {verdades} verdades')
# Repuestos y cuartos: textos y preguntas existen.
for p in d['papeles_de_tachon']:
    for nombre in ('cuarto', 'repuesto_tercero'):
        v = p.get(nombre)
        if isinstance(v, dict):
            for k in v.get('textos', []) + v.get('apoyo', []) + v.get('preguntas', []) + v.get('despues', []) + ([v['pista']] if v.get('pista') else []):
                if k not in por_clave:
                    errores.append(f'{p["id"]}.{nombre}: falta {k}')

# 8. Destrezas citadas existen en el mapa y, en 4.º, están en la lista de 4.º.
mapa = json.load(open(sys.argv[3] if len(sys.argv) > 3 else ruta_json.replace('textos-calle-1.json', 'mapa-destrezas.json'), encoding='utf-8'))
ids = {x['id']: x for x in mapa['destrezas']}
lista4 = set(mapa['primera_calle_por_curso']['4']['principales'] + mapa['primera_calle_por_curso']['4']['practica'])
principales4 = set(mapa['primera_calle_por_curso']['4']['principales'])
lista3 = set(mapa['primera_calle_por_curso']['3']['principales'] + mapa['primera_calle_por_curso']['3']['practica'])
for camino, s in recorrer({k: v for k, v in d.items() if k != 'textos'}):
    if re.fullmatch(r'[a-z0-9]+(-[a-z0-9]+)+', s) and ('destreza' in camino):
        if s not in ids:
            errores.append(f'{camino}: destreza «{s}» no está en el mapa')
        en4 = 'cuarto' in camino or camino.endswith('_4')
        if en4 and s not in lista4:
            errores.append(f'{camino}: «{s}» no está en la lista de 4.º')
        if not en4 and 'repuesto' not in camino and s not in lista3 and s in ids:
            avisos.append(f'{camino}: «{s}» no está en la lista de 3.º')
for t in T:
    if t.get('destreza_id') and t['destreza_id'] not in ids:
        errores.append(f'{t["clave"]}: destreza «{t["destreza_id"]}» no está en el mapa')
for v in d['vecinos_con_mania']:
    c = v.get('en_cuarto')
    if not c:
        errores.append(f'{v["id"]}: sin destreza de 4.º'); continue
    if c['destreza_id'] not in lista4:
        errores.append(f'{v["id"]}: su destreza de 4.º no está en la lista de 4.º')
    if c['con_medalla'] != (c['destreza_id'] in principales4):
        errores.append(f'{v["id"]}: «con_medalla» no cuadra con el mapa')
    for k in c['muestras']:
        if k not in por_clave:
            errores.append(f'{v["id"]}: muestra de 4.º {k} no existe')
ids4 = [v['en_cuarto']['destreza_id'] for v in d['vecinos_con_mania'] if v.get('en_cuarto')]
if len(set(ids4)) != len(ids4):
    errores.append('dos vecinos con la misma destreza en 4.º')

# 9. El documento dice lo mismo, palabra por palabra.
md_norm = md.replace(' ', ' ')
faltan_md = [t['clave'] for t in T if t['texto'] not in md_norm]
if faltan_md:
    errores.append(f'{len(faltan_md)} textos no están en el documento 05: {faltan_md}')
for t in T:
    if 'pregunta' in t and t['pregunta'] not in md_norm:
        errores.append(f'{t["clave"]}: su pregunta no está en el documento 05')

# 10. Tratamientos del dire.
trat = [x['con_articulo'] for x in d['listas']['tratamientos_del_dire']]
if any('seño' in x for x in trat):
    errores.append('«la seño» sigue entre los tratamientos del dire')

print(f'Textos: {len(T)}. Cuentas recalculadas: {n_cuentas}. Frases vigiladas por la operación: {revisadas}. Número mayor en un texto: {mayor}.')
print('Lo más largo por tipo:', {k: v for k, v in sorted(mas_largo.items())})
print(f'Textos que ningún bloque cita: {len(sin_citar)} {sin_citar}')
for a in avisos:
    print('aviso:', a)
for e in errores:
    print('ERROR:', e)
print('Errores:', len(errores))
sys.exit(1 if errores else 0)
