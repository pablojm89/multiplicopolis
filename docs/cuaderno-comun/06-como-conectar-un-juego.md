# 06 · Cómo conectar un juego al cuaderno

**Resumen (conclusión).** Conectar un juego al cuaderno son **seis pasos y una tarde**: copiar la carpeta de la biblioteca, decirle al cuaderno qué juego es, poner la pantalla de entrada, cargar la partida que trae, avisarle de lo que pasa (resultados, notas y partida) y probarlo contra el servidor de pruebas. El juego no sabe nada de Google, de direcciones ni de reintentos: de eso se ocupa la biblioteca. Al final de este documento hay **un juego de ejemplo completo, de una sola página**, que he ejecutado hoy en un navegador contra el servidor de pruebas: entra, juega, guarda, sigue en otro dispositivo y funciona también sin cuaderno. **Nada de esto se ha probado con Google de verdad.**

Fecha: 29/11/2026. Continúa el diseño `05-diseno.md` (apartados 5 y 6). La biblioteca está en `backend/cuaderno/cliente/`.

**Cómo leer este documento.** **Comprobado** = lo he ejecutado hoy, con la biblioteca tal como estaba hoy, o lo he leído hoy en su código. **(supuesto)** = lo doy por bueno sin haberlo ejecutado. **Sin probar en real** = depende de Google o de los dispositivos del aula.

---

## 1. Lo que hace la biblioteca y lo que hace el juego

| Lo hace la biblioteca | Lo hace el juego |
|---|---|
| La pantalla de entrada: conectar el dispositivo, lista de usuarios, contraseña, «¿Eres Lince 27?», «Jugar sin cuaderno» | Decir dónde se pinta esa pantalla |
| Hablar con la puerta, reintentar, no duplicar, respetar el ritmo | Nada |
| La lista de lo que falta por subir, que sobrevive a cerrar la página | Nada |
| La marca «Guardando…», «Guardado ✔», «Pendiente de guardar (3)» y, cuando el alumno ya ha salido, «Guardando lo de Lince 27… no cierres todavía» y «Todo guardado ✔ Ya puedes cerrar» | Decir dónde se pinta, y **no esconderla al salir** |
| Calcular el código del criterio y la sesión de hoy | Decir qué ha pasado: aciertos, intentos, minutos |
| Traer la partida al entrar y subirla cuando cambia | **Montar la partida campo a campo** y cargarla |
| Cerrar la sesión sola (diez minutos sin tocar, en el aula) | Volver a la entrada cuando se cierra |

Tres cosas que el juego **no hace nunca**: guardar una contraseña o un permiso, llamar por su cuenta a la puerta, y pedir un nombre al alumno cuando hay cuaderno.

---

## 2. La receta, en seis pasos

| Paso | Qué | Minutos |
|---|---|---|
| 1 | Copiar la biblioteca al juego | 5 |
| 2 | Crear el cuaderno: qué juego es y cómo es su partida | 40 |
| 3 | La entrada, la marca y «Salir» | 30 |
| 4 | Avisar de lo que pasa: resultados, notas y partida | 60 |
| 5 | Probar contra el servidor de pruebas | 45 |
| 6 | La prueba que vigila la partida, y la zona del maestro | 45 |
| | **Total** | **unas 4 horas** |

Los minutos son una estimación para un juego que ya funciona. Verbópolis lleva más, porque hay que rehacer su guardado (diseño, apartado 6.8).

### Paso 1 · Copiar la biblioteca (5 minutos)

Copia la carpeta `backend/cuaderno/cliente/` dentro del juego con el nombre **`cuaderno/`**. Son tres archivos: `cuaderno.js` (la biblioteca), `entrada.js` (la pantalla de entrada) y `entrada.css` (sus colores). No se retoca ninguno: cada juego lleva su copia idéntica.

- La herramienta para copiarla con una orden y el archivo `VERSION` que vigila la copia (diseño, apartado 5.7) **todavía no existen**: por ahora se copia a mano.
- Si el juego funciona sin internet instalado como aplicación (La Lupa), añade esos tres archivos a la lista de lo que guarda para funcionar sin red.

