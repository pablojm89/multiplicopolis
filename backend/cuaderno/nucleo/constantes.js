// Todo lo que el cuaderno da por fijo: versión, listas cerradas, tamaños, topes y cabeceras de las pestañas.
// Sale del diseño (docs/cuaderno-comun/05-diseno.md). Cambiar un nombre de aquí cambia el protocolo o las hojas.

export const VERSION = 3;

export const JUEGOS = ["matemopolis", "lalupa", "multiplicopolis", "pabellon", "verbopolis"];
// El área por defecto de cada juego, para las destrezas y las notas que no traen criterio.
export const AREA_DE_JUEGO = { matemopolis: "MAT", lalupa: "LCL", multiplicopolis: "MAT", pabellon: "EFI", verbopolis: "LCL" };
export const AREAS = ["CMN", "EAR", "EFI", "VCE", "LCL", "LEX", "MAT"];
export const TIPOS = ["nota", "destreza", "sesion", "evidencia", "partida"];
// Lo que era una nota (columna «tipo» de la pestaña Notas; campo «clase» dentro del envío).
export const CLASES_DE_NOTA = ["caso", "encargo", "academia", "examen", "evaluacion", "aventura", "reto", "mision", "practica", "inicial", "propuesta"];
// Juegos a los que se admite una nota ya calculada por criterio y trimestre.
export const JUEGOS_CON_PROPUESTA = ["matemopolis"];
export const ESTADOS_DE_DESTREZA = ["sin-datos", "aprendiendo", "le-sale", "dominada", "por-repasar"];
export const HUECOS = ["principal", "casa"];
// Una partida que traiga un campo con uno de estos nombres, a cualquier profundidad, se rechaza.
export const CAMPOS_PROHIBIDOS = ["nombre", "name", "alias", "clave", "password", "pin", "lista", "avatar", "ajustes"];

export const LIMITES = {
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

export const TOPES = {
  entreEnvios: 20,       // segundos entre dos envíos del mismo usuario
  trasConflicto: 3,      // …salvo después de un conflicto de partida: la partida ya juntada puede volver a los tres segundos
  notasDia: 60,
  evidenciasDia: 200,
  sesionesDia: 10,
  destrezas: 300,        // por alumno y juego
  huecos: 5,             // por alumno y juego
};

export const DURACION = {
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

export const RITMO_POR_DEFECTO = 120;
export const FALLOS_SEGUIDOS = 5;
// Segundos de espera cada vez que se juntan cinco fallos en un día. «dia» = cerrado hasta el día siguiente.
export const ESCALONES = { aula: [60, 300, 900, "dia"], casa: [900, 3600, "dia"] };
// Códigos de clase que no existen, en una hora, a partir de los cuales se apunta un aviso (y otro cada tantos más).
export const AULAS_FALLIDAS = 200;
// A partir de cuántos puntos de diferencia entre la nota que propone un juego y la media de las notas se avisa.
export const DIFERENCIA_DE_PROPUESTA = 3;
// Letras de la cola al azar del código de una clase nueva. Las clases creadas con cuatro siguen valiendo.
export const COLA_DE_AULA = 8;

// Pestañas: columnas del programa, columnas del maestro (a su derecha) y cuáles del programa son números.
export const PESTANAS = {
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
export const COLUMNAS_QUE_SE_PUEDEN_PERDER = ["iniciales", "lista"];

// Las iniciales de un alumno, que escribe el maestro: solo letras (también Á É Í Ó Ú Ü Ñ), puntos y espacios, hasta
// doce caracteres. Se guardan en mayúsculas. Son un dato personal: nunca salen por la puerta.
export const INICIALES = { largo: 12, forma: /^[A-ZÁÉÍÓÚÜÑ. ]+$/ };

// El número de lista de un alumno (columna «lista» de «Alumnos», decisión de Pablo del 30-11-2026): un número entero
// del 1 al 99 que pone el maestro al dar de alta la clase desde la lista (o corrige después). Como las iniciales, es
// un dato del maestro: nunca sale por la puerta.
export const LISTA = { menor: 1, mayor: 99 };

// La pestaña que el programa rehace entera en cada «Actualizar resumen»: una fila por alumno y trimestre y una
// columna por criterio. La columna «lista» sale sola, la primera, en cuanto algún alumno tiene su número de lista en
// «Alumnos», y entonces las filas van por número de lista. Si ninguno lo tiene, la pestaña es como antes; y si el
// maestro había añadido él a mano una columna «lista» aquí, lo que escribiera vale para quien no lo tenga en «Alumnos».
export const PARA_SENECA = { nombre: "Para Séneca", fijas: ["grupo", "aula", "trimestre", "usuario", "iniciales"], delMaestro: "lista" };

export const MENSAJES = {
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
export const MOTIVOS = {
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
