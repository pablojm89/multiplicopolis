/**
 * @OnlyCurrentDoc
 *
 * EL CUADERNO · programa de la hoja (protocolo 3)
 *
 * ARCHIVO GENERADO: no se edita a mano. Sale de backend/cuaderno/nucleo/ y backend/cuaderno/apps-script/adaptador.js
 * con «node herramientas/empaquetar.js». Para usarlo: en la hoja, Extensiones → Apps Script, borrar lo que haya,
 * pegar este archivo entero y guardar.
 *
 * La anotación de arriba limita el permiso del programa al libro en el que vive: no puede abrir ningún otro
 * archivo de tu Drive. No la quites.
 */

var Cuaderno = (function () {
"use strict";

/* ───────── nucleo/constantes.js ───────── */
// Todo lo que el cuaderno da por fijo: versión, listas cerradas, tamaños, topes y cabeceras de las pestañas.
// Sale del diseño (docs/cuaderno-comun/05-diseno.md). Cambiar un nombre de aquí cambia el protocolo o las hojas.

const VERSION = 3;

const JUEGOS = ["matemopolis", "lalupa", "multiplicopolis", "pabellon", "verbopolis"];
// El área por defecto de cada juego, para las destrezas y las notas que no traen criterio.
const AREA_DE_JUEGO = { matemopolis: "MAT", lalupa: "LCL", multiplicopolis: "MAT", pabellon: "EFI", verbopolis: "LCL" };
const AREAS = ["CMN", "EAR", "EFI", "VCE", "LCL", "LEX", "MAT"];
const TIPOS = ["nota", "destreza", "sesion", "evidencia", "partida"];
// Lo que era una nota (columna «tipo» de la pestaña Notas; campo «clase» dentro del envío).
const CLASES_DE_NOTA = ["caso", "encargo", "academia", "examen", "evaluacion", "aventura", "reto", "mision", "practica", "inicial", "propuesta"];
// Juegos a los que se admite una nota ya calculada por criterio y trimestre.
const JUEGOS_CON_PROPUESTA = ["matemopolis"];
const ESTADOS_DE_DESTREZA = ["sin-datos", "aprendiendo", "le-sale", "dominada", "por-repasar"];
const HUECOS = ["principal", "casa"];
// Una partida que traiga un campo con uno de estos nombres, a cualquier profundidad, se rechaza.
const CAMPOS_PROHIBIDOS = ["nombre", "name", "alias", "clave", "password", "pin", "lista", "avatar", "ajustes"];

const LIMITES = {
  envio: 1000000,        // caracteres del envío entero
  elementos: 40,         // elementos por envío
  partida: 900000,       // caracteres de una partida
  trozo: 45000,          // caracteres por celda (Hojas admite 50.000)
  titulo: 60,            // letras de un título o de un nombre de destreza
  datosEvidencia: 600,   // caracteres de los datos de una evidencia
  clave: 40,             // letras de una contraseña tecleada
  sobre: 20,             // guardados en los que puede apoyarse una partida
  sumas: 40,             // añadidos a una destreza que caben en un elemento
  sumados: 150,          // añadidos que la hoja recuerda SIEMPRE por destreza para no contarlos dos veces; por encima, solo olvida los de más de «diasDeRepetidos»
  sumadosMaximo: 400,    // …y nunca guarda más de estos en una celda
  diasDeRepetidos: 36,   // días hacia atrás en los que se buscan evidencias repetidas (lo que dura el resguardo, y uno más)
  enEspera: 3,           // partidas «en espera» que caben por alumno, juego y hueco (las que suben sin el alumno delante y no continúan la de la hoja)
  avisosRecientes: 500,  // filas de Avisos en las que se busca la del día
  contador: 100000,      // máximo de aciertos, intentos, respuestas…
};

const TOPES = {
  entreEnvios: 20,       // segundos entre dos envíos del mismo usuario
  trasConflicto: 3,      // …salvo después de un conflicto de partida: la partida ya juntada puede volver a los tres segundos
  notasDia: 60,
  evidenciasDia: 200,
  sesionesDia: 10,
  destrezas: 300,        // por alumno y juego
  huecos: 5,             // por alumno y juego
};

const DURACION = {
  pase: 2 * 3600,                // segundos
  resguardo: 35 * 24 * 3600,     // cinco semanas: cubre una clase semanal y unas vacaciones por medio
  esperaEscribir: 25000,         // milisegundos que se espera el turno de escritura
  esperaContador: 3000,          // milisegundos que se espera el cerrojo corto de las contraseñas
  esperaAviso: 3000,             // milisegundos que se espera para apuntar un aviso fuera de un guardado
  esperaFallo: 10000,            // milisegundos que se espera el turno para apuntar en la hoja una contraseña equivocada (si no se consigue, se contesta «ocupado»)
  recuerdo: 300,                 // segundos que se recuerda una clase o un usuario en la memoria rápida
  fallos: 6 * 3600,              // segundos que la memoria rápida recuerda los fallos de contraseña (el máximo de Google). Lo que no puede olvidarse va también en la hoja
  perdon: 600,                   // segundos en los que una casilla «desbloquear» ya atendida no vuelve a perdonar
  diasAtras: 35,                 // una fecha más antigua que esto se cambia por la de llegada (lo mismo que dura el resguardo)
  diasDeGracia: 21,              // días, después de acabar un trimestre, en que todavía se admite su nota ya calculada
  diasDeAtraso: 3,               // una nota que llega con una fecha más de estos días anterior a su llegada se avisa en «Actualizar resumen»
  margenFuturo: 5 * 60 * 1000,   // milisegundos que se le perdonan a un reloj adelantado
};

const RITMO_POR_DEFECTO = 120;
const FALLOS_SEGUIDOS = 5;
// Segundos de espera cada vez que se juntan cinco fallos en un día. «dia» = cerrado hasta el día siguiente.
const ESCALONES = { aula: [60, 300, 900, "dia"], casa: [900, 3600, "dia"] };
// Códigos de clase que no existen, en una hora, a partir de los cuales se apunta un aviso (y otro cada tantos más).
const AULAS_FALLIDAS = 200;
// A partir de cuántos puntos de diferencia entre la nota que propone un juego y la media de las notas se avisa.
const DIFERENCIA_DE_PROPUESTA = 3;
// Letras de la cola al azar del código de una clase nueva. Las clases creadas con cuatro siguen valiendo.
const COLA_DE_AULA = 8;

// Pestañas: columnas del programa, columnas del maestro (a su derecha) y cuáles del programa son números.
const PESTANAS = {
  Clases: { programa: ["aula", "curso", "estado", "t1_hasta", "t2_hasta", "de_casa", "propuestas", "creada", "alumnos"], maestro: [] },
  // «iniciales» y «lista» (decisiones de Pablo del 30-11-2026): las iniciales y el número de lista de cada alumno, solo
  // para el maestro. Ninguna acción de la puerta las lee ni las devuelve.
  Alumnos: { programa: ["usuario", "iniciales", "lista", "aula", "curso", "estado", "figura", "alta"], maestro: ["desbloquear"] },
  Accesos: { programa: ["usuario", "huella", "cambiada", "cerrado", "bloqueos"], maestro: [], gris: true },
  Notas: {
    programa: ["fecha", "aula", "usuario", "curso", "juego", "area", "codigo", "criterio", "nota", "calificacion", "aciertos",
      "intentos", "tipo", "titulo", "donde", "en_pareja", "sello", "cambios", "id", "recibido"],
    maestro: ["cuenta", "nota_maestro"],
  },
  Destrezas: {
    programa: ["aula", "usuario", "curso", "juego", "area", "destreza", "nombre", "nivel", "estado", "aciertos", "intentos",
      "dias", "ultimo_dia", "actualizado", "sumados"],
    maestro: ["nivel_maestro"],
  },
  Sesiones: {
    programa: ["fecha", "aula", "usuario", "curso", "juego", "donde", "minutos", "actividades", "respuestas", "aciertos",
      "en_pareja", "id", "recibido"],
    maestro: [],
  },
  Evidencias: {
    programa: ["fecha", "aula", "usuario", "curso", "juego", "lugar", "actividad", "evento", "datos", "id", "recibido"],
    maestro: [],
  },
  Partidas: { programa: ["aula", "usuario", "juego", "hueco", "avance", "actualizado", "guardado", "datos"], maestro: [], gris: true },
  Resumen: {
    programa: ["aula", "usuario", "iniciales", "curso", "area", "codigo", "criterio", "trimestre", "juego", "n_notas", "media", "del_juego",
      "nota", "calificacion", "origen", "actualizado"],
    maestro: ["nota_maestro", "copiada"],
  },
  Avisos: { programa: ["fecha", "tipo", "aula", "usuario", "juego", "veces", "detalle"], maestro: [] },
};

// Columnas del programa que se pueden perder sin que la puerta deje de funcionar. Si el maestro borra una (por ejemplo,
// la columna «iniciales» o la columna «lista» entera), no es el error «columnas»: el programa la vuelve a poner, vacía,
// en su sitio.
const COLUMNAS_QUE_SE_PUEDEN_PERDER = ["iniciales", "lista"];

// Las iniciales de un alumno, que escribe el maestro: solo letras (también Á É Í Ó Ú Ü Ñ), puntos y espacios, hasta
// doce caracteres. Se guardan en mayúsculas. Son un dato personal: nunca salen por la puerta.
const INICIALES = { largo: 12, forma: /^[A-ZÁÉÍÓÚÜÑ. ]+$/ };

// El número de lista de un alumno (columna «lista» de «Alumnos», decisión de Pablo del 30-11-2026): un número entero
// del 1 al 99 que pone el maestro al dar de alta la clase desde la lista (o corrige después). Como las iniciales, es
// un dato del maestro: nunca sale por la puerta.
const LISTA = { menor: 1, mayor: 99 };

// La pestaña que el programa rehace entera en cada «Actualizar resumen»: una fila por alumno y trimestre y una
// columna por criterio. La columna «lista» sale sola, la primera, en cuanto algún alumno tiene su número de lista en
// «Alumnos», y entonces las filas van por número de lista. Si ninguno lo tiene, la pestaña es como antes; y si el
// maestro había añadido él a mano una columna «lista» aquí, lo que escribiera vale para quien no lo tenga en «Alumnos».
const PARA_SENECA = { nombre: "Para Séneca", fijas: ["grupo", "aula", "trimestre", "usuario", "iniciales"], delMaestro: "lista" };

const MENSAJES = {
  formato: "El envío no se entiende.",
  version: "Este cuaderno solo habla la versión 3. Hay que actualizar el juego o el programa de la hoja.",
  juego: "El cuaderno no conoce ese juego.",
  aula: "Esa clase no existe o está cerrada.",
  clave: "Usuario o contraseña incorrectos.",
  bloqueado: "Demasiados intentos. Pídele ayuda a tu maestro.",
  pase: "La sesión ha caducado. Hay que entrar otra vez.",
  despacio: "Dos envíos demasiado seguidos. Se reintenta solo.",
  ocupado: "La hoja está atendiendo a otros. Se reintenta solo.",
  grande: "El envío es demasiado grande.",
  columnas: "El programa no reconoce las cabeceras de una pestaña de la hoja. No se ha guardado nada ni se ha perdido nada.",
  cerrado: "El curso está cerrado.",
  interno: "El programa de la hoja ha fallado. Se reintenta más tarde.",
};

// Por qué se rechaza o se aplaza un elemento de un envío.
const MOTIVOS = {
  forma: "El elemento no tiene la forma esperada.",
  tipo: "El programa de la hoja no conoce ese tipo de elemento. Hay que actualizar el programa; mientras tanto, el elemento espera.",
  id: "El identificador no vale: de 4 a 60 letras, cifras, puntos o guiones.",
  codigo: "Ese criterio no existe para el área y el curso del alumno.",
  area: "El área no es una de las siglas del currículo.",
  clase: "La clase de nota no está en la lista.",
  numeros: "Los números no son posibles (por ejemplo, más aciertos que intentos).",
  titulo: "El título es demasiado largo, tiene más de una línea, lleva un carácter invisible o empieza por un signo (=, +, -, @ o un apóstrofo).",
  sello: "El sello tiene que ser un número del 0 al 4.",
  propuesta: "En esta clase ese juego no puede mandar una nota ya calculada, o la propuesta no tiene la forma esperada o no es de un criterio del área del juego.",
  trimestre: "La nota ya calculada es de un trimestre que no es el de ahora.",
  copiada: "Esa nota es de un trimestre anterior y ya está marcada como pasada a Séneca: el juego ya no puede cambiarla.",
  entrada: "Sin el alumno delante solo se admiten añadidos a una destreza, no totales que sustituyan. Espera a que el alumno vuelva a entrar.",
  estado: "El estado de la destreza no está en la lista.",
  dia: "El día de la sesión no es una fecha.",
  datos: "Los datos de la evidencia solo admiten números, sí o no e identificadores cortos, hasta 600 caracteres.",
  hueco: "Ese hueco de partida no existe. (Las partidas de pareja llegan más adelante.)",
  grande: "La partida pasa del tamaño máximo.",
  campo: "La partida trae un campo que no puede salir del dispositivo.",
  pantalla: "El usuario de la pantalla solo puede dejar evidencias.",
  casa: "Desde fuera del aula solo se guardan la partida, las destrezas y el día en que se jugó.",
  tope: "Se ha pasado el tope de hoy. Lo que sobra espera a mañana.",
  demasiadas: "Ese alumno ya tiene el máximo de filas de este tipo en este juego.",
  conflicto: "Otro dispositivo guardó una partida distinta. Hay que entrar para juntarlas.",
  partida: "La partida de este envío no se ha guardado, así que sus destrezas esperan.",
};

/* ───────── nucleo/criterios.js ───────── */
// GENERADO por herramientas/generar-criterios.js. No se edita a mano.
// Los 612 criterios de evaluación de Primaria en Andalucía (Orden de 30 de mayo de 2023), sacados de
// datos/curriculo-primaria-andalucia.json del repositorio de normativa. Solo códigos: ningún texto de la Orden.
// Cada línea es «ÁREA.curso|competencia.número=forma corta …». El código único es ÁREA.curso.competencia.número.
const CRITERIOS_EN_BRUTO = [
  "CMN.1|1.1=1.1.a 2.1=2.1.a 2.2=2.2.a 2.3=2.3.a 2.4=2.4.a 2.5=2.5.a 3.1=3.1.a 3.2=3.2.a 3.3=3.3.a 4.1=4.1.a 4.2=4.2.a 5.1=5.1.a 5.2=5.2.a 5.3=5.3.a 6.1=6.1.a 7.1=7.1.a 7.2=7.2.a 8.1=8.1.a 8.2=8.2.a 9.1=9.1.a 9.2=9.2.a 9.3=9.3.a",
  "CMN.2|1.1=1.1.b 2.1=2.1.b 2.2=2.2.b 2.3=2.3.b 2.4=2.4.b 2.5=2.5.b 3.1=3.1.b 3.2=3.2.b 3.3=3.3.b 4.1=4.1.b 4.2=4.2.b 5.1=5.1.b 5.2=5.2.b 5.3=5.3.b 6.1=6.1.b 7.1=7.1.b 7.2=7.2.b 8.1=8.1.b 8.2=8.2.b 9.1=9.1.b 9.2=9.2.b 9.3=9.3.b",
  "CMN.3|1.1=1.1.a 2.1=2.1.a 2.2=2.2.a 2.3=2.3.a 2.4=2.4.a 2.5=2.5.a 3.1=3.1.a 3.2=3.2.a 3.3=3.3.a 4.1=4.1.a 4.2=4.2.a 5.1=5.1.a 5.2=5.2.a 5.3=5.3.a 6.1=6.1.a 7.1=7.1.a 7.2=7.2.a 8.1=8.1.a 8.2=8.2.a 9.1=9.1.a 9.2=9.2.a 9.3=9.3.a",
  "CMN.4|1.1=1.1.b 2.1=2.1.b 2.2=2.2.b 2.3=2.3.b 2.4=2.4.b 2.5=2.5.b 3.1=3.1.b 3.2=3.2.b 3.3=3.3.b 4.1=4.1.b 4.2=4.2.b 5.1=5.1.b 5.2=5.2.b 5.3=5.3.b 6.1=6.1.b 7.1=7.1.b 7.2=7.2.b 8.1=8.1.b 8.2=8.2.b 9.1=9.1.b 9.2=9.2.b 9.3=9.3.b",
  "CMN.5|1.1=1.1.a 2.1=2.1.a 2.2=2.2.a 2.3=2.3.a 2.4=2.4.a 2.5=2.5.a 3.1=3.1.a 3.2=3.2.a 3.3=3.3.a 3.4=3.4.a 4.1=4.1.a 4.2=4.2.a 5.1=5.1.a 5.2=5.2.a 5.3=5.3.a 6.1=6.1.a 6.2=6.2.a 7.1=7.1.a 7.2=7.2.a 8.1=8.1.a 8.2=8.2.a 9.1=9.1.a 9.2=9.2.a",
  "CMN.6|1.1=1.1.b 2.1=2.1.b 2.2=2.2.b 2.3=2.3.b 2.4=2.4.b 2.5=2.5.b 3.1=3.1.b 3.2=3.2.b 3.3=3.3.b 3.4=3.4.b 4.1=4.1.b 4.2=4.2.b 5.1=5.1.b 5.2=5.2.b 5.3=5.3.b 6.1=6.1.b 6.2=6.2.b 7.1=7.1.b 7.2=7.2.b 8.1=8.1.b 8.2=8.2.b 9.1=9.1.b 9.2=9.2.b",
  "EAR.1|1.1=1.1.a 1.2=1.2.a 2.1=2.1.a 2.2=2.2.a 3.1=3.1.a 3.2=3.2.a 3.3=3.3.a 4.1=4.1.a 4.2=4.2.a 4.3=4.3.a",
  "EAR.2|1.1=1.1.b 1.2=1.2.b 2.1=2.1.b 2.2=2.2.b 3.1=3.1.b 3.2=3.2.b 3.3=3.3.b 4.1=4.1.b 4.2=4.2.b 4.3=4.3.b",
  "EAR.3|1.1=1.1.a 1.2=1.2.a 2.1=2.1.a 2.2=2.2.a 3.1=3.1.a 3.2=3.2.a 3.3=3.3.a 4.1=4.1.a 4.2=4.2.a 4.3=4.3.a",
  "EAR.4|1.1=1.1.b 1.2=1.2.b 2.1=2.1.b 2.2=2.2.b 3.1=3.1.b 3.2=3.2.b 3.3=3.3.b 4.1=4.1.b 4.2=4.2.b 4.3=4.3.b",
  "EAR.5|1.1=1.1.a 1.2=1.2.a 2.1=2.1.a 2.2=2.2.a 2.3=2.3.a 3.1=3.1.a 3.2=3.2.a 3.3=3.3.a 4.1=4.1.a 4.2=4.2.a 4.3=4.3.a",
  "EAR.6|1.1=1.1.b 1.2=1.2.b 2.1=2.1.b 2.2=2.2.b 2.3=2.3.b 3.1=3.1.b 3.2=3.2.b 3.3=3.3.b 4.1=4.1.b 4.2=4.2.b 4.3=4.3.b",
  "EFI.1|1.1=1.1.a 1.2=1.2.a 1.3=1.3.a 1.4=1.4.a 2.1=2.1.a 2.2=2.2.a 2.3=2.3.a 3.1=3.1.a 3.2=3.2.a 3.3=3.3.a 4.1=4.1.a 4.2=4.2.a 4.3=4.3.a 5.1=5.1.a",
  "EFI.2|1.1=1.1.b 1.2=1.2.b 1.3=1.3.b 1.4=1.4.b 2.1=2.1.b 2.2=2.2.b 2.3=2.3.b 3.1=3.1.b 3.2=3.2.b 3.3=3.3.b 4.1=4.1.b 4.2=4.2.b 4.3=4.3.b 5.1=5.1.b",
  "EFI.3|1.1=1.1.a 1.2=1.2.a 1.3=1.3.a 1.4=1.4.a 2.1=2.1.a 2.2=2.2.a 2.3=2.3.a 3.1=3.1.a 3.2=3.2.a 3.3=3.3.a 4.1=4.1.a 4.2=4.2.a 4.3=4.3.a 5.1=5.1.a",
  "EFI.4|1.1=1.1.b 1.2=1.2.b 1.3=1.3.b 1.4=1.4.b 2.1=2.1.b 2.2=2.2.b 2.3=2.3.b 3.1=3.1.b 3.2=3.2.b 3.3=3.3.b 4.1=4.1.b 4.2=4.2.b 4.3=4.3.b 5.1=5.1.b",
  "EFI.5|1.1=1.1.a 1.2=1.2.a 1.3=1.3.a 1.4=1.4.a 2.1=2.1.a 2.2=2.2.a 2.3=2.3.a 3.1=3.1.a 3.2=3.2.a 3.3=3.3.a 4.1=4.1.a 4.2=4.2.a 4.3=4.3.a 5.1=5.1.a",
  "EFI.6|1.1=1.1.b 1.2=1.2.b 1.3=1.3.b 1.4=1.4.b 2.1=2.1.b 2.2=2.2.b 2.3=2.3.b 3.1=3.1.b 3.2=3.2.b 3.3=3.3.b 4.1=4.1.b 4.2=4.2.b 4.3=4.3.b 5.1=5.1.b",
  "VCE.6|1.1=1.1 1.2=1.2 1.3=1.3 1.4=1.4 2.1=2.1 2.2=2.2 2.3=2.3 2.4=2.4 2.5=2.5 2.6=2.6 3.1=3.1 3.2=3.2 4.1=4.1",
  "LCL.1|1.1=1.1.a 1.2=1.2.a 1.3=1.3.a 2.1=2.1.a 3.1=3.1.a 3.2=3.2.a 3.3=3.3.a 4.1=4.1.a 4.2=4.2.a 5.1=5.1.a 6.1=6.1.a 6.2=6.2.a 6.3=6.3.a 7.1=7.1.a 7.2=7.2.a 8.1=8.1.a 8.2=8.2.a 8.3=8.3.a 9.1=9.1.a 9.2=9.2.a 10.1=10.1.a 10.2=10.2.a",
  "LCL.2|1.1=1.1.b 1.2=1.2.b 1.3=1.3.b 2.1=2.1.b 3.1=3.1.b 3.2=3.2.b 3.3=3.3.b 4.1=4.1.b 4.2=4.2.b 5.1=5.1.b 6.1=6.1.b 6.2=6.2.b 6.3=6.3.b 7.1=7.1.b 7.2=7.2.b 8.1=8.1.b 8.2=8.2.b 8.3=8.3.b 9.1=9.1.b 9.2=9.2.b 10.1=10.1.b 10.2=10.2.b",
  "LCL.3|1.1=1.1.a 1.2=1.2.a 1.3=1.3.a 2.1=2.1.a 3.1=3.1.a 3.2=3.2.a 3.3=3.3.a 4.1=4.1.a 4.2=4.2.a 5.1=5.1.a 6.1=6.1.a 6.2=6.2.a 6.3=6.3.a 7.1=7.1.a 7.2=7.2.a 8.1=8.1.a 8.2=8.2.a 8.3=8.3.a 9.1=9.1.a 9.2=9.2.a 10.1=10.1.a 10.2=10.2.a",
  "LCL.4|1.1=1.1.b 1.2=1.2.b 1.3=1.3.b 2.1=2.1.b 3.1=3.1.b 3.2=3.2.b 3.3=3.3.b 4.1=4.1.b 4.2=4.2.b 5.1=5.1.b 6.1=6.1.b 6.2=6.2.b 6.3=6.3.b 7.1=7.1.b 7.2=7.2.b 8.1=8.1.b 8.2=8.2.b 8.3=8.3.b 9.1=9.1.b 9.2=9.2.b 10.1=10.1.b 10.2=10.2.b",
  "LCL.5|1.1=1.1.a 1.2=1.2.a 1.3=1.3.a 2.1=2.1.a 3.1=3.1.a 3.2=3.2.a 3.3=3.3.a 4.1=4.1.a 4.2=4.2.a 5.1=5.1.a 6.1=6.1.a 6.2=6.2.a 6.3=6.3.a 7.1=7.1.a 7.2=7.2.a 8.1=8.1.a 8.2=8.2.a 8.3=8.3.a 9.1=9.1.a 9.2=9.2.a 10.1=10.1.a 10.2=10.2.a",
  "LCL.6|1.1=1.1.b 1.2=1.2.b 1.3=1.3.b 2.1=2.1.b 3.1=3.1.b 3.2=3.2.b 3.3=3.3.b 4.1=4.1.b 4.2=4.2.b 5.1=5.1.b 6.1=6.1.b 6.2=6.2.b 6.3=6.3.b 7.1=7.1.b 7.2=7.2.b 8.1=8.1.b 8.2=8.2.b 8.3=8.3.b 9.1=9.1.b 9.2=9.2.b 10.1=10.1.b 10.2=10.2.b",
  "LEX.1|1.1=1.1.a 1.2=1.2.a 2.1=2.1.a 2.2=2.2.a 2.3=2.3.a 3.1=3.1.a 3.2=3.2.a 4.1=4.1.a 5.1=5.1.a 5.2=5.2.a 5.3=5.3.a 6.1=6.1.a 6.2=6.2.a",
  "LEX.2|1.1=1.1.b 1.2=1.2.b 2.1=2.1.b 2.2=2.2.b 2.3=2.3.b 3.1=3.1.b 3.2=3.2.b 4.1=4.1.b 5.1=5.1.b 5.2=5.2.b 5.3=5.3.b 6.1=6.1.b 6.2=6.2.b",
  "LEX.3|1.1=1.1.a 1.2=1.2.a 2.1=2.1.a 2.2=2.2.a 2.3=2.3.a 3.1=3.1.a 3.2=3.2.a 4.1=4.1.a 4.2=4.2.a 5.1=5.1.a 5.2=5.2.a 5.3=5.3.a 6.1=6.1.a 6.2=6.2.a 6.3=6.3.a",
  "LEX.4|1.1=1.1.b 1.2=1.2.b 2.1=2.1.b 2.2=2.2.b 2.3=2.3.b 3.1=3.1.b 3.2=3.2.b 4.1=4.1.b 4.2=4.2.b 5.1=5.1.b 5.2=5.2.b 5.3=5.3.b 6.1=6.1.b 6.2=6.2.b 6.3=6.3.b",
  "LEX.5|1.1=1.1.a 1.2=1.2.a 2.1=2.1.a 2.2=2.2.a 2.3=2.3.a 3.1=3.1.a 3.2=3.2.a 4.1=4.1.a 4.2=4.2.a 5.1=5.1.a 5.2=5.2.a 5.3=5.3.a 6.1=6.1.a 6.2=6.2.a 6.3=6.3.a",
  "LEX.6|1.1=1.1.b 1.2=1.2.b 2.1=2.1.b 2.2=2.2.b 2.3=2.3.b 3.1=3.1.b 3.2=3.2.b 4.1=4.1.b 4.2=4.2.b 5.1=5.1.b 5.2=5.2.b 5.3=5.3.b 6.1=6.1.b 6.2=6.2.b 6.3=6.3.b",
  "MAT.1|1.1=1.1.a 1.2=1.2.a 2.1=2.1.a 2.2=2.2.a 2.3=2.3.a 3.1=3.1.a 3.2=3.2.a 4.1=4.1.a 4.2=4.2.a 5.1=5.1.a 5.2=5.2.a 6.1=6.1.a 6.2=6.2.a 7.1=7.1.a 7.2=7.2.a 8.1=8.1.a 8.2=8.2.a",
  "MAT.2|1.1=1.1.b 1.2=1.2.b 2.1=2.1.b 2.2=2.2.b 2.3=2.3.b 3.1=3.1.b 3.2=3.2.b 4.1=4.1.b 4.2=4.2.b 5.1=5.1.b 5.2=5.2.b 6.1=6.1.b 6.2=6.2.b 7.1=7.1.b 7.2=7.2.b 8.1=8.1.b 8.2=8.2.b",
  "MAT.3|1.1=1.1.a 1.2=1.2.a 2.1=2.1.a 2.2=2.2.a 3.1=3.1.a 3.2=3.2.a 4.1=4.1.a 4.2=4.2.a 5.1=5.1.a 5.2=5.2.a 6.1=6.1.a 6.2=6.2.a 7.1=7.1.a 7.2=7.2.a 8.1=8.1.a 8.2=8.2.a",
  "MAT.4|1.1=1.1.b 1.2=1.2.b 2.1=2.1.b 2.2=2.2.b 2.3=2.3.b 3.1=3.1.b 3.2=3.2.b 4.1=4.1.b 4.2=4.2.b 5.1=5.1.b 5.2=5.2.b 6.1=6.1.b 6.2=6.2.b 7.1=7.1.b 7.2=7.2.b 8.1=8.1.b 8.2=8.2.b",
  "MAT.5|1.1=1.1.a 1.2=1.2.a 2.1=2.1.a 2.2=2.2.a 2.3=2.3.a 3.1=3.1.a 3.2=3.2.a 4.1=4.1.a 4.2=4.2.a 5.1=5.1.a 5.2=5.2.a 6.1=6.1.a 6.2=6.2.a 7.1=7.1.a 7.2=7.2.a 8.1=8.1.a 8.2=8.2.a",
  "MAT.6|1.1=1.1.b 1.2=1.2.b 2.1=2.1.b 2.2=2.2.b 2.3=2.3.b 3.1=3.1.b 3.2=3.2.b 4.1=4.1.b 4.2=4.2.b 5.1=5.1.b 5.2=5.2.b 6.1=6.1.b 6.2=6.2.b 7.1=7.1.b 7.2=7.2.b 8.1=8.1.b 8.2=8.2.b"
];

/* ───────── nucleo/palabras.js ───────── */
// Las dos listas cerradas de las que salen los usuarios y las contraseñas (diseño, apartados 3.1 y 3.2).
// Ninguna palabra lleva tilde ni eñe. Cambiar estas listas no afecta a los usuarios ni a las contraseñas ya creados.

// 60 animales: con los números del 10 al 99 dan 5.400 usuarios posibles.
const ANIMALES = (
  "lince nutria buho zorro lobo oso ciervo tejon erizo ardilla liebre conejo halcon aguila gaviota delfin pulpo rana grillo abeja " +
  "mariposa libelula cangrejo camaleon lagarto koala panda tigre leon jirafa cebra camello canguro pinguino flamenco garza cuervo gorrion jilguero mirlo " +
  "cisne gallo caballo jabali gamo corzo liron salmon trucha tiburon medusa orca castor mapache tucan colibri lechuza grulla gacela puma"
).split(" ");

// 500 palabras: con dos cifras detrás (00 a 99) dan 50.000 contraseñas posibles.
// Ninguna es un animal de la lista de arriba: una tarjeta «Usuario caballo-40 · Contraseña jirafa95» haría que un
// niño tocase «Jirafa 41» en la lista y gastara los intentos de un compañero. Lo vigila una prueba.
const PALABRAS = [
  "cometa planeta estrella luna nube lluvia nieve viento trueno rayo cielo tierra monte valle playa arena roca piedra cueva selva",
  "bosque prado campo huerto lago charco fuente cascada isla costa cabo duna oasis sierra colina llano senda camino puente marea",
  "espuma brisa niebla escarcha hielo chispa sombra aurora alba tarde noche verano invierno semana lunes martes jueves viernes domingo enero",
  "febrero marzo abril mayo junio julio agosto hoja rama tronco flor rosa clavel lirio violeta girasol amapola hierba trigo arroz",
  "avena pino roble olivo cedro sauce palmera cactus helecho musgo semilla fruta pera fresa cereza ciruela naranja manzana kiwi mango",
  "coco papaya higo nuez almendra avellana tomate patata cebolla pepino lechuga calabaza lenteja queso leche miel harina galleta bizcocho tarta",
  "helado yogur sopa pasta pizza tortilla ensalada aceite vinagre canela vainilla cacao zumo batido mesa silla puerta ventana pared techo",
  "suelo tejado casa torre castillo palacio faro molino granja establo tienda mercado plaza calle barrio pueblo ciudad parque museo teatro",
  "circo escuela patio pasillo pizarra tiza libro cuaderno libreta papel carpeta estuche mochila regla goma pincel pintura color dibujo mapa",
  "globo cuento poema letra palabra frase cifra suma resta mitad doble triple cuadro marco espejo reloj vela farol linterna bombilla",
  "cama cuna manta almohada toalla peine cepillo vaso taza plato cuchara tenedor olla jarra botella cesta caja bolsa saco cofre",
  "cuerda tornillo martillo pala cubo escoba rueda motor coche moto tren barco remo ancla canoa balsa nave cohete bici casco",
  "volante pedal freno carro trineo bota zapato sandalia guante gorro gorra bufanda abrigo chaqueta camisa camiseta falda vestido bolsillo cinta",
  "lazo collar anillo pulsera corona capa disfraz careta flauta tambor guitarra piano trompeta arpa banda coro baile danza ritmo nota",
  "juego pelota canica peonza dado ficha carta naipe puzle robot comba diana raqueta canasta equipo carrera salto meta medalla trofeo",
  "copa premio fiesta regalo sorpresa tesoro mago hada duende gigante reino escudo arco catalejo risa sonrisa abrazo amigo amiga vecino",
  "abuelo abuela primo prima hermano familia grupo idea plan verdad calma suerte valor fuerza ayuda gracias saludo viaje paseo vuelta",
  "aventura ruta pista huella rastro enigma misterio mensaje noticia historia leyenda foto imagen pantalla teclado tecla cable antena radio onda",
  "astro galaxia eclipse meteoro universo espacio tiempo minuto segundo hora siglo futuro momento rojo verde azul gris morado dorado plata",
  "bronce cobre hierro acero cristal vidrio madera corcho lana seda tela hilo aguja tijera metal perla coral concha caracola diamante",
  "jade cuarzo rombo esfera cono cilindro prisma punto curva recta borde centro punta esquina forma figura medida metro litro gramo",
  "docena decena centena millar unidad barca velero tractor patinete columpio piscina pantera toldo maceta regadera carreta escalera botijo cazuela mantel",
  "calamar florero gamba sardina cortina alfombra campana paloma silbato canario bandera cromo pegatina avispa hormiga acuarela plumier oruga fuerte veloz",
  "listo feliz alegre amable valiente curioso sabio noble sereno claro fresco suave dulce salado ligero nuevo joven largo ancho fino",
  "redondo liso tibio templado soleado nublado lluvioso nevado sonoro norte oeste rumbo brote ramo racimo grano espiga cosecha siembra riego"
].join(" ").split(" ");

/* ───────── nucleo/firma.js ───────── */
// Firmas con clave (HMAC-SHA256) y texto en base64 «de dirección», escritos en JavaScript puro.
// Están aquí, y no se le piden a Google, para que el programa de la hoja y el servidor de pruebas
// calculen exactamente lo mismo. Las pruebas los comparan con los de Node.

const K256 = [
  0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
  0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
  0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
  0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
  0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
  0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
  0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
  0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2,
];

// Texto → lista de bytes en UTF-8 (Apps Script no tiene TextEncoder).
function bytesDeTexto(texto) {
  const s = String(texto), out = [];
  for (let i = 0; i < s.length; i++) {
    let c = s.charCodeAt(i);
    if (c >= 0xd800 && c < 0xdc00 && i + 1 < s.length) {
      const d = s.charCodeAt(i + 1);
      if (d >= 0xdc00 && d < 0xe000) { c = 0x10000 + ((c - 0xd800) << 10) + (d - 0xdc00); i++; }
    }
    if (c < 0x80) out.push(c);
    else if (c < 0x800) out.push(0xc0 | (c >> 6), 0x80 | (c & 63));
    else if (c < 0x10000) out.push(0xe0 | (c >> 12), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
    else out.push(0xf0 | (c >> 18), 0x80 | ((c >> 12) & 63), 0x80 | ((c >> 6) & 63), 0x80 | (c & 63));
  }
  return out;
}

// Lista de bytes en UTF-8 → texto. Devuelve null si los bytes no son UTF-8 bien formado.
function textoDeBytes(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i++) {
    const b = bytes[i];
    let c, n;
    if (b < 0x80) { c = b; n = 0; }
    else if (b >= 0xc2 && b < 0xe0) { c = b & 31; n = 1; }
    else if (b >= 0xe0 && b < 0xf0) { c = b & 15; n = 2; }
    else if (b >= 0xf0 && b < 0xf5) { c = b & 7; n = 3; }
    else return null;
    for (let k = 0; k < n; k++) {
      const x = bytes[++i];
      if (x === undefined || (x & 0xc0) !== 0x80) return null;
      c = (c << 6) | (x & 63);
    }
    if (c >= 0x10000) { c -= 0x10000; s += String.fromCharCode(0xd800 + (c >> 10), 0xdc00 + (c & 0x3ff)); }
    else s += String.fromCharCode(c);
  }
  return s;
}

function sha256(bytes) {
  const h = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
  const m = bytes.slice();
  const bits = bytes.length * 8;
  m.push(0x80);
  while (m.length % 64 !== 56) m.push(0);
  const alto = Math.floor(bits / 0x100000000), bajo = bits >>> 0;
  m.push((alto >>> 24) & 255, (alto >>> 16) & 255, (alto >>> 8) & 255, alto & 255);
  m.push((bajo >>> 24) & 255, (bajo >>> 16) & 255, (bajo >>> 8) & 255, bajo & 255);
  const w = new Array(64);
  for (let p = 0; p < m.length; p += 64) {
    for (let i = 0; i < 16; i++) w[i] = ((m[p + 4 * i] << 24) | (m[p + 4 * i + 1] << 16) | (m[p + 4 * i + 2] << 8) | m[p + 4 * i + 3]) >>> 0;
    for (let i = 16; i < 64; i++) {
      const x = w[i - 15], y = w[i - 2];
      const s0 = ((x >>> 7) | (x << 25)) ^ ((x >>> 18) | (x << 14)) ^ (x >>> 3);
      const s1 = ((y >>> 17) | (y << 15)) ^ ((y >>> 19) | (y << 13)) ^ (y >>> 10);
      w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
    }
    let a = h[0], b = h[1], c = h[2], d = h[3], e = h[4], f = h[5], g = h[6], hh = h[7];
    for (let i = 0; i < 64; i++) {
      const S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
      const ch = (e & f) ^ (~e & g);
      const t1 = (hh + S1 + ch + K256[i] + w[i]) >>> 0;
      const S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
      const maj = (a & b) ^ (a & c) ^ (b & c);
      const t2 = (S0 + maj) >>> 0;
      hh = g; g = f; f = e; e = (d + t1) >>> 0; d = c; c = b; b = a; a = (t1 + t2) >>> 0;
    }
    h[0] = (h[0] + a) >>> 0; h[1] = (h[1] + b) >>> 0; h[2] = (h[2] + c) >>> 0; h[3] = (h[3] + d) >>> 0;
    h[4] = (h[4] + e) >>> 0; h[5] = (h[5] + f) >>> 0; h[6] = (h[6] + g) >>> 0; h[7] = (h[7] + hh) >>> 0;
  }
  const out = [];
  for (let i = 0; i < 8; i++) out.push((h[i] >>> 24) & 255, (h[i] >>> 16) & 255, (h[i] >>> 8) & 255, h[i] & 255);
  return out;
}

function hmacSha256(claveBytes, mensajeBytes) {
  let clave = claveBytes.length > 64 ? sha256(claveBytes) : claveBytes.slice();
  while (clave.length < 64) clave.push(0);
  const dentro = [], fuera = [];
  for (let i = 0; i < 64; i++) { dentro.push(clave[i] ^ 0x36); fuera.push(clave[i] ^ 0x5c); }
  return sha256(fuera.concat(sha256(dentro.concat(mensajeBytes))));
}

const ALFABETO_64 = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";

function base64url(bytes) {
  let s = "";
  for (let i = 0; i < bytes.length; i += 3) {
    const a = bytes[i], b = bytes[i + 1], c = bytes[i + 2];
    s += ALFABETO_64[a >> 2] + ALFABETO_64[((a & 3) << 4) | ((b || 0) >> 4)];
    if (i + 1 < bytes.length) s += ALFABETO_64[((b & 15) << 2) | ((c || 0) >> 6)];
    if (i + 2 < bytes.length) s += ALFABETO_64[c & 63];
  }
  return s;
}

// Devuelve null si el texto no es base64 «de dirección».
function bytesDeBase64url(texto) {
  if (typeof texto !== "string" || !/^[A-Za-z0-9_-]*$/.test(texto) || texto.length % 4 === 1) return null;
  const out = [];
  let acumulado = 0, bits = 0;
  for (let i = 0; i < texto.length; i++) {
    acumulado = (acumulado << 6) | ALFABETO_64.indexOf(texto[i]);
    bits += 6;
    if (bits >= 8) { bits -= 8; out.push((acumulado >> bits) & 255); }
  }
  return out;
}

// Firma de un texto con una clave de texto, lista para viajar.
function firmar(clave, mensaje) {
  return base64url(hmacSha256(bytesDeTexto(clave), bytesDeTexto(mensaje)));
}

// Compara dos textos mirando siempre todas las letras, para no dar pistas por el tiempo que tarda.
function textosIguales(a, b) {
  if (typeof a !== "string" || typeof b !== "string") return false;
  let distinto = a.length ^ b.length;
  const n = Math.max(a.length, b.length);
  for (let i = 0; i < n; i++) distinto |= (a.charCodeAt(i) || 0) ^ (b.charCodeAt(i) || 0);
  return distinto === 0;
}

/* ───────── nucleo/utiles.js ───────── */
// Piezas pequeñas que usa todo el núcleo: el error con código, formas de los identificadores, fechas con la
// hora de España, la escala de notas y el azar. Nada de aquí toca la hoja.


// Un error del protocolo: lleva el código que verá el juego (apartado 4.7 del diseño).
function fallo(codigo, extra) {
  const err = new Error(MENSAJES[codigo] || codigo);
  err.codigoCuaderno = codigo;
  err.extra = extra || {};
  return err;
}

function esObjeto(v) { return !!v && typeof v === "object" && !Array.isArray(v); }
function esEntero(v, min, max) { return typeof v === "number" && isFinite(v) && Math.floor(v) === v && v >= min && v <= max; }

const FORMA_ID = /^[A-Za-z0-9][A-Za-z0-9._-]{3,59}$/;
const FORMA_USUARIO = /^[a-z]{3,10}-[a-z0-9]{1,9}$/;
// La cola al azar tiene ocho letras en las clases nuevas; las creadas con cuatro siguen valiendo.
const FORMA_AULA = /^[A-Z0-9]{1,8}-[a-z0-9]{4}(?:[a-z0-9]{4})?$/;
const FORMA_CORTA = /^[A-Za-z0-9][A-Za-z0-9_-]{0,39}$/;
const FORMA_DIA = /^\d{4}-\d{2}-\d{2}$/;

// Lo que hay en una celda, como texto sin espacios alrededor.
function texto(v) { return v === null || v === undefined ? "" : String(v).trim(); }
// Lo que hay en una celda, como número; «» si no lo es. Admite la coma decimal de una celda escrita a mano.
function numero(v) {
  if (typeof v === "number") return isFinite(v) ? v : "";
  const s = texto(v).replace(",", ".");
  if (s === "" || !/^-?\d+(\.\d+)?$/.test(s)) return "";
  return Number(s);
}
// «sí» escrito a mano de cualquier manera (Sí, SI, «sí » con espacio, casilla marcada…).
function esSi(v) {
  if (v === true) return true;
  const s = texto(v).toLowerCase();
  return s === "sí" || s === "si" || s === "x" || s === "true" || s === "verdadero" || s === "1";
}
function esNo(v) {
  if (v === false) return true;
  const s = texto(v).toLowerCase();
  return s === "no" || s === "false" || s === "falso" || s === "0";
}
// Un texto corto de una sola línea (título, nombre de destreza). Devuelve null si no vale.
// No puede empezar por =, +, -, @ ni por un apóstrofo (tampoco por sus formas anchas): en una hoja de cálculo,
// o en un archivo que salga de ella hacia Excel o hacia otra herramienta, un texto así puede acabar ejecutado
// como fórmula. La capa de Google tiene su propia defensa; esta es la que viaja con los datos.
const EMPIEZA_COMO_FORMULA = /^[=+\-@'\uFF1D\uFF0B\uFF0D\uFF20\uFF07]/;
// Caracteres que no se ven (espacio de anchura cero, marcas de dirección, guion blando…). Uno delante de un «=»
// esconde la fórmula a este filtro, y una herramienta posterior puede quitarlo: no se admiten en ningún sitio del texto.
const INVISIBLES = /[\u00ad\u034f\u061c\u115f\u1160\u17b4\u17b5\u180e\u200b-\u200f\u202a-\u202e\u2060-\u206f\u3164\ufe00-\ufe0f\ufeff\uffa0\ufff9-\ufffb]/;
function textoCorto(v, max) {
  if (v === undefined || v === null) return "";
  if (typeof v !== "string") return null;
  const s = v.trim();
  if (s.length > max || /[\u0000-\u001f\u007f\u2028\u2029]/.test(s) || INVISIBLES.test(s) || EMPIEZA_COMO_FORMULA.test(s)) return null;
  return s;
}

// Las iniciales que escribe el maestro («a.g.m.», « A. G. M. »), limpias: en mayúsculas, sin espacios alrededor y
// con los espacios de dentro juntados. «» si no hay nada (borrar). null si no valen: solo letras (también con tilde,
// diéresis o eñe), puntos y espacios, con alguna letra y hasta doce caracteres. La página del maestro lleva la misma
// regla (maestro/vista.js); una prueba comprueba que coinciden.
function inicialesLimpias(v) {
  if (v === undefined || v === null) return "";
  if (typeof v !== "string") return null;
  const s = v.normalize("NFC").replace(/\s+/g, " ").trim();
  if (!s) return "";
  if (s.length > INICIALES.largo || !/^[A-Za-zÁÉÍÓÚÜÑáéíóúüñ. ]+$/.test(s) || !/[A-Za-zÁÉÍÓÚÜÑáéíóúüñ]/.test(s)) return null;
  const mayusculas = s.toUpperCase();
  return INICIALES.forma.test(mayusculas) ? mayusculas : null;
}

// El número de lista que escribe el maestro (7 o «7»), limpio: un número entero del 1 al 99. «» si no hay nada
// (borrar), null si no vale (0, 7.5, «siete», «7B», 120…). La página del maestro lleva la misma regla (maestro/vista.js).
function listaLimpia(v) {
  if (v === undefined || v === null) return "";
  if (typeof v === "number") return Math.floor(v) === v && v >= LISTA.menor && v <= LISTA.mayor ? v : null;
  if (typeof v !== "string") return null;
  const s = v.trim();
  if (!s) return "";
  if (!/^\d{1,2}$/.test(s)) return null;
  const n = Number(s);
  return n >= LISTA.menor && n <= LISTA.mayor ? n : null;
}

/* ── Fechas ─────────────────────────────────────────────────────
   El programa trabaja con instantes (milisegundos) y escribe en la hoja el día y la hora de la España
   peninsular, que es lo que lee el maestro. El cambio de hora se calcula con la regla europea (último
   domingo de marzo y de octubre, a la 1:00 UTC), sin pedirle nada al sistema. */
function ultimoDomingo(anio, mes) {
  const fin = new Date(Date.UTC(anio, mes + 1, 0));
  return Date.UTC(anio, mes, fin.getUTCDate() - fin.getUTCDay(), 1);
}
function desfase(ms) {
  const anio = new Date(ms).getUTCFullYear();
  return ms >= ultimoDomingo(anio, 2) && ms < ultimoDomingo(anio, 9) ? 7200000 : 3600000;
}
function dos(n) { return n < 10 ? "0" + n : "" + n; }
// «2027-01-12», el día de España en ese instante.
function diaDe(ms) {
  const d = new Date(ms + desfase(ms));
  return d.getUTCFullYear() + "-" + dos(d.getUTCMonth() + 1) + "-" + dos(d.getUTCDate());
}
// «2027-01-12 09:41», como se escribe en la hoja.
function diaYHora(ms) {
  const d = new Date(ms + desfase(ms));
  return diaDe(ms) + " " + dos(d.getUTCHours()) + ":" + dos(d.getUTCMinutes());
}
// «2027-01-12T08:41:03Z», como viaja en las respuestas.
function isoDe(ms) { return new Date(ms).toISOString().slice(0, 19) + "Z"; }
// El instante de un texto de la hoja («2027-01-12 09:41» o solo el día). null si no es una fecha.
function instanteDeHoja(v) {
  const m = /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}):(\d{2}))?/.exec(texto(v));
  if (!m) return null;
  const comoUtc = Date.UTC(+m[1], +m[2] - 1, +m[3], +(m[4] || 0), +(m[5] || 0));
  if (isNaN(comoUtc)) return null;
  return comoUtc - desfase(comoUtc - 3600000);
}
// Cómo viaja un «actualizado» de la hoja: con hora si la hoja la tiene; solo el día si no (lo de casa).
function actualizadoParaViajar(v) {
  const s = texto(v);
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) return s;
  const ms = instanteDeHoja(s);
  return ms === null ? "" : isoDe(ms);
}
// «09:41», la hora de España en ese instante.
function horaDe(ms) { return diaYHora(ms).slice(11); }
// El primer instante del día siguiente (hora de España).
function finDelDia(ms) {
  const d = new Date(ms + desfase(ms));
  const medianoche = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + 1);
  return medianoche - desfase(medianoche - 3600000);
}
// «2027-01-12» es un día que existe.
function esDia(v) {
  if (typeof v !== "string" || !FORMA_DIA.test(v)) return false;
  const d = new Date(v + "T00:00:00Z");
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === v;
}
// El día que hay en una celda que el maestro ha escrito a mano: «2026-12-22», «22/12/2026», «22-12-2026» o
// «22/12/26». «» si no es un día.
function diaDeCelda(v) {
  const s = texto(v);
  const m = /^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{4}|\d{2})$/.exec(s);
  const dia = m ? (m[3].length === 2 ? "20" + m[3] : m[3]) + "-" + dos(+m[2]) + "-" + dos(+m[1]) : /^\d{4}-\d{2}-\d{2}/.test(s) ? s.slice(0, 10) : "";
  return esDia(dia) ? dia : "";
}
// El día que queda a tantos días de otro («2026-12-22» más 21 es «2027-01-12»).
function sumarDias(dia, n) { return new Date(Date.parse(dia + "T12:00:00Z") + n * 86400000).toISOString().slice(0, 10); }
// Día de la semana de «2027-01-12»: 0 domingo … 6 sábado.
function diaDeLaSemana(dia) { return new Date(dia + "T12:00:00Z").getUTCDay(); }