### Paso 2 · Crear el cuaderno (40 minutos)

```js
import { crearCuaderno } from "./cuaderno/cuaderno.js";

const cuaderno = crearCuaderno({
  juego: "verbopolis",        // uno de: matemopolis, lalupa, multiplicopolis, pabellon, verbopolis
  area: "LCL",                // la sigla del currículo: MAT, LCL, EFI…
  partida: () => ({ puntos: partida.puntos, niveles: partida.niveles }),
  // Juntar de verdad: la unión de los niveles de las dos, no «la que vaya más lejos».
  juntar: ({ mia, hoja }) => {
    const niveles = [...new Set([...hoja.datos.niveles, ...mia.datos.niveles])].sort();
    return { avance: niveles.length, datos: { puntos: niveles.length * 10, niveles } };
  },
  recibir: carga => { partida = carga.datos; pintar(); },
  olvidar: usuario => localStorage.removeItem("verbopolis-partida-" + usuario),
});
```

| Lo que le das | Qué es | ¿Obligatorio? |
|---|---|---|
| `juego` | El nombre fijo del juego en el cuaderno. Un juego nuevo hay que añadirlo antes a la lista del programa de la hoja | Sí |
| `area` | El área de las notas y las destrezas | Si falta, la del juego |
| `partida` | Una función que devuelve **lo que sube**: lo mínimo para seguir en otro dispositivo | Si el juego tiene partida |
| `juntar` | Qué hacer si el mismo alumno tiene dos partidas distintas (jugó en dos dispositivos, o dejó algo sin subir en uno y siguió en otro). Recibe `mia` y `hoja`, cada una con `avance` y `datos`, y devuelve `{ avance, datos }`. Si no la das, gana la de mayor avance **y lo de la otra se pierde** | **Sí, si el juego acumula algo** (puntos, niveles, monedas, casos resueltos). Solo puede faltar si de verdad no hay forma de juntar |
| `recibir` | Lo que hace el juego cuando la biblioteca le entrega una partida ya juntada, a mitad de sesión | Si das `juntar` |

**Cómo se escribe un `juntar` que no pierda nada.** Con solo el total («80 puntos») no se puede: al juntar dos dispositivos no hay forma de saber qué parte tenían en común. La partida tiene que guardar **de qué está hecha la suma**: la lista de niveles superados, o una lista de rondas cada una con su identificador. Entonces juntar es unir las dos listas, y los totales se vuelven a contar. Así lo hacen el ejemplo de `backend/cuaderno/ejemplo/` y el del apartado 4. (El ejemplo anterior de este documento enseñaba `mia.avance >= hoja.avance ? mia : hoja`. Un probador jugó dos rondas en cada uno de dos ordenadores y las dos pantallas acabaron diciendo «rondas: 2».)

**Qué puede esperar `recibir`.** Se llama cuando un guardado vuelve con «otro dispositivo guardó por su cuenta». La biblioteca junta la partida de la hoja con **la que el juego tiene en ese momento** (le vuelve a preguntar con la función `partida`), no con la que se envió: lo que el alumno haya jugado mientras el guardado iba de camino ya está dentro de lo que recibe. Por eso `recibir` puede cargar esa partida tal cual, sin miedo a ir hacia atrás. Lo único que tiene que cuidar el juego es no estar a mitad de una jugada que dependa del estado anterior: lo normal es cargarla y volver a pintar.

**Cuándo se juntan dos partidas, para que no sorprenda:**

| Qué ha pasado | Cuándo se junta | Quién lo ve |
|---|---|---|
| El alumno guarda en un dispositivo mientras tiene otra sesión abierta en otro | En el siguiente guardado del segundo: la hoja contesta «conflicto», se junta y se llama a `recibir` | El juego abierto |
| Dejó algo sin subir en un ordenador (bajó la tapa sin red) y otro día entra en ese mismo ordenador | Al entrar: `sesion.partida()` ya trae lo juntado | Nadie: empieza con todo |
| Dejó algo sin subir en un ordenador y siguió jugando en **otro** | Lo del primero sube solo cuando alguien abre un juego allí, y la hoja lo guarda «en espera». La próxima vez que el alumno entra, **en cualquier dispositivo**, `sesion.partida()` trae lo juntado | Nadie: empieza con todo |
| `olvidar` | Borra del dispositivo lo que el juego guarde de un usuario. En los dispositivos del aula no queda la partida de nadie una vez confirmada | Si el juego guarda algo por usuario |

