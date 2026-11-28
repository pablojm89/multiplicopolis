# Privacidad, guardado entre dispositivos y nube en el juego de gestión

**Resumen (conclusión):** La primera versión debe funcionar entera **sin servidor**: partida en el ordenador con copia en archivo, códigos cortos y recogida manual por el maestro; la nube queda apagada y solo se prueba con datos inventados. Un alias o un número de lista con resultados de matemáticas **es dato personal** mientras alguien (el maestro) sepa de quién es. Guardado en el ordenador del centro el riesgo es mínimo; si sale a un servidor hacen falta dirección, persona delegada de protección de datos (`dpd.ced@juntadeandalucia.es`) e información a las familias, y nunca una cuenta personal de Google. Falta comprobar algo previo: **si los ordenadores del centro conservan lo guardado de una sesión a otra**.

Fecha: 28/11/2026. No soy jurista: esto es una lectura ordenada de fuentes oficiales para preparar la conversación con la dirección y con la persona delegada de protección de datos, no un dictamen.

**Cómo leer este documento.** **[C]** = comprobado hoy abriendo la fuente enlazada. **[S]** = deducción o propuesta mía. **(no verificado)** = no he podido abrirlo o probarlo. Las cifras de tamaño de los códigos son **cálculos**, no prototipos.

Palabras que se usan (se definen una vez):

- **Responsable del tratamiento:** quien decide para qué y cómo se usan los datos. En un colegio público andaluz, el centro o la Consejería, nunca el maestro a título personal.
- **Encargado del tratamiento:** la empresa que guarda o maneja datos por cuenta del responsable, con contrato (por ejemplo, Google con la Consejería).
- **Persona delegada de protección de datos (DPD):** quien asesora y supervisa al responsable en esta materia.
- **Seudonimizar:** sustituir el nombre por un código o alias, guardando aparte la lista que dice quién es quién. **Anonimizar:** que ya nadie pueda saberlo.
- **Evaluación de impacto:** estudio previo de riesgos que el responsable debe hacer antes de ciertos tratamientos.
- **Memoria del navegador** (`localStorage`): el sitio del propio ordenador donde una página web guarda datos. No viaja a internet.
- **Apps Script:** pequeños programas que se ejecutan dentro de una cuenta de Google y pueden escribir en una hoja de cálculo.

---

## 1. Punto de partida: lo que ya había

| Dónde | Qué decía | Qué faltaba |
|---|---|---|
| `seneca-exportacion.md` §3 | Evaluar no necesita consentimiento (LOE, disposición adicional 23.ª), pero sí seguridad; la guía andaluza pide plataformas aprobadas y equipos del centro; el CSV con alias es dato seudonimizado; la hoja de Google en cuenta personal es «la pieza con más riesgo» | Estaba pensado para pasar notas, no para un juego con nube |
| `gestion-arquitectura-tecnica-web.md` §5 | Partida en la memoria del navegador (25 KB), copia en archivo, nube opcional con el protocolo 2; lista de lo que «no sale nunca del dispositivo»; código para teclear descartado (6.122 caracteres) | Ninguna mención a protección de datos; pensado para tabletas, no para los ordenadores del centro |
| `lecciones-de-la-lupa-y-multiplicopolis.md` | El borrador de multiplicar enviaba nombres y contraseñas en claro a Google; con el alias basta para bajarse la ficha de otro; «no usar la nube con alumnado real» hasta probarla | Con qué cuenta desplegar y qué pasos legales dar |
| `backend/README.md` y `backend/apps-script/la-lupa.gs` | Protocolo 2: solo alias, envíos confirmados, fusión por identificador. El programa usa «la hoja de cálculo activa», es decir, los datos quedan en la cuenta de Google de quien lo instala **[C]** | Nunca se ha probado con un despliegue real |
| Repo `normativa-primaria-andalucia` | Su vocabulario prevé un bloque «Protección de datos y competencia digital», pero **no hay ninguna norma catalogada ni carpetas `temas/` o `guias/`** en la copia actual: solo el currículo **[C]** | Todo. Convendría añadir allí RGPD, LOPDGDD y la guía del Consejo andaluz |

---

## 2. Qué dicen las fuentes oficiales

### 2.1 ¿Un alias o un número de lista con resultados es dato personal?

**Sí, mientras alguien pueda razonablemente saber de quién es.**