/* ── La escala común ──────────────────────────────────────────── */
// Aciertos entre intentos, por diez, con un decimal y nunca menos de 1 (la escala de La Lupa y de Educación Física).
function notaDe(aciertos, intentos) {
  return Math.min(10, Math.max(1, Math.round(aciertos * 100 / Math.max(1, intentos)) / 10));
}
// La nota entera que pide Séneca: los medios suben (4,5 → 5).
function notaEntera(nota) { return Math.min(10, Math.max(1, Math.floor(Math.round(nota * 10) / 10 + 0.5))); }
// Tabla oficial (artículo 12.6 de la Orden), siempre desde la nota entera.
function calificacionDe(nota) {
  const n = notaEntera(nota);
  return n < 5 ? "IN" : n === 5 ? "SU" : n === 6 ? "BI" : n < 9 ? "NT" : "SB";
}

/* ── El estado de una destreza cuando el juego no lo dice ────────
   La misma regla que aplica la biblioteca: menos de 10 intentos, «aprendiendo»; 90 % o más, «dominada»;
   70 % o más, «le-sale». El nivel sale del estado. */
function estadoPorDefecto(aciertos, intentos) {
  if (!intentos) return "sin-datos";
  if (intentos < 10) return "aprendiendo";
  return aciertos / intentos >= 0.9 ? "dominada" : aciertos / intentos >= 0.7 ? "le-sale" : "aprendiendo";
}
const NIVEL_POR_DEFECTO = { "sin-datos": 0, aprendiendo: 1, "por-repasar": 1, "le-sale": 2, dominada: 3 };

/* ── Criterios ────────────────────────────────────────────────── */
let mapaDeCriterios = null;
// La forma corta («5.1.a») de un código único («LCL.5.5.1»), o null si ese código no existe.
function criterioCorto(codigo) {
  if (!mapaDeCriterios) {
    mapaDeCriterios = {};
    CRITERIOS_EN_BRUTO.forEach(function (linea) {
      const partes = linea.split("|");
      partes[1].split(" ").forEach(function (par) {
        const kv = par.split("=");
        mapaDeCriterios[partes[0] + "." + kv[0]] = kv[1];
      });
    });
  }
  return typeof codigo === "string" && Object.prototype.hasOwnProperty.call(mapaDeCriterios, codigo) ? mapaDeCriterios[codigo] : null;
}
function cuantosCriterios() { criterioCorto(""); return Object.keys(mapaDeCriterios).length; }

/* ── Azar ───────────────────────────────────────────────────────
   «azar» es una función que da n bytes al azar. Viene de fuera: en Google, del generador de identificadores. */
function enteroAlAzar(azar, n) {
  // Sin sesgo: se descartan los valores que no caben un número entero de veces.
  const tope = 65536 - (65536 % n);
  for (;;) {
    const b = azar(2), v = b[0] * 256 + b[1];
    if (v < tope) return v % n;
  }
}
function textoAlAzar(azar, largo, alfabeto) {
  let s = "";
  for (let i = 0; i < largo; i++) s += alfabeto[enteroAlAzar(azar, alfabeto.length)];
  return s;
}
function barajar(azar, lista) {
  const out = lista.slice();
  for (let i = out.length - 1; i > 0; i--) {
    const j = enteroAlAzar(azar, i + 1), t = out[i];
    out[i] = out[j]; out[j] = t;
  }
  return out;
}

/* ───────── nucleo/tablas.js ───────── */
// Cómo lee y escribe el núcleo en las pestañas, sin saber nada de Google.
//
// El «almacén» viene de fuera y solo sabe de pestañas, filas y columnas:
//   existe(pestaña) · crear(pestaña, cabecera, opciones) · tamano(pestaña) → { filas, columnas }
//   leer(pestaña, fila, columna, filas, columnas) → matriz de textos, números o sí/no
//   escribir(pestaña, fila, columna, matriz) · insertarColumna(pestaña, columna) · borrarFilas(pestaña, [filas])
//   asentar()  (dar por hechas las escrituras antes de soltar el turno)
//
// Aquí se cumplen tres reglas del diseño (apartado 2.1): cada columna se busca por el nombre de su cabecera,
// el programa no escribe nunca en una columna que no sea suya, y una pestaña cuyas cabeceras no se reconocen
// no se toca: se contesta el error «columnas».


// Lo que acompaña a una petición mientras se atiende.
function nuevoContexto(entorno) {
  return { e: entorno, ahora: entorno.reloj(), hoy: diaDe(entorno.reloj()), cerrojo: false, tablas: {}, avisos: [], ajustes: null };
}

function esquemaConocido(ctx) {
  try {
    const o = JSON.parse(ctx.e.caja.leer("esquema") || "{}");
    return o && typeof o === "object" ? o : {};
  } catch (x) { return {}; }
}
function recordarEsquema(ctx, nombre) {
  const esquema = esquemaConocido(ctx);
  esquema[nombre] = PESTANAS[nombre].programa.slice();
  ctx.e.caja.escribir("esquema", JSON.stringify(esquema));
}

function leerCabecera(ctx, nombre) {
  const tam = ctx.e.almacen.tamano(nombre);
  const cabecera = tam.columnas ? ctx.e.almacen.leer(nombre, 1, 1, 1, tam.columnas)[0].map(texto) : [];
  const col = {}, repetidas = [];
  cabecera.forEach(function (c, i) { if (!c) return; if (col[c]) repetidas.push(c); else col[c] = i + 1; });
  return { nombre: nombre, def: PESTANAS[nombre], col: col, repetidas: repetidas, filas: Math.max(0, tam.filas - 1), ancho: tam.columnas };
}

// Dos cabeceras con el nombre de una columna del programa o del maestro: no se sabe cuál es la buena. Pasa, por
// ejemplo, si alguien cambia el nombre de «iniciales» por «curso»; quedarse con la primera haría que la puerta
// leyera las iniciales como si fueran el curso. Se trata igual que una columna renombrada: el error «columnas».
function comprobarRepetidas(t) {
  const suyas = t.def.programa.concat(t.def.maestro);
  if (t.repetidas.some(function (c) { return suyas.indexOf(c) >= 0; })) throw fallo("columnas", { pestana: t.nombre });
}

// Abre una pestaña y localiza sus columnas. Con el turno de escritura cogido, añade las columnas que una
// versión nueva del programa traiga de más; sin él, esas columnas se leen vacías.
function abrirTabla(ctx, nombre) {
  if (ctx.tablas[nombre]) return ctx.tablas[nombre];
  const def = PESTANAS[nombre];
  if (!ctx.e.almacen.existe(nombre)) throw fallo("columnas", { pestana: nombre });
  let t = leerCabecera(ctx, nombre);
  comprobarRepetidas(t);
  const faltan = def.programa.filter(function (c) { return !t.col[c]; });
  if (faltan.length) {
    const conocidas = esquemaConocido(ctx)[nombre] || [];
    // Una columna que el programa ya había creado y ahora no está: alguien le ha cambiado el nombre o la ha borrado.
    // Salvo las que no hacen falta para atender a los juegos (las iniciales): esas se vuelven a poner, vacías.
    const perdidas = faltan.filter(function (c) { return conocidas.indexOf(c) >= 0 && COLUMNAS_QUE_SE_PUEDEN_PERDER.indexOf(c) < 0; });
    if (perdidas.length || faltan.length === def.programa.length) throw fallo("columnas", { pestana: nombre });
    if (ctx.cerrojo) {
      faltan.forEach(function (c) {
        let pos = 1;
        for (let k = def.programa.indexOf(c) - 1; k >= 0; k--) {
          if (t.col[def.programa[k]]) { pos = t.col[def.programa[k]] + 1; break; }
        }
        ctx.e.almacen.insertarColumna(nombre, pos);
        ctx.e.almacen.escribir(nombre, 1, pos, [[c]]);
        t = leerCabecera(ctx, nombre);
      });
      recordarEsquema(ctx, nombre);
    }
  }
  ctx.tablas[nombre] = t;
  return t;
}

// Una columna entera (solo las filas de datos), desde la fila de datos «desde» (la primera es la 1).
function columnaDe(ctx, t, campo, desde) {
  const d = desde || 1, n = t.filas - d + 1;
  if (n < 1) return [];
  if (!t.col[campo]) return new Array(n).fill("");
  return ctx.e.almacen.leer(t.nombre, d + 1, t.col[campo], n, 1).map(function (f) { return f[0]; });
}

// Varias columnas enteras en pocas lecturas: las que están juntas, o separadas por una o dos columnas, se leen
// en un solo bloque. Devuelve { campo: [valores] }. Cada lectura de la hoja cuesta tiempo, y al timbre se nota.
function columnasDe(ctx, t, campos, desde) {
  const d = desde || 1, n = t.filas - d + 1, out = {};
  campos.forEach(function (c) { out[c] = n < 1 ? [] : new Array(n).fill(""); });
  if (n < 1) return out;
  const presentes = campos.filter(function (c, i) { return t.col[c] && campos.indexOf(c) === i; }).sort(function (a, b) { return t.col[a] - t.col[b]; });
  const bloques = [];
  presentes.forEach(function (c) {
    const u = bloques[bloques.length - 1];
    if (u && t.col[c] - t.col[u[u.length - 1]] <= 3) u.push(c); else bloques.push([c]);
  });
  bloques.forEach(function (b) {
    const primera = t.col[b[0]], ancho = t.col[b[b.length - 1]] - primera + 1;
    const m = ctx.e.almacen.leer(t.nombre, d + 1, primera, n, ancho);
    b.forEach(function (c) { const k = t.col[c] - primera; out[c] = m.map(function (f) { return f[k]; }); });
  });
  return out;
}

function objetoDeFila(t, cruda) {
  const o = { _cruda: cruda };
  Object.keys(t.col).forEach(function (c) { o[c] = cruda[t.col[c] - 1]; });
  t.def.programa.concat(t.def.maestro).forEach(function (c) { if (!(c in o)) o[c] = ""; });
  return o;
}

// Varias filas de datos, por su número (la primera fila de datos es la 1). Pocas lecturas: las filas seguidas van juntas.
function filasDe(ctx, t, indices) {
  const out = {};
  if (!indices.length || !t.ancho) return [];
  const orden = indices.slice().sort(function (a, b) { return a - b; });
  let tramos = [];
  orden.forEach(function (i) {
    const u = tramos[tramos.length - 1];
    if (u && i === u[1] + 1) u[1] = i; else if (!u || i > u[1]) tramos.push([i, i]);
  });
  if (tramos.length > 8) tramos = [[orden[0], orden[orden.length - 1]]];
  tramos.forEach(function (tr) {
    const m = ctx.e.almacen.leer(t.nombre, tr[0] + 1, 1, tr[1] - tr[0] + 1, t.ancho);
    m.forEach(function (cruda, k) { out[tr[0] + k] = cruda; });
  });
  return indices.map(function (i) { const o = objetoDeFila(t, out[i]); o._fila = i; return o; });
}
function filaDe(ctx, t, indice) { return filasDe(ctx, t, [indice])[0]; }

function exigirTurno(ctx) {
  if (!ctx.cerrojo) throw new Error("Se ha intentado escribir sin tener el turno de escritura");
}

// Tramos de columnas seguidas: así una escritura no pasa por encima de una columna del maestro.
function tramosDeColumnas(t, campos) {
  const cols = campos.filter(function (c) { return t.col[c]; }).sort(function (a, b) { return t.col[a] - t.col[b]; });
  const tramos = [];
  cols.forEach(function (c) {
    const u = tramos[tramos.length - 1];
    if (u && t.col[c] === t.col[u[u.length - 1]] + 1) u.push(c); else tramos.push([c]);
  });
  return tramos;
}
function celda(v) { return v === undefined || v === null ? "" : v; }

// Cambia unos campos de una fila de datos que ya existe.
function ponerCampos(ctx, t, indice, campos) {
  exigirTurno(ctx);
  tramosDeColumnas(t, Object.keys(campos)).forEach(function (tramo) {
    ctx.e.almacen.escribir(t.nombre, indice + 1, t.col[tramo[0]], [tramo.map(function (c) { return celda(campos[c]); })]);
  });
}

// Escribe una sola columna en varias filas seguidas, de una vez: «valores» va a las filas de datos desde «desde».
function ponerColumna(ctx, t, campo, desde, valores) {
  exigirTurno(ctx);
  if (!t.col[campo] || !valores.length) return;
  ctx.e.almacen.escribir(t.nombre, desde + 1, t.col[campo], valores.map(function (v) { return [celda(v)]; }));
}

// Añade filas al final. Devuelve el número de la primera fila de datos nueva.
// «cola» son celdas de más a la derecha de la última columna del programa (los trozos de una partida).
function anadirFilas(ctx, t, objetos, colas) {
  exigirTurno(ctx);
  if (!objetos.length) return t.filas + 1;
  const primera = t.filas + 1;
  const campos = t.def.programa.concat(t.def.maestro.filter(function (c) { return objetos.some(function (o) { return c in o; }); }));
  const tramos = tramosDeColumnas(t, campos);
  tramos.forEach(function (tramo, k) {
    const ultimo = k === tramos.length - 1;
    let ancho = tramo.length;
    const matriz = objetos.map(function (o, r) {
      const f = tramo.map(function (c) { return celda(o[c]); });
      if (ultimo && colas && colas[r]) { colas[r].forEach(function (x) { f.push(x); }); ancho = Math.max(ancho, f.length); }
      return f;
    });
    matriz.forEach(function (f) { while (f.length < ancho) f.push(""); });
    ctx.e.almacen.escribir(t.nombre, primera + 1, t.col[tramo[0]], matriz);
    t.ancho = Math.max(t.ancho, t.col[tramo[0]] + ancho - 1);   // sin volver a preguntarle el tamaño a la hoja
  });
  t.filas += objetos.length;
  return primera;
}

// Escribe celdas desde la columna de «campo» hacia la derecha y vacía lo que hubiera más allá (los trozos de
// una partida anterior más larga). Solo vale si de esa columna a la derecha todo es del programa.
function ponerCola(ctx, t, indice, campo, celdas) {
  exigirTurno(ctx);
  const desde = t.col[campo], fila = celdas.slice();
  while (desde + fila.length - 1 < t.ancho) fila.push("");
  ctx.e.almacen.escribir(t.nombre, indice + 1, desde, [fila]);
  t.ancho = Math.max(t.ancho, desde + fila.length - 1);
}

function borrarFilasDe(ctx, t, indices) {
  exigirTurno(ctx);
  if (!indices.length) return;
  ctx.e.almacen.borrarFilas(t.nombre, indices.map(function (i) { return i + 1; }));
  t.filas -= indices.length;
}

/* ── El turno de escritura ────────────────────────────────────── */
// Ejecuta «tarea» con el turno de escritura cogido. Devuelve false si no se consigue el turno a tiempo.
function conEscritura(ctx, espera, tarea) {
  if (ctx.cerrojo) { tarea(); return true; }
  if (!ctx.e.cerrojo.coger("escribir", espera)) return false;
  ctx.cerrojo = true;
  ctx.tablas = {};
  try {
    try { tarea(); } finally { volcarAvisos(ctx); ctx.e.almacen.asentar(); }
  } finally {
    ctx.cerrojo = false;
    ctx.tablas = {};
    ctx.e.cerrojo.soltar("escribir");
  }
  return true;
}

/* ── Avisos ─────────────────────────────────────────────────────
   Una fila por día, tipo, aula, usuario y juego, con un contador. El detalle lo escribe siempre el programa:
   nunca lleva una contraseña, un permiso ni el texto de un envío. */
function avisar(ctx, aviso) {
  ctx.avisos.push({
    fecha: aviso.fecha || ctx.hoy, tipo: aviso.tipo, aula: aviso.aula || "", usuario: aviso.usuario || "", juego: aviso.juego || "",
    veces: aviso.veces || 1, fijar: !!aviso.fijar, detalle: String(aviso.detalle || "").slice(0, 200),
  });
}

function pendientesDeMemoria(ctx) {
  try {
    const lista = JSON.parse(ctx.e.memoria.leer("avisos") || "[]");
    return Array.isArray(lista) ? lista : [];
  } catch (x) { return []; }
}

// Si no se puede escribir ahora, los avisos esperan en la memoria rápida a la siguiente escritura.
function aplazarAvisos(ctx) {
  if (!ctx.avisos.length) return;
  const lista = pendientesDeMemoria(ctx).concat(ctx.avisos).slice(-50);
  ctx.avisos = [];
  try { ctx.e.memoria.escribir("avisos", JSON.stringify(lista), DURACION.fallos); } catch (x) { /* un aviso perdido no rompe nada */ }
}