**La partida no es un saco.** Se monta campo a campo, desde una lista escrita, nunca subiendo «el estado entero».

| Sí entra en la partida | No entra nunca |
|---|---|
| Puntos, niveles, casos resueltos, el barrio, la economía | Nombres o alias escritos por el niño |
| El estado de cada destreza, si el juego lo necesita para seguir | El número de lista, contraseñas, avatares dibujados |
| Lo que haga falta para pintar su historial | Las respuestas una a una con sus tiempos |
| | Textos libres |
| | **Ajustes personales**: modo tranquilo, apoyos, turnos cortos, taller recomendado. Dicen de un niño más que una medalla; se quedan en el dispositivo |

El programa de la hoja, además, rechaza cualquier partida que traiga un campo llamado `nombre`, `name`, `alias`, `clave`, `password`, `pin`, `lista`, `avatar` o `ajustes` (comprobado en las pruebas del servidor), y admite como mucho 900.000 caracteres.

### Paso 3 · La entrada, la marca y «Salir» (30 minutos)

En la página hacen falta tres sitios: uno para la entrada, uno para la marca y un botón de salir.

```js
import { marcaDeGuardado } from "./cuaderno/entrada.js";

marcaDeGuardado(cuaderno, document.querySelector("#guardado"));          // «Guardado ✔», ya hecha

const sesion = await cuaderno.pantallaDeEntrada(document.querySelector("#entrada"), { titulo: "Verbópolis" });
let partida = (sesion && sesion.partida("principal")) || partidaNueva();   // nada = juega sin cuaderno

document.querySelector("#salir").onclick = () => cuaderno.salir();
cuaderno.alSalir(() => volverALaEntrada());   // también cuando la sesión se cierra sola
```

- **`pantallaDeEntrada` devuelve la sesión o nada.** Nada quiere decir dos cosas, y para el juego son la misma: no hay cuaderno conectado en este dispositivo (ni siquiera pinta la pantalla), o el alumno ha pulsado «Jugar sin cuaderno». En los dos casos **el juego funciona como hoy**, con sus perfiles locales.
- **De la sesión** el juego puede leer `usuario` (`lince-27`), `nombre` («Lince 27»), `curso`, `donde` (`aula` o `casa`), `trimestre`, `esPantalla` y `partida("principal")` (comprobado en el código).
- **La partida de casa.** Si el juego separa lo de casa (Matemópolis: «en casa es otra partida, que no cuenta»), usa el hueco `casa`: `sesion.partida("casa")` y `partidaCambiada({ hueco: "casa", … })`.
- **Los colores** de la entrada se cambian en la hoja de estilos del juego, con las variables que define `entrada.css`. No se retoca el archivo.
- **Si el juego quiere su propia pantalla de entrada**, la biblioteca ofrece las piezas: `enlacePendiente()`, `aceptarEnlace()`, `lista()`, `entrar({ usuario, clave })`, `sesionPorConfirmar()`, `seguir()` y `noSoyYo()` (leído en el código; no lo he ejecutado así).

**Los juegos hechos con programas «clásicos»** (Multiplicópolis, La Lupa y Verbópolis no usan módulos) la cargan con estas líneas en su página, **antes** de su propio programa (comprobado hoy en un navegador):

```html
<script type="module">
  import { crearCuaderno } from "./cuaderno/cuaderno.js";
  import { marcaDeGuardado } from "./cuaderno/entrada.js";
  window.Cuaderno = { crearCuaderno, marcaDeGuardado };
</script>
```

Con eso, el programa del juego encuentra `window.Cuaderno.crearCuaderno` cuando la página termina de cargarse (dentro de su `DOMContentLoaded`), no antes.

### Paso 4 · Avisar de lo que pasa (60 minutos)