- **[C]** RGPD, art. 4.1: dato personal es «toda información sobre una persona física identificada o identificable», y es identificable quien pueda determinarse «directa o indirectamente, en particular mediante un identificador, como por ejemplo un nombre, un número de identificación…» ([Reglamento (UE) 2016/679](https://www.boe.es/doue/2016/119/L00001-00088.pdf)).
- **[C]** RGPD, considerando 26: «Los datos personales seudonimizados, que cabría atribuir a una persona física mediante la utilización de información adicional, deben considerarse información sobre una persona física identificable». Para decidirlo cuentan «todos los medios […] que razonablemente pueda utilizar el responsable del tratamiento o cualquier otra persona». La norma no se aplica a la información anónima.
- **[C]** RGPD, art. 4.5: seudonimizar exige que la información adicional (la lista alias ↔ alumno) «figure por separado» y protegida.
- **[C]** Guía del Consejo de Transparencia y Protección de Datos de Andalucía (CTPDA), apdo. 12, al hablar de documentos que circulan por el centro: «El uso de iniciales no se considera suficientemente seguro debido a la posibilidad de reidentificación. En estos casos, es preferible emplear técnicas de seudonimización más robustas, como identificadores aleatorios» ([guía, 2024](https://www.ctpdandalucia.es/sites/default/files/inline-files/guia-proteccion-datos-centros-educativos-andalucia.pdf)).

Lo que se deduce **[S]**:

| Caso | ¿Dato personal? | Por qué |
|---|---|---|
| Alias inventado + resultados, y **nadie** guarda quién es quién | En la práctica, no (anónimo) | Nadie tiene medios razonables para identificar. Cuidado: en una clase de 25, el maestro que mira la pantalla sabe quién juega; es anónimo «sobre el papel» |
| Alias + resultados, y el maestro guarda la lista alias ↔ alumno | **Sí, seudonimizado** | El centro puede identificar. Riesgo bajo, pero se aplica toda la norma |
| Número de lista + resultados | **Sí**, y peor seudónimo que un alias | La lista de clase la conocen muchas personas (otros docentes, a veces las familias). Vale para el papel del maestro, no como identificador dentro del juego |
| Lo mismo enviado a un servidor de una empresa | Para el centro, sí. Para la empresa depende de si puede identificar | El Tribunal de Justicia de la UE (asunto C-413/23 P, 4/9/2025) dice que un dato seudonimizado puede no ser personal para quien lo recibe sin medios de identificar, pero quien lo envía sigue obligado a todo, incluida la información a los interesados. Leído en un análisis jurídico, no en la sentencia ([Garrigues](https://www.garrigues.com/es_ES/noticia/dato-personal-seudonimizado-es-dato-personal-claves-sentencia-tribunal-justicia-ue-asunto); [ficha del asunto](https://eur-lex.europa.eu/case/EN/C_413_23_P), no abierta) |
| Dirección IP del ordenador o del móvil de casa al conectarse | Sí, es un «identificador en línea» | La recibe cualquier servidor al que se llame, también el que sirve la página |

**Consecuencia práctica:** tratar siempre alias + resultados como dato personal de riesgo bajo, y diseñar para que la lista alias ↔ alumno no entre nunca en el juego.

### 2.2 Quién decide: el centro, no el maestro

- **[C]** CTPDA, apdo. 2: en los centros públicos «podrán ser responsables del tratamiento tanto los propios centros docentes como los órganos directivos centrales y periféricos» de la Consejería. El responsable debe garantizar que el profesorado «sólo trate datos personales siguiendo sus instrucciones».
- **[C]** CTPDA, apdo. 10 (pp. 27-29): el profesorado debe «tratar los datos personales del alumnado solo siguiendo instrucciones del responsable del tratamiento, esto es, el centro docente o la Administración educativa». Sobre ordenadores particulares: «no resulta conveniente tratar datos personales en ordenadores (u otros dispositivos) particulares […] Se deberían usar únicamente recursos facilitados por el centro docente». Ante dudas: «consulta al DPD del centro o de la Consejería», a la coordinadora de bienestar o al equipo directivo.
- **[C]** CTPDA, apdo. 4: se recomienda «emplear exclusivamente aplicaciones corporativas autorizadas en el tratamiento de datos personales» y «evitar el uso de dispositivos USB o de almacenamiento externo no seguros».
- **[C]** CTPDA, apdo. 7 (p. 20): «En la mayoría de los casos de los centros docentes públicos andaluces el contacto del DPD es: dpd.ced@juntadeandalucia.es».
- **[C]** AEPD, *Guía para centros educativos*, decálogo, punto 5: los centros «deben conocer las aplicaciones que vayan a utilizar, su política de privacidad y sus condiciones de uso […] antes de utilizarlas», y el profesorado deberá utilizar las TIC «que la Administración educativa y/o el centro hayan dispuesto» ([guía](https://www.aepd.es/guias/guia-centros-educativos.pdf); el PDF lleva hoy la marca «EN REVISIÓN»).
- **[C]** Responsabilidades del docente por mal uso (CTPDA, apdo. 10): disciplinaria (art. 77.3 LOPDGDD), patrimonial por dolo o culpa grave y, en casos graves, penal.

### 2.3 Plataformas y nube: solo lo aprobado

- **[C]** CTPDA, apdo. 15 (pp. 63-66): «Sólo se emplearán aquellas plataformas que hayan sido aprobadas ya sea por la Consejería o por el Centro en casos concertados o privados y siguiendo los protocolos de uso establecidos». «Será necesario realizar una Evaluación de Impacto por parte del Responsable». «El uso de Plataformas de terceros deberá regirse por un contrato o acto jurídico de encargo de tratamiento». Sobre los datos fuera de Europa: optar «siempre que sea posible» por el Espacio Económico Europeo y, sin garantías, «no debe permitirse el uso de esa Plataforma».
- **[C]** AEPD, misma guía, apdo. V: los centros pueden permitir herramientas en la nube distintas de las plataformas educativas «sólo si reúnen las garantías previstas en la normativa»; es «de especial importancia» que no supongan ceder datos al prestador «para que los utilice para sus propios fines o los almacene de forma permanente».
- **[C]** *Principios básicos para la contratación y uso de plataformas educativas digitales* (AEPD, autoridades catalana y vasca y CTPDA, marzo de 2026; [documento](https://www.aepd.es/documento/apd-plataformas-educativas-administraciones-centros.pdf), [nota de prensa de 23/3/2026](https://www.aepd.es/prensa-y-comunicacion/notas-de-prensa/las-autoridades-proteccion-datos-publican-decalogo-contratacion-plataformas-educativas)): los centros deben asumir su condición de responsables «sin delegar ni diluir»; evaluación de impacto «con carácter previo a la puesta en funcionamiento de cualquier plataforma», con el DPD «desde las fases iniciales»; información «completa, accesible y comprensible» a alumnado y familias; contrato de encargo conforme al art. 28 RGPD; análisis de las transferencias internacionales.
- **[C]** LOPDGDD, art. 33.2: quien figura como encargado pero usa los datos para fines propios pasa a ser responsable ([Ley Orgánica 3/2018](https://www.boe.es/buscar/act.php?id=BOE-A-2018-16673)).

**El contexto andaluz pesa.** **[C]** La resolución [RPS-2024/074 del CTPDA](https://www.ctpdandalucia.es/sites/default/files/resoluciones-pd/RPS-2024-074.pdf) declaró seis infracciones de la Dirección General de Innovación y Formación del Profesorado por Google Workspace for Education: dos del art. 25 RGPD (faltan medidas para que no entren datos sensibles ni imágenes inadecuadas), una del art. 13 (no se informó bien a alumnado, familias y profesorado), una del art. 44 (transferencias internacionales), una del art. 30 (registro de actividades) y una del art. 35 (no hubo evaluación de impacto). Afecta, según cifras de la propia Consejería recogidas en la resolución, a 738.502 alumnos. Ordenó un plan de acción y documentación antes del 31/7/2025. No sé en qué punto está el cumplimiento **(no verificado)**. Existe otra resolución parecida sobre Microsoft, RPS-2025/082 (vista solo en el buscador del CTPDA, **no abierta**). Lectura para nosotros **[S]**: si la plataforma oficial ha tenido este expediente, una hoja de cálculo montada por un maestro por su cuenta no resistiría ninguna pregunta.

### 2.4 Familias: informar siempre; consentimiento solo para lo que no es educativo

- **[C]** La función educativa no necesita consentimiento: LOE, disposición adicional 23.ª, y RGPD art. 6.1.e (comprobado en `seneca-exportacion.md` el 4/11/2026; hoy no he reabierto el BOE). El CTPDA lo repite en el apdo. 15: la misión de interés público «únicamente legitimará el tratamiento de datos personales directamente relacionados» con las funciones educativas; el consentimiento es necesario «para cualquier otro tratamiento adicional».
- **[C]** Informar es obligatorio «siempre, de forma clara y sencilla» (CTPDA, apdo. 11): identidad del responsable, contacto del DPD, fines y base jurídica, destinatarios, plazo de conservación y derechos.
- **[C]** Si la base es el interés público, la familia puede oponerse (art. 21 RGPD), y el centro debe evitar que el alumno sufra «discriminación o agravio comparativo» (CTPDA, apdo. 15; principio 10 del documento de marzo de 2026).
- **[C]** Edad: «El tratamiento de los datos personales de un menor de edad únicamente podrá fundarse en su consentimiento cuando sea mayor de catorce años» (LOPDGDD, art. 7; CTPDA, apdo. 6). En 3.º y 4.º, cualquier consentimiento es de la familia. Hay un proyecto de ley que subiría la edad a 16 años; no he podido confirmar que esté aprobado **(no verificado)**, y para 8-10 años no cambia nada.
- **[C]** Calificaciones: solo para el alumno y su familia; «se puede mostrar la calificación del alumno o alumna frente a la media del resto de la clase» (CTPDA, apdo. 12). Encaja con una meta común de clase y descarta proyectar resultados individuales.
- **[C]** Imágenes del alumnado para usos no estrictamente educativos: consentimiento (CTPDA, apdos. 11 y 15).

---

## 3. Respuestas cortas a las cinco preguntas

| Pregunta | Respuesta | Seguridad de la respuesta |
|---|---|---|
| ¿Alias o número de lista + resultados es dato personal? | Sí si alguien conserva la correspondencia (dato seudonimizado, riesgo bajo). El número de lista es peor seudónimo que un alias al azar | Alta: RGPD art. 4.1 y 4.5, considerando 26; CTPDA |
| ¿Qué puede hacer el maestro por su cuenta? | Usar el juego como cualquier recurso web si **no trata datos personales**: alias que él no apunta, nada sale del ordenador, nada cuenta para nota. Aun así conviene avisar a la dirección | Media: es interpretación **[S]**; la guía pide seguir instrucciones del responsable y usar aplicaciones autorizadas |
| ¿Qué exige pasar por la dirección? | En cuanto hay registro de clase: lista alias ↔ alumno, evidencias para evaluar, recogida de archivos, panel del maestro. Siempre en equipos del centro | Media-alta **[S]**, apoyada en CTPDA apdos. 2, 4 y 10 |
| ¿Qué exige además a la DPD? | Cualquier servidor o servicio externo (nube), cualquier uso de cuentas del alumnado para el juego, fotos o avatares del alumnado. La evaluación de impacto, si procede, la decide y la hace el responsable, no el maestro | Alta para «hay que consultar»; lo que conteste la DPD no lo sé |
| ¿Qué hay que comunicar a las familias? | Sin nube: una nota informativa (qué es, que no pide nombres, que se guarda en el ordenador, cómo borrar). No es un consentimiento. Con nube: información completa del art. 13 RGPD y derecho de oposición, con alternativa local para quien se oponga. Con fotos: consentimiento | Alta en lo general; el texto concreto debe validarlo el centro |
| ¿Con qué cuenta se despliega Apps Script y dónde quedan los datos? | Técnicamente con cualquiera. Legalmente, **nunca con cuenta personal**; como mucho, con la corporativa `@g.educaand.es` y autorización. Los datos quedan en la unidad de Google de esa cuenta, en centros de datos que pueden estar fuera de Europa. Detalle en §4 | Alta en lo técnico; el permiso de la Consejería para publicar el programa, **no verificado** |
| ¿Alternativas sin servidor? | Archivo de copia, códigos cortos de 7-16 caracteres, QR con la partida compacta, importación en el ordenador del maestro, plataformas corporativas como «buzón», y la suma en la pizarra. Detalle en §5 | Tamaños calculados; ningún flujo probado en el aula |

---

## 4. El servidor de Apps Script: con qué cuenta y dónde quedan los datos

Cómo funciona **[C]** ([guía de aplicaciones web de Apps Script](https://developers.google.com/apps-script/guides/web)): el programa se publica como «aplicación web» y, en el modo que usa el repo, «se ejecuta siempre como tú, el propietario […] sin importar quién acceda». Es decir, todo lo que envían los ordenadores del alumnado se escribe en una hoja de cálculo **de la cuenta que lo publicó**. Para que el juego (una página normal, sin inicio de sesión) pueda llamarlo, hay que publicarlo abierto a cualquiera que tenga la dirección.

Límites **[C]** ([cuotas](https://developers.google.com/apps-script/guides/services/quotas)): 30 ejecuciones simultáneas por usuario y 6 minutos por ejecución, iguales en cuentas personales y corporativas. Con 25 ordenadores enviando a la vez se roza el límite (ya lo avisaba el documento de arquitectura).

| Cuenta | Dónde quedan los datos | Situación legal | Veredicto |
|---|---|---|---|
| **Personal de Pablo** (`@gmail.com`) | En su Drive personal, con las condiciones de Google para particulares | No hay contrato de encargo entre el centro y Google para esa cuenta; no es plataforma aprobada (CTPDA apdos. 4, 10 y 15); es un «recurso particular» | **Descartada** con alumnado real. Vale para la prueba técnica con datos inventados |
| **Corporativa** (`@g.educaand.es`) | En la unidad de Google que gestiona la Consejería. Su ficha oficial dice que hay transferencias internacionales amparadas en el Marco de Privacidad UE-EE. UU. y que Google borra en un máximo de 180 días al terminar el servicio **[C]** ([ficha](https://www.juntadeandalucia.es/protecciondedatos/detalle/627241.html)) | Hay convenio y responsable (Dirección General de Innovación y Formación del Profesorado). Apps Script figura entre los servicios principales de Google Workspace **[C]** ([resumen de servicios](https://workspace.google.com/terms/user_features/)), y viene activado salvo que el administrador lo apague **[C]** ([ayuda de administración](https://knowledge.workspace.google.com/admin/users/access/turn-apps-script-on-or-off-for-users)). Pero la cuenta es de «uso estrictamente educativo» **[C]** ([eAprendizaje](https://www.juntadeandalucia.es/educacion/eaprendizaje/gsuite/)) y abrir una puerta pública por la que entran datos desde casa es un uso nuevo que nadie ha autorizado **[S]** | **Única vía defendible para Apps Script**, y solo con autorización de la dirección y consulta a la DPD |
| **Moodle Centros** (alternativa) | «Alojada en los servidores centrales de la Consejería» **[C]** ([Instrucción de 31/7/2020, apdo. 4.6](https://juntadeandalucia.es/export/drupaljda/otras_disposiciones/20/08/Instruccion%2031_07_2020_transformacion_digital_centros.pdf)); el alumnado entra con su usuario PASEN **[C]** ([eAprendizaje](https://www.juntadeandalucia.es/educacion/eaprendizaje/moodle-centros/)) | Plataforma propia de la Administración, sin empresa externa ni datos fuera | **La más limpia en lo legal [S]**, la menos estudiada en lo técnico (§5, fila 7) |

Tres cosas **no verificadas** que decidirían la vía corporativa, y que solo se comprueban con la cuenta de Pablo:

1. Si en `g.educaand.es` Apps Script está activado para el profesorado.
2. Si el administrador permite publicar la aplicación web abierta a cualquiera (en muchos dominios educativos está restringido a usuarios del propio dominio; lo he visto solo en foros).
3. Si la cuota real aguanta 25 ordenadores a la vez (prototipo P7 del documento de arquitectura).

Si la respuesta a la 2 es «solo usuarios del dominio», el alumnado tendría que iniciar sesión con su cuenta corporativa, y una página servida desde GitHub no puede llamar a un servicio que exige sesión de Google **[S, sin probar]**: la vía se cerraría.

Riesgo propio del protocolo actual **[C, en el repo]**: el código de aula no es una contraseña y con el alias basta para bajarse la ficha de otro. Antes de cualquier uso real hacen falta la clave de aula y la clave por alumno que `NUBE.md` tiene pendientes.

Un aviso menor que también hay que contar a la dirección: la página del juego se sirve desde GitHub Pages, y «cuando se visita un sitio de GitHub Pages, la dirección IP del visitante se registra y se almacena con fines de seguridad» **[C]** ([documentación de GitHub](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages)). Pasa con cualquier web educativa; el juego no envía nada más. El modo sin internet reduce las visitas.

---

## 5. Alternativas sin servidor

Tamaños calculados para este documento (script en el scratchpad de la sesión; **no es un prototipo**):

| Qué se codifica | Bits | Bytes | Caracteres para teclear (base 32, sin letras confundibles) |
|---|---|---|---|
| Código del día del maestro (dominios abiertos, n.º de jornada, misión, control) | 35 | 5 | **7** |
| Entrenamiento hecho en casa (día, 3 destrezas con aciertos e intentos, huella del perfil, control) | 80 | 10 | **16** (cuatro grupos de 4) |
| Partida compacta en binario (30 edificios, 4 recursos, 120 destrezas con estado, habilidad y próximo repaso) | 2.370 | 297 | 474: no se teclea |
| Informe para el maestro (120 destrezas y 33 criterios con aciertos e intentos) | 3.484 | 436 | 697: no se teclea |

El documento de arquitectura midió 6.122 caracteres para la partida porque partía del archivo de texto comprimido. Con un formato binario pensado para ello, la partida baja a unos 300-450 bytes **[S, calculado]**: sigue sin poder teclearse, pero **sí cabe en un QR**, cuyo máximo es de 2.953 bytes **[C]** ([Código QR, Wikipedia](https://es.wikipedia.org/wiki/C%C3%B3digo_QR)).

| N.º | Vía | Para qué sirve | Límites y riesgos |
|---|---|---|---|
| 1 | **Archivo de copia** (`.json` que se descarga y se vuelve a cargar) | Copia de seguridad; mudarse de ordenador; llevarse la partida | Varios pasos para un niño de 8 años; el archivo se queda en «Descargas» de un equipo compartido; hace falta un medio de transporte (ver filas 6 y 7) |
| 2 | **Código corto tecleado** | Lo pequeño: código del día (maestro → clase), entrenamiento de casa (casa → clase), sello del maestro | No lleva la partida. Se puede falsificar: la página es pública y no puede guardar secretos, así que un código nunca debe valer para nota ni para moneda, solo para cromos y meta de clase |
| 3 | **QR en pantalla** leído con la cámara de otro equipo | Pasar la partida o el informe de un equipo a otro sin cables: alumno → maestro en clase | Exige cámara en el equipo que lee y permiso de cámara en el navegador. La cámara apunta a una pantalla y la imagen no se guarda, pero hay que explicarlo. Los móviles del alumnado están fuera de juego en el centro. Habría que escribir el generador y el lector de QR en el propio repo: el lector integrado del navegador no existe en todos (**no verificado** en los equipos del centro) |
| 4 | **QR impreso** («tarjeta de viaje») | Llevar la partida de clase a casa en papel | Lo imprime el maestro; caduca en cuanto se vuelve a jugar en clase. Solo compensa de forma puntual (vacaciones) |
| 5 | **Importación en el ordenador del maestro** | Panel con toda la clase, evidencias por criterio, tabla para Séneca | Necesita que los informes lleguen por 1, 3 o 6. El ordenador del maestro pasa a tener el registro de la clase: debe ser del centro |
| 6 | **Carpeta común** (unidad de red del centro o memoria USB del maestro) | Recoger de una vez los informes de todos los equipos | No sé si el centro tiene carpeta compartida accesible al alumnado **(no verificado)**. USB: el CTPDA pide evitar los «no seguros»; con alias el riesgo es bajo, pero se borra tras importar |
| 7 | **Plataforma corporativa como buzón** (tarea de Moodle Centros o de Classroom con la cuenta `@g.educaand.es`) | El alumno sube su archivo; el maestro los descarga todos. Sirve también para seguir en casa | Usa plataformas ya aprobadas y la identidad oficial del alumno, sin servidor nuestro. Exige que el alumnado de 3.º y 4.º maneje esas cuentas (para menores de 14 años la cuenta de Google requiere autorización de la familia creada por el equipo directivo en Séneca **[C]**). Empaquetar el juego dentro de Moodle para que guarde solo es otra posibilidad, **sin estudiar** |
| 8 | **La pizarra** | Meta común de clase: cada pantalla dice «hoy aportas 7 estrellas» y la clase las suma | Cero datos, cero técnica, y además es cálculo real. No deja registro individual |

Lo que **no** funciona sin servidor **[S]**: sincronización automática, visitas en directo al colegio de un compañero y ver a la clase «en vivo» desde el ordenador del maestro.

---

## 6. Antes de elegir: cómo guardan los ordenadores del centro

Todos los documentos anteriores pensaban en tabletas. Pablo ha decidido que se juega sobre todo en **ordenadores del centro**, y eso abre una duda que lo condiciona todo y que nadie ha comprobado **(no verificado)**:

- ¿Cada alumno se sienta siempre en el mismo ordenador? Si rota, su partida se queda en otro equipo.
- ¿Se inicia sesión en el ordenador con un usuario común, o cada alumno con el suyo? La memoria del navegador es distinta para cada usuario del equipo.
- ¿Los equipos se «limpian» al apagar (equipos congelados, sesiones de invitado en Chromebooks, navegador que borra datos al cerrar)? Si es así, **el guardado local no sobrevive** y hace falta archivo o servidor desde el primer día.
- ¿Usan esos mismos ordenadores otros grupos del colegio? Entonces la pantalla de entrada debe filtrar por código de aula para no enseñar los alias de otra clase.

Propongo un prototipo nuevo, **P12**, antes que cualquier otro: una página de prueba que guarda una fecha, abrirla en tres ordenadores del centro, apagar, volver a la semana y mirar si sigue ahí. Cinco minutos de Pablo; decide entre los niveles de abajo.

---

## 7. Los tres niveles

### Nivel (a): solo local, con copia en archivo

- **Qué es:** la partida vive en la memoria del navegador del ordenador. Nada sale de él salvo el archivo de copia que el alumno o la familia decidan mover.
- **Qué permite:** jugar los dos modos completos; varios perfiles por ordenador; motor de dominio y repaso espaciado (en ese equipo); copia y restauración; zona del maestro de ese ordenador; cambiar de equipo cargando el archivo.
- **Qué no permite:** panel con toda la clase, meta común calculada por el juego, seguir en casa de forma cómoda, validaciones del maestro a distancia.
- **Riesgos:** perder la partida (equipo limpiado, cambio de sitio, datos del navegador borrados); archivos de copia olvidados en equipos compartidos; que un compañero entre en el perfil de otro; que un niño escriba su nombre real si hay un campo de texto libre.
- **Pasos previos:** P12; avisar a la dirección (recomendable, no imprescindible si no hay registro de clase); nota informativa a las familias si se va a jugar en casa.
- **Qué haría en la primera versión:** construirlo entero. Alias elegido de una lista cerrada (dos palabras y un número, sin texto libre), clave de tres dibujos por perfil, filtro por código de aula, botón «Borrar mi partida», aviso de copia al cerrar un capítulo y borrado de fin de curso desde la zona del maestro.

### Nivel (b): local más intercambio manual con el maestro

- **Qué es:** lo anterior, más mensajes pequeños que viajan a mano entre el alumnado y el maestro: códigos, archivos o QR. Sigue sin haber servidor.
- **Qué permite, además:** código del día (el maestro abre contenidos y misión); **panel del maestro con toda la clase** e informe por criterio importando los informes; tabla para Séneca por número de lista (la lista vive solo en el equipo del maestro); meta común de clase (en la pizarra o sumando los informes); sello del maestro por código; entrenamiento en casa que cuenta en clase mediante el código de 16 caracteres.
- **Qué no permite:** nada automático ni al instante; la ciudad no viaja a casa salvo con archivo o tarjeta impresa.
- **Riesgos:** el equipo del maestro contiene ya un registro seudonimizado de la clase, así que debe ser un ordenador del centro o un espacio corporativo, no el portátil personal (CTPDA apdo. 10); pérdida de la memoria USB; tentación de proyectar el panel (no se proyectan datos individuales); códigos falsificables; tiempo del maestro en cada recogida (estimo 3-10 minutos por sesión de recogida, **sin medir**).
- **Pasos previos:** autorización escrita de la dirección (según `seneca-exportacion.md` hay un borrador en los imprimibles de La Lupa; no lo he abierto); decidir con la dirección el medio de recogida (carpeta del centro, USB del centro, Moodle o Classroom); norma de borrar los archivos tras importarlos; lista alias ↔ número de lista en papel o en Séneca, nunca en el juego.
- **Qué haría en la primera versión:** el código del día, la exportación del informe en archivo, la importación con fusión por identificador en la zona del maestro y la meta de clase en la pizarra. El QR y el código de casa, después de probar en el aula que lo básico funciona (prototipo **P11**: el maestro recoge 25 informes en menos de 5 minutos sin ayuda).

### Nivel (c): nube opcional

- **Qué es:** un servidor guarda el perfil y la partida, y el alumno los recupera en otro equipo con alias, clave de aula y clave propia.
- **Qué permite, además:** seguir en casa la ciudad de clase; mismo perfil en todos los equipos; panel de clase sin recoger nada; meta común automática; publicar la configuración sin códigos; visitas al colegio de un compañero.
- **Riesgos:** tratamiento por una empresa externa y posibles datos fuera de Europa; puerta pública sin inicio de sesión; cuota de 30 ejecuciones simultáneas; depender de permisos del administrador de la Consejería que no controlamos; las IP de los equipos de casa llegan a Google; una plataforma con un expediente reciente del CTPDA; y que el juego dependa de ella para funcionar.
- **Pasos previos, por orden:** (1) prueba técnica P7 con **datos inventados**, que puede hacerse ya y en cuenta de pruebas; (2) comprobar las tres dudas de §4 con la cuenta corporativa; (3) claves de aula y de alumno; (4) escrito a la dirección y consulta a la DPD con la lista exacta de campos que salen; (5) información a las familias y vía para oponerse, con el nivel (b) como alternativa sin desventaja; (6) plan de conservación: borrar la hoja al acabar el curso.
- **Qué haría en la primera versión:** dejarla **apagada**. El código se escribe de modo que el informe del nivel (b) y el envío a la nube sean el mismo paquete de datos; así encenderla más adelante es cambiar el transporte, no rehacer el juego. Si llega el día, estudiar antes Moodle Centros que Apps Script.

### Funciones del juego por nivel

| Función | (a) | (b) | (c) |
|---|---|---|---|
| Jugar, guardar y copiar la partida | Sí | Sí | Sí |
| Varios alumnos por ordenador | Sí | Sí | Sí |
| El maestro abre y cierra contenidos | En cada equipo | Código del día | Automático |
| Panel con toda la clase y evidencias por criterio | No | Sí, tras recoger | Sí |
| Tabla para Séneca | Por equipo | Sí | Sí |
| Meta común de clase | En la pizarra | Pizarra o suma de informes | Automática |
| Sello o validación del maestro | En el equipo del alumno | Código | Automático |
| Entrenar en casa y que cuente en clase | No | Código de 16 caracteres | Sí |
| Seguir en casa la ciudad de clase | Solo con archivo | Archivo o tarjeta QR | Sí |
| Repaso espaciado coherente entre equipos | No | Parcial | Sí |
| Visitar el colegio de un compañero | No | No | Sí |

---

## 8. Reglas de diseño que propongo dejar fijadas

1. **El juego nunca pide ni admite un nombre real.** Alias de lista cerrada; ningún campo de texto libre en el perfil.
2. **El número de lista y la lista alias ↔ alumno no entran en el equipo del alumno** ni en ningún archivo que salga de él. Solo en la zona del maestro del equipo del maestro.
3. **Lista cerrada de campos que pueden salir** del equipo (alias, curso y grupo, agregados por destreza y criterio, fecha de las sesiones, partida). El diario de respuestas con sus tiempos no sale.
4. **Nada a terceros:** sin analítica, sin tipografías ni bibliotecas cargadas de otros sitios, sin *cookies*.
5. **Sin fotos, voz ni cámara del alumnado.** Los avatares son del juego. Si alguna vez se lee un QR, la cámara es la del equipo del maestro y mira a una pantalla.
6. **En pantalla compartida o proyectada, solo datos de clase,** nunca resultados individuales.
7. **Todo se puede borrar:** la partida propia, los perfiles de una clase en un equipo y, si hay nube, la hoja entera a fin de curso.
8. **Ningún código tecleado vale para nota ni para moneda.**
9. **La nube, si existe, es un añadido:** el juego completo debe funcionar en el nivel (b), también para la familia que se oponga.
10. **El panel del maestro se abre solo en equipos del centro** o en cuenta corporativa, y lo dice en pantalla.

---

## 9. Qué hacer con la dirección, la DPD y las familias

Borradores para adaptar; los valida el centro, no este documento.

**Para la dirección (niveles a y b), en cinco líneas:** «Uso en Matemáticas de 3.º y 4.º un juego web propio, sin publicidad ni cuentas. No pide nombres: cada alumno elige un alias. El progreso se guarda en el ordenador del centro y no se envía a ningún servidor. Para evaluar, importo en mi ordenador del centro un informe por alias y lo relaciono con el número de lista en un papel aparte. Al acabar el curso se borra. Solicito autorización y que conste en el plan digital del centro.»

**Para la DPD (solo si se plantea el nivel c):** qué datos saldrían (la lista del punto 3 de §8), a qué plataforma y con qué cuenta, quién accede, cuánto tiempo se guardan, que no hay nombres ni categorías especiales, y la pregunta concreta: «¿puede el centro autorizar este uso con la cuenta corporativa, y con qué condiciones?».

**Para las familias (nota informativa, no consentimiento, niveles a y b):** «En clase de Matemáticas usamos un juego web hecho por el maestro. No pide nombre, correo ni contraseña, no tiene publicidad ni compras, y lo que se juega se guarda solo en el ordenador o dispositivo donde se juega. En casa su uso es voluntario; si lo usan, no escriban datos personales y pueden borrar la partida desde el propio juego. La página se sirve desde GitHub, que registra la dirección IP de quien la visita, como cualquier sitio web. Responsable: el centro. Dudas: tutoría o dirección.»

---

## 10. Dónde me aparto de los documentos anteriores

- **De la síntesis (contradicción 15 y decisión 9), que propone tratar la nube como camino crítico y adelantar su prototipo «porque casi todo lo demás depende de él».** Estoy de acuerdo en hacer pronto la prueba técnica con datos inventados, porque es barata. No lo estoy en que el diseño dependa de ella: el paso que bloquea no es técnico sino de permisos (dirección, DPD, administrador de la Consejería), no depende de Pablo, y la plataforma tiene un expediente abierto. Además, dos decisiones ya tomadas reducen la necesidad: se juega sobre todo en el centro y en sesiones sueltas, y la síntesis recomienda que el Entrenamiento en casa no dé moneda, con lo que la ciudad no necesita viajar. Propongo que el camino crítico sea la versión local de cada función social.
- **Del documento de arquitectura (§5.4), que descarta códigos y QR.** Lo descartado es teclear la partida entera, y eso sigue siendo cierto. Pero un código corto para cosas pequeñas sí es viable, y con formato binario la partida cabe en un QR. Es un cálculo; falta el prototipo.
- **Del mismo documento, que piensa en tabletas.** Con ordenadores del centro el riesgo principal ya no es el borrado de Safari a los 7 días, sino cómo guardan esos ordenadores (§6).

---

## Implicaciones para el juego

1. Diseñar todas las funciones de clase para que existan en el nivel (b); la nube solo las hace más cómodas.
2. Separar desde el primer guardado tres piezas: partida, perfil de aprendizaje e «informe para el maestro» con campos cerrados.
3. Alias de lista cerrada y clave de tres dibujos desde la primera versión.
4. La pantalla de entrada filtra por código de aula.
5. La meta común de clase se diseña primero para la pizarra, como actividad de suma.
6. En casa, Entrenamiento con perfil propio del dispositivo; lo que vuelve a clase es un código, no una partida.
7. P12 (persistencia en los ordenadores del centro) antes que cualquier otro prototipo; P11 (recogida en 5 minutos) antes del QR; P7 (nube) solo con datos inventados.
8. Ningún texto del juego ni de la documentación debe prometer «tu partida en cualquier dispositivo» hasta que el nivel (c) esté autorizado.

## Dudas abiertas para Pablo

1. ¿Cada alumno usa siempre el mismo ordenador? ¿Con qué usuario se entra en el equipo? ¿Se borran los datos al apagar? (§6)
2. ¿Tiene el centro una carpeta de red donde el alumnado pueda guardar, o habría que usar una memoria USB del centro?
3. ¿Tu alumnado de 3.º y 4.º usa ya la cuenta `@g.educaand.es` o Moodle Centros con su usuario PASEN? Si es así, la fila 7 de §5 resuelve casi todo sin servidor propio.
4. ¿Es imprescindible que la ciudad de clase se pueda seguir en casa, o basta con entrenar en casa y que cuente en clase?
5. ¿Tiene tu ordenador del centro cámara? (para leer QR)
6. ¿Existe en tu centro una lista de aplicaciones autorizadas o un protocolo de protección de datos? ¿Quién lo lleva?
7. ¿Quieres que prepare el escrito para la dirección ya, aunque la primera versión no use nube?

## Lo que no he podido verificar

- Si los ordenadores del centro conservan la memoria del navegador entre sesiones, y con qué navegador.
- Si en `g.educaand.es` está activado Apps Script y si se permite publicar una aplicación web abierta a cualquiera.
- El estado actual de cumplimiento de la resolución RPS-2024/074 y el contenido de la RPS-2025/082 (Microsoft).
- El texto de la sentencia C-413/23 P (leída por un análisis de despacho).
- Si Moodle Centros deja al docente subir un paquete que guarde la partida, y con qué límite de tamaño.
- Si existe una instrucción de la Consejería posterior a 2020 que regule de forma expresa las aplicaciones externas en Primaria: no la he encontrado; lo vigente que he podido abrir es la guía del CTPDA de 2024 y los principios de marzo de 2026.
- Qué lector de QR trae el navegador de los equipos del centro.
- Los tamaños de §5 son cálculos; ningún código, QR ni recogida se ha probado con alumnado.
- La disposición adicional 23.ª de la LOE y el art. 77 de la LOPDGDD no los he reabierto hoy en el BOE (la primera consta comprobada en `seneca-exportacion.md`; el segundo lo citan la guía y la resolución del CTPDA).
- El estado del proyecto de ley de protección de menores en entornos digitales.

## Fuentes

- [Reglamento (UE) 2016/679 (RGPD)](https://www.boe.es/doue/2016/119/L00001-00088.pdf): considerando 26 y arts. 4.1, 4.5, 6.1.e, 13, 21, 25, 28, 30 y 35 (abiertos el considerando 26 y el art. 4; el resto, citado a través de las guías y de la resolución).
- [Ley Orgánica 3/2018 (LOPDGDD), texto consolidado](https://www.boe.es/buscar/act.php?id=BOE-A-2018-16673): arts. 7 y 33.2 (abiertos); art. 92, sobre datos de menores en internet, leído en resumen.
- [Ley Orgánica 2/2006 (LOE), disposición adicional 23.ª](https://www.boe.es/buscar/act.php?id=BOE-A-2006-7899) (no reabierta hoy).
- CTPDA: [Guía sobre protección de datos personales para centros educativos de Andalucía](https://www.ctpdandalucia.es/sites/default/files/inline-files/guia-proteccion-datos-centros-educativos-andalucia.pdf) (2024), apdos. 2, 4, 6, 7, 10, 11, 12 y 15.
- CTPDA: [Resolución RPS-2024/074](https://www.ctpdandalucia.es/sites/default/files/resoluciones-pd/RPS-2024-074.pdf) (Google Workspace for Education); resumen en [Écija, 22/4/2026](https://www.ecija.com/actualidad-insights/sancion-a-la-consejeria-de-educacion-de-andalucia-por-incumplimientos-derivados-del-uso-de-google-workspace/).
- AEPD, APDCAT, AVPD y CTPDA: [Principios básicos para la contratación y uso de plataformas educativas digitales](https://www.aepd.es/documento/apd-plataformas-educativas-administraciones-centros.pdf) (marzo de 2026) y [nota de prensa](https://www.aepd.es/prensa-y-comunicacion/notas-de-prensa/las-autoridades-proteccion-datos-publican-decalogo-contratacion-plataformas-educativas).
- AEPD: [Guía para centros educativos](https://www.aepd.es/guias/guia-centros-educativos.pdf) (en revisión) y [preguntas frecuentes sobre menores y educación](https://www.aepd.es/preguntas-frecuentes/10-menores-y-educacion).
- Junta de Andalucía: [ficha de tratamiento «Uso de la plataforma Google Workspace for Education»](https://www.juntadeandalucia.es/protecciondedatos/detalle/627241.html) · [Google Workspace en eAprendizaje](https://www.juntadeandalucia.es/educacion/eaprendizaje/gsuite/) · [Microsoft 365 Educación](https://www.juntadeandalucia.es/educacion/eaprendizajeservicios-educativos-digitales-2/microsoft365/) · [Moodle Centros](https://www.juntadeandalucia.es/educacion/eaprendizaje/moodle-centros/) · [Instrucción de 31/7/2020 sobre transformación digital educativa](https://juntadeandalucia.es/export/drupaljda/otras_disposiciones/20/08/Instruccion%2031_07_2020_transformacion_digital_centros.pdf).
- Google: [aplicaciones web de Apps Script](https://developers.google.com/apps-script/guides/web) · [cuotas](https://developers.google.com/apps-script/guides/services/quotas) · [activar o desactivar Apps Script](https://knowledge.workspace.google.com/admin/users/access/turn-apps-script-on-or-off-for-users) · [resumen de servicios de Workspace](https://workspace.google.com/terms/user_features/).
- GitHub: [qué es GitHub Pages (recogida de datos)](https://docs.github.com/en/pages/getting-started-with-github-pages/what-is-github-pages).
- Tribunal de Justicia de la UE, asunto C-413/23 P: [ficha en EUR-Lex](https://eur-lex.europa.eu/case/EN/C_413_23_P) (no abierta) y [análisis de Garrigues](https://www.garrigues.com/es_ES/noticia/dato-personal-seudonimizado-es-dato-personal-claves-sentencia-tribunal-justicia-ue-asunto).
- [Código QR (Wikipedia)](https://es.wikipedia.org/wiki/C%C3%B3digo_QR), para la capacidad máxima.
- Del repo: `docs/investigacion/seneca-exportacion.md`, `docs/investigacion/gestion-arquitectura-tecnica-web.md` (§5 y §10), `docs/investigacion/lecciones-de-la-lupa-y-multiplicopolis.md`, `docs/investigacion/juego-gestion-sintesis-y-critica.md`, `backend/README.md` y `backend/apps-script/la-lupa.gs`.