function volcarAvisos(ctx) {
  let lista = [];
  try {
    lista = pendientesDeMemoria(ctx).concat(ctx.avisos);
    ctx.avisos = [];
    if (!lista.length) return;
    ctx.e.memoria.borrar("avisos");
    const juntos = {}, orden = [];
    lista.forEach(function (a) {
      const k = [a.fecha, a.tipo, a.aula, a.usuario, a.juego].join("|");
      if (!juntos[k]) { juntos[k] = { fecha: a.fecha, tipo: a.tipo, aula: a.aula, usuario: a.usuario, juego: a.juego, veces: 0, fijar: false, detalle: "" }; orden.push(k); }
      if (a.fijar) { juntos[k].veces = a.veces; juntos[k].fijar = true; } else juntos[k].veces += a.veces;
      juntos[k].detalle = a.detalle;
    });
    const t = abrirTabla(ctx, "Avisos");
    const desde = Math.max(1, t.filas - LIMITES.avisosRecientes + 1);
    const cols = ["fecha", "tipo", "aula", "usuario", "juego"].map(function (c) { return columnaDe(ctx, t, c, desde); });
    const sitio = {};
    for (let r = 0; r < (cols[0] || []).length; r++) {
      sitio[cols.map(function (c) { return texto(c[r]); }).join("|")] = desde + r;
    }
    const nuevas = [];
    orden.forEach(function (k) {
      const a = juntos[k];
      if (sitio[k]) {
        const antes = numero(filaDe(ctx, t, sitio[k]).veces) || 0;
        ponerCampos(ctx, t, sitio[k], { veces: a.fijar ? a.veces : antes + a.veces, detalle: a.detalle });
      } else nuevas.push({ fecha: a.fecha, tipo: a.tipo, aula: a.aula, usuario: a.usuario, juego: a.juego, veces: a.veces, detalle: a.detalle });
    });
    anadirFilas(ctx, t, nuevas);
  } catch (x) {
    // Los avisos nunca hacen fallar una petición: si la pestaña «Avisos» no está bien, se pierden.
  }
}

/* ───────── nucleo/permisos.js ───────── */
// Los secretos del libro, la huella de las contraseñas y los dos permisos firmados (pase y resguardo).
// Diseño: apartados 3.3 y 3.5. Aquí no se lee ni se escribe ninguna pestaña.


const ALFABETO_SECRETO = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

function secretoNuevo(azar, largo) { return textoAlAzar(azar, largo, ALFABETO_SECRETO); }

// Los ajustes y secretos del libro, leídos una vez por petición. Si el libro no está preparado, error «interno».
function ajustesDe(ctx) {
  if (ctx.ajustes) return ctx.ajustes;
  const caja = ctx.e.caja;
  const a = {
    ingrediente: caja.leer("ingrediente") || "",
    firma: caja.leer("firma") || "",
    credencial: caja.leer("credencial") || "",
    libro: caja.leer("libro") || "",
    fin: caja.leer("fin") || "",
    ritmo: Number(caja.leer("ritmo")) || RITMO_POR_DEFECTO,
    cerrado: caja.leer("cerrado") === "si",
  };
  if (!a.ingrediente || !a.firma || !a.libro) {
    throw fallo("interno", { mensaje: "El cuaderno no está preparado. En la hoja: menú Cuaderno → Preparar." });
  }
  ctx.ajustes = a;
  return a;
}

/* ── Huella de una contraseña ───────────────────────────────────
   Tres trozos separados por «$»: versión del método, sal y firma. La firma se calcula una sola vez, con el
   ingrediente secreto como clave. Sin el ingrediente, que no está en la hoja, no se puede probar ninguna contraseña. */
function huellaDe(ingrediente, sal, clave) {
  return "v1$" + sal + "$" + firmar(ingrediente, sal + "$" + clave);
}
function huellaNueva(azar, ingrediente, clave) { return huellaDe(ingrediente, secretoNuevo(azar, 12), clave); }
function salDe(huella) {
  const partes = String(huella || "").split("$");
  return partes.length === 3 && partes[0] === "v1" ? partes[1] : "";
}
// La marca de una huella: lo que va dentro de cada permiso para saber con qué contraseña se sacó.
function marcaDe(huella) { return salDe(huella).slice(0, 8); }
function claveCorrecta(ingrediente, huella, clave) {
  const sal = salDe(huella);
  return !!sal && textosIguales(huellaDe(ingrediente, sal, clave), String(huella));
}

/* ── Permisos ───────────────────────────────────────────────────
   Un permiso es «datos.firma». Los datos dicen quién es (u en el pase, r en el resguardo), su aula (a), su
   curso (c), cuándo caduca (e, en segundos) y la marca de su contraseña (d). */
function hacerPermiso(claveDeFirma, datos) {
  const cuerpo = base64url(bytesDeTexto(JSON.stringify(datos)));
  return cuerpo + "." + firmar(claveDeFirma, cuerpo);
}
function hacerPase(claveDeFirma, ficha, ahora) {
  const caduca = Math.floor(ahora / 1000) + DURACION.pase;
  return { texto: hacerPermiso(claveDeFirma, { u: ficha.usuario, a: ficha.aula, c: ficha.curso, e: caduca, d: ficha.marca }), caduca: caduca * 1000 };
}
function hacerResguardo(claveDeFirma, ficha, ahora) {
  const caduca = Math.floor(ahora / 1000) + DURACION.resguardo;
  return hacerPermiso(claveDeFirma, { r: ficha.usuario, a: ficha.aula, c: ficha.curso, e: caduca, d: ficha.marca });
}

// Comprueba la firma, la forma y la caducidad. Devuelve { usuario, aula, curso, marca, tipo } o null.
// «tipo» es «pase» o «resguardo»; un resguardo no vale donde se pide un pase.
function leerPermiso(claveDeFirma, permiso, ahora) {
  if (typeof permiso !== "string" || permiso.length > 600) return null;
  const partes = permiso.split(".");
  if (partes.length !== 2 || !textosIguales(firmar(claveDeFirma, partes[0]), partes[1])) return null;
  const bytes = bytesDeBase64url(partes[0]);
  const json = bytes && textoDeBytes(bytes);
  let d = null;
  try { d = JSON.parse(json); } catch (x) { return null; }
  if (!esObjeto(d)) return null;
  const esPase = typeof d.u === "string", usuario = esPase ? d.u : d.r;
  if (typeof usuario !== "string" || !FORMA_USUARIO.test(usuario) || typeof d.a !== "string" || !FORMA_AULA.test(d.a)) return null;
  if (typeof d.e !== "number" || d.e * 1000 <= ahora || typeof d.d !== "string") return null;
  return { usuario: usuario, aula: d.a, curso: String(d.c), marca: d.d, tipo: esPase ? "pase" : "resguardo" };
}

/* ───────── nucleo/acceso.js ───────── */
// Quién es quién: clases, usuarios, la entrada con contraseña y los bloqueos (diseño, apartados 3 y 4.2 a 4.4).
// Entrar no coge el turno de escritura: solo usa un cerrojo corto para contar los intentos.


// Cómo empieza, en la columna «hueco» de «Partidas», una partida que espera a que su alumno entre para juntarla.
const HUECO_EN_ESPERA = "espera-";

/* ── Lo que se recuerda unos minutos ────────────────────────────
   Las clases, la lista de cada clase y la ficha de cada usuario se recuerdan cinco minutos en la memoria rápida,
   para no leer la hoja en cada guardado. Todo lo recordado lleva delante la «época» del libro, que está en la
   caja de secretos: cuando el maestro toca a mano «Alumnos» o «Clases» (una baja, una clase cerrada), la época
   cambia y lo recordado deja de valer al momento. */
function epocaDe(ctx) {
  if (ctx.epoca === undefined) { try { ctx.epoca = texto(ctx.e.caja.leer("epoca")) || "0"; } catch (x) { ctx.epoca = "0"; } }
  return ctx.epoca;
}
function recordar(ctx, clave, valor) {
  try { ctx.e.memoria.escribir(epocaDe(ctx) + ":" + clave, JSON.stringify(valor), DURACION.recuerdo); } catch (x) { /* la memoria rápida puede fallar */ }
}
function recuerdo(ctx, clave) {
  try { const s = ctx.e.memoria.leer(epocaDe(ctx) + ":" + clave); return s ? JSON.parse(s) : null; } catch (x) { return null; }
}
function olvidar(ctx, clave) {
  try { ctx.e.memoria.borrar(epocaDe(ctx) + ":" + clave); } catch (x) { /* la memoria rápida puede fallar */ }
}

/* ── Clases ───────────────────────────────────────────────────── */
function clasesDe(ctx, fresca) {
  const guardadas = fresca ? null : recuerdo(ctx, "clases");
  if (guardadas) return guardadas;
  const t = abrirTabla(ctx, "Clases");
  const lista = filasDe(ctx, t, indicesHasta(t.filas)).map(function (f) {
    const t1 = diaDeCelda(f.t1_hasta), t2 = diaDeCelda(f.t2_hasta), escrito1 = texto(f.t1_hasta), escrito2 = texto(f.t2_hasta);
    return {
      aula: texto(f.aula), curso: texto(f.curso), estado: texto(f.estado).toLowerCase() || "abierta",
      t1: t1, t2: t2,
      // Qué les pasa a las fechas de los trimestres: «» (bien), «faltan», «mal» (hay algo escrito que no es una fecha)
      // u «orden» (la primera no es anterior a la segunda). Sin fechas buenas no hay trimestre ni resumen.
      fechas: (escrito1 && !t1) || (escrito2 && !t2) ? "mal" : !t1 || !t2 ? "faltan" : t1 < t2 ? "" : "orden",
      alumnos: numero(f.alumnos) || 0,
      de_casa: texto(f.de_casa).toLowerCase() === "todo" ? "todo" : "progreso",
      // Los juegos a los que el maestro admite, en esta clase, una nota ya calculada. Vacío: a ninguno.
      propuestas: texto(f.propuestas).toLowerCase().split(/[\s,;]+/).filter(function (j) { return JUEGOS_CON_PROPUESTA.indexOf(j) >= 0; }),
    };
  }).filter(function (c) { return c.aula; });
  recordar(ctx, "clases", lista);
  return lista;
}
function indicesHasta(n) { const out = []; for (let i = 1; i <= n; i++) out.push(i); return out; }

// La clase, si existe y está abierta; si no, error «aula».
function claseAbierta(ctx, aula) {
  if (typeof aula !== "string" || !FORMA_AULA.test(aula)) throw fallo("aula");
  const c = clasesDe(ctx).filter(function (x) { return x.aula === aula; })[0];
  if (!c || c.estado !== "abierta") throw fallo("aula");
  return c;
}
// 1, 2 o 3 según las fechas de la clase; null si el maestro todavía no las ha escrito.
function trimestreDe(clase, dia) {
  if (!clase || !clase.t1 || !clase.t2 || !(clase.t1 < clase.t2) || !dia) return null;
  return dia <= clase.t1 ? 1 : dia <= clase.t2 ? 2 : 3;
}

// Los trimestres de los que hoy se admite una nota ya calculada: el de ahora y, unos días después de acabar, el anterior.
function trimestresAdmitidos(clase, dia) {
  const t = trimestreDe(clase, dia);
  if (!t) return [];
  const finDelAnterior = t === 2 ? clase.t1 : t === 3 ? clase.t2 : "";
  return finDelAnterior && dia <= sumarDias(finDelAnterior, DURACION.diasDeGracia) ? [t, t - 1] : [t];
}

/* ── Usuarios ─────────────────────────────────────────────────── */
// Los usuarios de una clase que pueden entrar (los de baja no salen).
function usuariosDe(ctx, aula) {
  const guardados = recuerdo(ctx, "lista:" + aula);
  if (guardados) return guardados;
  const t = abrirTabla(ctx, "Alumnos");
  const aulas = columnaDe(ctx, t, "aula"), indices = [];
  aulas.forEach(function (a, i) { if (texto(a) === aula) indices.push(i + 1); });
  const lista = filasDe(ctx, t, indices).map(function (f) {
    return { usuario: texto(f.usuario), figura: numero(f.figura) || 0, estado: texto(f.estado).toLowerCase() || "activo" };
  }).filter(function (u) { return FORMA_USUARIO.test(u.usuario) && u.estado !== "baja"; });
  recordar(ctx, "lista:" + aula, lista);
  return lista;
}

// Todo lo que el programa sabe de un usuario. «fresca» lee la hoja (para entrar) y trae la huella;
// si no, vale lo recordado unos minutos (para guardar). null si el usuario no existe.
function fichaDe(ctx, usuario, fresca) {
  if (!fresca) {
    const guardada = recuerdo(ctx, "ficha:" + usuario);
    if (guardada) return guardada;
  }
  const alumnos = abrirTabla(ctx, "Alumnos");
  const i = columnaDe(ctx, alumnos, "usuario").map(texto).indexOf(usuario);
  if (i < 0) return null;
  const a = filaDe(ctx, alumnos, i + 1);
  const accesos = abrirTabla(ctx, "Accesos");
  const j = columnaDe(ctx, accesos, "usuario").map(texto).indexOf(usuario);
  const acc = j < 0 ? {} : filaDe(ctx, accesos, j + 1);
  const ficha = {
    usuario: usuario, aula: texto(a.aula), curso: texto(a.curso), estado: texto(a.estado).toLowerCase() || "activo",
    figura: numero(a.figura) || 0, marca: marcaDe(texto(acc.huella)), cerrado: texto(acc.cerrado),
  };
  recordar(ctx, "ficha:" + usuario, ficha);
  const completa = Object.assign({}, ficha);
  completa.huella = texto(acc.huella);
  completa.bloqueos = texto(acc.bloqueos);
  completa.desbloquear = esSi(a.desbloquear);
  return completa;
}
function olvidarUsuario(ctx, usuario, aula) {
  olvidar(ctx, "ficha:" + usuario);
  ctx.e.memoria.borrar("fallos:" + usuario + ":aula");
  ctx.e.memoria.borrar("fallos:" + usuario + ":casa");
  ctx.e.memoria.borrar("sucio:" + usuario + ":aula");
  ctx.e.memoria.borrar("sucio:" + usuario + ":casa");
  ctx.e.memoria.borrar("perdon:" + usuario);
  if (aula) olvidar(ctx, "lista:" + aula);
}

// Lo que hay que saber de quien trae un permiso bueno. Errores: «pase» (baja o contraseña cambiada) y «aula».
function quienGuarda(ctx, permiso) {
  const ficha = fichaDe(ctx, permiso.usuario, false);
  if (!ficha || ficha.estado === "baja" || ficha.aula !== permiso.aula || ficha.marca !== permiso.marca) throw fallo("pase");
  const clase = claseAbierta(ctx, ficha.aula);
  return { ficha: ficha, clase: clase };
}

/* ── hola y lista ─────────────────────────────────────────────── */
// Si el saludo trae una credencial, se contesta además si es la del aula de este libro («aula»: sí o no). Así un
// dispositivo puede comprobar un enlace del aula ANTES de fiarse de él. La credencial tiene 32 letras al azar:
// probando no se acierta.
function hola(ctx, peticion) {
  const a = ajustesDe(ctx);
  const out = { abierto: !a.cerrado, libro: a.libro, fin: a.fin, juegos: JUEGOS.slice(), tipos: TIPOS.slice() };
  if (peticion && typeof peticion.credencial === "string") out.aula = !!a.credencial && textosIguales(peticion.credencial, a.credencial);
  return out;
}

// La clase que pide alguien desde fuera. Los códigos que no existen se cuentan: a partir de unos cuantos en una
// hora, alguien está probando códigos para dar con una clase, y se apunta en «Avisos».
function claseDePeticion(ctx, aula) {
  try { return claseAbierta(ctx, aula); } catch (err) {
    try {
      let c = JSON.parse(ctx.e.memoria.leer("aulas-fallidas") || "null");
      if (!c || !(ctx.ahora - c.desde < 3600000) || ctx.ahora < c.desde) c = { desde: ctx.ahora, n: 0 };
      c.n++;
      ctx.e.memoria.escribir("aulas-fallidas", JSON.stringify(c), 3600);
      if (c.n % AULAS_FALLIDAS === 0) {
        avisar(ctx, { tipo: "clases", veces: c.n, fijar: true, detalle: "Han llegado " + c.n + " códigos de clase que no existen en menos de una hora. Puede que alguien esté probando códigos para dar con una clase" });
      }
    } catch (x) { /* contar no puede estropear la respuesta */ }
    throw err;
  }
}

function lista(ctx, peticion) {
  if (ajustesDe(ctx).cerrado) throw fallo("cerrado");
  const clase = claseDePeticion(ctx, peticion.aula);
  return {
    aula: clase.aula, curso: clase.curso,
    usuarios: usuariosDe(ctx, clase.aula).map(function (u) { return { usuario: u.usuario, figura: u.figura }; }),
  };
}

/* ── Bloqueos ───────────────────────────────────────────────────
   Los fallos de contraseña se cuentan en dos sitios. En la memoria rápida, que es inmediata pero olvida (a las
   seis horas sin tocarla, o cuando Google quiere). Y en la celda «bloqueos» de «Accesos», que no olvida: ahí
   queda, por cada origen (aula o casa), cuántos bloqueos lleva hoy ese usuario, cuántos fallos sueltos y, solo
   para el aula, hasta qué hora está bloqueado. De casa no se escribe nunca una hora: la espera de casa vive en la
   memoria rápida y, si esta la olvida, quedan en la hoja los bloqueos del día, que son los que llevan al cierre.
   Si la memoria tiene el dato, manda ella, que es más reciente; si no, vale la hoja.
     «casa 2026-12-02: 2 bloqueos, 3 fallos; aula 2026-12-02: 0 bloqueos, 1 fallos, hasta 10:05»
   Una contraseña equivocada no se contesta nunca sin haber quedado apuntada en la hoja: si la hoja está ocupada y
   no se consigue el turno, se contesta «ocupado», y hasta que ese fallo quede escrito no se comprueba ninguna otra
   contraseña de ese usuario. */
const FORMA_DE_BLOQUEO = /^(aula|casa) (\d{4}-\d{2}-\d{2}): (\d+) bloqueos, (\d+) fallos(?:, hasta (\d{2}:\d{2}))?$/;
function bloqueosDeCelda(celda) {
  const out = {};
  texto(celda).split(";").map(texto).forEach(function (trozo) {
    const m = FORMA_DE_BLOQUEO.exec(trozo);
    if (!m) return;
    const hasta = m[5] ? instanteDeHoja(m[2] + " " + m[5]) : 0;
    out[m[1]] = { dia: m[2], esc: Number(m[3]), n: Number(m[4]), hasta: hasta || 0, hora: m[5] || "" };
  });
  return out;
}
// La celda, con lo de hoy de ese origen cambiado (si se dice). Lo de días pasados ya no dice nada y se quita.
function celdaConBloqueo(ctx, celda, origen, s) {
  const hoy = bloqueosDeCelda(celda), trozos = [];
  if (s) {
    // La hora se redondea al minuto siguiente: si la memoria pierde el dato, el bloqueo dura como mucho un minuto de más.
    // De casa no se guarda nunca la hora (diseño, apartado 2.8): solo cuántos bloqueos y cuántos fallos.
    let hora = "";
    if (origen === "aula" && s.hasta > ctx.ahora) { const fin = Math.ceil(s.hasta / 60000) * 60000; hora = fin >= finDelDia(ctx.ahora) ? "23:59" : horaDe(fin); }
    hoy[origen] = { dia: ctx.hoy, esc: s.esc, n: s.n, hora: hora };
  }
  ["aula", "casa"].forEach(function (o) {
    const b = hoy[o];
    if (!b || b.dia !== ctx.hoy || (!b.esc && !b.n && !b.hora)) return;
    trozos.push(o + " " + b.dia + ": " + b.esc + " bloqueos, " + b.n + " fallos" + (b.hora && o === "aula" ? ", hasta " + b.hora : ""));
  });
  return trozos.join("; ");
}
// Los cierres «hasta mañana» de la celda «cerrado», solo los de hoy.
function cierresDeHoy(ctx, cerrado) { return texto(cerrado).split(",").map(texto).filter(function (x) { return x && x.slice(-10) === ctx.hoy; }).join(", "); }
// Las dos celdas de «Accesos», sin lo de días pasados. Lo usan la entrada y «Actualizar resumen».
function accesosSinLoViejo(ctx, cerrado, bloqueos) {
  return { cerrado: cierresDeHoy(ctx, cerrado), bloqueos: celdaConBloqueo(ctx, bloqueos, "", null) };
}
function leerFallos(ctx, usuario, origen) {
  let s = null;
  try { s = JSON.parse(ctx.e.memoria.leer("fallos:" + usuario + ":" + origen) || "null"); } catch (x) { s = null; }
  return s && s.dia === ctx.hoy ? s : null;
}
function guardarFallos(ctx, usuario, origen, s) {
  try { ctx.e.memoria.escribir("fallos:" + usuario + ":" + origen, JSON.stringify(s), DURACION.fallos); } catch (x) { /* queda lo de la hoja */ }
}
function cerradoHoy(ctx, cerrado, origen) { return (", " + cerrado + ",").indexOf(", " + origen + " " + ctx.hoy + ",") >= 0; }
function textoDeEspera(segundos) {
  if (segundos === 60) return "Un minuto de espera";
  if (segundos === 3600) return "Una hora de espera";
  return Math.round(segundos / 60) + " minutos de espera";
}
const NUMERO_DE_FALLOS = ["Cinco", "Diez", "Quince", "Veinte"];

// Lo que una entrada tiene que dejar escrito en la hoja, en un solo turno de escritura: la casilla «desbloquear»
// desmarcada (y los bloqueos anteriores borrados), la cuenta de fallos de hoy y, si toca, el cierre hasta mañana.
// Devuelve false si no se consigue el turno en «espera» milisegundos.
function apuntarEnAccesos(ctx, usuario, origen, cambios, espera) {
  const hecho = conEscritura(ctx, espera, function () {
    const accesos = abrirTabla(ctx, "Accesos");
    const j = columnaDe(ctx, accesos, "usuario").map(texto).indexOf(usuario);
    if (j >= 0) {
      const fila = filaDe(ctx, accesos, j + 1), campos = {};
      // Siempre que se escribe aquí, lo de días pasados se quita: no dice nada y no tiene por qué quedarse.
      const limpio = accesosSinLoViejo(ctx, cambios.desmarcar ? "" : fila.cerrado, cambios.desmarcar ? "" : fila.bloqueos);
      let cerrado = limpio.cerrado, bloqueos = limpio.bloqueos;
      if (cambios.fallos) bloqueos = celdaConBloqueo(ctx, bloqueos, origen, cambios.fallos);
      if (cambios.cierre) {
        const hoy = cerrado.split(",").map(texto).filter(function (x) { return x && x !== origen + " " + ctx.hoy; });
        hoy.push(origen + " " + ctx.hoy);
        cerrado = hoy.join(", ");
      }
      if (cerrado !== texto(fila.cerrado)) campos.cerrado = cerrado;
      if (bloqueos !== texto(fila.bloqueos) && accesos.col.bloqueos) campos.bloqueos = bloqueos;
      if (Object.keys(campos).length) ponerCampos(ctx, accesos, j + 1, campos);
    }
    if (cambios.desmarcar) {
      const alumnos = abrirTabla(ctx, "Alumnos");
      const i = columnaDe(ctx, alumnos, "usuario").map(texto).indexOf(usuario);
      if (i >= 0 && alumnos.col.desbloquear) ponerCampos(ctx, alumnos, i + 1, { desbloquear: false });
    }
  });
  olvidar(ctx, "ficha:" + usuario);
  return hecho;
}

/* ── entrar ───────────────────────────────────────────────────── */
function entrar(ctx, peticion) {
  const ajustes = ajustesDe(ctx);
  if (ajustes.cerrado) throw fallo("cerrado");
  if (typeof peticion.usuario !== "string" || typeof peticion.clave !== "string" || peticion.clave.length > LIMITES.clave) throw fallo("formato");
  if (peticion.invitado) throw fallo("formato", { mensaje: "Las parejas todavía no están disponibles en este cuaderno." });
  const clase = claseDePeticion(ctx, peticion.aula);
  const origen = typeof peticion.credencial === "string" && textosIguales(peticion.credencial, ajustes.credencial) ? "aula" : "casa";

  // Mismo mensaje para «no existe» y para «contraseña equivocada», y no se cuentan fallos de usuarios que no existen.
  const ficha = FORMA_USUARIO.test(peticion.usuario) ? fichaDe(ctx, peticion.usuario, true) : null;
  if (!ficha || ficha.aula !== clase.aula || ficha.estado === "baja" || !salDe(ficha.huella)) throw fallo("clave");

  const intento = huellaDe(ajustes.ingrediente, salDe(ficha.huella), peticion.clave);
  const acierta = textosIguales(intento, ficha.huella);
  const marcaDelIntento = intento.slice(-16);

  // Si de este usuario hay fallos contados en la memoria rápida que no llegaron a apuntarse en la hoja (estaba
  // ocupada), lo primero es apuntarlos. Mientras no se consiga, no se comprueba ninguna contraseña suya: se contesta
  // «ocupado» tanto si la de ahora es buena como si no.
  const claveSucio = "sucio:" + ficha.usuario + ":" + origen;
  let sucio = false;
  try { sucio = !!ctx.e.memoria.leer(claveSucio); } catch (x) { sucio = false; }
  if (sucio) {
    const pendiente = leerFallos(ctx, ficha.usuario, origen);
    if (pendiente && !apuntarEnAccesos(ctx, ficha.usuario, origen, { desmarcar: false, fallos: { n: pendiente.n, esc: pendiente.esc, hasta: pendiente.hasta }, cierre: pendiente.cierre === true }, DURACION.esperaFallo)) throw fallo("ocupado");
    // Solo se da por apuntado si, mientras se escribía, nadie ha contado otro fallo.
    const ahoraHay = leerFallos(ctx, ficha.usuario, origen);
    if (JSON.stringify(ahoraHay) === JSON.stringify(pendiente)) { try { ctx.e.memoria.borrar(claveSucio); } catch (x) { /* caduca sola */ } }
  }

  // El contador se mira y se cambia con un cerrojo corto: treinta intentos a la vez se cuentan de uno en uno.
  if (!ctx.e.cerrojo.coger("contador", DURACION.esperaContador)) throw fallo("ocupado");
  let espera = 0, contado = false;
  const cambios = { desmarcar: false, fallos: null, cierre: false, limpiar: false };
  try {
    // La casilla «desbloquear» perdona una sola vez. Si después no se consigue desmarcarla (la hoja está ocupada),
    // durante unos minutos se da por atendida: se sigue contando en la memoria y no se vuelve a perdonar.
    if (ficha.desbloquear) {
      cambios.desmarcar = true;
      let yaPerdonado = false;
      try { yaPerdonado = !!ctx.e.memoria.leer("perdon:" + ficha.usuario); } catch (x) { yaPerdonado = false; }
      if (!yaPerdonado) {
        try {
          ctx.e.memoria.borrar("fallos:" + ficha.usuario + ":aula");
          ctx.e.memoria.borrar("fallos:" + ficha.usuario + ":casa");
          ctx.e.memoria.escribir("perdon:" + ficha.usuario, "1", DURACION.perdon);
        } catch (x) { /* la memoria rápida puede fallar: se perdona igual */ }
      }
    }
    const b = cambios.desmarcar ? null : bloqueosDeCelda(ficha.bloqueos)[origen];
    const enHoja = b && b.dia === ctx.hoy ? b : null;
    let s = leerFallos(ctx, ficha.usuario, origen);
    if (!s) s = { dia: ctx.hoy, n: enHoja ? enHoja.n : 0, esc: enHoja ? enHoja.esc : 0, hasta: enHoja ? enHoja.hasta : 0, ult: "" };
    else if (enHoja) s.esc = Math.max(s.esc, enHoja.esc);   // la hora exacta del bloqueo es la de la memoria; la de la hoja va redondeada
    const cerrado = !cambios.desmarcar && cerradoHoy(ctx, ficha.cerrado, origen);
    if (cerrado) espera = Math.ceil((finDelDia(ctx.ahora) - ctx.ahora) / 1000);
    else if (s.hasta > ctx.ahora) espera = Math.ceil((s.hasta - ctx.ahora) / 1000);
    else if (acierta) {
      s.n = 0; s.ult = "";
      guardarFallos(ctx, ficha.usuario, origen, s);
      if (enHoja && enHoja.n) cambios.fallos = { n: 0, esc: s.esc, hasta: 0 };   // los fallos sueltos dejan de contar
      // Al entrar bien, lo que quedara escrito de días pasados (bloqueos, cierres) se quita de la hoja.
      const limpio = accesosSinLoViejo(ctx, ficha.cerrado, ficha.bloqueos);
      if (limpio.cerrado !== texto(ficha.cerrado) || limpio.bloqueos !== texto(ficha.bloqueos)) cambios.limpiar = true;
    } else if (s.ult === marcaDelIntento) espera = -1;   // la misma contraseña equivocada otra vez: no es un fallo nuevo
    else {
      s.n++; s.ult = marcaDelIntento; espera = -1; contado = true;
      if (s.n >= FALLOS_SEGUIDOS) {
        const escalones = ESCALONES[origen], paso = escalones[Math.min(s.esc, escalones.length - 1)];
        s.esc++; s.n = 0; s.ult = "";
        cambios.cierre = paso === "dia";
        if (cambios.cierre) s.cierre = true;   // por si no se consigue escribir ahora: se escribirá con el siguiente intento
        s.hasta = cambios.cierre ? finDelDia(ctx.ahora) : ctx.ahora + paso * 1000;
        espera = Math.ceil((s.hasta - ctx.ahora) / 1000);
        avisar(ctx, {
          tipo: "bloqueo", aula: ficha.aula, usuario: ficha.usuario,
          detalle: (NUMERO_DE_FALLOS[s.esc - 1] || "Muchas") + " contraseñas falladas desde " + (origen === "aula" ? "el aula" : "fuera del aula") + ". " +
            (cambios.cierre ? "Cerrado para " + (origen === "aula" ? "el aula" : "fuera") + " hasta mañana" : textoDeEspera(paso)),
        });
      }
      guardarFallos(ctx, ficha.usuario, origen, s);
      cambios.fallos = { n: s.n, esc: s.esc, hasta: s.hasta };
    }
  } finally { ctx.e.cerrojo.soltar("contador"); }

  // Lo que no puede olvidarse va también a la hoja. Una contraseña equivocada que se acaba de contar espera el
  // turno más tiempo y, si no lo consigue, NO se contesta «contraseña incorrecta»: se contesta «ocupado» y ese
  // usuario queda marcado hasta que el fallo esté escrito. Así la hoja nunca se queda atrás de lo que se ha probado.
  if (cambios.desmarcar || cambios.fallos || cambios.cierre || cambios.limpiar) {
    const hecho = apuntarEnAccesos(ctx, ficha.usuario, origen, cambios, contado ? DURACION.esperaFallo : DURACION.esperaAviso);
    if (hecho && cambios.desmarcar) { try { ctx.e.memoria.borrar("perdon:" + ficha.usuario); } catch (x) { /* caduca sola */ } }
    if (!hecho && contado) {
      try { ctx.e.memoria.escribir(claveSucio, "1", DURACION.fallos); } catch (x) { /* si ni esto se puede, queda la cuenta de la memoria */ }
      throw fallo("ocupado");
    }
  }
  if (espera > 0) throw fallo("bloqueado", { espera: espera });
  if (espera < 0) throw fallo("clave");

  const pase = hacerPase(ajustes.firma, ficha, ctx.ahora);
  const esPantalla = ficha.estado === "pantalla";
  const juego = peticion.juego;
  const suyas = esPantalla ? { partidas: [], enEspera: [] } : partidasDe(ctx, ficha.usuario, juego);
  return {
    pase: pase.texto, caduca: isoDe(pase.caduca), resguardo: hacerResguardo(ajustes.firma, ficha, ctx.ahora),
    usuario: ficha.usuario, aula: ficha.aula, curso: ficha.curso, estado: ficha.estado, donde: origen, de_casa: clase.de_casa,
    libro: ajustes.libro, trimestre: trimestreDe(clase, ctx.hoy),
    partidas: suyas.partidas,
    // Partidas que subieron sin el alumno delante desde otro dispositivo y no continúan la de arriba: su juego las junta.
    en_espera: suyas.enEspera,
    destrezas: esPantalla ? [] : destrezasDe(ctx, ficha.usuario),
    tipos: TIPOS.slice(), ritmo: ajustes.ritmo,
  };
}

/* ── Lo que trae la entrada ───────────────────────────────────── */
// El texto de una partida está repartido en celdas que empiezan por «~», desde la columna «datos» hacia la derecha.
function datosDePartida(t, fila) {
  if (!t.col.datos) return null;
  const junto = fila._cruda.slice(t.col.datos - 1).map(function (c) { c = String(c === null || c === undefined ? "" : c); return c.charAt(0) === "~" ? c.slice(1) : c; }).join("");
  if (!junto) return null;
  try { return JSON.parse(junto); } catch (x) { return null; }
}
function partidaParaViajar(t, fila) {
  return {
    hueco: texto(fila.hueco), guardado: texto(fila.guardado), avance: numero(fila.avance) || 0,
    actualizado: actualizadoParaViajar(fila.actualizado), datos: datosDePartida(t, fila),
  };
}
function partidasDe(ctx, usuario, juego) {
  const t = abrirTabla(ctx, "Partidas");
  const c = columnasDe(ctx, t, ["usuario", "juego"]), indices = [];
  c.usuario.forEach(function (u, i) { if (texto(u) === usuario && texto(c.juego[i]) === juego) indices.push(i + 1); });
  const todas = filasDe(ctx, t, indices).map(function (f) { return partidaParaViajar(t, f); }).filter(function (p) { return p.datos !== null; });
  return {
    partidas: todas.filter(function (p) { return HUECOS.indexOf(p.hueco) >= 0; }),
    enEspera: todas.filter(function (p) { return p.hueco.indexOf(HUECO_EN_ESPERA) === 0 && HUECOS.indexOf(p.hueco.slice(HUECO_EN_ESPERA.length)) >= 0; })
      .map(function (p) { p.hueco = p.hueco.slice(HUECO_EN_ESPERA.length); return p; }),
  };
}
function destrezasDe(ctx, usuario) {
  const t = abrirTabla(ctx, "Destrezas");
  const indices = [];
  columnaDe(ctx, t, "usuario").forEach(function (u, i) { if (texto(u) === usuario) indices.push(i + 1); });
  return filasDe(ctx, t, indices).map(function (f) {
    // Si el maestro ha escrito su nivel, es el que reciben los juegos.
    const delMaestro = numero(f.nivel_maestro);
    return {
      juego: texto(f.juego), area: texto(f.area), destreza: texto(f.destreza), nombre: texto(f.nombre),
      nivel: esEntero(delMaestro, 0, 4) ? delMaestro : numero(f.nivel) || 0, estado: texto(f.estado),
      aciertos: numero(f.aciertos) || 0, intentos: numero(f.intentos) || 0, dias: numero(f.dias) || 0, ultimo_dia: texto(f.ultimo_dia).slice(0, 10),
    };
  });
}