Hay tres avisos. **Sin cuaderno, o sin haber entrado, ninguno hace nada**: no hay que rodearlos de condiciones.

**a) Al terminar una actividad** (un nivel, un caso, un turno, un partido):

```js
cuaderno.apuntarResultado({
  actividad: "nivel-4",
  minutos: 6,
  destrezas: [{ destreza: "preterito-imperfecto", nombre: "Pretérito imperfecto", aciertos: 8, intentos: 10 }],
});
```

Suma a la sesión de hoy (minutos, actividades, respuestas y aciertos) y anota cada destreza. Los aciertos e intentos son **los de esta actividad**: la biblioteca los suma a lo que ya había. Si el juego tiene su propia forma de decir cómo va una destreza, puede mandar también `estado` (`sin-datos`, `aprendiendo`, `le-sale`, `dominada` o `por-repasar`) y `nivel` (de 0 a 4). Con `evidencia: { lugar, actividad, evento, datos }` deja además un hecho suelto para leer (lo que más usa Educación Física): solo números, sí o no e identificadores cortos, nunca una frase.

**b) Cuando hay una nota:**

```js
cuaderno.apuntarNota({ id: "eval-12", criterio: "5.1", clase: "evaluacion", titulo: "Evaluación de pretéritos", aciertos: 17, intentos: 20 });
```

- La nota la calcula el programa de la hoja con aciertos e intentos: el juego no manda un número.
- `criterio` es la forma corta de la Orden (`5.1`); la biblioteca le pone delante el área y el curso del alumno (`LCL.5.5.1`). **Sin criterio, la nota se guarda pero no entra en el resumen para Séneca.**
- `clase` es una de: `caso`, `encargo`, `academia`, `examen`, `evaluacion`, `aventura`, `reto`, `mision`, `practica` o `inicial`. Las de `inicial` no cuentan.
- `id` es el mismo para toda la clase (`eval-12`) y no pasa nada: cada alumno tiene su fila. Tiene que tener de 4 a 60 letras, cifras, puntos o guiones. **`r-1` es demasiado corto.**
- Una nota ya recibida no cambia: si el alumno repite, usa otro `id`.
- **Desde casa no se apunta ninguna nota** (salvo que el maestro lo haya cambiado para esa clase). La llamada devuelve `{ apuntada: false, motivo: "casa" }`: no le digas al alumno «nota guardada» sin mirar lo que devuelve.

**c) Cuando cambia la partida:**

```js
cuaderno.partidaCambiada({ avance: partida.puntos });
```

Avisa, y la biblioteca le pide la partida al juego, con la función `partida` del paso 2, en ese momento (para guardar una copia en el dispositivo, por si el ordenador se apaga de golpe) y otra vez al enviar. Por eso hay que llamarla **después** de cambiar la partida, no antes. `avance` es un número que solo crece (jornadas, puntos, casos): decide cuál vale cuando dos partidas no se pueden juntar.

### Paso 5 · Probar contra el servidor de pruebas (45 minutos)

No hace falta Google. Con dos terminales:

1. Desde `backend/cuaderno/`: `node servidor-de-pruebas.js --clase PRUEBA:5:5 --semilla 7`. Escribe la puerta, la credencial de aula, el código de la clase y las tarjetas de cinco alumnos inventados.
2. Desde la raíz del repositorio: `node .claude/serve.js`.
3. Monta **el enlace del aula** con lo que ha escrito el servidor y ábrelo en el navegador:

```
http://localhost:4321/apps/<juego>/#cuaderno=3&puerta=http%3A%2F%2F127.0.0.1%3A8787%2Fexec&aula=<código de la clase>&credencial=<credencial de aula>
```

El enlace para familias es el mismo sin el trozo `&credencial=…`. (En Google los dos enlaces los da la página del maestro; con el servidor de pruebas se montan a mano porque su puerta no empieza por `https`.)

**Lo que tienes que ver:**