/* ───────── nucleo/validar.js ───────── */
// Lo que el programa comprueba de cada elemento antes de guardarlo (diseño, apartado 4.6).
// Son funciones puras: no leen ni escriben la hoja. Cada una devuelve el elemento ya limpio, o el motivo del rechazo.
// Por la puerta no llega solo lo que mandan los juegos: llega lo que mande cualquiera con un permiso.


function rechazo(id, tipo, motivo) { return { ok: false, id: id, tipo: tipo, motivo: motivo }; }

// La fecha que dice el elemento vale si no es futura ni tiene más de cinco semanas; si no, vale la de llegada.
function fechaAceptada(ahora, cuando) {
  if (cuando === undefined || cuando === null) return { ms: ahora, cambiada: false };
  const ms = typeof cuando === "string" && cuando.length <= 40 ? Date.parse(cuando) : NaN;
  if (isNaN(ms) || ms > ahora + DURACION.margenFuturo || ms < ahora - DURACION.diasAtras * 86400000) return { ms: ahora, cambiada: true };
  return { ms: Math.min(ms, ahora), cambiada: false };
}

function contador(v) { return v === undefined || v === null ? 0 : esEntero(v, 0, LIMITES.contador) ? v : null; }

function validarNota(quien, id, d, fecha) {
  const clase = d.clase === undefined ? "practica" : d.clase;
  if (CLASES_DE_NOTA.indexOf(clase) < 0) return rechazo(id, "nota", "clase");
  const titulo = textoCorto(d.titulo, LIMITES.titulo);
  if (titulo === null) return rechazo(id, "nota", "titulo");
  let codigo = "", criterio = "", area = AREA_DE_JUEGO[quien.juego];
  if (d.area !== undefined && d.area !== "") {
    if (AREAS.indexOf(d.area) < 0) return rechazo(id, "nota", "area");
    area = d.area;
  }
  if (d.codigo !== undefined && d.codigo !== "" && d.codigo !== null) {
    criterio = criterioCorto(d.codigo);
    // El código existe, es del curso del alumno y, si el envío dice área, es de esa área.
    if (criterio === null || d.codigo.split(".")[1] !== quien.curso || (d.area && d.codigo.split(".")[0] !== d.area)) return rechazo(id, "nota", "codigo");
    codigo = d.codigo;
    area = codigo.split(".")[0];
  }
  let sello = "";
  if (d.sello !== undefined && d.sello !== null) {
    if (!esEntero(d.sello, 0, 4)) return rechazo(id, "nota", "sello");
    sello = d.sello;
  }
  const antes = d.antes === true;
  const limpio = { codigo: codigo, criterio: criterio, area: area, clase: clase, titulo: titulo, sello: sello, antes: antes, dia: diaDe(antes ? quien.ahora : fecha.ms) };
  if (clase === "propuesta") {
    // Una nota ya hecha: solo de los juegos apuntados, y solo en las clases donde el maestro ha dicho que ese juego
    // pone nota (columna «propuestas» de «Clases»); con criterio, y con el trimestre en su identificador.
    // Y solo de criterios del área del juego: Matemópolis no pone nota de Lengua ni de Educación Física.
    const m = /^propuesta-(.+)-t([123])$/.exec(id);
    if (JUEGOS_CON_PROPUESTA.indexOf(quien.juego) < 0 || (quien.propuestas || []).indexOf(quien.juego) < 0 || !codigo || !m || m[1] !== codigo ||
      codigo.split(".")[0] !== AREA_DE_JUEGO[quien.juego]) return rechazo(id, "nota", "propuesta");
    if (d.nota !== null && d.nota !== undefined && !esEntero(d.nota, 1, 10)) return rechazo(id, "nota", "propuesta");
    // El trimestre lo decide el programa con las fechas de la clase: vale el de hoy y, unos días, el que acaba de terminar.
    if ((quien.trimestres || []).indexOf(Number(m[2])) < 0) return rechazo(id, "nota", "trimestre");
    limpio.nota = d.nota === null || d.nota === undefined ? "" : d.nota;
    limpio.calificacion = limpio.nota === "" ? "" : calificacionDe(limpio.nota);
    limpio.aciertos = ""; limpio.intentos = "";
    limpio.trimestre = Number(m[2]);
    limpio.cuando = antes ? quien.ahora : fecha.ms;
    return { ok: true, id: id, tipo: "nota", d: limpio };
  }
  if (!esEntero(d.aciertos, 0, LIMITES.contador) || !esEntero(d.intentos, 1, LIMITES.contador) || d.aciertos > d.intentos) return rechazo(id, "nota", "numeros");
  limpio.aciertos = d.aciertos; limpio.intentos = d.intentos;
  limpio.nota = notaDe(d.aciertos, d.intentos);
  limpio.calificacion = calificacionDe(limpio.nota);
  return { ok: true, id: id, tipo: "nota", d: limpio };
}

function validarDestreza(quien, id, d, fecha) {
  const destreza = d.destreza === undefined ? id : d.destreza;
  if (typeof destreza !== "string" || !FORMA_ID.test(destreza)) return rechazo(id, "destreza", "id");
  const area = d.area === undefined || d.area === "" ? AREA_DE_JUEGO[quien.juego] : d.area;
  if (AREAS.indexOf(area) < 0) return rechazo(id, "destreza", "area");
  const nombre = textoCorto(d.nombre, LIMITES.titulo);
  if (nombre === null) return rechazo(id, "destreza", "titulo");
  if (ESTADOS_DE_DESTREZA.indexOf(d.estado) < 0) return rechazo(id, "destreza", "estado");
  // «dias» se admite por compatibilidad, pero no se usa: los días de práctica los cuenta la hoja con sus fechas.
  const aciertos = contador(d.aciertos), intentos = contador(d.intentos), dias = d.dias === undefined ? 0 : d.dias;
  if (!esEntero(d.nivel, 0, 4) || aciertos === null || intentos === null || aciertos > intentos || !esEntero(dias, 0, 400)) return rechazo(id, "destreza", "numeros");
  // «mas»: lo que este dispositivo ha sumado desde su último guardado confirmado, en trozos con identificador.
  // Con «mas», la hoja suma en lugar de sustituir, y recuerda los identificadores para no contar dos veces un reenvío.
  let mas = null;
  if (d.mas !== undefined && d.mas !== null) {
    const vale = Array.isArray(d.mas) && d.mas.length >= 1 && d.mas.length <= LIMITES.sumas && d.mas.every(function (x) {
      return esObjeto(x) && typeof x.id === "string" && FORMA_CORTA.test(x.id) && esEntero(x.aciertos, 0, LIMITES.contador) && esEntero(x.intentos, 0, LIMITES.contador) && x.aciertos <= x.intentos;
    });
    if (!vale) return rechazo(id, "destreza", "numeros");
    mas = d.mas.map(function (x) { return { id: x.id, aciertos: x.aciertos, intentos: x.intentos }; });
  }
  return {
    ok: true, id: id, tipo: "destreza",
    d: { destreza: destreza, area: area, nombre: nombre, nivel: d.nivel, estado: d.estado, aciertos: aciertos, intentos: intentos, dia: diaDe(fecha.ms),
      mas: mas, auto: d.auto === true },
  };
}

function validarSesion(quien, id, d) {
  if (!esDia(d.dia)) return rechazo(id, "sesion", "dia");
  const minutos = d.minutos === undefined || d.minutos === null ? 0 : d.minutos;
  const actividades = contador(d.actividades), respuestas = contador(d.respuestas), aciertos = contador(d.aciertos);
  if (!esEntero(minutos, 0, 1440) || actividades === null || respuestas === null || aciertos === null || aciertos > respuestas) return rechazo(id, "sesion", "numeros");
  // El día de la sesión tampoco puede ser futuro ni de hace más de cinco semanas.
  const hoy = diaDe(quien.ahora), limite = diaDe(quien.ahora - DURACION.diasAtras * 86400000);
  const fuera = d.dia > hoy || d.dia < limite;
  return {
    ok: true, id: id, tipo: "sesion", fechaCambiada: fuera,
    d: { dia: fuera ? hoy : d.dia, minutos: minutos, actividades: actividades, respuestas: respuestas, aciertos: aciertos },
  };
}

function validarEvidencia(quien, id, d, fecha) {
  // Tienen que ser textos: una lista o un número también «pasan» la forma al convertirse, y acabarían en la celda.
  const esCorto = function (v) { return typeof v === "string" && FORMA_CORTA.test(v); };
  if (!esCorto(d.lugar) || !esCorto(d.actividad) || !esCorto(d.evento)) return rechazo(id, "evidencia", "forma");
  const datos = d.datos === undefined ? {} : d.datos;
  if (!esObjeto(datos)) return rechazo(id, "evidencia", "datos");
  const claves = Object.keys(datos);
  // Solo números, sí o no e identificadores cortos: no cabe una frase.
  const vale = claves.length <= 20 && claves.every(function (k) {
    const v = datos[k];
    return FORMA_CORTA.test(k) && (typeof v === "boolean" || (typeof v === "number" && isFinite(v)) || (typeof v === "string" && FORMA_CORTA.test(v)));
  });
  const escrito = vale ? JSON.stringify(datos) : "";
  if (!vale || escrito.length > LIMITES.datosEvidencia) return rechazo(id, "evidencia", "datos");
  return { ok: true, id: id, tipo: "evidencia", d: { lugar: d.lugar, actividad: d.actividad, evento: d.evento, datos: escrito, dia: diaDe(fecha.ms) } };
}

// Busca, a cualquier profundidad, un campo que no puede salir del dispositivo.
function campoProhibido(valor, hondura) {
  if ((hondura || 0) > 40) return "(demasiado hondo)";
  if (Array.isArray(valor)) {
    for (let i = 0; i < valor.length; i++) { const c = campoProhibido(valor[i], (hondura || 0) + 1); if (c) return c; }
    return "";
  }
  if (!esObjeto(valor)) return "";
  const claves = Object.keys(valor);
  for (let i = 0; i < claves.length; i++) {
    if (CAMPOS_PROHIBIDOS.indexOf(claves[i].toLowerCase()) >= 0) return claves[i];
    const c = campoProhibido(valor[claves[i]], (hondura || 0) + 1);
    if (c) return c;
  }
  return "";
}

function validarPartida(quien, id, d) {
  if (HUECOS.indexOf(d.hueco) < 0) return rechazo(id, "partida", "hueco");
  const sobre = d.sobre === undefined ? [] : d.sobre;
  if (!Array.isArray(sobre) || sobre.length > LIMITES.sobre || !sobre.every(function (s) { return typeof s === "string" && FORMA_ID.test(s); })) return rechazo(id, "partida", "forma");
  if (!esEntero(d.avance, 0, 1000000000) || !esObjeto(d.datos)) return rechazo(id, "partida", "forma");
  if (campoProhibido(d.datos)) return rechazo(id, "partida", "campo");
  const escrito = JSON.stringify(d.datos);
  if (escrito.length > LIMITES.partida) return rechazo(id, "partida", "grande");
  return { ok: true, id: id, tipo: "partida", d: { hueco: d.hueco, sobre: sobre, avance: d.avance, escrito: escrito } };
}

// quien = { juego, usuario, aula, curso, estado, donde («aula» o «casa»), deCasa («progreso» o «todo»), ahora,
//           propuestas (juegos a los que esta clase admite nota ya calculada), trimestres (los que hoy se admiten) }
function validarElemento(quien, item) {
  if (!esObjeto(item)) return rechazo("", "", "forma");
  const id = typeof item.id === "string" ? item.id.slice(0, 80) : "";
  const tipo = typeof item.tipo === "string" ? item.tipo.slice(0, 20) : "";
  if (!FORMA_ID.test(id)) return rechazo(id, tipo, "id");
  if (TIPOS.indexOf(tipo) < 0) return rechazo(id, tipo, "tipo");
  if (!esObjeto(item.datos)) return rechazo(id, tipo, "forma");
  // La pantalla de la clase teclea su contraseña delante de todos: solo se le admiten evidencias.
  if (quien.estado === "pantalla" && tipo !== "evidencia") return rechazo(id, tipo, "pantalla");
  // Desde fuera del aula, las notas y las evidencias solo entran en las clases con «de_casa» = todo.
  if (quien.donde !== "aula" && quien.deCasa !== "todo" && (tipo === "nota" || tipo === "evidencia")) return rechazo(id, tipo, "casa");
  const fecha = fechaAceptada(quien.ahora, item.cuando);
  let r;
  if (tipo === "nota") r = validarNota(quien, id, item.datos, fecha);
  else if (tipo === "destreza") r = validarDestreza(quien, id, item.datos, fecha);
  else if (tipo === "sesion") r = validarSesion(quien, id, item.datos);
  else if (tipo === "evidencia") r = validarEvidencia(quien, id, item.datos, fecha);
  else r = validarPartida(quien, id, item.datos);
  if (r.ok && fecha.cambiada && tipo !== "partida" && tipo !== "sesion") r.fechaCambiada = true;
  return r;
}

/* ───────── nucleo/guardar.js ───────── */
// La acción «guardar»: qué fila se escribe en qué pestaña y qué pasa si ya existía (diseño, apartados 4.5 y 4.6).
// La clave de toda fila empieza por el usuario del permiso, nunca por lo que diga el envío.


function guardar(ctx, peticion) {
  const ajustes = ajustesDe(ctx);
  if (ajustes.cerrado) throw fallo("cerrado");
  if (!Array.isArray(peticion.items)) throw fallo("formato");
  if (peticion.items.length > LIMITES.elementos) throw fallo("grande");

  // El usuario sale del permiso. Un resguardo solo vale en el campo «resguardo», y un pase en el campo «pase».
  const conPase = typeof peticion.pase === "string";
  const permiso = leerPermiso(ajustes.firma, conPase ? peticion.pase : peticion.resguardo, ctx.ahora);
  if (!permiso || permiso.tipo !== (conPase ? "pase" : "resguardo")) throw fallo("pase");
  const sabido = quienGuarda(ctx, permiso);
  const quien = {
    juego: peticion.juego, usuario: sabido.ficha.usuario, aula: sabido.ficha.aula, curso: sabido.ficha.curso, estado: sabido.ficha.estado,
    // Dónde se ha jugado lo decide el programa: es «aula» solo si el envío trae la credencial de aula.
    donde: typeof peticion.credencial === "string" && textosIguales(peticion.credencial, ajustes.credencial) ? "aula" : "casa",
    deCasa: sabido.clase.de_casa, ahora: ctx.ahora, conPase: conPase,
    propuestas: sabido.clase.propuestas || [], trimestres: trimestresAdmitidos(sabido.clase, ctx.hoy),
  };
  const salida = { recibidos: 0, rechazados: [], aplazados: [], conflictos: [], ritmo: ajustes.ritmo };
  if (!peticion.items.length) return salida;

  // Tiempo mínimo entre dos envíos del mismo usuario, sin llegar a pedir turno para escribir.
  const anterior = Number(ctx.e.memoria.leer("ult:" + quien.usuario)) || 0;
  if (anterior && ctx.ahora - anterior < TOPES.entreEnvios * 1000 && ctx.ahora >= anterior) {
    throw fallo("despacio", { espera: Math.ceil((TOPES.entreEnvios * 1000 - (ctx.ahora - anterior)) / 1000) });
  }

  const buenos = { nota: [], destreza: [], sesion: [], evidencia: [], partida: [] };
  let hayBuenos = false, partidaFallida = false, fechasCambiadas = 0;
  peticion.items.forEach(function (item) {
    const r = validarElemento(quien, item);
    if (r.ok) {
      // Con el resguardo (sin el alumno delante) una destreza solo puede SUMAR lo practicado. Un total que sustituya
      // lo de la hoja espera a que el alumno vuelva a entrar: así quien copie un resguardo no puede borrarle a otro
      // lo que tiene, y un total viejo no pisa lo practicado después en otro sitio.
      if (!conPase && r.tipo === "destreza" && !r.d.mas) {
        salida.aplazados.push({ id: r.id, tipo: "destreza", motivo: "entrada", mensaje: MOTIVOS.entrada });
        return;
      }
      buenos[r.tipo].push(r); hayBuenos = true; if (r.fechaCambiada) fechasCambiadas++; return;
    }
    if (r.motivo === "tipo") {
      // Un juego más nuevo que el programa: el elemento no se pierde, espera a que se actualice el programa de la hoja.
      salida.aplazados.push({ id: r.id, tipo: r.tipo, motivo: "tipo", mensaje: MOTIVOS.tipo });
      avisar(ctx, { tipo: "programa", aula: quien.aula, usuario: quien.usuario, juego: quien.juego, detalle: "Un juego manda un tipo de elemento que este programa no conoce. Hay que actualizar el programa de la hoja" });
      return;
    }
    rechazar(ctx, quien, salida, r.id, r.tipo, r.motivo);
    if (r.tipo === "partida") partidaFallida = true;
  });
  if (fechasCambiadas) {
    avisar(ctx, { tipo: "fecha", aula: quien.aula, usuario: quien.usuario, juego: quien.juego, veces: fechasCambiadas,
      detalle: "Fecha futura o de hace más de cinco semanas. Se ha usado la de llegada" });
  }
  if (!hayBuenos) return salida;
  // El «último envío» se apunta después de validar: un envío que no trae nada que se pueda guardar no frena al dueño.
  ctx.e.memoria.escribir("ult:" + quien.usuario, String(ctx.ahora), TOPES.entreEnvios);

  const hecho = conEscritura(ctx, DURACION.esperaEscribir, function () {
    // Primero se abren todas las pestañas que hacen falta: si una no se reconoce, no se escribe en ninguna.
    const t = {};
    [["partida", "Partidas"], ["destreza", "Destrezas"], ["nota", "Notas"], ["sesion", "Sesiones"], ["evidencia", "Evidencias"]].forEach(function (par) {
      if (buenos[par[0]].length) t[par[0]] = abrirTabla(ctx, par[1]);
    });
    // Una nota ya calculada de un trimestre anterior solo entra si su fila del «Resumen» no está ya pasada a Séneca.
    const deAntes = buenos.nota.some(function (r) { return r.d.clase === "propuesta" && r.d.trimestre !== quien.trimestres[0]; });
    if (deAntes) t.resumen = abrirTabla(ctx, "Resumen");
    if (t.partida && !guardarPartidas(ctx, quien, t.partida, buenos.partida, salida)) partidaFallida = true;
    if (t.destreza) {
      // Las destrezas van con su partida: si la partida del envío no entra, esperan a la siguiente.
      if (partidaFallida) buenos.destreza.forEach(function (r) { salida.aplazados.push({ id: r.id, tipo: "destreza", motivo: "partida", mensaje: MOTIVOS.partida }); });
      else guardarDestrezas(ctx, quien, t.destreza, buenos.destreza, salida);
    }
    if (t.nota) guardarNotas(ctx, quien, t.nota, buenos.nota, salida, t.resumen);
    if (t.sesion) guardarSesiones(ctx, quien, t.sesion, buenos.sesion, salida);
    if (t.evidencia) guardarEvidencias(ctx, quien, t.evidencia, buenos.evidencia, salida);
  });
  if (!hecho) {
    ctx.e.memoria.borrar("ult:" + quien.usuario);   // no ha llegado a escribir: el reintento no debe chocar con «despacio»
    throw fallo("ocupado");
  }
  // Tras un conflicto de partida, el dispositivo junta las dos y la reenvía: se le deja hacerlo a los tres segundos,
  // para que al sonar el timbre «Salir» pueda terminar sin esperar otros veinte.
  if (salida.conflictos.length) {
    ctx.e.memoria.escribir("ult:" + quien.usuario, String(ctx.ahora - (TOPES.entreEnvios - TOPES.trasConflicto) * 1000), TOPES.entreEnvios);
  }
  return salida;
}

function rechazar(ctx, quien, salida, id, tipo, motivo) {
  salida.rechazados.push({ id: id, tipo: tipo, motivo: motivo, mensaje: MOTIVOS[motivo] || "" });
  avisar(ctx, { tipo: "rechazo", aula: quien.aula, usuario: quien.usuario, juego: quien.juego, detalle: (MOTIVOS[motivo] || motivo) + " No se ha guardado" });
}
function aplazarPorTope(ctx, quien, salida, r, cuantos, que) {
  salida.aplazados.push({ id: r.id, tipo: r.tipo, motivo: "tope", mensaje: MOTIVOS.tope });
  avisar(ctx, { tipo: "tope", aula: quien.aula, usuario: quien.usuario, juego: quien.juego, detalle: "Más de " + cuantos + " " + que + " en un día. El resto espera a mañana" });
}
// De casa no se guarda nunca la hora, ni siquiera en «recibido».
function instanteVisible(ctx, quien) { return quien.donde === "aula" ? diaYHora(ctx.ahora) : ctx.hoy; }

// Las columnas de la clave, leídas en pocos bloques (cada lectura de la hoja cuesta tiempo): devuelve las filas de
// este usuario y cuántas ha recibido hoy. «leidas» sirve para aprovechar columnas que ya se han leído.
function lasMias(ctx, t, quien, campos, desde, leidas) {
  const pedir = ["usuario", "juego"].concat(campos, t.col.recibido ? ["recibido"] : []).filter(function (c) { return !leidas || !(c in leidas); });
  const c = Object.assign(columnasDe(ctx, t, pedir, desde), leidas || {});
  const usuarios = c.usuario, juegos = c.juego, recibidos = c.recibido || [];
  // Sin prototipo: un identificador como «constructor» o «toString» no puede confundirse con algo que ya estaba.
  const out = { sitio: Object.create(null), cuantas: 0, hoy: 0 };
  for (let r = 0; r < usuarios.length; r++) {
    if (texto(usuarios[r]) !== quien.usuario) continue;
    if (texto(recibidos[r]).slice(0, 10) === ctx.hoy) out.hoy++;
    if (texto(juegos[r]) !== quien.juego) continue;
    out.cuantas++;
    const k = campos.map(function (campo) { return texto(c[campo][r]); }).join("|");
    if (!out.sitio[k]) out.sitio[k] = (desde || 1) + r;
  }
  return out;
}

/* ── Partidas: se guarda si continúa lo que hay; si no, conflicto ──
   Con el alumno delante (pase), el conflicto devuelve la partida de la hoja y su dispositivo las junta en el momento.
   Sin el alumno (resguardo: lo que quedó sin subir en un ordenador y sube solo otro día), la partida NO vuelve a ese
   ordenador: se guarda aparte, en una fila «en espera» del mismo alumno, juego y hueco, y se contesta «recibido».
   La próxima vez que el alumno entre, desde cualquier dispositivo, recibe la partida normal y las que esperan, su
   juego las junta, y al guardar la juntada (que dice en «sobre» en cuáles se apoya) las filas en espera se borran. */
function trozosDe(escrito) {
  const out = [];
  for (let i = 0; i < escrito.length; i += LIMITES.trozo) out.push("~" + escrito.slice(i, i + LIMITES.trozo));
  return out;
}
// Cambia una fila de partida que ya existe. Si las cuatro columnas van seguidas (lo normal), todo en una sola
// escritura: o se guarda entera o no se guarda.
function escribirPartida(ctx, t, sitio, campos, trozos) {
  const seguidas = ["actualizado", "guardado", "datos"].every(function (c, i) { return t.col[c] === t.col.avance + i + 1; });
  if (seguidas) ponerCola(ctx, t, sitio, "avance", [campos.avance, campos.actualizado, campos.guardado].concat(trozos));
  else {
    ponerCampos(ctx, t, sitio, { avance: campos.avance, actualizado: campos.actualizado, guardado: campos.guardado });
    ponerCola(ctx, t, sitio, "datos", trozos);
  }
}
function guardarPartidas(ctx, quien, t, items, salida) {
  const c = columnasDe(ctx, t, ["usuario", "juego", "hueco", "guardado"]);
  const sitio = Object.create(null), espera = Object.create(null), porBorrar = [];
  let cuantas = 0, todasDentro = true;
  for (let r = 0; r < c.usuario.length; r++) {
    if (texto(c.usuario[r]) !== quien.usuario || texto(c.juego[r]) !== quien.juego) continue;
    const hueco = texto(c.hueco[r]), x = { fila: r + 1, guardado: texto(c.guardado[r]) };
    if (hueco.indexOf(HUECO_EN_ESPERA) === 0) (espera[hueco.slice(HUECO_EN_ESPERA.length)] = espera[hueco.slice(HUECO_EN_ESPERA.length)] || []).push(x);
    else { cuantas++; if (!sitio[hueco]) sitio[hueco] = x; }
  }
  items.forEach(function (r) {
    const d = r.d, trozos = trozosDe(d.escrito), s = sitio[d.hueco], esperando = espera[d.hueco] = espera[d.hueco] || [];
    const campos = { aula: quien.aula, usuario: quien.usuario, juego: quien.juego, hueco: d.hueco, avance: d.avance, actualizado: instanteVisible(ctx, quien), guardado: r.id };
    // Una partida que entra se lleva por delante las que esperaban y en las que dice apoyarse: ya están dentro de ella.
    function absorber() { esperando.forEach(function (x) { if (d.sobre.indexOf(x.guardado) >= 0 && porBorrar.indexOf(x.fila) < 0) porBorrar.push(x.fila); }); }
    if (!s) {
      if (cuantas >= TOPES.huecos) { rechazar(ctx, quien, salida, r.id, "partida", "demasiadas"); todasDentro = false; return; }
      campos.datos = trozos[0];
      sitio[d.hueco] = { fila: anadirFilas(ctx, t, [campos], [trozos.slice(1)]), guardado: r.id };
      cuantas++;
      absorber();
      salida.recibidos++;
      return;
    }
    if (s.guardado === r.id) { salida.recibidos++; return; }           // es un reenvío: ya estaba
    if (d.sobre.indexOf(s.guardado) >= 0) {                           // continúa lo que había
      escribirPartida(ctx, t, s.fila, campos, trozos);
      s.guardado = r.id;
      absorber();
      salida.recibidos++;
      return;
    }
    // Otro dispositivo guardó por su cuenta. Con pase se devuelve la partida de la hoja, para juntarlas ya.
    if (quien.conPase) {
      todasDentro = false;
      const actual = partidaParaViajar(t, filaDe(ctx, t, s.fila));
      actual.id = r.id;
      salida.conflictos.push(actual);
      return;
    }
    // Con resguardo no se lee nada de la hoja ni se le devuelve nada al dispositivo: la partida se guarda en espera.
    if (esperando.some(function (x) { return x.guardado === r.id; })) { salida.recibidos++; return; }   // reenvío de una que ya espera
    const suya = esperando.filter(function (x) { return d.sobre.indexOf(x.guardado) >= 0 && porBorrar.indexOf(x.fila) < 0; })[0];
    if (suya) {                                                       // el mismo dispositivo continúa la que ya esperaba
      escribirPartida(ctx, t, suya.fila, campos, trozos);
      suya.guardado = r.id;
      salida.recibidos++;
      return;
    }
    if (esperando.length >= LIMITES.enEspera) {                       // demasiadas esperando: esta se queda en su dispositivo, como antes
      todasDentro = false;
      salida.aplazados.push({ id: r.id, tipo: "partida", motivo: "conflicto", mensaje: MOTIVOS.conflicto });
      return;
    }
    campos.hueco = HUECO_EN_ESPERA + d.hueco;
    campos.datos = trozos[0];
    esperando.push({ fila: anadirFilas(ctx, t, [campos], [trozos.slice(1)]), guardado: r.id });
    salida.recibidos++;
  });
  if (porBorrar.length) borrarFilasDe(ctx, t, porBorrar);
  return todasDentro;
}

/* ── Destrezas ──────────────────────────────────────────────────
   Sin «mas», la fila se sustituye entera: el juego manda sus totales y vale lo último que llega (solo con el
   alumno delante: con resguardo no se admite). Con «mas», los aciertos y los intentos SE SUMAN a los que hay en la
   hoja: así lo que un alumno practica en casa y lo que practica en clase no se pisan, lleguen en el orden que lleguen.
   La columna «sumados» recuerda los identificadores de los añadidos ya contados, cada uno con su día («k3m9x2@261129»),
   para que un reenvío no cuente dos veces. Se recuerdan siempre los últimos 150 y, por encima de esos, todos los de
   las últimas cinco semanas: lo que dura un resguardo. Con esos días se cuentan también los «dias» de práctica: los
   cuenta la hoja, no el reloj de cada dispositivo. */
function diaCorto(dia) { return dia.slice(2, 4) + dia.slice(5, 7) + dia.slice(8, 10); }
function leerSumados(celda) {
  return texto(celda).split(" ").filter(Boolean).map(function (x) { const p = x.split("@"); return { id: p[0], dia: p[1] || "" }; });
}
function escribirSumados(lista, limite, hoy) {
  let l = lista;
  // Por encima de los que se recuerdan siempre, se olvidan los más antiguos que ya tengan más de cinco semanas.
  while (l.length > LIMITES.sumados && (l[0].dia || hoy) < limite) l = l.slice(1);
  return l.slice(-LIMITES.sumadosMaximo).map(function (x) { return x.id + "@" + (x.dia || hoy); }).join(" ");
}
function guardarDestrezas(ctx, quien, t, items, salida) {
  const mias = lasMias(ctx, t, quien, ["destreza"]);
  const nuevas = [], sitioNueva = Object.create(null), enHoja = Object.create(null), sitios = [];
  items.forEach(function (r) { const s = mias.sitio[r.d.destreza]; if (s && sitios.indexOf(s) < 0) sitios.push(s); });
  filasDe(ctx, t, sitios).forEach(function (f) { enHoja[f._fila] = f; });   // todas las filas que hacen falta, en pocas lecturas
  const limite = diaCorto(diaDe(ctx.ahora - LIMITES.diasDeRepetidos * 86400000)), hoyCorto = diaCorto(ctx.hoy);
  items.forEach(function (r) {
    const d = r.d, sitio = mias.sitio[d.destreza];
    const antes = sitio ? enHoja[sitio] : d.destreza in sitioNueva ? nuevas[sitioNueva[d.destreza]] : null;
    const campos = {
      aula: quien.aula, usuario: quien.usuario, curso: quien.curso, juego: quien.juego, area: d.area, destreza: d.destreza, nombre: d.nombre,
      nivel: d.nivel, estado: d.estado, aciertos: d.aciertos, intentos: d.intentos, actualizado: instanteVisible(ctx, quien),
    };
    const ultimoDia = antes ? texto(antes.ultimo_dia).slice(0, 10) : "", recordados = antes ? leerSumados(antes.sumados) : [];
    // ¿Es un día de práctica que la hoja no tenía contado?
    let diaNuevo = !antes || (ultimoDia !== d.dia && !recordados.some(function (x) { return x.dia === diaCorto(d.dia); }));
    if (d.mas) {
      let aciertos = antes ? numero(antes.aciertos) || 0 : 0, intentos = antes ? numero(antes.intentos) || 0 : 0, algoNuevo = false;
      d.mas.forEach(function (x) {
        if (recordados.some(function (y) { return y.id === x.id; })) return;   // este añadido ya estaba contado: es un reenvío
        aciertos += x.aciertos; intentos += x.intentos; algoNuevo = true;
        recordados.push({ id: x.id, dia: diaCorto(d.dia) });
      });
      if (!algoNuevo && antes) diaNuevo = false;   // un reenvío entero no es un día más
      campos.aciertos = Math.min(LIMITES.contador, aciertos);
      campos.intentos = Math.min(LIMITES.contador, Math.max(intentos, campos.aciertos));
      campos.sumados = escribirSumados(recordados, limite, hoyCorto);
      // Si el estado lo había calculado la biblioteca con la regla por defecto, se recalcula con los totales de la hoja.
      if (d.auto) { campos.estado = estadoPorDefecto(campos.aciertos, campos.intentos); campos.nivel = NIVEL_POR_DEFECTO[campos.estado]; }
    } else if (antes && !(d.dia > ultimoDia)) diaNuevo = false;   // un total que llega tarde, o repetido, no es un día más
    campos.dias = Math.min(400, (antes ? numero(antes.dias) || 0 : 0) + (diaNuevo ? 1 : 0));
    campos.ultimo_dia = ultimoDia > d.dia ? ultimoDia : d.dia;   // el último día no retrocede
    if (sitio) { ponerCampos(ctx, t, sitio, campos); Object.assign(enHoja[sitio], campos); }
    else if (d.destreza in sitioNueva) nuevas[sitioNueva[d.destreza]] = Object.assign({}, antes, campos);
    else if (mias.cuantas + nuevas.length >= TOPES.destrezas) { rechazar(ctx, quien, salida, r.id, "destreza", "demasiadas"); return; }
    else { sitioNueva[d.destreza] = nuevas.length; nuevas.push(campos); }
    salida.recibidos++;
  });
  anadirFilas(ctx, t, nuevas);
}