| Haces | Tiene que pasar |
|---|---|
| Abrir el enlace del aula | «Vas a conectar con la clase PRUEBA. Puerta que termina en …787». Al confirmar, la lista de usuarios y «En el aula · PRUEBA» |
| Entrar con una tarjeta y jugar una actividad | La marca pasa a «Guardado ✔» en unos segundos |
| Abrir `http://127.0.0.1:8787/_pruebas/hojas` | Las filas en «Sesiones», «Destrezas», «Notas» y «Partidas», todas con el usuario de la tarjeta |
| Recargar la página | «¿Eres Koala 85?». Con «Sí, sigo», continúa su partida |
| Abrir el enlace de familias en una ventana privada y entrar con la misma tarjeta | Llega su partida. Dice «En casa». Lo que juegue no deja notas ni minutos: solo el día |
| Abrir el juego sin ningún enlace, en otra ventana privada | Funciona como siempre, sin pantalla de entrada y sin llamar a ningún sitio |
| Arrancar el servidor con `--fallos 0.3 --latencia 800` | El juego no se entera: la marca tarda más, a veces minutos, y al final dice «Guardado ✔». (Comprobado hoy con dos envíos fallidos seguidos, uno cortado y otro con la respuesta perdida: se recuperó sola en 24 segundos y sin duplicar ninguna fila. Con muchos fallos seguidos, la espera entre intentos crece hasta cinco minutos) |

### Paso 6 · La prueba que vigila la partida, y la zona del maestro (45 minutos)

**Una prueba automática por juego** monta una partida y un envío y comprueba sus campos uno a uno contra la lista permitida, como ya hace Matemópolis con su informe (diseño, apartado 9.2). Sin esa prueba, el día que alguien añada un campo al estado del juego, saldrá del dispositivo sin que nadie lo decida.

**La zona del maestro del juego** (la del PIN, que solo aparta al alumnado) enseña lo de ese dispositivo con cuatro funciones de la biblioteca (leídas en su código; no las he ejecutado desde un juego):

| Función | Para qué |
|---|---|
| `cuaderno.resumen()` | Si está conectado, con qué puerta (sus tres últimas letras), si es del aula, y cuántos envíos hay pendientes de cada usuario |
| `cuaderno.enviarAhora()` | El botón «Enviar ahora» |
| `cuaderno.avisos()` | Lo que el maestro tiene que ver: «hay que actualizar el programa de la hoja», la memoria llena… |
| `cuaderno.borrarDispositivo()` | «Borrar este dispositivo»: envía antes lo pendiente y, si queda algo sin confirmar, no borra: dice cuántos elementos se perderían y devuelve una copia para descargar |

---

## 3. Lo que hay que decidir en cada juego antes de empezar

| Decisión | Dónde mirar |
|---|---|
| Qué es una «actividad» (lo que cuenta en la sesión) | Hitos, no respuestas: un nivel, un caso, un turno, un partido |
| Qué destrezas tiene y cómo se llaman | Donde dos juegos trabajan lo mismo, **el mismo identificador**: `tabla-7`, `preterito-imperfecto`, `tilde-agudas`. La lista común de nombres todavía no está escrita |
| Qué da nota y con qué criterio | Si no hay criterio decidido (exámenes de Multiplicópolis, evaluaciones de Verbópolis), se manda sin él |
| Qué campos lleva la partida | La lista del paso 2. Mídela con un curso entero simulado |
| Qué se queda en el dispositivo | Ajustes personales, perfiles locales, avatares |
| Qué pasa con los perfiles antiguos | El niño propone cuál es el suyo y el maestro lo acepta (diseño, apartado 6.5). La biblioteca lo lleva en `cuaderno.enlaces` |

Qué cambia y qué no se debe romper en cada juego concreto está en el diseño, apartados 6.3 a 6.8.

---

## 4. El ejemplo completo

Un juego de tablas de multiplicar en una sola página. Tiene todo lo de la receta: la entrada, la marca, «Salir», resultados con destrezas, una nota por ronda y una partida que viaja. Para probarlo: guárdalo como `index.html` en una carpeta, copia a su lado la biblioteca con el nombre `cuaderno/` y sigue el paso 5.

**Comprobado hoy** en un navegador, contra el servidor de pruebas, con este mismo texto:

1. Sin enlace, se juega sin cuaderno, no sale ninguna petición y no se guarda nada en el navegador.
2. Con el enlace del aula se conecta, se entra con una tarjeta y, tras dos rondas, en la hoja hay dos notas (un 8 y un 10), una sesión con dos actividades y diez respuestas, una destreza por cada tabla que ha salido y la partida, con su lista de rondas.
3. Al recargar pregunta «¿Eres …?» y sigue con su partida.
4. «Salir» vuelve a la entrada.
5. En otro dispositivo, con el enlace para familias, llega la partida; lo que se juega allí sube el progreso y el día, y ninguna nota.

Una prueba (`backend/cuaderno/maestro/pruebas/receta.test.js`) saca este ejemplo del documento y repite esos cinco pasos cada vez que se pasan las pruebas del cuaderno. Si la biblioteca cambia y el ejemplo deja de funcionar, esa prueba falla y hay que corregir este documento.

```html
<!doctype html>
<html lang="es">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Tablas rápidas · juego de ejemplo del cuaderno</title>
<style>
  body { font: 18px/1.4 system-ui, sans-serif; max-width: 34rem; margin: 0 auto; padding: 1rem; }
  header { display: flex; gap: 1rem; align-items: center; justify-content: space-between; }
  button, input { font: inherit; padding: .5rem .9rem; }
  #pregunta { font-size: 2.2rem; font-weight: 700; margin: 1rem 0 .5rem; }
</style>
</head>
<body>
<header>
  <h1>Tablas rápidas</h1>
  <p id="guardado"></p>                       <!-- aquí pinta la biblioteca «Guardando…» o «Guardado ✔» -->
  <button id="salir" type="button" hidden>Salir</button>
</header>
<div id="entrada"></div>                      <!-- aquí pinta la biblioteca la pantalla de entrada -->
<main id="juego" hidden>
  <p id="quien"></p>
  <p id="pregunta"></p>
  <form id="formulario">
    <label for="respuesta">Tu respuesta</label>
    <input id="respuesta" inputmode="numeric" autocomplete="off" required>
    <button id="responder">Responder</button>
  </form>
  <p id="marcador" role="status"></p>
</main>

<script type="module">
import { crearCuaderno } from "./cuaderno/cuaderno.js";
import { marcaDeGuardado } from "./cuaderno/entrada.js";

const PREGUNTAS_POR_RONDA = 5;
const el = id => document.getElementById(id);

// ── 1. Lo que el juego guarda de cada jugador. Ni nombres, ni ajustes, ni respuestas una a una. ──
// La partida es LA LISTA de rondas jugadas («hechas»), cada una con su identificador. Las rondas, los puntos y las
// tablas se cuentan a partir de esa lista. Así dos partidas se pueden juntar sin perder ni repetir nada: se unen
// las dos listas y se vuelve a contar.
function partidaDe(hechas) {                    // hechas: { "id": { aciertos, porTabla: { "7": { aciertos, intentos } } } }
  const p = { rondas: 0, puntos: 0, tablas: {}, hechas: hechas || {} };
  for (const r of Object.values(p.hechas)) {
    p.rondas++; p.puntos += r.aciertos;
    for (const [tabla, t] of Object.entries(r.porTabla)) {
      const total = p.tablas[tabla] || (p.tablas[tabla] = { aciertos: 0, intentos: 0 });
      total.aciertos += t.aciertos; total.intentos += t.intentos;
    }
  }
  return p;
}
const partidaNueva = () => partidaDe({});
let partida = partidaNueva();
let ronda = null;                                                   // la ronda que se está jugando

// ── 2. El cuaderno. El juego le da tres funciones suyas. ──
const cuaderno = crearCuaderno({
  juego: "multiplicopolis",                    // uno de los nombres fijos del cuaderno
  area: "MAT",
  // Lo que sube: campo a campo, desde una lista escrita. Nunca «el estado entero».
  partida: () => ({ rondas: partida.rondas, puntos: partida.puntos, tablas: partida.tablas, hechas: partida.hechas }),
  // Si el mismo alumno tiene dos partidas distintas (dos dispositivos), se juntan uniendo las rondas de las dos.
  // Un juego que acumula tiene que dar esta función: sin ella gana la de más avance y lo de la otra se pierde.
  juntar: ({ mia, hoja }) => {
    const junta = partidaDe({ ...(hoja.datos.hechas || {}), ...(mia.datos.hechas || {}) });
    return { avance: junta.rondas, datos: junta };
  },
  // Llega la partida ya juntada. Trae todo lo que este juego tenía en ese momento: se carga tal cual.
  recibir: carga => { if (carga && carga.datos) { partida = partidaDe(carga.datos.hechas); pintarMarcador(); } },
  // Borrar de este dispositivo lo que el juego guarde de un usuario (este ejemplo no guarda nada aparte).
  olvidar: usuario => localStorage.removeItem("multiplicopolis-ejemplo-" + usuario),
});
marcaDeGuardado(cuaderno, el("guardado"));     // la marca verde, ya hecha

// ── 3. Entrar. Sin cuaderno conectado no pinta nada y devuelve «nada»: el juego funciona como siempre. ──
async function empezar() {
  el("juego").hidden = true;
  el("salir").hidden = true;
  const sesion = await cuaderno.pantallaDeEntrada(el("entrada"), { titulo: "Tablas rápidas" });
  partida = partidaDe(((sesion && sesion.partida("principal")) || {}).hechas);   // sigue donde lo dejó, en cualquier dispositivo
  el("quien").textContent = sesion ? "Juega " + sesion.nombre + " · " + (sesion.donde === "aula" ? "en el aula" : "en casa") : "Juegas sin cuaderno: no se guarda nada.";
  el("salir").hidden = !sesion;
  el("juego").hidden = false;
  rondaNueva();
}
el("salir").addEventListener("click", async () => { await cuaderno.salir(); });   // envía lo pendiente y cierra la sesión
cuaderno.alSalir(() => empezar());             // también cuando la sesión se cierra sola (diez minutos sin tocar, pase caducado)

// ── 4. El juego ──
function rondaNueva() {
  ronda = { empezo: Date.now(), hechas: 0, aciertos: 0, porTabla: {} };
  preguntaNueva();
  pintarMarcador();
}
function preguntaNueva() {
  ronda.a = 2 + Math.floor(Math.random() * 8);
  ronda.b = 1 + Math.floor(Math.random() * 10);
  el("pregunta").textContent = ronda.a + " × " + ronda.b;
  el("respuesta").value = "";
  el("respuesta").focus();
}
function pintarMarcador() {
  el("marcador").textContent = "Rondas terminadas: " + partida.rondas + " · Puntos: " + partida.puntos + (ronda ? " · Pregunta " + (ronda.hechas + 1) + " de " + PREGUNTAS_POR_RONDA : "");
}
el("formulario").addEventListener("submit", ev => {
  ev.preventDefault();
  const bien = Number(el("respuesta").value) === ronda.a * ronda.b;
  const t = ronda.porTabla[ronda.a] || (ronda.porTabla[ronda.a] = { aciertos: 0, intentos: 0 });
  t.intentos++; ronda.hechas++;
  if (bien) { t.aciertos++; ronda.aciertos++; }
  if (ronda.hechas < PREGUNTAS_POR_RONDA) { preguntaNueva(); pintarMarcador(); } else rondaTerminada();
});

// ── 5. Al terminar una actividad: se lo cuenta al cuaderno. Sin cuaderno, estas llamadas no hacen nada. ──
function rondaTerminada() {
  const idDeRonda = Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
  partida = partidaDe({ ...partida.hechas, [idDeRonda]: { aciertos: ronda.aciertos, porTabla: ronda.porTabla } });
  // a) Lo que ha pasado: suma a la sesión de hoy y anota las destrezas (aquí, una por tabla).
  cuaderno.apuntarResultado({
    actividad: "ronda", minutos: (Date.now() - ronda.empezo) / 60000,
    destrezas: Object.entries(ronda.porTabla).map(([tabla, r]) => ({ destreza: "tabla-" + tabla, nombre: "Tabla del " + tabla, aciertos: r.aciertos, intentos: r.intentos })),
  });
  // b) Una nota. Cada ronda lleva su propio identificador (el mismo de la lista de rondas): así dos rondas jugadas
  //    en dos dispositivos no se confunden. Con «criterio» entra en el resumen para Séneca; sin él, se guarda pero no entra.
  cuaderno.apuntarNota({ id: "ronda-" + idDeRonda, clase: "practica", titulo: "Ronda " + partida.rondas + " de tablas", aciertos: ronda.aciertos, intentos: PREGUNTAS_POR_RONDA });
  // c) Hay partida nueva por subir. «avance» es un número que solo crece.
  cuaderno.partidaCambiada({ avance: partida.rondas });
  rondaNueva();
}

empezar();
</script>
</body>
</html>
```