/* ── Notas: una nota recibida no cambia; solo el sello (y la propuesta, que se sustituye por otra más nueva) ── */
function guardarNotas(ctx, quien, t, items, salida, resumen) {
  const mias = lasMias(ctx, t, quien, ["id", "codigo"]);
  const nuevas = [], enEsteEnvio = Object.create(null);
  // Las filas del «Resumen» de este alumno y juego que el maestro ya ha marcado como pasadas a Séneca (columna «copiada»).
  let copiadas = null;
  function yaCopiada(d) {
    if (!resumen) return false;
    if (!copiadas) {
      copiadas = Object.create(null);
      const c = columnasDe(ctx, resumen, ["usuario", "codigo", "trimestre", "juego", "copiada"]);
      for (let r = 0; r < c.usuario.length; r++) {
        if (texto(c.usuario[r]) === quien.usuario && texto(c.juego[r]) === quien.juego && texto(c.copiada[r])) copiadas[texto(c.codigo[r]) + "|" + texto(c.trimestre[r])] = true;
      }
    }
    return !!copiadas[d.codigo + "|" + d.trimestre];
  }
  items.forEach(function (r) {
    const d = r.d, k = r.id + "|" + d.codigo, sitio = mias.sitio[k];
    const donde = d.antes ? "antes" : quien.donde;
    if (d.clase === "propuesta" && d.trimestre !== quien.trimestres[0] && yaCopiada(d)) { rechazar(ctx, quien, salida, r.id, "nota", "copiada"); return; }
    if (sitio) {
      const fila = filaDe(ctx, t, sitio), cambios = {};
      if (d.clase === "propuesta") {
        // La fila se sustituye solo por una propuesta igual de nueva o más: la que quedó sin subir en otro ordenador
        // y llega una semana tarde no pisa a la de hoy. Se da por recibida y no se escribe.
        if (d.dia >= texto(fila.fecha).slice(0, 10)) {
          cambios.fecha = d.dia; cambios.nota = d.nota; cambios.calificacion = d.calificacion; cambios.titulo = d.titulo;
          cambios.donde = donde; cambios.recibido = instanteVisible(ctx, quien);
        }
      } else {
        if (numero(fila.aciertos) !== d.aciertos || numero(fila.intentos) !== d.intentos) {
          cambios.cambios = (numero(fila.cambios) || 0) + 1;
          avisar(ctx, { tipo: "cambio", aula: quien.aula, usuario: quien.usuario, juego: quien.juego, detalle: "Una nota ya recibida ha vuelto con otros aciertos. Se conserva la primera" });
        }
        if (d.sello !== "" && numero(fila.sello) !== d.sello) cambios.sello = d.sello;
      }
      if (Object.keys(cambios).length) ponerCampos(ctx, t, sitio, cambios);
      salida.recibidos++;
      return;
    }
    if (k in enEsteEnvio) {
      // Dos propuestas del mismo criterio y trimestre en un envío: vale la más nueva.
      const otra = nuevas[enEsteEnvio[k]];
      if (d.clase === "propuesta" && otra && d.dia >= otra.fecha) { otra.fecha = d.dia; otra.nota = d.nota; otra.calificacion = d.calificacion; otra.titulo = d.titulo; }
      salida.recibidos++;
      return;
    }
    if (mias.hoy + nuevas.length >= TOPES.notasDia) { aplazarPorTope(ctx, quien, salida, r, TOPES.notasDia, "notas"); return; }
    enEsteEnvio[k] = nuevas.length;
    nuevas.push({
      fecha: d.dia, aula: quien.aula, usuario: quien.usuario, curso: quien.curso, juego: quien.juego, area: d.area, codigo: d.codigo, criterio: d.criterio,
      nota: d.nota, calificacion: d.calificacion, aciertos: d.aciertos, intentos: d.intentos, tipo: d.clase, titulo: d.titulo, donde: donde,
      en_pareja: "no", sello: d.sello, cambios: 0, id: r.id, recibido: instanteVisible(ctx, quien),
    });
    salida.recibidos++;
  });
  anadirFilas(ctx, t, nuevas);
}

/* ── Sesiones: dentro de una fila los contadores solo crecen ──── */
function guardarSesiones(ctx, quien, t, items, salida) {
  const mias = lasMias(ctx, t, quien, ["id"]);
  const nuevas = [], sitioNueva = Object.create(null);
  const conNumeros = quien.donde === "aula" || quien.deCasa === "todo";   // de casa, lo normal es guardar solo el día
  const contadores = ["minutos", "actividades", "respuestas", "aciertos"];
  items.forEach(function (r) {
    const d = r.d, sitio = mias.sitio[r.id];
    if (sitio) {
      if (conNumeros) {
        const fila = filaDe(ctx, t, sitio), cambios = {};
        contadores.forEach(function (c) { if (d[c] > (numero(fila[c]) || 0)) cambios[c] = d[c]; });
        if (Object.keys(cambios).length) ponerCampos(ctx, t, sitio, cambios);
      }
      salida.recibidos++;
      return;
    }
    if (r.id in sitioNueva) {
      if (conNumeros) contadores.forEach(function (c) { const f = nuevas[sitioNueva[r.id]]; if (d[c] > f[c]) f[c] = d[c]; });
      salida.recibidos++;
      return;
    }
    if (mias.hoy + nuevas.length >= TOPES.sesionesDia) { aplazarPorTope(ctx, quien, salida, r, TOPES.sesionesDia, "sesiones"); return; }
    sitioNueva[r.id] = nuevas.length;
    nuevas.push({
      fecha: d.dia, aula: quien.aula, usuario: quien.usuario, curso: quien.curso, juego: quien.juego, donde: quien.donde,
      minutos: conNumeros ? d.minutos : "", actividades: conNumeros ? d.actividades : "", respuestas: conNumeros ? d.respuestas : "",
      aciertos: conNumeros ? d.aciertos : "", en_pareja: "no", id: r.id, recibido: instanteVisible(ctx, quien),
    });
    salida.recibidos++;
  });
  anadirFilas(ctx, t, nuevas);
}

/* ── Evidencias: solo se añaden ───────────────────────────────── */
function guardarEvidencias(ctx, quien, t, items, salida) {
  // Es la pestaña grande. Los repetidos se buscan por FECHA, no por número de filas: en todo lo recibido en las
  // últimas semanas (lo que dura el resguardo, y un día más), entren por medio las filas que entren de otros.
  // Y si alguna de las que llegan trae una fecha de fuera de ese plazo (se quedó pendiente más de cinco semanas, o
  // el reloj del dispositivo estaba mal), se busca en la pestaña entera: una evidencia no se escribe dos veces.
  const limite = diaDe(ctx.ahora - LIMITES.diasDeRepetidos * 86400000), entera = items.some(function (r) { return r.fechaCambiada; });
  const fin = columnasDe(ctx, t, ["id", "recibido"]);
  let desde = entera ? 1 : fin.recibido.length + 1;
  if (!entera) for (let r = 0; r < fin.recibido.length; r++) { if (texto(fin.recibido[r]).slice(0, 10) >= limite) { desde = r + 1; break; } }
  const mias = lasMias(ctx, t, quien, ["id"], desde, { id: fin.id.slice(desde - 1), recibido: fin.recibido.slice(desde - 1) });
  const nuevas = [], enEsteEnvio = Object.create(null);
  items.forEach(function (r) {
    const d = r.d;
    if (mias.sitio[r.id] || enEsteEnvio[r.id]) { salida.recibidos++; return; }
    if (mias.hoy + nuevas.length >= TOPES.evidenciasDia) { aplazarPorTope(ctx, quien, salida, r, TOPES.evidenciasDia, "evidencias"); return; }
    enEsteEnvio[r.id] = true;
    nuevas.push({
      fecha: d.dia, aula: quien.aula, usuario: quien.usuario, curso: quien.curso, juego: quien.juego, lugar: d.lugar, actividad: d.actividad,
      evento: d.evento, datos: d.datos, id: r.id, recibido: instanteVisible(ctx, quien),
    });
    salida.recibidos++;
  });
  anadirFilas(ctx, t, nuevas);
}

/* ───────── nucleo/maestro.js ───────── */
// Lo que hace el maestro desde el menú «Cuaderno» de la hoja (diseño, apartado 1.2). Nada de esto se puede pedir
// por la puerta pública: no hay ninguna acción del protocolo que llegue aquí.
// Cada función recibe el entorno (almacén, caja de secretos, memoria rápida, cerrojo, reloj y azar) y devuelve
// datos; enseñarlos (cuadros, tarjetas) es cosa del adaptador.


function conTurno(ctx, tarea) {
  let resultado;
  if (!conEscritura(ctx, DURACION.esperaEscribir, function () { resultado = tarea(); })) throw fallo("ocupado");
  return resultado;
}
function todas(t) { const out = []; for (let i = 1; i <= t.filas; i++) out.push(i); return out; }
function indicesDonde(columna, prueba) { const out = []; columna.forEach(function (v, i) { if (prueba(texto(v))) out.push(i + 1); }); return out; }

/* ── La fecha de fin de curso ─────────────────────────────────── */
// Lee la fecha que escribe el maestro («2027-09-30» o «30/09/2027») y la comprueba. Ese día el programa empieza a
// recordarle al maestro que toca cerrar el curso y borrar el libro. Los dispositivos NO borran nada por la fecha:
// solo borran lo suyo cuando el maestro cierra el curso (o cuando la puerta lleva una semana sin existir pasada la
// fecha). No se admite una fecha que ya ha pasado ni una a más de catorce meses, y nunca se cambia por otra en silencio.
function leerFinDeCurso(escrito, hoy) {
  const dia = diaDeCelda(escrito);
  if (!dia) throw new Error("No entiendo esa fecha. Escríbela como 30/09/2027 o como 2027-09-30.");
  if (dia <= hoy) throw new Error("Esa fecha (" + dia + ") ya ha pasado. La fecha de fin de curso es el día en que toca cerrar y borrar este curso: tiene que ser un día que todavía no ha llegado.");
  if (dia > sumarDias(hoy, 430)) throw new Error("Esa fecha (" + dia + ") queda a más de catorce meses. Un libro vale para un curso: comprueba el año.");
  return dia;
}
// El 30 de septiembre que cierra el curso escolar en el que cae un día.
function finDeCursoPorDefecto(hoy) {
  return (Number(hoy.slice(0, 4)) + (hoy.slice(5, 7) >= "09" ? 1 : 0)) + "-09-30";
}
// «Cambiar la fecha de fin de curso». Los dispositivos la aprenden la próxima vez que hablan con la puerta.
// Una fecha a menos de un mes es casi siempre un error al teclear (el año, o el mes): se pide confirmación.
function cambiarFin(entorno, datos) {
  const ctx = nuevoContexto(entorno), d = datos || {};
  ajustesDe(ctx);
  const fin = leerFinDeCurso(d.fin, ctx.hoy);
  if (fin < sumarDias(ctx.hoy, 30) && !d.confirmada) {
    const err = new Error("Esa fecha (" + fin + ") queda a menos de un mes. Ese día el programa empezará a recordarte que toca cerrar el curso y borrar el libro. ¿Es de verdad esa?");
    err.pideConfirmacion = true;
    throw err;
  }
  entorno.caja.escribir("fin", fin);
  return { fin: fin };
}

/* ── Las fechas de los trimestres ─────────────────────────────── */
// «El primer trimestre acaba el…» y «El segundo acaba el…», de una clase. Deciden a qué trimestre va cada nota,
// así que se comprueban: que se entienden, que la primera es anterior a la segunda y que las dos caen dentro del
// curso (después de crear la clase, o como mucho un año antes de hoy, y antes del fin de curso).
function leerTrimestres(datos, hoy, fin) {
  const d = datos || {}, t1 = diaDeCelda(d.t1), t2 = diaDeCelda(d.t2);
  if (!texto(d.t1) || !texto(d.t2)) throw new Error("Faltan las dos fechas: el día en que acaba el primer trimestre y el día en que acaba el segundo.");
  if (!t1) throw new Error("No entiendo la fecha del primer trimestre («" + texto(d.t1).slice(0, 30) + "»). Escríbela como 22/12/2026.");
  if (!t2) throw new Error("No entiendo la fecha del segundo trimestre («" + texto(d.t2).slice(0, 30) + "»). Escríbela como 19/03/2027.");
  if (!(t1 < t2)) throw new Error("El primer trimestre (" + t1 + ") tiene que acabar antes que el segundo (" + t2 + "). ¿Están cambiadas de sitio?");
  if (fin && !(t2 < fin)) throw new Error("El segundo trimestre (" + t2 + ") tiene que acabar antes del fin de curso (" + fin + "). Comprueba el año.");
  if (t1 < sumarDias(hoy, -330) || t2 < sumarDias(hoy, -330)) throw new Error("Esas fechas son de hace casi un año o más. Un libro vale para un curso: comprueba el año.");
  return { t1: t1, t2: t2 };
}
function ponerTrimestres(entorno, datos) {
  const ctx = nuevoContexto(entorno), d = datos || {}, aula = String(d.aula);
  const fechas = leerTrimestres(d, ctx.hoy, entorno.caja.leer("fin") || "");
  return conTurno(ctx, function () {
    claseDelLibro(ctx, aula);
    const clases = abrirTabla(ctx, "Clases"), fila = indicesDonde(columnaDe(ctx, clases, "aula"), function (a) { return a === aula; })[0];
    ponerCampos(ctx, clases, fila, { t1_hasta: fechas.t1, t2_hasta: fechas.t2 });
    olvidar(ctx, "clases");
    entorno.caja.escribir("epoca", String(ctx.ahora));
    return { aula: aula, t1: fechas.t1, t2: fechas.t2 };
  });
}

/* ── Preparar ─────────────────────────────────────────────────── */
// Crea las pestañas que falten con sus cabeceras, completa las columnas que una versión nueva traiga de más y,
// solo la primera vez, genera los secretos del libro. Nunca vuelve a generar un secreto que ya existe.
function preparar(entorno, opciones) {
  const ctx = nuevoContexto(entorno), op = opciones || {};
  const caja = entorno.caja, almacen = entorno.almacen;
  const haySecretos = !!caja.leer("ingrediente");
  const fin = op.fin !== undefined && op.fin !== "" && op.fin !== null ? leerFinDeCurso(op.fin, ctx.hoy) : "";
  // Huellas sin ingrediente secreto: el libro es una copia de otro, y ninguna contraseña valdría.
  if (!haySecretos && !op.aceptarCopia && almacen.existe("Accesos") && almacen.tamano("Accesos").filas > 1) {
    return { copia: true, creadas: [], secretos: false, mensaje: "Este libro es una copia: hay que generar contraseñas nuevas." };
  }
  return conTurno(ctx, function () {
    const creadas = [];
    Object.keys(PESTANAS).forEach(function (nombre) {
      const def = PESTANAS[nombre];
      if (!almacen.existe(nombre)) {
        almacen.crear(nombre, def.programa.concat(def.maestro), { gris: !!def.gris });
        creadas.push(nombre);
      } else {
        // Una pestaña con ese nombre pero vacía del todo: se le pone la cabecera.
        if (almacen.tamano(nombre).filas === 0) almacen.escribir(nombre, 1, 1, [def.programa.concat(def.maestro)]);
        const t = abrirTabla(ctx, nombre);
        // Una columna del maestro que ya no esté se vuelve a poner al final.
        def.maestro.forEach(function (c) {
          if (!t.col[c]) { almacen.escribir(nombre, 1, almacen.tamano(nombre).columnas + 1, [[c]]); }
        });
      }
      recordarEsquema(ctx, nombre);
    });
    if (!haySecretos) {
      caja.escribir("ingrediente", secretoNuevo(entorno.azar, 43));
      caja.escribir("firma", secretoNuevo(entorno.azar, 43));
      caja.escribir("credencial", secretoNuevo(entorno.azar, 32));
      caja.escribir("libro", "b-" + textoAlAzar(entorno.azar, 8, "abcdefghjkmnpqrstuvwxyz23456789"));
      caja.escribir("ritmo", String(RITMO_POR_DEFECTO));
    }
    if (fin) caja.escribir("fin", fin);
    else if (!caja.leer("fin")) caja.escribir("fin", finDeCursoPorDefecto(ctx.hoy));   // por defecto, el 30 de septiembre que cierra este curso
    olvidar(ctx, "clases");
    return { copia: false, creadas: creadas, secretos: !haySecretos, libro: caja.leer("libro"), fin: caja.leer("fin") };
  });
}

// Lo que el menú enseña del libro. No devuelve ningún secreto.
function estadoDelLibro(entorno) {
  const caja = entorno.caja, hoy = diaDe(entorno.reloj());
  const fin = caja.leer("fin") || "";
  return {
    preparado: !!caja.leer("ingrediente"), cerrado: caja.leer("cerrado") === "si", libro: caja.leer("libro") || "", fin: fin,
    ritmo: Number(caja.leer("ritmo")) || RITMO_POR_DEFECTO,
    pasadoDeFecha: !!fin && hoy > fin,   // si en octubre el libro sigue existiendo, el menú lo recuerda
  };
}

/* ── Clases, usuarios y contraseñas ───────────────────────────── */
function usuariosUsados(ctx) {
  const usados = {};
  columnaDe(ctx, abrirTabla(ctx, "Alumnos"), "usuario").forEach(function (u) { usados[texto(u)] = true; });
  return usados;
}
// Dentro de una clase no se repite el animal mientras queden animales libres: con dos «Medusa» en la lista,
// un niño de ocho años entra en el usuario de su compañero. «animalesDeLaClase» se va llenando.
function usuarioNuevo(azar, usados, animalesDeLaClase) {
  const libres = ANIMALES.filter(function (a) { return !animalesDeLaClase[a]; });
  const dondeElegir = libres.length ? libres : ANIMALES;
  for (let k = 0; k < 2000; k++) {
    const animal = dondeElegir[enteroAlAzar(azar, dondeElegir.length)], u = animal + "-" + (10 + enteroAlAzar(azar, 90));
    if (!usados[u]) { usados[u] = true; animalesDeLaClase[animal] = true; return u; }
  }
  throw new Error("No quedan usuarios libres en este libro.");
}
function porUsuario(a, b) { return a.usuario < b.usuario ? -1 : a.usuario > b.usuario ? 1 : 0; }
// Una palabra corta y dos cifras: 50.000 combinaciones. La genera el programa; el niño no la elige.
function claveNueva(azar) {
  const cifras = enteroAlAzar(azar, 100);
  return PALABRAS[enteroAlAzar(azar, PALABRAS.length)] + (cifras < 10 ? "0" : "") + cifras;
}

// Crea usuarios en una clase. Las filas de «Alumnos», las de «Accesos» y las tarjetas van en tres órdenes al azar
// distintos, y el número de tarjeta no se guarda en ningún sitio.
// Por eso las tarjetas solo se numeran («numeradas») al crear la clase: es la única vez que «la tarjeta 1 es para
// el número 1 de lista» puede ser verdad. Las de alumnos añadidos después van sin número y por orden de usuario.
// «personas» (al dar de alta desde la lista de clase): [{ iniciales, lista }] de los primeros usuarios que se crean,
// en el orden de la lista. Entonces cada uno lleva sus iniciales y su número de lista en «Alumnos», y las tarjetas
// van por ese orden (la tarjeta 1 es la del número 1 de lista, de verdad); las de reserva, detrás y sin nada.
function crearUsuarios(ctx, clase, cuantos, usuarioDePantalla, personas) {
  const azar = ctx.e.azar, ingrediente = ajustesDe(ctx).ingrediente, deLista = personas || [];
  const usados = usuariosUsados(ctx), nuevos = [], animales = {}, numeradas = !!usuarioDePantalla;
  Object.keys(usados).forEach(function (u) { if (clase.yaEstan && clase.yaEstan[u]) animales[u.split("-")[0]] = true; });
  for (let i = 0; i < cuantos; i++) {
    const nuevo = { usuario: usuarioNuevo(azar, usados, animales), clave: claveNueva(azar), estado: "activo", figura: 1 + enteroAlAzar(azar, 24), iniciales: "", lista: "" };
    if (deLista[i]) { nuevo.iniciales = deLista[i].iniciales; nuevo.lista = deLista[i].lista; }
    nuevos.push(nuevo);
  }
  const pantalla = usuarioDePantalla ? { usuario: usuarioDePantalla, clave: claveNueva(azar), estado: "pantalla", figura: 0, iniciales: "", lista: "" } : null;
  const todos = pantalla ? nuevos.concat([pantalla]) : nuevos;
  // Con la columna de las iniciales o la del número de lista que falte (un libro de antes): solo se escriben si hay algo que poner.
  const conLista = deLista.length > 0;
  anadirFilas(ctx, abrirTabla(ctx, "Alumnos"), barajar(azar, nuevos).concat(pantalla ? [pantalla] : []).map(function (u) {
    const fila = { usuario: u.usuario, aula: clase.aula, curso: clase.curso, estado: u.estado, figura: u.figura, alta: ctx.hoy, desbloquear: false };
    if (conLista) { fila.iniciales = u.iniciales; fila.lista = u.lista; }
    return fila;
  }));
  anadirFilas(ctx, abrirTabla(ctx, "Accesos"), barajar(azar, todos).map(function (u) {
    return { usuario: u.usuario, huella: huellaNueva(azar, ingrediente, u.clave), cambiada: ctx.hoy, cerrado: "", bloqueos: "" };
  }));
  olvidar(ctx, "lista:" + clase.aula);
  const orden = conLista ? nuevos.slice() : numeradas ? barajar(azar, nuevos) : nuevos.slice().sort(porUsuario);
  return {
    aula: clase.aula, curso: clase.curso, numeradas: numeradas,
    tarjetas: orden.map(function (u, i) {
      const t = { tarjeta: numeradas ? i + 1 : 0, usuario: u.usuario, clave: u.clave };
      if (conLista) { t.iniciales = u.iniciales; t.lista = u.lista; }
      return t;
    }),
    pantalla: pantalla ? { usuario: pantalla.usuario, clave: pantalla.clave } : null,
  };
}

// Las iniciales que llegan al dar de alta desde la lista de clase: una por alumno, en el orden de la lista.
// null si no vienen. Si alguna no vale, no se crea nada (y el mensaje no repite lo tecleado).
function inicialesDeLaLista(iniciales) {
  if (iniciales === undefined || iniciales === null) return null;
  if (!Array.isArray(iniciales)) throw new Error("La lista de la clase no se entiende: tienen que ser las iniciales de cada alumno, una por línea.");
  if (!iniciales.length) throw new Error("La lista de la clase está vacía.");
  if (iniciales.length > 40) throw new Error("La lista tiene " + iniciales.length + " alumnos. Una clase tiene entre 1 y 40.");
  return iniciales.map(function (x, i) {
    const limpias = inicialesLimpias(x);
    if (!limpias) throw new Error("La línea " + (i + 1) + " de la lista no son unas iniciales: solo letras, puntos y espacios, hasta 12 (por ejemplo, A.G.M.). No he creado nada.");
    return limpias;
  });
}
// Si además del número de alumnos llega la lista, los dos tienen que decir lo mismo.
function cuantosConLista(dicho, lista, nombre) {
  if (dicho === undefined || dicho === null || dicho === "" || Number(dicho) === lista.length) return lista.length;
  throw new Error("La lista de la clase tiene " + lista.length + " alumnos y en «" + nombre + "» pone " + String(dicho).slice(0, 6) + ". No he creado nada: quita ese número o corrígelo.");
}

// Lo que conviene preguntar antes de crear una clase: frases para el maestro. Vacío si no hay nada raro.
function avisosDeClaseNueva(entorno, datos) {
  const ctx = nuevoContexto(entorno), d = datos || {}, avisos = [];
  const grupo = grupoLimpio(d.grupo), curso = String(d.curso);
  if (!grupo) return avisos;
  const iguales = clasesDe(ctx, true).filter(function (c) { return c.estado === "abierta" && c.aula.split("-")[0] === grupo; });
  if (iguales.length) {
    avisos.push("Ya existe la clase " + grupo + " (código " + iguales[0].aula + "). Si has perdido las tarjetas, no hace falta otra clase: usa «Tarjetas nuevas para toda la clase». ¿Quieres de verdad otra " + grupo + "?");
  }
  if (/^[1-6]/.test(grupo) && /^[1-6]$/.test(curso) && grupo.charAt(0) !== curso) {
    avisos.push("El grupo " + grupo + " empieza por " + grupo.charAt(0) + " y has elegido el curso " + curso + ".º. El curso decide qué criterios de evaluación se usan. ¿Es de verdad de " + curso + ".º?");
  }
  return avisos;
}
function grupoLimpio(grupo) { return String(grupo || "").toUpperCase().normalize("NFD").replace(/[^A-Z0-9]/g, "").slice(0, 8); }

// «Nueva clase»: grupo («5B»), curso (1 a 6) y cuántos alumnos. Un aula es siempre un grupo-clase entero.
function nuevaClase(entorno, datos) {
  const ctx = nuevoContexto(entorno);
  const grupo = grupoLimpio(datos.grupo);
  const deLaLista = inicialesDeLaLista(datos.iniciales);
  const curso = String(datos.curso), reserva = datos.reserva === undefined ? 2 : Number(datos.reserva);
  const cuantos = deLaLista ? cuantosConLista(datos.alumnos, deLaLista, "¿Cuántos alumnos?") : Number(datos.alumnos);
  if (!grupo) throw new Error("El grupo tiene que tener letras o cifras, como 5B.");
  if (!/^[1-6]$/.test(curso)) throw new Error("El curso tiene que ser un número del 1 al 6.");
  if (!(cuantos >= 1 && cuantos <= 40 && Math.floor(cuantos) === cuantos) || !(reserva >= 0 && reserva <= 5)) throw new Error("Una clase tiene entre 1 y 40 alumnos.");
  // Una clase repetida o un grupo que no casa con el curso se crean solo si el maestro lo ha confirmado.
  if (!datos.confirmada) {
    const avisos = avisosDeClaseNueva(entorno, datos);
    if (avisos.length) throw new Error(avisos.join(" "));
  }
  return conTurno(ctx, function () {
    // La cola al azar hace que el código de la clase sea muy difícil de adivinar probando: ocho letras de un
    // alfabeto de 31 son unos 850.000 millones de colas. Nadie la teclea: va dentro del enlace.
    const aula = grupo + "-" + textoAlAzar(entorno.azar, COLA_DE_AULA, "abcdefghjkmnpqrstuvwxyz23456789");
    // «alumnos» es cuántos alumnos dijo el maestro (sin las tarjetas de reserva): así la página no cuenta las de reserva como alumnos.
    anadirFilas(ctx, abrirTabla(ctx, "Clases"), [{ aula: aula, curso: curso, estado: "abierta", t1_hasta: "", t2_hasta: "", de_casa: "progreso", propuestas: "", creada: ctx.hoy, alumnos: cuantos }]);
    olvidar(ctx, "clases");
    const usados = usuariosUsados(ctx);
    let pantalla = "pantalla-" + grupo.toLowerCase();
    while (usados[pantalla]) pantalla = "pantalla-" + grupo.toLowerCase().slice(0, 7) + enteroAlAzar(entorno.azar, 10);
    const personas = deLaLista ? deLaLista.map(function (iniciales, i) { return { iniciales: iniciales, lista: i + 1 }; }) : null;
    const r = crearUsuarios(ctx, { aula: aula, curso: curso }, cuantos + reserva, pantalla, personas);
    r.grupo = grupo;
    if (personas) r.conLista = true;
    return r;
  });
}

function claseDelLibro(ctx, aula) {
  const c = clasesDe(ctx, true).filter(function (x) { return x.aula === aula; })[0];
  if (!c) throw new Error("No hay ninguna clase con ese código en la pestaña Clases.");
  return c;
}

// «Añadir alumnos» a una clase. Con «iniciales» (la lista de los que llegan, en orden), cada uno lleva sus iniciales
// y su número de lista, que sigue desde el mayor que ya haya en la clase, o desde «desde» si se dice. En una clase
// que ya tiene alumnos y ninguno con número (se dio de alta sin la lista), «desde» hace falta: empezar en el 1 le
// daría al recién llegado el número del primero de la lista (y su fila en «Para Séneca»).
function anadirAlumnos(entorno, datos) {
  const ctx = nuevoContexto(entorno), deLaLista = inicialesDeLaLista(datos.iniciales);
  const cuantos = deLaLista ? cuantosConLista(datos.cuantos, deLaLista, "¿Cuántos alumnos añado?") : Number(datos.cuantos);
  if (!(cuantos >= 1 && cuantos <= 40 && Math.floor(cuantos) === cuantos)) throw new Error("Se pueden añadir entre 1 y 40 alumnos de una vez.");
  const dichoDesde = datos.desde === undefined || datos.desde === null || datos.desde === "" ? "" : listaLimpia(typeof datos.desde === "number" ? datos.desde : String(datos.desde));
  if (deLaLista && dichoDesde === null) throw new Error("El número de lista del primero que llega no vale: tiene que ser un número entero del " + LISTA.menor + " al " + LISTA.mayor + ". No he creado nada.");
  return conTurno(ctx, function () {
    const clase = claseDelLibro(ctx, String(datos.aula)), alumnos = abrirTabla(ctx, "Alumnos"), yaEstan = {}, numeros = {};
    const c = columnasDe(ctx, alumnos, ["usuario", "aula", "lista", "estado"]);
    let mayor = 0, otros = 0;
    c.usuario.forEach(function (u, i) {
      if (texto(c.aula[i]) !== clase.aula) return;
      yaEstan[texto(u)] = true;
      if (texto(c.estado[i]) !== "pantalla") otros++;
      const n = listaLimpia(c.lista[i]);
      if (n) numeros[n] = true;
      if (n && n > mayor) mayor = n;
    });
    let desde = mayor + 1;
    if (deLaLista && dichoDesde) desde = dichoDesde;
    else if (deLaLista && !mayor && otros) {
      throw new Error("Esta clase se dio de alta sin la lista: ningún alumno tiene número de lista. Di qué número de lista tiene el primero que llega (el de su lista de clase), o añádelos sin la lista. No he creado nada.");
    }
    if (deLaLista && desde + deLaLista.length - 1 > LISTA.mayor) throw new Error("Con " + deLaLista.length + " alumnos más desde el " + desde + ", el número de lista pasaría de " + LISTA.mayor + ". No he creado nada.");
    if (deLaLista) {
      for (let k = 0; k < deLaLista.length; k++) {
        if (numeros[desde + k]) throw new Error("El número de lista " + (desde + k) + " ya lo tiene otro alumno de la clase. No he creado nada.");
      }
    }
    const personas = deLaLista ? deLaLista.map(function (iniciales, i) { return { iniciales: iniciales, lista: desde + i }; }) : null;
    const r = crearUsuarios(ctx, { aula: clase.aula, curso: clase.curso, yaEstan: yaEstan }, cuantos, "", personas);
    if (personas) r.conLista = true;
    // La clase tiene ahora más alumnos (si se sabía cuántos tenía).
    if (clase.alumnos) {
      const clases = abrirTabla(ctx, "Clases"), fila = indicesDonde(columnaDe(ctx, clases, "aula"), function (a) { return a === clase.aula; })[0];
      if (fila && clases.col.alumnos) { ponerCampos(ctx, clases, fila, { alumnos: clase.alumnos + cuantos }); olvidar(ctx, "clases"); }
    }
    r.grupo = clase.aula.split("-")[0];
    r.anadidos = true;
    return r;
  });
}

// Da contraseñas nuevas a los usuarios que se digan. Anula al instante sus permisos (cambia la marca de su huella).
function clavesNuevas(ctx, usuarios) {
  const ingrediente = ajustesDe(ctx).ingrediente, accesos = abrirTabla(ctx, "Accesos");
  const enHoja = columnaDe(ctx, accesos, "usuario").map(texto), out = [];
  usuarios.forEach(function (u) {
    const clave = claveNueva(ctx.e.azar), campos = { usuario: u, huella: huellaNueva(ctx.e.azar, ingrediente, clave), cambiada: ctx.hoy, cerrado: "", bloqueos: "" };
    const i = enHoja.indexOf(u);
    if (i >= 0) ponerCampos(ctx, accesos, i + 1, campos); else anadirFilas(ctx, accesos, [campos]);
    olvidarUsuario(ctx, u);
    out.push({ usuario: u, clave: clave });
  });
  return out;
}

function nuevaClave(entorno, datos) {
  const ctx = nuevoContexto(entorno), usuario = texto(datos.usuario);
  return conTurno(ctx, function () {
    if (!usuariosUsados(ctx)[usuario] || !FORMA_USUARIO.test(usuario)) throw new Error("Ese usuario no está en la pestaña Alumnos.");
    return clavesNuevas(ctx, [usuario])[0];
  });
}

// «Volver a generar las tarjetas de esta clase»: contraseñas nuevas para todos los que no estén de baja.
// LOS USUARIOS NO CAMBIAN, solo las contraseñas. Y como el número de tarjeta no está guardado en el libro, las
// tarjetas nuevas no se numeran: salen por orden de usuario y se reparten mirando la llave, por usuario.
function regenerarTarjetas(entorno, datos) {
  const ctx = nuevoContexto(entorno);
  return conTurno(ctx, function () {
    const clase = claseDelLibro(ctx, String(datos.aula)), alumnos = abrirTabla(ctx, "Alumnos");
    const filas = filasDe(ctx, alumnos, indicesDonde(columnaDe(ctx, alumnos, "aula"), function (a) { return a === clase.aula; }))
      .filter(function (f) { return texto(f.estado).toLowerCase() !== "baja"; });
    const deAlumno = filas.filter(function (f) { return texto(f.estado).toLowerCase() !== "pantalla"; }).map(function (f) { return texto(f.usuario); });
    const dePantalla = filas.filter(function (f) { return texto(f.estado).toLowerCase() === "pantalla"; }).map(function (f) { return texto(f.usuario); });
    const claves = clavesNuevas(ctx, deAlumno.slice().sort()), pantalla = clavesNuevas(ctx, dePantalla.slice(0, 1))[0] || null;
    return {
      aula: clase.aula, curso: clase.curso, grupo: clase.aula.split("-")[0], numeradas: false, soloClaves: true,
      tarjetas: claves.map(function (c) { return { tarjeta: 0, usuario: c.usuario, clave: c.clave }; }), pantalla: pantalla,
    };
  });
}