Las notas del ejemplo van sin criterio a propósito: es lo que hará Multiplicópolis hasta que se decida a qué criterio de Matemáticas van sus exámenes (diseño, apartado 6.6). Para que entren en el resumen bastaría con añadir `criterio: "1.2"` a `apuntarNota`.

---

## 5. Errores frecuentes

| Lo que pasa | Por qué | Qué hacer |
|---|---|---|
| `apuntarNota` devuelve `{ apuntada: false, motivo: "id" }` | El identificador tiene menos de cuatro caracteres o un espacio | `ronda-1`, no `r-1` |
| `motivo: "numeros"` | Más aciertos que intentos, cero intentos o un número con decimales | Enteros, y al menos un intento |
| `motivo: "criterio"` | El criterio no tiene la forma `5.1` | Mira el número en la Orden. Si existe o no para ese curso lo decide la hoja: si no existe, la nota vuelve rechazada y sale en «Avisos» |
| `motivo: "casa"` | El dispositivo no es del aula | Es lo normal en casa: no enseñes como «nota» lo que no se va a guardar como nota (el ejemplo dice «Práctica: 4 de 5 (en casa no cuenta para nota)»). En el aula, es que se conectó con el enlace de familias, o que su enlace del aula ya no vale: la biblioteca lo dice en rojo al entrar y `sesion.aulaPerdida` es `true` |
| Dos partidas del mismo alumno y al final falta algo | El juego no da `juntar`, o su `juntar` se queda con una de las dos | Guarda en la partida de qué está hecha la suma y une las dos listas (paso 2) |
| `motivo: "sin-cuaderno"` | Nadie ha entrado | Nada: el juego sigue |
| La marca se queda en «Pendiente de guardar» | No hay red, o la hoja está ocupada | Nada: la biblioteca reintenta sola. No se pierde |
| La partida no llega al otro dispositivo | Falta llamar a `partidaCambiada`, o la función `partida` devuelve algo que no es un objeto | Mira «Partidas» en `/_pruebas/hojas` |
| La hoja rechaza la partida | Trae un campo con nombre prohibido, o pasa del tamaño | Revisa la lista de campos |
| El juego llama a `fetch` hacia la puerta | No debe | Todo pasa por la biblioteca |