/* ── Las iniciales ──────────────────────────────────────────────
   Decisión de Pablo del 30-11-2026: junto a cada usuario inventado, las iniciales del alumno («A.G.M.»), para que el
   maestro controle más rápido. Van en la columna «iniciales» de «Alumnos» y las copia el resumen a «Resumen» y a
   «Para Séneca». SOLO PARA EL MAESTRO: ninguna acción de la puerta las lee ni las devuelve, ni entran en «Avisos».
   Lo que pasa con ellas en cada orden:
     - «Tarjetas nuevas para toda la clase» y «Dar una contraseña nueva»: se quedan (el alumno es el mismo).
     - «Borrar a este alumno»: se van con su fila de «Alumnos», de «Resumen» y de «Para Séneca».
     - «Quitar esta clase»: si se borra entera, se van con sus usuarios; si se archiva, se quedan, como sus notas.
     - «Cerrar el curso»: se quedan hasta que se borra el libro entero (siete pasos), como todo lo demás.
     - «Copia de lo de este alumno»: van en la copia. Es lo que se da a una familia que pide ver los datos de su hijo,
       y las iniciales son un dato suyo que está en el libro: esconderlas sería no darle todo (documento 04).
   «lista» es [{ usuario, iniciales, lista }], uno o muchos, todos de la clase «aula». Unas iniciales vacías las
   borran. «lista» (el número de lista, opcional) corrige el número de lista de ese alumno: un entero del 1 al 99, o
   vacío para quitarlo. Si un elemento trae «lista» y no trae «iniciales», sus iniciales no se tocan.
   O se ponen todas o ninguna. Los mensajes de error no repiten nunca las iniciales tecleadas. */
function ponerIniciales(entorno, datos) {
  const ctx = nuevoContexto(entorno), d = datos || {}, aula = String(d.aula || "");
  const lista = Array.isArray(d.lista) ? d.lista : [];
  if (!lista.length) throw new Error("No hay ningún usuario con sus iniciales.");
  if (lista.length > 60) throw new Error("De una vez se pueden poner las iniciales de 60 usuarios como mucho.");
  const pedidas = {}, numeros = {}, orden = [];
  lista.forEach(function (x, i) {
    const usuario = texto(x && x.usuario);
    if (!FORMA_USUARIO.test(usuario)) throw new Error("La línea " + (i + 1) + " no trae un usuario que se entienda (como ardilla-87).");
    const conNumero = Object.prototype.hasOwnProperty.call(x, "lista"), conIniciales = !conNumero || Object.prototype.hasOwnProperty.call(x, "iniciales");
    if (conIniciales) {
      const iniciales = inicialesLimpias(x.iniciales);
      if (iniciales === null) throw new Error("Las iniciales de " + usuario + " no valen: solo letras, puntos y espacios, hasta 12 caracteres (por ejemplo, A.G.M.).");
      if (usuario in pedidas && pedidas[usuario] !== iniciales) throw new Error(usuario + " sale dos veces, con iniciales distintas. Déjalo una sola vez.");
      pedidas[usuario] = iniciales;
    }
    if (conNumero) {
      const n = listaLimpia(x.lista);
      if (n === null) throw new Error("El número de lista de " + usuario + " no vale: tiene que ser un número entero del " + LISTA.menor + " al " + LISTA.mayor + ".");
      if (usuario in numeros && numeros[usuario] !== n) throw new Error(usuario + " sale dos veces, con números de lista distintos. Déjalo una sola vez.");
      numeros[usuario] = n;
    }
    if (orden.indexOf(usuario) < 0) orden.push(usuario);
  });
  return conTurno(ctx, function () {
    claseDelLibro(ctx, aula);
    // En un libro de antes, abrir «Alumnos» con el turno cogido le pone las columnas «iniciales» y «lista» al lado de «usuario».
    const alumnos = abrirTabla(ctx, "Alumnos"), c = columnasDe(ctx, alumnos, ["usuario", "aula", "estado", "iniciales", "lista"]), sitio = {};
    c.usuario.forEach(function (u, i) { if (texto(c.aula[i]) === aula && !(texto(u) in sitio)) sitio[texto(u)] = i; });
    const fuera = orden.filter(function (u) { return !(u in sitio); });
    if (fuera.length) throw new Error((fuera.length === 1 ? "Este usuario no es" : "Estos usuarios no son") + " de la clase " + aula.split("-")[0] + " (" + aula + "): " + fuera.join(", ") + ". No he cambiado nada.");
    const esPantalla = function (u) { return texto(c.estado[sitio[u]]).toLowerCase() === "pantalla"; };
    const pantalla = orden.filter(function (u) { return esPantalla(u) && ((u in pedidas && pedidas[u] !== "") || (u in numeros && numeros[u] !== "")); });
    if (pantalla.length) throw new Error(pantalla[0] + " es el usuario de la pantalla de la clase: no lleva iniciales ni número de lista. No he cambiado nada.");
    // Dos alumnos de la clase con el mismo número de lista, tal como quedaría: no se guarda nada.
    const quedaria = {};
    c.usuario.forEach(function (u, i) {
      const usuario = texto(u);
      if (texto(c.aula[i]) !== aula || sitio[usuario] !== i) return;
      const n = usuario in numeros ? numeros[usuario] : listaLimpia(c.lista[i]);
      if (n) (quedaria[n] = quedaria[n] || []).push(usuario);
    });
    Object.keys(numeros).forEach(function (u) {
      const n = numeros[u];
      if (n && quedaria[n].length > 1) throw new Error("El número de lista " + n + " lo tendrían " + quedaria[n].slice().sort().join(" y ") + ". Cada alumno de la clase tiene el suyo. No he cambiado nada.");
    });
    const cambianIniciales = orden.filter(function (u) { return u in pedidas && texto(c.iniciales[sitio[u]]) !== pedidas[u]; });
    const cambianNumero = orden.filter(function (u) { return u in numeros && texto(c.lista[sitio[u]]) !== String(numeros[u]); });
    escribirPorTramos(ctx, alumnos, "iniciales", cambianIniciales.map(function (u) { return [sitio[u], pedidas[u]]; }));
    escribirPorTramos(ctx, alumnos, "lista", cambianNumero.map(function (u) { return [sitio[u], numeros[u]]; }));
    const cambian = orden.filter(function (u) { return cambianIniciales.indexOf(u) >= 0 || cambianNumero.indexOf(u) >= 0; });
    return {
      aula: aula, cambiadas: cambian.length, iguales: orden.length - cambian.length,
      puestas: cambianIniciales.filter(function (u) { return pedidas[u] !== ""; }).length,
      borradas: cambianIniciales.filter(function (u) { return pedidas[u] === ""; }).length,
      numeros: cambianNumero.length,
      usuarios: cambian.slice().sort(),
    };
  });
}
// Escribe unos valores en una columna, fila a fila («cambios» es [[índice desde 0, valor]]). Las filas de una clase
// suelen estar seguidas: se escriben de una vez las que lo están.
function escribirPorTramos(ctx, t, campo, cambios) {
  const filas = cambios.map(function (x) { return x[0]; }).sort(function (a, b) { return a - b; }), valor = {};
  cambios.forEach(function (x) { valor[x[0]] = x[1]; });
  let k = 0;
  while (k < filas.length) {
    let fin = k;
    while (fin + 1 < filas.length && filas[fin + 1] === filas[fin] + 1) fin++;
    ponerColumna(ctx, t, campo, filas[k] + 1, filas.slice(k, fin + 1).map(function (i) { return valor[i]; }));
    k = fin + 1;
  }
}

/* ── Desbloquear ──────────────────────────────────────────────── */
function desbloquearA(ctx, quienes) {
  const accesos = abrirTabla(ctx, "Accesos"), alumnos = abrirTabla(ctx, "Alumnos");
  const cerrados = columnaDe(ctx, accesos, "cerrado"), bloqueos = columnaDe(ctx, accesos, "bloqueos");
  columnaDe(ctx, accesos, "usuario").forEach(function (u, i) {
    if (quienes[texto(u)] && (texto(cerrados[i]) || texto(bloqueos[i]))) ponerCampos(ctx, accesos, i + 1, { cerrado: "", bloqueos: "" });
  });
  if (alumnos.col.desbloquear) {
    const casillas = columnaDe(ctx, alumnos, "desbloquear");
    columnaDe(ctx, alumnos, "usuario").forEach(function (u, i) {
      if (quienes[texto(u)] && esSi(casillas[i])) ponerCampos(ctx, alumnos, i + 1, { desbloquear: false });
    });
  }
  Object.keys(quienes).forEach(function (u) { olvidarUsuario(ctx, u); });
  return Object.keys(quienes).length;
}
function desbloquear(entorno, datos) {
  const ctx = nuevoContexto(entorno), quienes = {};
  quienes[texto(datos.usuario)] = true;
  return conTurno(ctx, function () { return desbloquearA(ctx, quienes); });
}
function desbloquearClase(entorno, datos) {
  const ctx = nuevoContexto(entorno);
  return conTurno(ctx, function () {
    const alumnos = abrirTabla(ctx, "Alumnos"), aulas = columnaDe(ctx, alumnos, "aula"), quienes = {};
    columnaDe(ctx, alumnos, "usuario").forEach(function (u, i) { if (texto(aulas[i]) === String(datos.aula)) quienes[texto(u)] = true; });
    return desbloquearA(ctx, quienes);
  });
}
// Atiende las casillas «desbloquear» que el maestro haya marcado en «Alumnos» (pensado para el móvil).
function atenderCasillas(entorno) {
  const ctx = nuevoContexto(entorno);
  if (!entorno.almacen.existe("Alumnos")) return 0;
  const alumnos = abrirTabla(ctx, "Alumnos");
  if (!alumnos.col.desbloquear) return 0;
  const casillas = columnaDe(ctx, alumnos, "desbloquear"), usuarios = columnaDe(ctx, alumnos, "usuario"), quienes = {};
  casillas.forEach(function (c, i) { if (esSi(c)) quienes[texto(usuarios[i])] = true; });
  if (!Object.keys(quienes).length) return 0;
  return conTurno(ctx, function () { return desbloquearA(ctx, quienes); });
}

// Da por viejo todo lo que el programa recordaba de «Alumnos» y «Clases» (dura cinco minutos en la memoria rápida).
// Lo llama el adaptador cuando el maestro edita a mano una de esas dos pestañas: así una baja o una clase cerrada
// escritas a mano valen al momento.
function olvidarRecuerdos(entorno) {
  entorno.caja.escribir("epoca", String(entorno.reloj()));
  return true;
}

/* ── Secretos y ajustes ───────────────────────────────────────── */
// «Cerrar todas las sesiones»: cambia la clave de firma; todos los pases y resguardos dejan de valer al instante.
function cerrarSesiones(entorno) {
  ajustesDe(nuevoContexto(entorno));
  entorno.caja.escribir("firma", secretoNuevo(entorno.azar, 43));
  return true;
}
// «Credencial de aula nueva»: hay que volver a abrir el enlace del aula en cada dispositivo.
function credencialNueva(entorno) {
  ajustesDe(nuevoContexto(entorno));
  entorno.caja.escribir("credencial", secretoNuevo(entorno.azar, 32));
  return true;
}
function cerrarCurso(entorno, datos) {
  ajustesDe(nuevoContexto(entorno));
  entorno.caja.escribir("cerrado", datos && datos.abrir ? "no" : "si");
  return true;
}
function ponerRitmo(entorno, datos) {
  const ritmo = Number(datos.ritmo);
  if (!(ritmo >= 30 && ritmo <= 3600) || Math.floor(ritmo) !== ritmo) throw new Error("El ritmo son los segundos entre dos envíos: un número entre 30 y 3600.");
  entorno.caja.escribir("ritmo", String(ritmo));
  return ritmo;
}

// Los dos enlaces de una clase para un juego. La conexión va detrás de la almohadilla, que el navegador no manda
// a los servidores de GitHub. El enlace del aula lleva la credencial: no se le da a nadie.
function enlacesDeClase(entorno, datos) {
  const ctx = nuevoContexto(entorno), credencial = ajustesDe(ctx).credencial;
  const aula = String(datos.aula), puerta = String(datos.puerta || ""), juego = String(datos.juego || "").split("#")[0];
  if (!FORMA_AULA.test(aula)) throw new Error("Ese código de clase no tiene la forma esperada.");
  // La puerta empieza por https. Solo la del servidor de pruebas, que vive en este mismo ordenador, puede ir sin la «s».
  const deEsteOrdenador = /^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?\//.test(puerta);
  if (!puerta) throw new Error("Falta la dirección de la puerta (la que termina en /exec).");
  if (!/^https:\/\/\S+$/.test(puerta) && !deEsteOrdenador) throw new Error("La dirección de la puerta («" + puerta.slice(0, 60) + "») no vale: tiene que empezar por https://.");
  if (!juego) throw new Error("Falta la dirección del juego (la página que abren los alumnos).");
  if (!/^https?:\/\/\S+$/.test(juego)) throw new Error("La dirección del juego («" + juego.slice(0, 60) + "») no vale: tiene que empezar por https://.");
  const comun = juego + "#cuaderno=3&puerta=" + encodeURIComponent(puerta) + "&aula=" + encodeURIComponent(aula);
  const sinCola = puerta.replace(/\/(exec|dev)$/, "");
  return { delAula: comun + "&credencial=" + encodeURIComponent(credencial), paraFamilias: comun, finalDeLaPuerta: sinCola.slice(-3) };
}

/* ── Quitar una clase ───────────────────────────────────────────
   Para la clase que sobra (por ejemplo, una creada dos veces). Si nadie ha jugado en ella, se borra entera:
   su fila de «Clases» y sus usuarios. Si alguien ha jugado, no se borra nada: se archiva (estado «cerrada»), deja
   de admitir entradas y envíos, y sus notas se quedan en el libro. «abrir» la vuelve a abrir. */
function quitarClase(entorno, datos) {
  const ctx = nuevoContexto(entorno), d = datos || {}, aula = String(d.aula);
  return conTurno(ctx, function () {
    claseDelLibro(ctx, aula);
    const clases = abrirTabla(ctx, "Clases"), fila = indicesDonde(columnaDe(ctx, clases, "aula"), function (a) { return a === aula; })[0];
    function terminar(resultado) { olvidar(ctx, "clases"); olvidar(ctx, "lista:" + aula); entorno.caja.escribir("epoca", String(ctx.ahora)); return resultado; }
    if (d.abrir) { ponerCampos(ctx, clases, fila, { estado: "abierta" }); return terminar({ aula: aula, abierta: true, borrada: false, archivada: false }); }
    const conFilas = ["Notas", "Destrezas", "Sesiones", "Evidencias", "Partidas"].filter(function (nombre) {
      const t = abrirTabla(ctx, nombre);
      return columnaDe(ctx, t, "aula").some(function (a) { return texto(a) === aula; });
    });
    if (conFilas.length) {
      ponerCampos(ctx, clases, fila, { estado: "cerrada" });
      return terminar({ aula: aula, borrada: false, archivada: true, conFilas: conFilas });
    }
    const alumnos = abrirTabla(ctx, "Alumnos"), deLaClase = {};
    const filasDeAlumnos = indicesDonde(columnaDe(ctx, alumnos, "aula"), function (a) { return a === aula; });
    filasDe(ctx, alumnos, filasDeAlumnos).forEach(function (f) { deLaClase[texto(f.usuario)] = true; });
    const accesos = abrirTabla(ctx, "Accesos");
    borrarFilasDe(ctx, accesos, indicesDonde(columnaDe(ctx, accesos, "usuario"), function (u) { return !!deLaClase[u]; }));
    borrarFilasDe(ctx, alumnos, filasDeAlumnos);
    borrarFilasDe(ctx, clases, [fila]);
    Object.keys(deLaClase).forEach(function (u) { olvidarUsuario(ctx, u); });
    return terminar({ aula: aula, borrada: true, archivada: false, usuarios: Object.keys(deLaClase).length });
  });
}

/* ── Lo de un alumno: copia y borrado ─────────────────────────── */
function filasDeUsuario(ctx, nombre, usuario) {
  const t = abrirTabla(ctx, nombre);
  let indices = indicesDonde(columnaDe(ctx, t, "usuario"), function (u) { return u === usuario; });
  if (nombre === "Partidas") {
    // También las partidas de pareja que otros guardan con su usuario.
    indices = indices.concat(indicesDonde(columnaDe(ctx, t, "hueco"), function (h) { return h === "con-" + usuario; }).filter(function (i) { return indices.indexOf(i) < 0; }));
  }
  return { t: t, indices: indices };
}
const PESTANAS_CON_USUARIO = ["Alumnos", "Accesos", "Notas", "Destrezas", "Sesiones", "Evidencias", "Partidas", "Resumen", "Avisos"];

// «Copia de lo de este alumno»: una pestaña nueva con todas sus filas (de «Accesos», solo el día de su contraseña).
function copiaDeAlumno(entorno, datos) {
  const ctx = nuevoContexto(entorno), usuario = texto(datos.usuario);
  if (!FORMA_USUARIO.test(usuario)) throw new Error("Ese usuario no tiene la forma esperada.");
  return conTurno(ctx, function () {
    const matriz = [];
    let total = 0;
    PESTANAS_CON_USUARIO.forEach(function (nombre) {
      const r = filasDeUsuario(ctx, nombre, usuario);
      if (!r.indices.length) return;
      const cabecera = Object.keys(r.t.col).sort(function (a, b) { return r.t.col[a] - r.t.col[b]; }).filter(function (c) { return !(nombre === "Accesos" && c === "huella"); });
      matriz.push([nombre]);
      matriz.push(cabecera);
      filasDe(ctx, r.t, r.indices).forEach(function (f) {
        const fila = cabecera.map(function (c) { return f[c]; });
        if (nombre === "Partidas") f._cruda.slice(r.t.col.datos).forEach(function (x) { fila.push(x); });
        matriz.push(fila);
        total++;
      });
      matriz.push([]);
    });
    let nombreNuevo = "Copia " + usuario;
    for (let n = 2; entorno.almacen.existe(nombreNuevo); n++) nombreNuevo = "Copia " + usuario + " (" + n + ")";
    entorno.almacen.crear(nombreNuevo, ["Copia de lo de " + usuario, ctx.hoy], {});
    const ancho = matriz.reduce(function (a, f) { return Math.max(a, f.length); }, 1);
    matriz.forEach(function (f) { while (f.length < ancho) f.push(""); });
    if (matriz.length) entorno.almacen.escribir(nombreNuevo, 3, 1, matriz);
    return { pestana: nombreNuevo, filas: total };
  });
}

// Al borrar a un alumno, la clase tiene uno menos (la columna «alumnos» de «Clases», la que dijo el maestro): si no,
// la página contaría una tarjeta de reserva sin estrenar que no existe. No se resta por la pantalla, ni por lo que
// parece una tarjeta de reserva: sin número de lista en una clase que sí los tiene, y sin nada jugado.
function quitarUnoDeLaCuenta(ctx, aula, fila, borradas) {
  if (!fila || texto(fila.estado) === "pantalla") return;
  const clases = abrirTabla(ctx, "Clases");
  if (!clases.col.alumnos) return;
  const sitio = indicesDonde(columnaDe(ctx, clases, "aula"), function (a) { return a === aula; })[0];
  if (!sitio) return;
  const dichos = Number(filasDe(ctx, clases, [sitio])[0].alumnos);
  if (!(dichos > 0)) return;
  const alumnos = abrirTabla(ctx, "Alumnos"), c = columnasDe(ctx, alumnos, ["aula", "lista"]);
  const claseConNumeros = c.aula.some(function (a, i) { return texto(a) === aula && !!listaLimpia(c.lista[i]); });
  const jugado = ["Sesiones", "Notas", "Destrezas", "Evidencias", "Partidas"].some(function (n) { return borradas[n] > 0; });
  if (claseConNumeros && !listaLimpia(fila.lista) && !jugado) return;
  ponerCampos(ctx, clases, sitio, { alumnos: dichos - 1 });
  olvidar(ctx, "clases");
}

// «Borrar a este alumno»: quita sus filas de todas las pestañas. Devuelve lo que queda por hacer a mano.
function borrarAlumno(entorno, datos) {
  const ctx = nuevoContexto(entorno), usuario = texto(datos.usuario);
  if (!FORMA_USUARIO.test(usuario)) throw new Error("Ese usuario no tiene la forma esperada.");
  return conTurno(ctx, function () {
    const borradas = {};
    let aula = "", alumnoBorrado = null;
    PESTANAS_CON_USUARIO.forEach(function (nombre) {
      const r = filasDeUsuario(ctx, nombre, usuario);
      if (nombre === "Alumnos" && r.indices.length) { alumnoBorrado = filasDe(ctx, r.t, [r.indices[0]])[0]; aula = texto(alumnoBorrado.aula); }
      borradas[nombre] = r.indices.length;
      borrarFilasDe(ctx, r.t, r.indices);
    });
    // También de «Para Séneca», que no es una pestaña de columnas fijas: ahí puede estar su número de lista.
    borradas[PARA_SENECA.nombre] = 0;
    if (entorno.almacen.existe(PARA_SENECA.nombre)) {
      const tam = entorno.almacen.tamano(PARA_SENECA.nombre);
      if (tam.filas > 1 && tam.columnas) {
        const m = entorno.almacen.leer(PARA_SENECA.nombre, 1, 1, tam.filas, tam.columnas), cu = m[0].map(texto).indexOf("usuario"), suyas = [];
        if (cu >= 0) m.forEach(function (f, i) { if (i && texto(f[cu]) === usuario) suyas.push(i + 1); });
        if (suyas.length) entorno.almacen.borrarFilas(PARA_SENECA.nombre, suyas);
        borradas[PARA_SENECA.nombre] = suyas.length;
      }
    }
    if (aula) quitarUnoDeLaCuenta(ctx, aula, alumnoBorrado, borradas);
    olvidarUsuario(ctx, usuario, aula);
    const pasos = [
      "Borra su fila de tu llave (la hoja del maestro en papel, o la hoja de cálculo tuya donde la tengas) y de tu copia de contraseñas.",
      "Borra cualquier descarga o copia que tengas con sus datos.",
      "Apunta la fecha de hoy como fecha del borrado.",
    ];
    if (entorno.almacen.existe("Copia " + usuario)) pasos.unshift("Borra a mano la pestaña «Copia " + usuario + "» de este libro.");
    return { borradas: borradas, pasos: pasos };
  });
}

/* ── Resumen ────────────────────────────────────────────────────
   Una fila por alumno, criterio, trimestre y juego. Se actualiza cada fila en su sitio: no se borra ni se
   reordena, para no descolocar lo que el maestro haya escrito a la derecha.

   La columna «nota» es la nota entera para Séneca: la media de las notas que cuentan, con los medios hacia arriba.
   Si un juego manda su propia nota ya calculada («del_juego»), esa nota solo se da por buena cuando tiene respaldo
   (el alumno tiene en ese trimestre alguna nota o alguna sesión de ese juego hecha en el aula) y no se separa tres
   puntos o más de la media de sus notas de ese criterio. Si no, «nota» se queda VACÍA y «origen» dice «revisar»:
   decide el maestro, escribiendo su nota en «nota_maestro». Una sola fila mandada por un alumno no elige su nota.

   Al final se rehace la pestaña «Para Séneca» y se apunta en «Avisos» lo que conviene mirar. */
const TEXTO_DE_FECHAS = {
  faltan: "Faltan las fechas de los trimestres de esta clase. El resumen no se calcula para ella. Se ponen en la página del maestro, en «Clases y tarjetas»",
  mal: "Una de las fechas de los trimestres de esta clase está escrita de una forma que no entiendo (tiene que ser como 22/12/2026). El resumen no se calcula para ella",
  orden: "Las fechas de los trimestres de esta clase están cambiadas de sitio: el primero tiene que acabar antes que el segundo. El resumen no se calcula para ella",
};
function actualizarResumen(entorno) {
  const ctx = nuevoContexto(entorno);
  return conTurno(ctx, function () {
    const clases = {};
    clasesDe(ctx, true).forEach(function (c) { clases[c.aula] = c; });
    const desde35 = diaDe(ctx.ahora - DURACION.diasAtras * 86400000), hace14 = diaDe(ctx.ahora - 14 * 86400000);

    // Las sesiones, lo primero: dicen qué días se jugó de verdad en el aula, y respaldan (o no) lo que mandan los juegos.
    const sesiones = abrirTabla(ctx, "Sesiones"), cs = columnasDe(ctx, sesiones, ["fecha", "aula", "usuario", "juego", "donde"]);
    const haySesion = {}, porClaseYDia = {}, respaldo = {};
    for (let r = 0; r < cs.fecha.length; r++) {
      const fecha = texto(cs.fecha[r]).slice(0, 10), aula = texto(cs.aula[r]), usuario = texto(cs.usuario[r]), juego = texto(cs.juego[r]), donde = texto(cs.donde[r]);
      haySesion[[fecha, aula, usuario, juego].join("|")] = true;
      if (donde === "aula") { const t = trimestreDe(clases[aula], fecha); if (t) respaldo[[usuario, juego, t].join("|")] = true; }
      if (fecha < hace14) continue;
      const kc = fecha + "|" + aula;
      if (!porClaseYDia[kc]) porClaseYDia[kc] = { total: 0, casa: 0 };
      porClaseYDia[kc].total++;
      if (donde === "casa") porClaseYDia[kc].casa++;
    }

    const notas = abrirTabla(ctx, "Notas"), filasNotas = filasDe(ctx, notas, todas(notas));
    const grupos = {}, orden = [], sinFechas = {}, notasPorDia = {}, atrasadas = {};
    let sinCriterio = 0;
    filasNotas.forEach(function (f) {
      const codigo = texto(f.codigo), usuario = texto(f.usuario), juego = texto(f.juego), aula = texto(f.aula);
      const tipo = texto(f.tipo), donde = texto(f.donde), fecha = texto(f.fecha).slice(0, 10), recibido = texto(f.recibido).slice(0, 10);
      if (donde === "aula" && tipo !== "propuesta" && fecha >= desde35) {
        const kd = [fecha, aula, usuario, juego].join("|");
        notasPorDia[kd] = (notasPorDia[kd] || 0) + 1;
      }
      // Una nota que llega con una fecha de varios días antes: normal si un ordenador tardó en subirla; si no, hay que mirarlo.
      if (tipo !== "propuesta" && usuario && fecha && recibido >= desde35 && fecha < sumarDias(recibido, -DURACION.diasDeAtraso)) {
        const ka = [recibido, aula, usuario, juego].join("|");
        if (!atrasadas[ka]) atrasadas[ka] = { n: 0, primera: fecha };
        atrasadas[ka].n++;
        if (fecha < atrasadas[ka].primera) atrasadas[ka].primera = fecha;
      }
      let trimestre = null;
      if (tipo === "propuesta") { const m = /-t([123])$/.exec(texto(f.id)); trimestre = m ? Number(m[1]) : null; }
      else trimestre = trimestreDe(clases[aula], fecha);
      if (usuario && trimestre && tipo !== "propuesta" && donde === "aula") respaldo[[usuario, juego, trimestre].join("|")] = true;
      if (!codigo && usuario) sinCriterio++;   // una nota sin criterio se guarda, pero no entra en el resumen
      if (!codigo || !usuario) return;
      if (!trimestre) { sinFechas[aula] = (clases[aula] && clases[aula].fechas) || "faltan"; return; }
      // «cuenta» vacía significa «lo que diga la regla»: cuenta lo hecho en el aula que no sea de tipo inicial.
      const cuenta = esSi(f.cuenta) ? true : esNo(f.cuenta) ? false : donde === "aula" && tipo !== "inicial";
      if (!cuenta) return;
      let valor = numero(f.nota_maestro);
      if (valor === "") valor = numero(f.nota);
      if (valor === "") return;
      valor = Math.min(10, Math.max(1, valor));
      const k = [usuario, codigo, trimestre, juego].join("|");
      if (!grupos[k]) {
        grupos[k] = { k: k, aula: aula, usuario: usuario, curso: texto(f.curso), area: texto(f.area), codigo: codigo, criterio: texto(f.criterio) || criterioCorto(codigo) || "", trimestre: trimestre, juego: juego, decimas: [], delJuego: "" };
        orden.push(k);
      }
      if (tipo === "propuesta") grupos[k].delJuego = notaEntera(valor); else grupos[k].decimas.push(Math.round(valor * 10));
    });

    // Las iniciales y el número de lista de cada usuario, de «Alumnos» (solo lo que tiene la forma de unas iniciales
    // o de un número de lista).
    const alumnosDelLibro = abrirTabla(ctx, "Alumnos"), ci = columnasDe(ctx, alumnosDelLibro, ["usuario", "iniciales", "lista"]), iniciales = {}, numerosDeLista = {};
    let inicialesRaras = 0, listasRaras = 0;
    ci.usuario.forEach(function (u, i) {
      const limpias = inicialesLimpias(texto(ci.iniciales[i])), n = listaLimpia(ci.lista[i]);
      if (limpias === null) inicialesRaras++;
      if (n === null) listasRaras++;
      if (texto(u)) { iniciales[texto(u)] = limpias || ""; if (n) numerosDeLista[texto(u)] = n; }
    });

    const resumen = abrirTabla(ctx, "Resumen"), filasResumen = filasDe(ctx, resumen, todas(resumen)), sitio = {};
    filasResumen.forEach(function (f) { sitio[[texto(f.usuario), texto(f.codigo), texto(f.trimestre), texto(f.juego)].join("|")] = f; });
    const calculados = ["n_notas", "media", "del_juego", "nota", "calificacion", "origen"];
    const nuevas = [], separadas = {}, solas = {}, copiadas = {};
    let cambiadas = 0, nCopiadas = 0;
    function apuntarCopiada(f, antes, ahora) {
      const kc = [texto(f.aula), texto(f.usuario), texto(f.juego)].join("|");
      if (!copiadas[kc]) copiadas[kc] = { aula: texto(f.aula), usuario: texto(f.usuario), juego: texto(f.juego), veces: 0, ejemplo: texto(f.codigo) + " (trimestre " + texto(f.trimestre) + "): era " + (antes === "" ? "nada" : antes) + " y ahora sale " + (ahora === "" ? "nada" : ahora) };
      copiadas[kc].veces++;
      nCopiadas++;
    }
    orden.forEach(function (k) {
      const g = grupos[k], n = g.decimas.length, suma = g.decimas.reduce(function (a, b) { return a + b; }, 0);
      const mediaDecimas = n ? Math.floor(suma / n + 0.5) : 0;
      let nota = "", origen = "";
      if (g.delJuego !== "") {
        const ks = [g.aula, g.usuario, g.juego].join("|"), media = n ? suma / n / 10 : 0;
        const sola = !respaldo[[g.usuario, g.juego, g.trimestre].join("|")], separada = !!n && Math.abs(g.delJuego - media) >= DIFERENCIA_DE_PROPUESTA;
        if (separada) {
          if (!separadas[ks]) separadas[ks] = { aula: g.aula, usuario: g.usuario, juego: g.juego, veces: 0, ejemplo: g.codigo + " (trimestre " + g.trimestre + "): el juego dice " + g.delJuego + " y la media de sus notas es " + String(Math.round(media * 10) / 10).replace(".", ",") };
          separadas[ks].veces++;
        } else if (sola) {
          if (!solas[ks]) solas[ks] = { aula: g.aula, usuario: g.usuario, juego: g.juego, veces: 0, ejemplo: g.codigo + " (trimestre " + g.trimestre + "): el juego dice " + g.delJuego };
          solas[ks].veces++;
        }
        if (sola || separada) origen = "revisar"; else { nota = g.delJuego; origen = "juego"; }
      } else if (n) { nota = Math.floor((mediaDecimas + 5) / 10); origen = "media"; }
      g.origen = origen; g.suma = suma;
      const campos = {
        n_notas: n || "", media: n ? mediaDecimas / 10 : "", del_juego: g.delJuego, nota: nota,
        calificacion: nota === "" ? "" : calificacionDe(nota), origen: origen,
      };
      const f = sitio[k];
      if (!f) {
        nuevas.push(Object.assign({ aula: g.aula, usuario: g.usuario, iniciales: iniciales[g.usuario] || "", curso: g.curso, area: g.area, codigo: g.codigo, criterio: g.criterio, trimestre: g.trimestre, juego: g.juego, actualizado: ctx.hoy }, campos));
        return;
      }
      f._visto = true;
      g.notaDelMaestro = numero(f.nota_maestro);
      if (calculados.some(function (c) { return texto(f[c]) !== texto(campos[c]); })) {
        // Una fila que el maestro ya había pasado a Séneca (columna «copiada») y ahora sale distinta: tiene que saberlo.
        if (texto(f.copiada) && (texto(f.nota) !== texto(campos.nota) || texto(f.del_juego) !== texto(campos.del_juego))) apuntarCopiada(f, texto(f.nota), texto(campos.nota));
        campos.actualizado = ctx.hoy;
        ponerCampos(ctx, resumen, f._fila, campos);
        cambiadas++;
      }
    });
    // Una fila que ya no tiene ninguna nota que cuente se queda en su sitio, pero vacía.
    filasResumen.forEach(function (f) {
      if (f._visto || !texto(f.usuario) || sinFechas[texto(f.aula)] || calculados.every(function (c) { return texto(f[c]) === ""; })) return;
      if (texto(f.copiada) && texto(f.nota) !== "") apuntarCopiada(f, texto(f.nota), "");
      ponerCampos(ctx, resumen, f._fila, { n_notas: "", media: "", del_juego: "", nota: "", calificacion: "", origen: "", actualizado: ctx.hoy });
      cambiadas++;
    });
    // Las iniciales de las filas que ya estaban, al día con «Alumnos» (no cuentan como fila cambiada: no son notas).
    if (resumen.col.iniciales) {
      filasResumen.forEach(function (f) {
        const ahora = iniciales[texto(f.usuario)] || "";
        if (texto(f.usuario) && texto(f.iniciales) !== ahora) ponerCampos(ctx, resumen, f._fila, { iniciales: ahora });
      });
    }
    anadirFilas(ctx, resumen, nuevas);

    const filasParaSeneca = rehacerParaSeneca(ctx, clases, orden.map(function (k) { return grupos[k]; }), iniciales, numerosDeLista);
    const limpiados = limpiarAccesos(ctx);

    // Lo que conviene mirar, en «Avisos» (se fija la cuenta: repetir el resumen no la hace crecer).
    Object.keys(separadas).forEach(function (ks) {
      const x = separadas[ks];
      avisar(ctx, { tipo: "propuesta", aula: x.aula, usuario: x.usuario, juego: x.juego, veces: x.veces, fijar: true,
        detalle: "La nota que propone el juego y la media de las notas se separan " + DIFERENCIA_DE_PROPUESTA + " puntos o más. No se da por buena: decide tú en «nota_maestro». " + x.ejemplo });
    });
    Object.keys(solas).forEach(function (ks) {
      const x = solas[ks];
      avisar(ctx, { tipo: "propuesta-sola", aula: x.aula, usuario: x.usuario, juego: x.juego, veces: x.veces, fijar: true,
        detalle: "El juego propone una nota en un trimestre en el que este alumno no tiene ninguna nota ni sesión de ese juego en el aula. No se da por buena: decide tú en «nota_maestro». " + x.ejemplo });
    });
    Object.keys(copiadas).forEach(function (kc) {
      const x = copiadas[kc];
      avisar(ctx, { tipo: "copiada", aula: x.aula, usuario: x.usuario, juego: x.juego, veces: x.veces,
        detalle: "Una nota que ya habías pasado a Séneca (columna «copiada» del Resumen) ha cambiado después. Mírala y corrígela en Séneca si hace falta. " + x.ejemplo });
    });
    Object.keys(atrasadas).forEach(function (ka) {
      const p = ka.split("|"), x = atrasadas[ka];
      avisar(ctx, { fecha: p[0], tipo: "atrasada", aula: p[1], usuario: p[2], juego: p[3], veces: x.n, fijar: true,
        detalle: "Notas que llegaron ese día con fecha de varios días antes (la más antigua, del " + x.primera + "). Es normal si un ordenador tardó en subirlas; si no, míralo" });
    });
    Object.keys(sinFechas).forEach(function (aula) {
      avisar(ctx, { tipo: "trimestres", aula: aula, fijar: true, detalle: TEXTO_DE_FECHAS[sinFechas[aula]] || TEXTO_DE_FECHAS.faltan });
    });
    Object.keys(notasPorDia).forEach(function (kd) {
      if (haySesion[kd]) return;
      const p = kd.split("|");
      avisar(ctx, { fecha: p[0], tipo: "sin-sesion", aula: p[1], usuario: p[2], juego: p[3], veces: notasPorDia[kd], fijar: true, detalle: "Notas sin ninguna sesión de ese día en ese juego" });
    });
    Object.keys(porClaseYDia).forEach(function (kc) {
      const p = kc.split("|"), c = porClaseYDia[kc], dia = diaDeLaSemana(p[0]);
      if (c.total < 5 || c.casa < c.total || dia === 0 || dia === 6) return;
      avisar(ctx, { fecha: p[0], tipo: "todo-casa", aula: p[1], veces: c.total, fijar: true,
        detalle: "Todas las sesiones de ese día llegaron como «casa». Si hubo clase, los dispositivos del aula están conectados con el enlace de familias" });
    });
    const r = {
      filas: orden.length, nuevas: nuevas.length, cambiadas: cambiadas, sinFechas: Object.keys(sinFechas), fechas: sinFechas, sinCriterio: sinCriterio,
      separadas: Object.keys(separadas).length, solas: Object.keys(solas).length, copiadas: nCopiadas, atrasadas: Object.keys(atrasadas).length,
      paraSeneca: filasParaSeneca, limpiados: limpiados, inicialesRaras: inicialesRaras, listasRaras: listasRaras,
    };
    r.mensaje = mensajeDelResumen(r);
    return r;
  });
}