---

## 6. Qué está comprobado y qué no

**Comprobado hoy:** el ejemplo completo, en un navegador de verdad contra el servidor de pruebas (los cinco pasos del apartado 4); el enganche para programas clásicos; y que las funciones que cito existen en la biblioteca con esos nombres.

**(supuesto), sin ejecutar:** la pantalla de entrada hecha por piezas, las funciones de la zona del maestro usadas desde un juego, el hueco `casa` y los perfiles antiguos. Están en la biblioteca y tienen sus propias pruebas, pero no las he usado desde un juego.

**Sin probar en real:** todo lo que depende de Google y de los dispositivos del aula. En particular, que el navegador pueda leer la respuesta de la puerta desde un juego publicado en GitHub, que el último envío al cerrar la pestaña llegue en las tabletas, y que los dispositivos del centro conserven lo guardado de un día para otro (diseño, apartado 10.6).

**Lo que falta en el cuaderno para que la receta sea redonda:** la herramienta que copia la biblioteca a un juego y vigila la copia, la lista común de nombres de destrezas y el documento del contrato (`CONTRATO.md`). Y ningún juego real está conectado todavía: el orden previsto es El Pabellón, La Lupa, Matemópolis, Multiplicópolis y Verbópolis (diseño, apartado 6.2).