// Lo que se le dice al maestro al terminar, igual en el menú de la hoja y en la página del maestro.
function mensajeDelResumen(r) {
  const cuantas = function (n, una, varias) { return n + " " + (n === 1 ? una : varias); };
  const partes = ["Resumen actualizado: " + cuantas(r.filas, "fila", "filas") + " (" + cuantas(r.nuevas, "nueva", "nuevas") + ", " + cuantas(r.cambiadas, "cambiada", "cambiadas") + "). La pestaña «Para Séneca» tiene " + cuantas(r.paraSeneca, "fila", "filas") + "."];
  if (r.copiadas) partes.push("OJO: " + (r.copiadas === 1 ? "1 nota que ya habías pasado a Séneca (columna «copiada») ha cambiado" : r.copiadas + " notas que ya habías pasado a Séneca (columna «copiada») han cambiado") + " después. Está en la pestaña Avisos: mírala y corrígela en Séneca si hace falta.");
  const revisar = r.separadas + r.solas;
  if (revisar) partes.push("Hay " + revisar + (revisar === 1 ? " aviso" : " avisos") + " en la pestaña Avisos sobre notas que propone un juego y que no se dan por buenas (se separan mucho de la media, o no hay nada jugado que las respalde). En «Resumen» su «origen» dice «revisar» y su «nota» está vacía: decide tú en «nota_maestro».");
  if (r.atrasadas) partes.push("Han llegado notas con fecha de varios días antes de su llegada (" + r.atrasadas + (r.atrasadas === 1 ? " aviso" : " avisos") + " en la pestaña Avisos). Es normal si un ordenador tardó en subirlas.");
  if (r.inicialesRaras) partes.push((r.inicialesRaras === 1 ? "Un alumno tiene" : r.inicialesRaras + " alumnos tienen") + " en la columna «iniciales» de «Alumnos» algo que no son unas iniciales (solo letras, puntos y espacios, hasta 12). En «Resumen» y «Para Séneca» salen vacías. Corrígelas en la página del maestro.");
  if (r.listasRaras) partes.push((r.listasRaras === 1 ? "Un alumno tiene" : r.listasRaras + " alumnos tienen") + " en la columna «lista» de «Alumnos» algo que no es un número de lista (un número entero del 1 al 99). En «Para Séneca» sale vacío. Corrígelo en la ficha del alumno, en la página del maestro.");
  if (r.sinCriterio) partes.push(r.sinCriterio + " notas de la pestaña Notas no entran en el resumen porque no tienen criterio (columna «codigo» vacía). Se quedan guardadas en «Notas».");
  if (r.sinFechas.length) {
    partes.push("No he podido calcular estas clases: " + r.sinFechas.map(function (aula) {
      return aula + " (" + (r.fechas[aula] === "mal" ? "una fecha de trimestre no se entiende" : r.fechas[aula] === "orden" ? "las fechas de los trimestres están cambiadas de sitio" : "faltan las fechas de los trimestres") + ")";
    }).join(", ") + ". Se ponen en la página del maestro, en «Clases y tarjetas».");
  }
  return partes.join("\n\n");
}

/* ── «Para Séneca» ──────────────────────────────────────────────
   La tabla para pasar notas: una fila por alumno y trimestre, una columna por criterio, y en cada casilla la nota
   entera de ese criterio juntando TODOS los juegos (la media de todas las notas que cuentan; la nota de un juego
   dada por buena, o la «nota_maestro» de una fila del Resumen, sustituye a las notas de ese juego con su mismo peso).
   Si alguna fila del Resumen de esa casilla está en «revisar» y sin «nota_maestro», la casilla dice «revisar».

   El programa la rehace entera cada vez. Detrás del usuario van sus iniciales, si el maestro las ha puesto en «Alumnos».
   El número de lista (decisión de Pablo del 30-11-2026): en cuanto algún alumno tiene el suyo en la columna «lista» de
   «Alumnos» (lo pone el alta desde la lista de clase), sale solo, en una columna «lista» la primera, y las filas de
   cada clase y trimestre van por número de lista (los que no lo tienen, detrás, por usuario). Si ninguno lo tiene,
   la pestaña es como antes: sin esa columna y por orden alfabético de usuario, igual que el índice de la hoja del
   maestro en papel. Si el maestro había añadido él a mano una columna «lista» aquí, se conserva lo que escribió para
   quien no tenga número en «Alumnos». */
function rehacerParaSeneca(ctx, clases, grupos, iniciales, numerosDeLista) {
  const almacen = ctx.e.almacen, nombre = PARA_SENECA.nombre;
  // Si el maestro ha añadido él la columna «lista», lo que tenga escrito en ella. Si la columna la puso el programa
  // (lo recuerda la caja: «listaEnSeneca»), lo que hay ahí lo escribió él mismo desde «Alumnos» y no vale como escrito
  // a mano: si no, un número quitado o corregido en «Alumnos» seguiría saliendo para siempre.
  const listas = {}, delPrograma = ctx.e.caja.leer("listaEnSeneca") === "programa";
  let antes = { filas: 0, columnas: 0 }, conLista = false, habiaColumna = false;
  if (almacen.existe(nombre)) {
    antes = almacen.tamano(nombre);
    if (antes.filas >= 1 && antes.columnas) {
      const m = almacen.leer(nombre, 1, 1, antes.filas, antes.columnas), cab = m[0].map(texto);
      const cl = cab.indexOf(PARA_SENECA.delMaestro), ca = cab.indexOf("aula"), cu = cab.indexOf("usuario");
      habiaColumna = cl >= 0;
      conLista = habiaColumna && !delPrograma;
      if (conLista && ca >= 0 && cu >= 0) m.slice(1).forEach(function (f) { const k = texto(f[ca]) + "|" + texto(f[cu]); if (texto(f[cl]) !== "" && !(k in listas)) listas[k] = f[cl]; });
    }
  }
  // Casillas: aula | trimestre | usuario → código → { suma (en décimas), peso, revisar }
  const casillas = {}, codigos = {}, trimestresDeAula = {};
  grupos.forEach(function (g) {
    const kf = [g.aula, g.trimestre, g.usuario].join("|");
    const c = (casillas[kf] = casillas[kf] || {})[g.codigo] = (casillas[kf] || {})[g.codigo] || { suma: 0, peso: 0, revisar: false };
    const n = g.decimas.length, delMaestro = g.notaDelMaestro === undefined ? "" : g.notaDelMaestro;
    if (delMaestro !== "") { const p = Math.max(1, n); c.suma += Math.min(10, Math.max(1, delMaestro)) * 10 * p; c.peso += p; }
    else if (g.origen === "juego") { const p = Math.max(1, n); c.suma += g.delJuego * 10 * p; c.peso += p; }
    else if (g.origen === "media") { c.suma += g.suma; c.peso += n; }
    else if (g.origen === "revisar") c.revisar = true;
    codigos[g.codigo] = true;
    (trimestresDeAula[g.aula] = trimestresDeAula[g.aula] || {})[g.trimestre] = true;
  });
  // Los alumnos de cada clase con notas: todos los que pueden entrar (sin la pantalla), tengan nota o no.
  const alumnos = abrirTabla(ctx, "Alumnos"), ca = columnasDe(ctx, alumnos, ["usuario", "aula", "estado"]), deAula = {};
  ca.usuario.forEach(function (u, i) {
    const usuario = texto(u), aula = texto(ca.aula[i]), estado = texto(ca.estado[i]).toLowerCase();
    if (!usuario || !trimestresDeAula[aula] || estado === "baja" || estado === "pantalla") return;
    (deAula[aula] = deAula[aula] || {})[usuario] = true;
  });
  Object.keys(casillas).forEach(function (kf) { const p = kf.split("|"); (deAula[p[0]] = deAula[p[0]] || {})[p[2]] = true; });
  const columnas = Object.keys(codigos).sort(), filas = [];
  Object.keys(trimestresDeAula).sort().forEach(function (aula) {
    Object.keys(trimestresDeAula[aula]).sort().forEach(function (trimestre) {
      Object.keys(deAula[aula] || {}).forEach(function (usuario) {
        // El de «Alumnos» manda; si no hay, lo que el maestro escribiera a mano aquí.
        const delLibro = (numerosDeLista || {})[usuario] || "", aMano = aula + "|" + usuario in listas ? listas[aula + "|" + usuario] : "";
        const lista = delLibro !== "" ? delLibro : aMano, c = casillas[[aula, trimestre, usuario].join("|")] || {};
        if (delLibro !== "") conLista = true;
        filas.push({ aula: aula, trimestre: Number(trimestre), usuario: usuario, lista: lista, orden: numero(lista) === "" ? Infinity : numero(lista),
          celdas: columnas.map(function (cod) {
            const x = c[cod];
            if (!x) return "";
            if (x.revisar) return "revisar";
            return x.peso ? Math.min(10, Math.max(1, Math.floor((Math.floor(x.suma / x.peso + 0.5) + 5) / 10))) : "";
          }) });
      });
    });
  });
  filas.sort(function (a, b) {
    return a.aula !== b.aula ? (a.aula < b.aula ? -1 : 1) : a.trimestre !== b.trimestre ? a.trimestre - b.trimestre
      : a.orden !== b.orden ? (a.orden < b.orden ? -1 : 1) : a.usuario < b.usuario ? -1 : a.usuario > b.usuario ? 1 : 0;
  });
  // La columna la pone ahora el programa (no estaba, o era suya): lo recuerda para la próxima vez.
  if (conLista && !habiaColumna && !delPrograma) ctx.e.caja.escribir("listaEnSeneca", "programa");
  // Si ya no la pone (nadie tiene número en «Alumnos»), la columna desaparece y lo olvida.
  else if (!conLista && delPrograma) ctx.e.caja.escribir("listaEnSeneca", "");
  const fijas = conLista ? [PARA_SENECA.delMaestro].concat(PARA_SENECA.fijas) : PARA_SENECA.fijas;
  const cabecera = fijas.concat(columnas);
  const matriz = [cabecera].concat(filas.map(function (f) { return (conLista ? [f.lista] : []).concat([f.aula.split("-")[0], f.aula, f.trimestre, f.usuario, (iniciales || {})[f.usuario] || ""], f.celdas); }));
  if (!almacen.existe(nombre)) almacen.crear(nombre, cabecera, {});
  // Se escribe encima de todo lo que había: lo que sobre de antes (filas o columnas) queda en blanco.
  const alto = Math.max(matriz.length, antes.filas), ancho = Math.max(cabecera.length, antes.columnas);
  while (matriz.length < alto) matriz.push([]);
  matriz.forEach(function (f) { while (f.length < ancho) f.push(""); });
  almacen.escribir(nombre, 1, 1, matriz);
  return filas.length;
}

// Quita de «Accesos» lo que quedara escrito de días pasados (bloqueos y cierres): ya no dice nada.
function limpiarAccesos(ctx) {
  const accesos = abrirTabla(ctx, "Accesos"), c = columnasDe(ctx, accesos, ["cerrado", "bloqueos"]);
  let n = 0;
  for (let r = 0; r < c.cerrado.length; r++) {
    if (!texto(c.cerrado[r]) && !texto(c.bloqueos[r])) continue;
    const limpio = accesosSinLoViejo(ctx, c.cerrado[r], c.bloqueos[r]);
    if (limpio.cerrado === texto(c.cerrado[r]) && limpio.bloqueos === texto(c.bloqueos[r])) continue;
    ponerCampos(ctx, accesos, r + 1, accesos.col.bloqueos ? limpio : { cerrado: limpio.cerrado });
    n++;
  }
  return n;
}

/* ── Llenar de prueba ───────────────────────────────────────────
   Mete un curso entero inventado para medir cómo va el libro cuando está lleno (diseño, apartado 10.3, paso 11).
   Solo funciona en un libro que no tenga más clases que las de prueba. */
function llenarDePrueba(entorno, datos) {
  const ctx = nuevoContexto(entorno), alumnos = Math.min(200, Math.max(1, Number((datos || {}).alumnos) || 100));
  return conTurno(ctx, function () {
    const clases = clasesDe(ctx, true);
    if (!clases.length || clases.some(function (c) { return c.aula.indexOf("PRUEBA") !== 0; })) {
      throw new Error("«Llenar de prueba» solo funciona en un libro que no tenga más clases que las de prueba (grupo PRUEBA).");
    }
    const clase = clases[0], area = "LCL", codigos = [];
    for (let comp = 1; comp <= 10; comp++) for (let n = 1; n <= 3; n++) { const c = area + "." + clase.curso + "." + comp + "." + n; if (criterioCorto(c)) codigos.push(c); }
    const cuenta = { Notas: 0, Destrezas: 0, Sesiones: 0, Evidencias: 0, Partidas: 0 };
    function volcar(nombre, filas, colas) { anadirFilas(ctx, abrirTabla(ctx, nombre), filas, colas); cuenta[nombre] += filas.length; }
    const relleno = JSON.stringify({ relleno: new Array(400).join("0123456789") });
    for (let a = 0; a < alumnos; a++) {
      const usuario = "relleno-" + (1000 + a), base = { aula: clase.aula, usuario: usuario, curso: clase.curso };
      const notas = [], destrezas = [], sesiones = [], evidencias = [];
      for (let i = 0; i < 120; i++) {
        const juego = JUEGOS[i % JUEGOS.length], aciertos = 4 + ((a + i) % 7), codigo = juego === "lalupa" ? codigos[i % codigos.length] : "";
        notas.push(Object.assign({ fecha: ctx.hoy, juego: juego, area: codigo ? area : AREA_DE_JUEGO[juego], codigo: codigo, criterio: codigo ? criterioCorto(codigo) : "", nota: aciertos, calificacion: calificacionDe(aciertos),
          aciertos: aciertos, intentos: 10, tipo: "practica", titulo: "Relleno " + i, donde: "aula", en_pareja: "no", sello: "", cambios: 0, id: "relleno-" + a + "-" + i, recibido: ctx.hoy + " 10:00" }, base));
      }
      for (let i = 0; i < 40; i++) {
        destrezas.push(Object.assign({ juego: JUEGOS[i % JUEGOS.length], area: area, destreza: "relleno-" + i, nombre: "Destreza de relleno " + i, nivel: i % 5, estado: "aprendiendo",
          aciertos: 10 + i, intentos: 20 + i, dias: 3, ultimo_dia: ctx.hoy, actualizado: ctx.hoy + " 10:00" }, base));
      }
      for (let i = 0; i < 60; i++) {
        sesiones.push(Object.assign({ fecha: ctx.hoy, juego: JUEGOS[i % JUEGOS.length], donde: "aula", minutos: 30, actividades: 3, respuestas: 40, aciertos: 30, en_pareja: "no",
          id: "relleno-" + a + "-" + i, recibido: ctx.hoy + " 10:00" }, base));
      }
      for (let i = 0; i < 150; i++) {
        evidencias.push(Object.assign({ fecha: ctx.hoy, juego: "pabellon", lugar: "pista", actividad: "relleno", evento: "partido", datos: "{\"puntos\":" + i + "}",
          id: "relleno-" + a + "-" + i, recibido: ctx.hoy + " 10:00" }, base));
      }
      volcar("Notas", notas); volcar("Destrezas", destrezas); volcar("Sesiones", sesiones); volcar("Evidencias", evidencias);
      volcar("Partidas", [{ aula: clase.aula, usuario: usuario, juego: "lalupa", hueco: "principal", avance: a, actualizado: ctx.hoy + " 10:00", guardado: "g-relleno-" + a, datos: "~" + relleno }]);
    }
    return cuenta;
  });
}

/* ───────── nucleo/cuaderno.js ───────── */
// La puerta: recibe el texto de un envío y devuelve el objeto de la respuesta (diseño, apartado 4).
// Es lo único que llaman el adaptador de Apps Script y el servidor de pruebas para atender a los juegos.
//
// El «entorno» viene de fuera y trae seis cosas:
//   almacen  leer y escribir filas de una pestaña (ver tablas.js)
//   caja     la caja de secretos: leer(nombre) y escribir(nombre, valor)
//   memoria  la memoria rápida, que puede perder datos: leer(clave), escribir(clave, valor, segundos), borrar(clave)
//   cerrojo  coger(nombre, milisegundos) → sí o no, y soltar(nombre). Hay dos: «escribir» y «contador»
//   reloj    función que da el instante en milisegundos
//   azar     función que da n bytes al azar


function responder(ctx, cuerpo) {
  cuerpo.v = VERSION;
  cuerpo.hora = isoDe(ctx.ahora);
  return cuerpo;
}

function atenderPeticion(ctx, crudo) {
  if (typeof crudo !== "string" || !crudo) throw fallo("formato");
  if (crudo.length > LIMITES.envio) throw fallo("grande");
  let peticion = null;
  try { peticion = JSON.parse(crudo); } catch (x) { throw fallo("formato"); }
  if (!esObjeto(peticion)) throw fallo("formato");
  // Los protocolos 1 y 2 no se imitan: no se acepta nada sin permiso «por compatibilidad».
  if (peticion.v !== VERSION) throw fallo("version");
  if (peticion.accion === "hola") return hola(ctx, peticion);
  if (peticion.accion === "lista") return lista(ctx, peticion);
  if (peticion.accion === "entrar" || peticion.accion === "guardar") {
    if (typeof peticion.juego !== "string" || JUEGOS.indexOf(peticion.juego) < 0) throw fallo("juego");
    return peticion.accion === "entrar" ? entrar(ctx, peticion) : guardar(ctx, peticion);
  }
  throw fallo("formato");
}

// Atiende un envío. Siempre devuelve un objeto con «ok»; nunca lanza un error ni apunta el envío en ningún sitio.
function atender(entorno, crudo) {
  let ctx = null;
  try {
    ctx = nuevoContexto(entorno);
    let cuerpo;
    try {
      cuerpo = atenderPeticion(ctx, crudo);
      cuerpo = Object.assign({ ok: true }, cuerpo);
    } catch (err) {
      const codigo = err && err.codigoCuaderno;
      if (!codigo) throw err;
      const extra = err.extra || {};
      cuerpo = { ok: false, error: codigo, mensaje: extra.mensaje || MENSAJES[codigo] };
      if (extra.espera) cuerpo.espera = extra.espera;
      if (extra.pestana) {
        cuerpo.pestana = extra.pestana;
        avisar(ctx, { tipo: "columnas", detalle: "No se reconocen las cabeceras de la pestaña «" + extra.pestana + "». No se ha guardado nada. Pulsa Cuaderno → Preparar" });
      }
    }
    // Los avisos que hayan quedado sin escribir (rechazos, bloqueos): con turno si lo hay pronto; si no, esperan.
    if (ctx.avisos.length && !conEscritura(ctx, DURACION.esperaAviso, function () {})) aplazarAvisos(ctx);
    return responder(ctx, cuerpo);
  } catch (err) {
    // El error «interno» no devuelve detalles. Solo el servidor de pruebas pide verlos, con «alFallar».
    if (entorno && typeof entorno.alFallar === "function") { try { entorno.alFallar(err); } catch (x) { /* nada */ } }
    let hora = "";
    try { hora = isoDe(entorno.reloj()); } catch (x) { hora = ""; }
    return { ok: false, error: "interno", mensaje: MENSAJES.interno, v: VERSION, hora: hora };
  }
}

// Lo que sale al abrir la dirección de la puerta en el navegador: lo mismo que «hola».
function saludar(entorno) {
  return atender(entorno, JSON.stringify({ v: VERSION, accion: "hola" }));
}

  return {
    ANIMALES: ANIMALES,
    AREAS: AREAS,
    AREA_DE_JUEGO: AREA_DE_JUEGO,
    AULAS_FALLIDAS: AULAS_FALLIDAS,
    CAMPOS_PROHIBIDOS: CAMPOS_PROHIBIDOS,
    CLASES_DE_NOTA: CLASES_DE_NOTA,
    COLA_DE_AULA: COLA_DE_AULA,
    COLUMNAS_QUE_SE_PUEDEN_PERDER: COLUMNAS_QUE_SE_PUEDEN_PERDER,
    CRITERIOS_EN_BRUTO: CRITERIOS_EN_BRUTO,
    DIFERENCIA_DE_PROPUESTA: DIFERENCIA_DE_PROPUESTA,
    DURACION: DURACION,
    ESCALONES: ESCALONES,
    ESTADOS_DE_DESTREZA: ESTADOS_DE_DESTREZA,
    FALLOS_SEGUIDOS: FALLOS_SEGUIDOS,
    FORMA_AULA: FORMA_AULA,
    FORMA_CORTA: FORMA_CORTA,
    FORMA_DIA: FORMA_DIA,
    FORMA_ID: FORMA_ID,
    FORMA_USUARIO: FORMA_USUARIO,
    HUECOS: HUECOS,
    HUECO_EN_ESPERA: HUECO_EN_ESPERA,
    INICIALES: INICIALES,
    INVISIBLES: INVISIBLES,
    JUEGOS: JUEGOS,
    JUEGOS_CON_PROPUESTA: JUEGOS_CON_PROPUESTA,
    LIMITES: LIMITES,
    LISTA: LISTA,
    MENSAJES: MENSAJES,
    MOTIVOS: MOTIVOS,
    NIVEL_POR_DEFECTO: NIVEL_POR_DEFECTO,
    PALABRAS: PALABRAS,
    PARA_SENECA: PARA_SENECA,
    PESTANAS: PESTANAS,
    RITMO_POR_DEFECTO: RITMO_POR_DEFECTO,
    TIPOS: TIPOS,
    TOPES: TOPES,
    VERSION: VERSION,
    abrirTabla: abrirTabla,
    accesosSinLoViejo: accesosSinLoViejo,
    actualizadoParaViajar: actualizadoParaViajar,
    actualizarResumen: actualizarResumen,
    ajustesDe: ajustesDe,
    anadirAlumnos: anadirAlumnos,
    anadirFilas: anadirFilas,
    aplazarAvisos: aplazarAvisos,
    atender: atender,
    atenderCasillas: atenderCasillas,
    avisar: avisar,
    avisosDeClaseNueva: avisosDeClaseNueva,
    barajar: barajar,
    base64url: base64url,
    bloqueosDeCelda: bloqueosDeCelda,
    borrarAlumno: borrarAlumno,
    borrarFilasDe: borrarFilasDe,
    bytesDeBase64url: bytesDeBase64url,
    bytesDeTexto: bytesDeTexto,
    calificacionDe: calificacionDe,
    cambiarFin: cambiarFin,
    campoProhibido: campoProhibido,
    cerrarCurso: cerrarCurso,
    cerrarSesiones: cerrarSesiones,
    claseAbierta: claseAbierta,
    clasesDe: clasesDe,
    claveCorrecta: claveCorrecta,
    columnaDe: columnaDe,
    columnasDe: columnasDe,
    conEscritura: conEscritura,
    copiaDeAlumno: copiaDeAlumno,
    credencialNueva: credencialNueva,
    criterioCorto: criterioCorto,
    cuantosCriterios: cuantosCriterios,
    datosDePartida: datosDePartida,
    desbloquear: desbloquear,
    desbloquearClase: desbloquearClase,
    desfase: desfase,
    diaDe: diaDe,
    diaDeCelda: diaDeCelda,
    diaDeLaSemana: diaDeLaSemana,
    diaYHora: diaYHora,
    enlacesDeClase: enlacesDeClase,
    enteroAlAzar: enteroAlAzar,
    entrar: entrar,
    esDia: esDia,
    esEntero: esEntero,
    esNo: esNo,
    esObjeto: esObjeto,
    esSi: esSi,
    estadoDelLibro: estadoDelLibro,
    estadoPorDefecto: estadoPorDefecto,
    fallo: fallo,
    fechaAceptada: fechaAceptada,
    fichaDe: fichaDe,
    filaDe: filaDe,
    filasDe: filasDe,
    finDeCursoPorDefecto: finDeCursoPorDefecto,
    finDelDia: finDelDia,
    firmar: firmar,
    guardar: guardar,
    hacerPase: hacerPase,
    hacerResguardo: hacerResguardo,
    hmacSha256: hmacSha256,
    hola: hola,
    horaDe: horaDe,
    huellaDe: huellaDe,
    huellaNueva: huellaNueva,
    inicialesLimpias: inicialesLimpias,
    instanteDeHoja: instanteDeHoja,
    isoDe: isoDe,
    leerFinDeCurso: leerFinDeCurso,
    leerPermiso: leerPermiso,
    leerTrimestres: leerTrimestres,
    lista: lista,
    listaLimpia: listaLimpia,
    llenarDePrueba: llenarDePrueba,
    marcaDe: marcaDe,
    notaDe: notaDe,
    notaEntera: notaEntera,
    nuevaClase: nuevaClase,
    nuevaClave: nuevaClave,
    nuevoContexto: nuevoContexto,
    numero: numero,
    olvidar: olvidar,
    olvidarRecuerdos: olvidarRecuerdos,
    olvidarUsuario: olvidarUsuario,
    partidaParaViajar: partidaParaViajar,
    ponerCampos: ponerCampos,
    ponerCola: ponerCola,
    ponerColumna: ponerColumna,
    ponerIniciales: ponerIniciales,
    ponerRitmo: ponerRitmo,
    ponerTrimestres: ponerTrimestres,
    preparar: preparar,
    quienGuarda: quienGuarda,
    quitarClase: quitarClase,
    recordarEsquema: recordarEsquema,
    regenerarTarjetas: regenerarTarjetas,
    salDe: salDe,
    saludar: saludar,
    secretoNuevo: secretoNuevo,
    sha256: sha256,
    sumarDias: sumarDias,
    texto: texto,
    textoAlAzar: textoAlAzar,
    textoCorto: textoCorto,
    textoDeBytes: textoDeBytes,
    textosIguales: textosIguales,
    trimestreDe: trimestreDe,
    trimestresAdmitidos: trimestresAdmitidos,
    usuariosDe: usuariosDe,
    validarElemento: validarElemento,
  };
})();

/* ══ El adaptador de Google ═══════════════════════════════════════════════════════════════════════
   Capa fina entre Google y el núcleo del cuaderno (el objeto «Cuaderno», que va más arriba en este archivo).
   Aquí solo hay: la puerta (doGet y doPost), el almacén hecho con las pestañas de este libro, los cerrojos,
   la memoria rápida, la caja de secretos y el menú «Cuaderno». Toda la lógica está en el núcleo.

   Reglas de esta capa (diseño, apartado 3.11): la puerta solo devuelve texto; no se apunta nunca el envío
   recibido; el programa solo toca el libro en el que vive (anotación OnlyCurrentDoc, arriba del archivo) y no
   llama a ningún otro sitio de internet.
   ══════════════════════════════════════════════════════════════════════════════════════════════════ */

/* ── La puerta ────────────────────────────────────────────────── */
function doPost(e) {
  return textoDeRespuesta_(Cuaderno.atender(entorno_(), (e && e.postData && e.postData.contents) || ""));
}
// «?pagina=maestro» abre la página del maestro en una pestaña normal del navegador, pero SOLO a la cuenta dueña del
// libro (y solo si está pegado el segundo archivo, maestro.gs). A cualquier otro le contesta exactamente lo mismo que
// sin esa coletilla: así nadie sabe siquiera que la página existe.
function doGet(e) {
  var pedida = e && e.parameter ? e.parameter.pagina : "";
  if (pedida === "maestro" && typeof paginaDelMaestroEnPestana_ === "function" && esElDueno_()) return paginaDelMaestroEnPestana_();
  return textoDeRespuesta_(Cuaderno.saludar(entorno_()));
}
// ¿Quien está usando ahora el programa es la cuenta con la que se ejecuta (la dueña del libro)? Google solo da el
// correo de quien visita cuando puede; si no lo da (alguien sin cuenta, otra cuenta, un fallo), la respuesta es no.
function esElDueno_() { return quienAbre_() === "dueno"; }
// Lo mismo, distinguiendo por qué no: «dueno», «otro» o «sin-permiso» (Google no deja leer los correos, casi
// seguro porque al dar permiso no se marcó «ver tu dirección de correo»: este programa la pide SOLO para esta
// comprobación, y no la guarda ni la manda a ningún sitio).
function quienAbre_() {
  var quien, dueno;
  try {
    quien = String(Session.getActiveUser().getEmail() || "").trim().toLowerCase();
    dueno = String(Session.getEffectiveUser().getEmail() || "").trim().toLowerCase();
  } catch (x) { return "sin-permiso"; }
  return quien !== "" && quien === dueno ? "dueno" : "otro";
}
// Desde el menú: si al dar permiso quedó alguna casilla sin marcar (Google deja darlos uno a uno), Google vuelve a
// pedir los que falten antes de seguir (supuesto: lo dice la documentación de Google; sin probar en real).
function pedirLosPermisosQueFalten_() {
  if (typeof ScriptApp !== "undefined" && ScriptApp && typeof ScriptApp.requireAllScopes === "function" && ScriptApp.AuthMode) {
    ScriptApp.requireAllScopes(ScriptApp.AuthMode.FULL);
  }
}
function textoDeRespuesta_(objeto) {
  return ContentService.createTextOutput(JSON.stringify(objeto)).setMimeType(ContentService.MimeType.JSON);
}

/* ── El entorno que se le pasa al núcleo ──────────────────────── */
function entorno_() {
  return {
    almacen: almacenDeHojas_(),
    caja: cajaDeSecretos_(),
    memoria: memoriaRapida_(),
    cerrojo: cerrojos_(),
    reloj: function () { return Date.now(); },
    azar: bytesAlAzar_,
  };
}

// Todo lo que es al azar sale del generador de identificadores de Google, no del generador corriente de números.
// De cada identificador se aprovechan 15 bytes (se saltan las dos cifras fijas que dicen la versión y la variante).
function bytesAlAzar_(n) {
  var out = [];
  while (out.length < n) {
    var hex = Utilities.getUuid().replace(/-/g, "");
    hex = hex.slice(0, 12) + hex.slice(13, 16) + hex.slice(17);
    for (var i = 0; i + 1 < hex.length && out.length < n; i += 2) out.push(parseInt(hex.substr(i, 2), 16));
  }
  return out;
}

/* ── El almacén: las pestañas de este libro ───────────────────── */
function almacenDeHojas_() {
  var libro = SpreadsheetApp.getActiveSpreadsheet();
  var zona = libro.getSpreadsheetTimeZone();
  function hoja(nombre) {
    var h = libro.getSheetByName(nombre);
    if (!h) throw new Error("Falta la pestaña " + nombre);
    return h;
  }
  // Una celda que el maestro ha escrito a mano como fecha llega como fecha: se pasa a «2027-01-12» (o con hora).
  function valorLeido(v) {
    if (v instanceof Date || Object.prototype.toString.call(v) === "[object Date]") {
      var conHora = Utilities.formatDate(v, zona, "yyyy-MM-dd HH:mm");
      return conHora.slice(11) === "00:00" ? conHora.slice(0, 10) : conHora;
    }
    return v;
  }
  // Ningún texto puede volverse fórmula ni número: va a una celda de «texto sin formato» y, si empieza por
  // =, +, - o @, con un apóstrofo delante (que Hojas no enseña).
  function valorEscrito(v) {
    if (typeof v !== "string") return v;
    return /^[=+\-@'\t\r]/.test(v) ? "'" + v : v;
  }
  function asegurarTamano(h, filas, columnas) {
    if (filas > h.getMaxRows()) h.insertRowsAfter(h.getMaxRows(), filas - h.getMaxRows());
    if (columnas > h.getMaxColumns()) h.insertColumnsAfter(h.getMaxColumns(), columnas - h.getMaxColumns());
  }
  return {
    existe: function (nombre) { return !!libro.getSheetByName(nombre); },
    crear: function (nombre, cabecera, opciones) {
      var h = libro.insertSheet(nombre);
      asegurarTamano(h, 2, cabecera.length);
      h.getRange(1, 1, 1, cabecera.length).setNumberFormat("@").setValues([cabecera]);
      h.setFrozenRows(1);
      if (opciones && opciones.gris) h.setTabColor("#9e9e9e");   // pestañas del programa: no se tocan a mano
    },
    tamano: function (nombre) {
      var h = hoja(nombre);
      return { filas: h.getLastRow(), columnas: h.getLastColumn() };
    },
    leer: function (nombre, fila, columna, filas, columnas) {
      var h = hoja(nombre), out = [];
      // Lo que cae fuera de la hoja se lee vacío.
      var hayFilas = Math.max(0, Math.min(filas, h.getMaxRows() - fila + 1));
      var hayColumnas = Math.max(0, Math.min(columnas, h.getMaxColumns() - columna + 1));
      var valores = hayFilas && hayColumnas ? h.getRange(fila, columna, hayFilas, hayColumnas).getValues() : [];
      for (var r = 0; r < filas; r++) {
        var linea = [];
        for (var c = 0; c < columnas; c++) linea.push(r < hayFilas && c < hayColumnas ? valorLeido(valores[r][c]) : "");
        out.push(linea);
      }
      return out;
    },
    escribir: function (nombre, fila, columna, matriz) {
      if (!matriz.length || !matriz[0].length) return;
      var h = hoja(nombre), filas = matriz.length, columnas = matriz[0].length;
      asegurarTamano(h, fila + filas - 1, columna + columnas - 1);
      var rango = h.getRange(fila, columna, filas, columnas);
      var soloCasillas = matriz.every(function (f) { return f.every(function (v) { return typeof v === "boolean"; }); });
      // Los textos, a «texto sin formato»; los números, como números, para que las tablas dinámicas hagan medias.
      if (!soloCasillas) rango.setNumberFormats(matriz.map(function (f) { return f.map(function (v) { return typeof v === "string" ? "@" : "General"; }); }));
      rango.setValues(matriz.map(function (f) { return f.map(valorEscrito); }));
    },
    insertarColumna: function (nombre, columna) {
      var h = hoja(nombre);
      if (columna > h.getMaxColumns()) h.insertColumnsAfter(h.getMaxColumns(), columna - h.getMaxColumns());
      else h.insertColumnBefore(columna);
    },
    borrarFilas: function (nombre, filas) {
      var h = hoja(nombre);
      // De abajo arriba, para que borrar una fila no cambie el número de las que faltan.
      filas.slice().sort(function (a, b) { return b - a; }).forEach(function (f) { h.deleteRow(f); });
    },
    asentar: function () { SpreadsheetApp.flush(); },
  };
}

/* ── Cerrojos ─────────────────────────────────────────────────── */
// «escribir» es el cerrojo del programa: solo una petición escribe en la hoja cada vez.
// «contador» es otro distinto y muy corto, para contar los intentos de contraseña sin hacer cola con los guardados.
function cerrojos_() {
  var cogidos = {};
  function cerrojoDe(nombre) {
    if (nombre === "contador") {
      try { var c = LockService.getUserLock(); if (c) return c; } catch (x) { /* si no lo hay, vale el del programa */ }
    }
    return LockService.getScriptLock();
  }
  return {
    coger: function (nombre, milisegundos) {
      var c = cerrojoDe(nombre);
      if (!c.tryLock(milisegundos)) return false;
      cogidos[nombre] = c;
      return true;
    },
    soltar: function (nombre) {
      if (cogidos[nombre]) { cogidos[nombre].releaseLock(); delete cogidos[nombre]; }
    },
  };
}

/* ── Memoria rápida y caja de secretos ────────────────────────── */
function memoriaRapida_() {
  var cache = CacheService.getScriptCache();
  return {
    leer: function (clave) { return cache.get(clave); },
    escribir: function (clave, valor, segundos) { cache.put(clave, String(valor), Math.max(1, Math.min(21600, Math.round(segundos)))); },
    borrar: function (clave) { cache.remove(clave); },
  };
}
// Las «propiedades del programa»: no están en ninguna celda ni en ningún repositorio.
function cajaDeSecretos_() {
  var propiedades = PropertiesService.getScriptProperties(), leidas = null;
  return {
    leer: function (nombre) {
      if (!leidas) leidas = propiedades.getProperties();
      return Object.prototype.hasOwnProperty.call(leidas, nombre) ? leidas[nombre] : null;
    },
    escribir: function (nombre, valor) {
      propiedades.setProperty(nombre, String(valor));
      if (leidas) leidas[nombre] = String(valor);
    },
  };
}

/* ══ El menú «Cuaderno» (solo aparece en un ordenador) ═══════════════════════════════════════════ */
// Un solo menú. Arriba, lo de todos los días: abrir la página del maestro (si su archivo, maestro.gs, está
// pegado) y lo que la página no hace. Abajo, en «Sin la página», el camino de reserva: las mismas órdenes de la
// página, con cuadros de preguntas, por si un día la página no abre.
function onOpen() {
  var ui = SpreadsheetApp.getUi();
  var menu = ui.createMenu("Cuaderno");
  if (typeof abrirPaginaDelMaestro === "function") menu.addItem("Abrir la página del maestro", "abrirPaginaDelMaestro").addSeparator();
  menu
    .addItem("Preparar", "menuPreparar")
    .addItem("Actualizar resumen", "menuActualizarResumen")
    .addSeparator()
    .addItem("Cambiar el ritmo de los envíos", "menuRitmo")
    .addItem("Credencial de aula nueva", "menuCredencialNueva")
    .addItem("Llenar de prueba", "menuLlenarDePrueba")
    .addSeparator()
    .addSubMenu(ui.createMenu("Sin la página (camino de reserva)")
      .addItem("Nueva clase", "menuNuevaClase")
      .addItem("Añadir alumnos a esta clase", "menuAnadirAlumnos")
      .addItem("Fechas de los trimestres de esta clase", "menuTrimestres")
      .addItem("Enlaces de esta clase", "menuEnlaces")
      .addItem("Volver a generar las tarjetas de esta clase", "menuRegenerarTarjetas")
      .addItem("Quitar esta clase", "menuQuitarClase")
      .addSeparator()
      .addItem("Nueva contraseña", "menuNuevaClave")
      .addItem("Desbloquear toda la clase", "menuDesbloquearClase")
      .addItem("Copia de lo de este alumno", "menuCopiaDeAlumno")
      .addItem("Borrar a este alumno", "menuBorrarAlumno")
      .addSeparator()
      .addItem("Cerrar todas las sesiones", "menuCerrarSesiones")
      .addItem("Cambiar la fecha de fin de curso", "menuCambiarFin")
      .addItem("Cerrar el curso", "menuCerrarCurso"))
    .addToUi();
  try {
    var estado = Cuaderno.estadoDelLibro(entorno_());
    if (estado.pasadoDeFecha) {
      ui.alert("Cuaderno", "La fecha de fin de este curso (" + estado.fin + ") ya ha pasado y el libro sigue existiendo. " +
        "Cuando las notas estén en Séneca, hay que cerrar el curso y borrar el libro entero.", ui.ButtonSet.OK);
    }
  } catch (x) { /* al abrir no se molesta con errores */ }
}

// Lo que el maestro escribe a mano en «Alumnos» o en «Clases» (una baja, una clase cerrada, las fechas de los
// trimestres) vale al momento: el programa deja de fiarse de lo que recordaba de esas dos pestañas.
// Y la casilla «desbloquear» de la pestaña Alumnos, pensada para marcarla desde el móvil.
// (Sin probar en real: si Google no dejara hacer esto en un activador sencillo, una baja escrita a mano tardaría
// hasta cinco minutos en notarse, que es lo que dura el recuerdo.)
function onEdit(e) {
  var nombre = "";
  try { nombre = e && e.range ? e.range.getSheet().getName() : "Alumnos"; } catch (x) { nombre = "Alumnos"; }
  if (nombre !== "Alumnos" && nombre !== "Clases") return;
  try { Cuaderno.olvidarRecuerdos(entorno_()); } catch (x) { /* como mucho, el recuerdo caduca solo en cinco minutos */ }
  if (nombre !== "Alumnos") return;
  try { Cuaderno.atenderCasillas(entorno_()); } catch (x) { /* si no se puede ahora, la casilla se atiende cuando ese alumno intente entrar */ }
}

// Lo que se ejecuta solo cada noche.
function resumenDeNoche() {
  Cuaderno.actualizarResumen(entorno_());
}
function programarResumenDeNoche_() {
  var hay = ScriptApp.getProjectTriggers().some(function (t) { return t.getHandlerFunction() === "resumenDeNoche"; });
  if (!hay) ScriptApp.newTrigger("resumenDeNoche").timeBased().everyDays(1).atHour(3).create();
}

/* ── Piezas del menú ──────────────────────────────────────────── */
function decir_(texto) {
  var ui = SpreadsheetApp.getUi();
  ui.alert("Cuaderno", texto, ui.ButtonSet.OK);
}
// Pregunta un dato. Devuelve null si el maestro cancela.
function preguntar_(pregunta, porDefecto) {
  var ui = SpreadsheetApp.getUi();
  var r = ui.prompt("Cuaderno", pregunta + (porDefecto ? "\n(Si lo dejas vacío: " + porDefecto + ")" : ""), ui.ButtonSet.OK_CANCEL);
  if (r.getSelectedButton() !== ui.Button.OK) return null;
  var t = String(r.getResponseText() || "").trim();
  return t || porDefecto || "";
}
function confirmar_(pregunta) {
  var ui = SpreadsheetApp.getUi();
  return ui.alert("Cuaderno", pregunta, ui.ButtonSet.YES_NO) === ui.Button.YES;
}
// Ejecuta una orden del menú y, si falla, lo dice con una frase (nunca con datos de un envío).
function conAviso_(tarea) {
  try { tarea(); } catch (err) {
    var codigo = err && err.codigoCuaderno;
    if (codigo === "ocupado") decir_("La hoja está ocupada guardando lo de la clase. Prueba otra vez dentro de un momento.");
    else if (codigo === "columnas") decir_("No reconozco las cabeceras de la pestaña «" + ((err.extra || {}).pestana || "") + "». No he tocado nada. ¿Se ha cambiado el nombre de alguna columna del programa?");
    else decir_(String((err && err.message) || "No se ha podido hacer."));
  }
}
// El valor de una columna en la fila donde está el cursor, si la pestaña activa es la que se espera.
function deLaFilaActiva_(pestanas, columna) {
  var h = SpreadsheetApp.getActiveSpreadsheet().getActiveSheet();
  if (pestanas.indexOf(h.getName()) < 0) return "";
  var fila = h.getActiveRange().getRow(), ancho = h.getLastColumn();
  if (fila < 2 || !ancho) return "";
  var cabecera = h.getRange(1, 1, 1, ancho).getValues()[0].map(function (c) { return String(c).trim(); });
  var col = cabecera.indexOf(columna);
  return col < 0 ? "" : String(h.getRange(fila, col + 1).getValue()).trim();
}
function aulaActiva_() {
  var aula = deLaFilaActiva_(["Clases", "Alumnos", "Notas", "Destrezas", "Sesiones", "Evidencias", "Resumen"], "aula");
  return aula || preguntar_("¿De qué clase? Escribe su código, tal como está en la pestaña Clases (por ejemplo, 5B-k7m2).");
}
function usuarioActivo_() {
  var usuario = deLaFilaActiva_(["Alumnos", "Accesos", "Notas", "Destrezas", "Sesiones", "Evidencias", "Resumen"], "usuario");
  return usuario || preguntar_("¿De qué usuario? Escríbelo tal como está en la pestaña Alumnos (por ejemplo, lince-27).");
}
function direccionDeLaPuerta_() {
  try { return ScriptApp.getService().getUrl() || ""; } catch (x) { return ""; }
}
// Pone casillas de verdad en la columna «desbloquear» de las filas que tengan usuario.
// Es un adorno: si no se puede (la hoja está ocupada), la casilla sigue funcionando escribiendo «sí» en la celda.
function ponerCasillas_() {
  var cerrojo = LockService.getScriptLock();
  if (!cerrojo.tryLock(5000)) return;
  try {
    var h = SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Alumnos");
    if (!h || h.getLastRow() < 2) return;
    var cabecera = h.getRange(1, 1, 1, h.getLastColumn()).getValues()[0].map(function (c) { return String(c).trim(); });
    var col = cabecera.indexOf("desbloquear");
    if (col >= 0) h.getRange(2, col + 1, h.getLastRow() - 1, 1).insertCheckboxes();
    SpreadsheetApp.flush();
  } catch (x) { /* un adorno que falla no estropea el alta de la clase */ } finally { cerrojo.releaseLock(); }
}

/* ── Órdenes del menú ─────────────────────────────────────────── */
function menuPreparar() {
  pedirLosPermisosQueFalten_();
  conAviso_(function () {
    var antes = Cuaderno.estadoDelLibro(entorno_()), opciones = {};
    if (!antes.preparado) {
      // La fecha se pregunta hasta que vale: nunca se cambia en silencio por otra.
      var hoy = Cuaderno.diaDe(Date.now()), porDefecto = Cuaderno.finDeCursoPorDefecto(hoy), pega = "";
      for (;;) {
        var fin = preguntar_(pega + "¿Qué día acaba este curso? Ese día el programa empezará a recordarte que toca cerrarlo y borrar el libro. Escríbelo como 30/09/" + porDefecto.slice(0, 4) + ".", "el " + porDefecto.slice(8) + "/" + porDefecto.slice(5, 7) + "/" + porDefecto.slice(0, 4));
        if (fin === null) return;
        if (fin.indexOf("el ") === 0) { opciones.fin = porDefecto; break; }
        try { opciones.fin = Cuaderno.leerFinDeCurso(fin, hoy); break; } catch (err) { pega = String(err.message) + "\n\n"; }
      }
    }
    var r = Cuaderno.preparar(entorno_(), opciones);
    if (r.copia) {
      if (!confirmar_("Este libro es una copia de otro: tiene usuarios, pero no sus secretos, así que ninguna contraseña vale.\n\n" +
        "¿Genero secretos nuevos? Después tendrás que usar «Volver a generar las tarjetas» en cada clase.")) return;
      r = Cuaderno.preparar(entorno_(), { aceptarCopia: true });
    }
    try { programarResumenDeNoche_(); } catch (x) { /* sin permiso para programar: el resumen se actualiza desde el menú */ }
    decir_((r.creadas.length ? "Pestañas creadas: " + r.creadas.join(", ") + ".\n" : "Las pestañas ya estaban.\n") +
      (r.secretos ? "Secretos del libro generados.\n" : "") + "Fin de curso: " + r.fin + ". Ese día el programa te recordará que toca cerrar el curso y borrar el libro; los dispositivos no borran nada hasta que tú lo cierres. Si no es ese día, cámbialo en la página del maestro, pestaña «Fin de curso».\n\n" +
      "Siguiente paso: sigue la guía de montaje desde el paso 5 (publicar la puerta). Las clases se dan de alta después, desde la página del maestro.");
  });
}

function menuNuevaClase() {
  conAviso_(function () {
    var grupo = preguntar_("Grupo de la clase, como 5B. Sin nombres de alumnos ni del colegio. Tiene que ser un grupo-clase entero.");
    if (!grupo) return;
    var curso = preguntar_("Curso: un número del 1 al 6.");
    if (!curso) return;
    var alumnos = preguntar_("¿Cuántos alumnos? Se crean dos tarjetas más, de reserva.");
    if (!alumnos) return;
    var datos = { grupo: grupo, curso: curso, alumnos: Number(alumnos) };
    var avisos = Cuaderno.avisosDeClaseNueva(entorno_(), datos);
    if (avisos.length && !confirmar_(avisos.join("\n\n"))) return;
    datos.confirmada = true;
    var r = Cuaderno.nuevaClase(entorno_(), datos);
    ensenarTarjetas_(r);   // lo primero: las contraseñas solo se pueden enseñar ahora
    ponerCasillas_();
  });
}

function menuAnadirAlumnos() {
  conAviso_(function () {
    var aula = aulaActiva_();
    if (!aula) return;
    var cuantos = preguntar_("¿Cuántos alumnos añado a la clase " + aula + "?");
    if (!cuantos) return;
    var r = Cuaderno.anadirAlumnos(entorno_(), { aula: aula, cuantos: Number(cuantos) });
    ensenarTarjetas_(r);   // lo primero: las contraseñas solo se pueden enseñar ahora
    ponerCasillas_();
  });
}

function menuRegenerarTarjetas() {
  conAviso_(function () {
    var aula = aulaActiva_();
    if (!aula) return;
    if (!confirmar_("Voy a dar contraseñas nuevas a toda la clase " + aula + ". Los usuarios no cambian: cada niño sigue siendo el mismo usuario, " +
      "con otra contraseña. Las tarjetas anteriores dejarán de valer, y las nuevas NO llevan número: se reparten por USUARIO, mirando tu llave. ¿Sigo?")) return;
    ensenarTarjetas_(Cuaderno.regenerarTarjetas(entorno_(), { aula: aula }));
  });
}

function menuQuitarClase() {
  conAviso_(function () {
    var aula = aulaActiva_();
    if (!aula) return;
    if (!confirmar_("Voy a quitar la clase " + aula + ". Si nadie ha jugado en ella, la borro entera (con sus usuarios). " +
      "Si alguien ha jugado, no borro nada: la archivo, deja de admitir entradas y sus notas se quedan en el libro. ¿Sigo?")) return;
    var r = Cuaderno.quitarClase(entorno_(), { aula: aula });
    decir_(r.borrada ? "Clase " + aula + " borrada, con sus " + r.usuarios + " usuarios. Nadie había jugado en ella."
      : "En la clase " + aula + " ya se había jugado: no he borrado nada. Queda archivada (estado «cerrada» en la pestaña Clases). Para abrirla otra vez, escribe «abierta» en esa celda.");
  });
}

function menuCambiarFin() {
  conAviso_(function () {
    var estado = Cuaderno.estadoDelLibro(entorno_());
    var fin = preguntar_("El fin de curso es el " + estado.fin + ": ese día el programa te recuerda que toca cerrar el curso y borrar el libro. ¿Qué día nuevo pongo? Escríbelo como 30/09/2027.");
    if (!fin) return;
    var r;
    try { r = Cuaderno.cambiarFin(entorno_(), { fin: fin }); } catch (err) {
      // Una fecha a menos de un mes se pregunta antes de guardarla.
      if (!err || !err.pideConfirmacion) throw err;
      if (!confirmar_(String(err.message))) return;
      r = Cuaderno.cambiarFin(entorno_(), { fin: fin, confirmada: true });
    }
    decir_("Fin de curso: " + r.fin + ". Ese día el programa te recordará que toca cerrar el curso. Los dispositivos solo borran lo suyo cuando tú cierras el curso.");
  });
}

function menuTrimestres() {
  conAviso_(function () {
    var aula = aulaActiva_();
    if (!aula) return;
    var t1 = preguntar_("Clase " + aula + ". ¿Qué día acaba el PRIMER trimestre? Escríbelo como 22/12/2026.");
    if (!t1) return;
    var t2 = preguntar_("¿Y qué día acaba el SEGUNDO trimestre? Escríbelo como 19/03/2027.");
    if (!t2) return;
    var r = Cuaderno.ponerTrimestres(entorno_(), { aula: aula, t1: t1, t2: t2 });
    decir_("Clase " + aula + ": el primer trimestre acaba el " + r.t1 + " y el segundo el " + r.t2 + ". Lo que venga después es del tercero.");
  });
}

function menuNuevaClave() {
  conAviso_(function () {
    var usuario = usuarioActivo_();
    if (!usuario) return;
    if (!confirmar_("Voy a dar una contraseña nueva a " + usuario + ". La antigua dejará de valer ahora mismo. " +
      "No lo hagas con la pizarra digital encendida. ¿Sigo?")) return;
    var r = Cuaderno.nuevaClave(entorno_(), { usuario: usuario });
    decir_("Contraseña nueva de " + r.usuario + ":\n\n" + r.clave + "\n\nSolo se enseña esta vez. Apúntala en tu copia.");
  });
}

function menuDesbloquearClase() {
  conAviso_(function () {
    var aula = aulaActiva_();
    if (!aula) return;
    var n = Cuaderno.desbloquearClase(entorno_(), { aula: aula });
    decir_("Desbloqueados los " + n + " usuarios de la clase " + aula + ".");
  });
}

function menuEnlaces() {
  conAviso_(function () {
    var aula = aulaActiva_();
    if (!aula) return;
    var puerta = direccionDeLaPuerta_() || preguntar_("Pega la dirección de la puerta (la que termina en /exec).");
    if (!puerta) return;
    var juego = preguntar_("Pega la dirección del juego (la página que abren los alumnos).");
    if (!juego) return;
    var r = Cuaderno.enlacesDeClase(entorno_(), { aula: aula, puerta: puerta, juego: juego });
    decir_("ENLACE DEL AULA (no se le da a nadie: lo abres tú una vez en cada dispositivo del aula):\n" + r.delAula +
      "\n\nENLACE PARA FAMILIAS (solo por el canal oficial del centro):\n" + r.paraFamilias +
      "\n\nLa puerta termina en …" + r.finalDeLaPuerta);
  });
}

function menuCopiaDeAlumno() {
  conAviso_(function () {
    var usuario = usuarioActivo_();
    if (!usuario) return;
    var r = Cuaderno.copiaDeAlumno(entorno_(), { usuario: usuario });
    decir_("He creado la pestaña «" + r.pestana + "» con " + r.filas + " filas. Bórrala cuando la hayas entregado.");
  });
}

function menuBorrarAlumno() {
  conAviso_(function () {
    var usuario = usuarioActivo_();
    if (!usuario) return;
    if (!confirmar_("Voy a borrar todas las filas de " + usuario + " en todas las pestañas. No se puede deshacer. " +
      "¿Has pasado ya a Séneca lo que cuente?")) return;
    var r = Cuaderno.borrarAlumno(entorno_(), { usuario: usuario });
    var total = 0;
    Object.keys(r.borradas).forEach(function (k) { total += r.borradas[k]; });
    decir_("Borradas " + total + " filas de " + usuario + ".\n\nQueda por hacer a mano:\n" +
      r.pasos.map(function (p, i) { return (i + 1) + ". " + p; }).join("\n"));
  });
}

function menuActualizarResumen() {
  conAviso_(function () {
    decir_(Cuaderno.actualizarResumen(entorno_()).mensaje);
  });
}

function menuRitmo() {
  conAviso_(function () {
    var estado = Cuaderno.estadoDelLibro(entorno_());
    var ritmo = preguntar_("Segundos entre dos envíos de cada dispositivo. Ahora: " + estado.ritmo + ". Si la hoja va lenta, súbelo.");
    if (!ritmo) return;
    decir_("Ritmo: un envío cada " + Cuaderno.ponerRitmo(entorno_(), { ritmo: Number(ritmo) }) + " segundos. Los juegos lo sabrán en su próximo envío.");
  });
}

function menuCredencialNueva() {
  conAviso_(function () {
    if (!confirmar_("Voy a generar otra credencial de aula. Los dispositivos del aula pasarán a contar como «casa» hasta que " +
      "vuelvas a abrir en cada uno el enlace del aula nuevo. ¿Sigo?")) return;
    Cuaderno.credencialNueva(entorno_());
    decir_("Hecho. Saca los enlaces nuevos con Cuaderno → Enlaces de esta clase.");
  });
}

function menuCerrarSesiones() {
  conAviso_(function () {
    if (!confirmar_("Todos los alumnos que estén dentro tendrán que volver a entrar, y lo que tuvieran pendiente esperará a que lo hagan. ¿Sigo?")) return;
    Cuaderno.cerrarSesiones(entorno_());
    decir_("Hecho. Todos los pases y resguardos han dejado de valer.");
  });
}

function menuLlenarDePrueba() {
  conAviso_(function () {
    if (!confirmar_("Voy a meter un curso entero inventado en este libro, para medir cómo va cuando está lleno. " +
      "Solo funciona en un libro de prueba. ¿Sigo?")) return;
    var r = Cuaderno.llenarDePrueba(entorno_(), {});
    decir_("Libro lleno de prueba: " + r.Notas + " notas, " + r.Destrezas + " destrezas, " + r.Sesiones + " sesiones, " +
      r.Evidencias + " evidencias y " + r.Partidas + " partidas inventadas.");
  });
}

function menuCerrarCurso() {
  conAviso_(function () {
    if (!confirmar_("Voy a cerrar el curso: la puerta dejará de admitir nada y los dispositivos borrarán lo que tengan del cuaderno. " +
      "¿Están ya las notas en Séneca?")) return;
    Cuaderno.cerrarCurso(entorno_(), {});
    decir_("Curso cerrado. Quedan los pasos a mano: archivar la implementación en Apps Script, borrar este libro entero y vaciar " +
      "la papelera, borrar cualquier copia o descarga y destruir tu hoja de contraseñas (tu llave).");
  });
}

/* ── La página de tarjetas ──────────────────────────────────────
   Se abre en un cuadro dentro de la hoja, una sola vez: el programa no guarda las contraseñas y no puede volver
   a enseñarlas. No lleva ningún nombre. */
function sinMarcas_(s) {
  return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}
function paginaDeTarjetas_(datos, finalDeLaPuerta) {
  // Solo las tarjetas de una clase recién creada llevan número. Las demás (contraseñas nuevas, alumnos añadidos)
  // van por orden de usuario: el libro no sabe qué número tenía cada una.
  var numeradas = datos.numeradas !== false && datos.tarjetas.every(function (t) { return t.tarjeta > 0; });
  var todas = datos.tarjetas.map(function (t) { return { titulo: numeradas ? "Tarjeta " + t.tarjeta : datos.soloClaves ? "Contraseña nueva" : "Tarjeta añadida", usuario: t.usuario, clave: t.clave }; });
  if (datos.pantalla) todas.push({ titulo: "Pantalla de la clase", usuario: datos.pantalla.usuario, clave: datos.pantalla.clave });
  var puerta = finalDeLaPuerta ? "<p class='puerta'>Puerta: …" + sinMarcas_(finalDeLaPuerta) + "</p>" : "";
  var tarjetas = todas.map(function (t) {
    return "<div class='tarjeta'><p class='num'>" + sinMarcas_(t.titulo) + "</p><p>Usuario: <b>" + sinMarcas_(t.usuario) +
      "</b></p><p>Contraseña: <b>" + sinMarcas_(t.clave) + "</b></p>" + puerta + "</div>";
  }).join("");
  var filas = todas.map(function (t) {
    return "<tr><td>" + sinMarcas_(t.titulo) + "</td><td>" + sinMarcas_(t.usuario) + "</td><td>" + sinMarcas_(t.clave) + "</td></tr>";
  }).join("");
  var paraLaLlave = datos.tarjetas.map(function (t) { return (numeradas ? t.tarjeta : "") + "\t" + t.usuario + "\t" + datos.aula; }).join("\n");
  var conClaves = datos.tarjetas.map(function (t) { return (numeradas ? t.tarjeta : "") + "\t" + t.usuario + "\t" + datos.aula + "\t" + t.clave; }).join("\n");
  var pie = numeradas ? "La tarjeta 1 es para el número 1 de lista. Guarda esta hoja bajo llave."
    : datos.soloClaves ? "Los usuarios no cambian, solo las contraseñas. Reparte por USUARIO mirando tu llave, no por número de tarjeta. Si nunca llegaste a repartir las anteriores, esta hoja es tu llave: reparte como quieras y apunta al lado de cada usuario de quién es. Guarda esta hoja bajo llave."
      : "Estas tarjetas no llevan número. Apunta a mano de quién es cada una. Guarda esta hoja bajo llave.";
  return "<!doctype html><html lang='es'><head><meta charset='utf-8'><style>" +
    "body{font-family:sans-serif;font-size:14px}button{margin:4px 4px 12px 0;padding:6px 10px}" +
    ".tarjeta{display:inline-block;width:44%;margin:4px;padding:8px;border:1px dashed #555;page-break-inside:avoid}" +
    ".tarjeta p{margin:3px 0}.num{color:#555}.puerta{font-size:11px;color:#555}" +
    "table{border-collapse:collapse}td,th{border:1px solid #888;padding:3px 8px}" +
    "@media print{.no-imprimir{display:none}body.maestro #tarjetas{display:none}body.alumnos #copia{display:none}}" +
    "</style></head><body>" +
    "<div class='no-imprimir'><p><b>Clase " + sinMarcas_(datos.aula) + ".</b> Esta página se enseña una sola vez. " +
    "Imprime las tarjetas y tu copia ahora, en el centro, y no la guardes como archivo.</p>" +
    "<button onclick=\"document.body.className='alumnos';window.print()\">Imprimir tarjetas</button>" +
    "<button onclick=\"document.body.className='maestro';window.print()\">Imprimir hoja del maestro</button>" +
    "<button onclick=\"copiar()\">Copiar para la llave</button>" +
    "<label><input type='checkbox' id='conClaves'> con la contraseña (quedará escrita donde lo pegues)</label>" +
    "<p id='dicho'></p></div>" +
    "<div id='tarjetas'>" + tarjetas + "</div>" +
    "<div id='copia'><h3>Hoja del maestro · clase " + sinMarcas_(datos.aula) + "</h3><table><tr><th>Tarjeta</th><th>Usuario</th><th>Contraseña</th></tr>" + filas + "</table>" +
    "<p>" + sinMarcas_(pie) + "</p></div>" +
    "<textarea id='sin' hidden>" + sinMarcas_(paraLaLlave) + "</textarea><textarea id='con' hidden>" + sinMarcas_(conClaves) + "</textarea>" +
    "<script>function copiar(){var t=document.getElementById(document.getElementById('conClaves').checked?'con':'sin').value;" +
    "navigator.clipboard.writeText(t).then(function(){document.getElementById('dicho').textContent='Copiado: tarjeta, usuario y aula. Pégalo en una hoja de cálculo tuya que no sea este libro.';}," +
    "function(){document.getElementById('dicho').textContent='No he podido copiar. Usa la hoja del maestro.';});}</script>" +
    "</body></html>";
}
function ensenarTarjetas_(datos) {
  try {
    var puerta = direccionDeLaPuerta_().replace(/\/(exec|dev)$/, "");
    var pagina = HtmlService.createHtmlOutput(paginaDeTarjetas_(datos, puerta.slice(-3))).setWidth(720).setHeight(560);
    SpreadsheetApp.getUi().showModalDialog(pagina, "Tarjetas de la clase " + datos.aula);
  } catch (x) {
    // Si el cuadro no se puede abrir, las contraseñas no se pierden: se enseñan en un aviso sencillo.
    var lineas = datos.tarjetas.map(function (t) { return (t.tarjeta > 0 ? "Tarjeta " + t.tarjeta + ": " : "") + t.usuario + " / " + t.clave; });
    if (datos.pantalla) lineas.push("Pantalla de la clase: " + datos.pantalla.usuario + " / " + datos.pantalla.clave);
    decir_("Clase " + datos.aula + ". Apunta ahora las tarjetas: no se pueden volver a enseñar.\n\n" + lineas.join("\n"));
  }
}
