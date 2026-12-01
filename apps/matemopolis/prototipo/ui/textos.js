// Matemópolis · prototipo de cajas · los textos que solo hacen falta en la pantalla.
//
// Los del juego están en datos/textos-calle-1.json (claves «c1.») y en datos/prototipo.json
// (claves «p0.»). Aquí van los que faltaban para pintar las pantallas (claves «ui.»), con la
// misma forma y las mismas reglas: doce palabras como mucho por frase (seis en un botón),
// nadie anuncia la operación y ninguno le pone género al jugador. Lo vigila
// pruebas/pantallas-prototipo.test.js.
//
// Los comodines van entre llaves: {n}, {lugar}… Los rellena la pantalla.

export const TEXTOS_DE_LA_PANTALLA = Object.freeze([
  // La entrada
  { clave: 'ui.entrada.puesto', quien: 'juego', tipo: 'rotulo', texto: 'Puesto {n}' },
  { clave: 'ui.entrada.ayuda', quien: 'juego', tipo: 'rotulo', texto: 'Está en el papel de tu mesa. Después, pulsa «Entrar».' },
  { clave: 'ui.entrada.guardada', quien: 'juego', tipo: 'rotulo', texto: 'Hay otra partida guardada aparte. La ve tu maestro.' },
  { clave: 'ui.entrada.borrado', quien: 'juego', tipo: 'rotulo', texto: 'Borrado: no queda nada guardado en este ordenador.' },
  { clave: 'ui.portada.no_es', quien: 'juego', tipo: 'boton', texto: 'No es mi puesto' },
  { clave: 'ui.portada.con_luz', quien: 'juego', tipo: 'rotulo', texto: 'CON LUZ' },
  { clave: 'ui.pestana.otra', quien: 'juego', tipo: 'rotulo', texto: 'El juego ya está abierto en otra pestaña.' },
  { clave: 'ui.pestana.cierra', quien: 'juego', tipo: 'rotulo', texto: 'Cierra esta pestaña y sigue en la otra.' },
  { clave: 'ui.portada.dormido', quien: 'juego', tipo: 'rotulo', texto: 'El barrio duerme. Solo hay luz en la Conserjería.' },
  { clave: 'ui.portada.version', quien: 'juego', tipo: 'rotulo', texto: 'Versión {n}' },
  // La copia para jugar sin internet (ui/copia.js): lo lee el maestro al abrir el juego
  { clave: 'ui.copia.preparando', quien: 'juego', tipo: 'rotulo', texto: 'Guardando la copia para jugar sin internet…' },
  { clave: 'ui.copia.lista', quien: 'juego', tipo: 'rotulo', texto: 'Copia guardada: se puede jugar sin internet.' },
  { clave: 'ui.copia.nueva', quien: 'juego', tipo: 'rotulo', texto: 'Hay una versión nueva. Cierra el juego y vuelve a abrirlo.' },
  { clave: 'ui.copia.sin_copia', quien: 'juego', tipo: 'rotulo', texto: 'Sin copia: este ordenador necesita internet para abrir el juego.' },

  // El mapa
  { clave: 'ui.barra.ladrillos', quien: 'juego', tipo: 'rotulo', texto: 'Ladrillos' },
  { clave: 'ui.barra.chispas', quien: 'juego', tipo: 'rotulo', texto: 'Chispas' },
  { clave: 'ui.barra.chispas_valor', quien: 'juego', tipo: 'rotulo', texto: '{n} de {m}' },
  { clave: 'ui.barra.campana', quien: 'juego', tipo: 'rotulo', texto: 'Campana de la jornada' },
  { clave: 'ui.timbre.pregunta', quien: 'juego', tipo: 'rotulo', texto: '¿Tocar el timbre?' },
  { clave: 'ui.timbre.si', quien: 'juego', tipo: 'boton', texto: 'Sí, tocar' },
  { clave: 'ui.timbre.no', quien: 'juego', tipo: 'boton', texto: 'Seguir jugando' },
  { clave: 'ui.timbre.pedido', quien: 'juego', tipo: 'rotulo', texto: 'El timbre sonará al acabar esta tarea.' },
  { clave: 'ui.mapa.siguiente', quien: 'juego', tipo: 'rotulo', texto: 'Lo siguiente' },
  { clave: 'ui.mapa.flechas', quien: 'juego', tipo: 'rotulo', texto: 'Con el teclado: flechas e Intro eligen una caja.' },
  { clave: 'ui.mapa.farol', quien: 'juego', tipo: 'rotulo', texto: 'Farol de Reme' },
  { clave: 'ui.mapa.farol_valor', quien: 'juego', tipo: 'rotulo', texto: '{n} chispas guardadas' },
  { clave: 'ui.mapa.farol_valor_una', quien: 'juego', tipo: 'rotulo', texto: '1 chispa guardada' },
  { clave: 'ui.mapa.la_primera', quien: 'juego', tipo: 'rotulo', texto: 'Tu primera tienda' },
  { clave: 'ui.mapa.precio', quien: 'juego', tipo: 'rotulo', texto: '{n} ladrillos' },
  { clave: 'ui.mapa.quedan', quien: 'juego', tipo: 'rotulo', texto: 'Quedan {n} min' },
  { clave: 'ui.mapa.queda_poco', quien: 'juego', tipo: 'rotulo', texto: 'Queda menos de 1 min' },
  { clave: 'ui.mapa.dicen', quien: 'juego', tipo: 'rotulo', texto: 'En la calle dicen' },
  { clave: 'ui.mapa.despacha', quien: 'juego', tipo: 'rotulo', texto: 'Hoy despacha sin ayuda' },
  { clave: 'ui.mapa.caja_lista', quien: 'tendero', tipo: 'bocadillo', texto: 'Caja lista: {n} ladrillos' },
  { clave: 'ui.mapa.mano', quien: 'juego', tipo: 'rotulo', texto: 'Pulsa aquí' },
  // Quien atiende donde no hay tendero (el Huerto): una persona, no la caja (ronda 4: «El Huerto: ¿Me echas una mano?»).
  { clave: 'ui.mapa.quien_atiende', quien: 'juego', tipo: 'rotulo', texto: 'Reme' },

  { clave: 'ui.siguiente.turno', quien: 'juego', tipo: 'boton', texto: 'Échale una mano a {quien}' },
  { clave: 'ui.siguiente.turno_sin_dueno', quien: 'juego', tipo: 'boton', texto: 'Echa una mano en {lugar}' },
  { clave: 'ui.siguiente.turno_detalle', quien: 'juego', tipo: 'rotulo', texto: 'Turno de {n} clientes' },
  { clave: 'ui.siguiente.ronda_detalle', quien: 'juego', tipo: 'rotulo', texto: 'Ronda de obra: {n} cuentas rápidas' },
  { clave: 'ui.siguiente.caja', quien: 'juego', tipo: 'boton', texto: 'Recoge la caja de la noche' },
  { clave: 'ui.siguiente.caja_tienda', quien: 'juego', tipo: 'boton', texto: 'Recoge la caja de {lugar}' },
  { clave: 'ui.siguiente.farol', quien: 'juego', tipo: 'boton', texto: 'Gasta el farol en {lugar}' },
  { clave: 'ui.siguiente.farol_detalle', quien: 'juego', tipo: 'rotulo', texto: '{n} chispas guardadas' },
  { clave: 'ui.siguiente.farol_detalle_una', quien: 'juego', tipo: 'rotulo', texto: '1 chispa guardada' },
  { clave: 'ui.siguiente.ladrillos', quien: 'juego', tipo: 'rotulo', texto: '{n} ladrillos' },
  { clave: 'ui.siguiente.nada', quien: 'juego', tipo: 'rotulo', texto: 'Mira el mapa. El orden lo decides tú.' },
  { clave: 'ui.siguiente.espera', quien: 'juego', tipo: 'rotulo', texto: 'La obra sigue sola. Puedes mirar.' },

  // El panel de una caja
  { clave: 'ui.panel.cerrar', quien: 'juego', tipo: 'boton', texto: 'Cerrar' },
  { clave: 'ui.panel.construir_detalle', quien: 'juego', tipo: 'rotulo', texto: '{n} ladrillos · tarda {m} min' },
  { clave: 'ui.panel.ocupada', quien: 'juego', tipo: 'rotulo', texto: 'La cuadrilla está en {lugar}. Espera a que acabe.' },
  { clave: 'ui.panel.no_toca', quien: 'juego', tipo: 'rotulo', texto: 'Ahora toca otra cosa. Mira «Lo siguiente».' },
  { clave: 'ui.panel.primero_tienda', quien: 'juego', tipo: 'rotulo', texto: 'Primero, una tienda: la Panadería o la Papelería.' },
  { clave: 'ui.mapa.puesto', quien: 'juego', tipo: 'rotulo', texto: '{quien} despacha en un puesto de la calle' },
  { clave: 'ui.panel.dormido', quien: 'juego', tipo: 'rotulo', texto: 'Todavía duerme. Le falta su llave.' },
  { clave: 'ui.panel.mano', quien: 'juego', tipo: 'boton', texto: 'Echar una mano' },
  { clave: 'ui.panel.mano_detalle', quien: 'juego', tipo: 'rotulo', texto: 'Turno de {n} clientes' },
  { clave: 'ui.panel.puesto', quien: 'juego', tipo: 'rotulo', texto: 'Hasta que abras, {quien} despacha en un puesto de la calle.' },
  { clave: 'ui.panel.farol', quien: 'juego', tipo: 'boton', texto: 'Usar el farol aquí' },
  { clave: 'ui.panel.farol_detalle', quien: 'juego', tipo: 'rotulo', texto: '{n} chispas guardadas para esta obra' },
  { clave: 'ui.panel.farol_detalle_una', quien: 'juego', tipo: 'rotulo', texto: '1 chispa guardada para esta obra' },
  { clave: 'ui.panel.ronda_detalle', quien: 'juego', tipo: 'rotulo', texto: '{n} cuentas rápidas para la obra' },
  { clave: 'ui.panel.gestion_detalle', quien: 'juego', tipo: 'rotulo', texto: 'Una cuenta. Si quieres.' },
  { clave: 'ui.panel.sin_obra', quien: 'reme', tipo: 'bocadillo', texto: 'Ahora no hay obra. Las chispas van al farol.' },
  { clave: 'ui.panel.reme', quien: 'reme', tipo: 'bocadillo', texto: 'Aquí guardo el farol y llevo las obras.' },
  { clave: 'ui.panel.abierto_arreglo', quien: 'juego', tipo: 'rotulo', texto: 'Ya está hecho. Queda para siempre.' },
  { clave: 'ui.panel.recoger_detalle', quien: 'juego', tipo: 'rotulo', texto: '{n} ladrillos' },

  // La pantalla de una tarea
  { clave: 'ui.franja.obra', quien: 'juego', tipo: 'rotulo', texto: 'Obra en curso: {lugar}' },
  { clave: 'ui.franja.quedan', quien: 'juego', tipo: 'rotulo', texto: 'Quedan {n} min' },
  { clave: 'ui.franja.queda_poco', quien: 'juego', tipo: 'rotulo', texto: 'Queda menos de 1 min' },
  { clave: 'ui.franja.menos', quien: 'juego', tipo: 'rotulo', texto: '{n} minutos menos' },
  { clave: 'ui.franja.menos_uno', quien: 'juego', tipo: 'rotulo', texto: '1 minuto menos' },
  { clave: 'ui.franja.menos_poco', quien: 'juego', tipo: 'rotulo', texto: 'Un poco menos' },
  { clave: 'ui.franja.sin_obra', quien: 'juego', tipo: 'rotulo', texto: 'Sin obra: las chispas van al farol' },
  { clave: 'ui.franja.mision', quien: 'juego', tipo: 'rotulo', texto: 'Tus primeros clientes' },
  { clave: 'ui.franja.farol', quien: 'juego', tipo: 'rotulo', texto: 'Una luz más en el farol' },
  { clave: 'ui.franja.terminada', quien: 'juego', tipo: 'rotulo', texto: '{lugar}: obra terminada. Espera la cinta.' },
  { clave: 'ui.tarea.cliente', quien: 'juego', tipo: 'rotulo', texto: '{lugar} · cliente {n} de {m}' },
  { clave: 'ui.tarea.cliente_suelto', quien: 'juego', tipo: 'rotulo', texto: '{lugar} · cliente {n}' },
  { clave: 'ui.tarea.ronda', quien: 'juego', tipo: 'rotulo', texto: 'Ronda de obra · cuenta {n} de {m}' },
  { clave: 'ui.tarea.gestion', quien: 'juego', tipo: 'rotulo', texto: 'Lo calculo yo · una cuenta' },
  { clave: 'ui.tarea.revancha', quien: 'juego', tipo: 'rotulo', texto: 'La revancha' },
  { clave: 'ui.tarea.pide', quien: 'juego', tipo: 'rotulo', texto: 'Quién pide' },
  { clave: 'ui.tarea.pequeno', quien: 'juego', tipo: 'rotulo', texto: 'Primero, una cuenta más pequeña' },
  { clave: 'ui.tarea.otra_vez', quien: 'juego', tipo: 'rotulo', texto: 'Ahora, la cuenta de antes' },
  { clave: 'ui.tarea.gemelo', quien: 'juego', tipo: 'rotulo', texto: 'Llega un cliente parecido' },
  { clave: 'ui.tarea.antes', quien: 'juego', tipo: 'rotulo', texto: 'Antes has puesto' },
  { clave: 'ui.tarea.asi_queda', quien: 'juego', tipo: 'rotulo', texto: 'Así queda lo que has puesto' },
  { clave: 'ui.tarea.mira', quien: 'juego', tipo: 'rotulo', texto: 'Míralo en el dibujo' },
  { clave: 'ui.tarea.asi_sale', quien: 'juego', tipo: 'rotulo', texto: 'La cuenta de antes sale así' },
  { clave: 'ui.tarea.prueba_otra', quien: 'juego', tipo: 'rotulo', texto: 'Prueba otra vez' },
  { clave: 'ui.tarea.otra_pista', quien: 'tendero', tipo: 'bocadillo', texto: 'Casi. Míralo despacio y prueba otra vez.' },
  { clave: 'ui.tarea.ejemplo', quien: 'juego', tipo: 'rotulo', texto: 'Un ejemplo parecido, paso a paso' },
  { clave: 'ui.tarea.ejemplo_cerrar', quien: 'juego', tipo: 'boton', texto: 'Cerrar el ejemplo' },
  { clave: 'ui.tarea.respuesta', quien: 'juego', tipo: 'rotulo', texto: 'Respuesta: {n}' },
  { clave: 'ui.tarea.apoyo', quien: 'tendero', tipo: 'bocadillo', texto: 'Mira cómo sale. Ahora, uno parecido.' },
  { clave: 'ui.tarea.ayuda_dada', quien: 'tendero', tipo: 'bocadillo', texto: 'Vamos por partes. Empieza por esto.' },
  { clave: 'ui.tarea.un_cliente', quien: 'juego', tipo: 'rotulo', texto: 'Un cliente' },
  { clave: 'ui.tarea.el_cole', quien: 'juego', tipo: 'rotulo', texto: 'El cole' },
  { clave: 'ui.tarea.la_seno', quien: 'juego', tipo: 'rotulo', texto: 'La seño' },

  // Lo que dicen en la calle después de una tarea
  { clave: 'ui.calle.turno', quien: 'tendero', tipo: 'bocadillo', texto: 'Turno hecho. Toma: {n} ladrillos.' },
  { clave: 'ui.calle.ronda', quien: 'reme', tipo: 'bocadillo', texto: 'Ronda hecha: {n} chispas para la obra.' },
  { clave: 'ui.calle.ronda_una', quien: 'reme', tipo: 'bocadillo', texto: 'Ronda hecha: 1 chispa para la obra.' },
  { clave: 'ui.calle.ronda_cero', quien: 'reme', tipo: 'bocadillo', texto: 'Ronda hecha. La obra sigue a su paso.' },
  { clave: 'ui.calle.gestion', quien: 'reme', tipo: 'bocadillo', texto: 'Cuenta hecha. Se nota en la obra.' },
  { clave: 'ui.calle.gestion_cero', quien: 'reme', tipo: 'bocadillo', texto: 'Cuenta hecha. La obra sigue igual.' },
  { clave: 'ui.calle.obra', quien: 'reme', tipo: 'bocadillo', texto: 'Obra en marcha: {lugar}. Tarda {n} minutos.' },
  { clave: 'ui.calle.caja', quien: 'reme', tipo: 'bocadillo', texto: 'Caja recogida: {n} ladrillos más.' },
  { clave: 'ui.calle.farol', quien: 'reme', tipo: 'bocadillo', texto: 'Farol gastado: {n} chispas para {lugar}.' },
  { clave: 'ui.calle.farol_una', quien: 'reme', tipo: 'bocadillo', texto: 'Farol gastado: 1 chispa para {lugar}.' },
  { clave: 'ui.calle.rebosa', quien: 'reme', tipo: 'bocadillo', texto: 'El farol está lleno. Gástalo en una obra.' },
  { clave: 'ui.calle.rebosa_sin_obra', quien: 'reme', tipo: 'bocadillo', texto: 'El farol está lleno. Guárdalo para la próxima obra.' },
  { clave: 'ui.calle.abierto', quien: 'dire', tipo: 'bocadillo', texto: '{lugar}: persiana arriba. Buen trabajo.' },
  { clave: 'ui.calle.hecho', quien: 'dire', tipo: 'bocadillo', texto: '{lugar}: ya está en su sitio. Buen trabajo.' },

  // La inauguración
  { clave: 'ui.cinta.titulo', quien: 'juego', tipo: 'rotulo', texto: 'Inauguración' },
  { clave: 'ui.cinta.lista', quien: 'reme', tipo: 'bocadillo', texto: '{lugar}: obra terminada. Falta la cinta.' },
  { clave: 'ui.cinta.cinta', quien: 'juego', tipo: 'rotulo', texto: 'C I N T A' },
  { clave: 'ui.cinta.cortada', quien: 'juego', tipo: 'rotulo', texto: 'Cinta cortada' },
  { clave: 'ui.cinta.hueco_tienda', quien: 'juego', tipo: 'rotulo', texto: 'persiana bajada, en gris' },
  { clave: 'ui.cinta.hueco_arreglo', quien: 'juego', tipo: 'rotulo', texto: 'obra terminada, sin estrenar' },
  { clave: 'ui.cinta.hueco_tienda_abierta', quien: 'juego', tipo: 'rotulo', texto: 'persiana arriba' },
  { clave: 'ui.cinta.hueco_arreglo_hecho', quien: 'juego', tipo: 'rotulo', texto: 'recién estrenado' },
  { clave: 'ui.cinta.seguir', quien: 'juego', tipo: 'boton', texto: 'Seguir (Intro)' },

  // El salto a la parte B y la entrada al rato final
  { clave: 'ui.entrada_b.arreglo', quien: 'juego', tipo: 'rotulo', texto: 'un banco' },
  { clave: 'ui.noche.titulo', quien: 'juego', tipo: 'rotulo', texto: 'La caja de la noche' },
  { clave: 'ui.noche.vecinos', quien: 'juego', tipo: 'rotulo', texto: 'De los vecinos' },
  { clave: 'ui.noche.tiendas', quien: 'juego', tipo: 'rotulo', texto: 'De las tiendas abiertas' },
  { clave: 'ui.noche.mejoras', quien: 'juego', tipo: 'rotulo', texto: 'De las mejoras' },
  { clave: 'ui.noche.total', quien: 'juego', tipo: 'rotulo', texto: 'En total' },
  { clave: 'ui.noche.antes', quien: 'juego', tipo: 'rotulo', texto: 'Tienes {n} ladrillos.' },
  { clave: 'ui.noche.despues', quien: 'juego', tipo: 'rotulo', texto: 'Tenías {a} ladrillos. Ahora tienes {b}.' },
  { clave: 'ui.noche.recoger', quien: 'juego', tipo: 'boton', texto: 'Recoger la caja (Intro)' },
  { clave: 'ui.final.titulo', quien: 'juego', tipo: 'rotulo', texto: 'El último rato' },
  { clave: 'ui.retomar.seguimos', quien: 'reme', tipo: 'bocadillo', texto: 'Seguimos donde lo dejaste.' },
  { clave: 'ui.retomar.seguir', quien: 'juego', tipo: 'boton', texto: 'Seguir' },
  { clave: 'ui.retomar.maestro', quien: 'juego', tipo: 'rotulo', texto: 'Si no es tu puesto, avisa a tu maestro.' },

  // El timbre y su resumen
  { clave: 'ui.resumen.abierto', quien: 'juego', tipo: 'resumen', texto: 'Hoy has abierto: {lista}.' },
  { clave: 'ui.resumen.abierto_muchas', quien: 'juego', tipo: 'resumen', texto: 'Hoy has abierto {n} obras: {lista} y más.' },
  { clave: 'ui.resumen.nada_abierto', quien: 'juego', tipo: 'resumen', texto: 'Hoy no has abierto nada nuevo.' },
  { clave: 'ui.resumen.puertas', quien: 'juego', tipo: 'resumen', texto: 'Ahora, cinco minutos con tres puertas.' },
  { clave: 'ui.resumen.final', quien: 'juego', tipo: 'resumen', texto: 'Ya solo queda leer tres preguntas.' },
  { clave: 'ui.resumen.final_monedas', quien: 'juego', tipo: 'resumen', texto: 'Quedan el cajón de monedas y tres preguntas.' },
  { clave: 'ui.resumen.espera', quien: 'juego', tipo: 'rotulo', texto: 'El botón se enciende en tres segundos.' },

  // El final
  { clave: 'ui.fin.titulo', quien: 'juego', tipo: 'rotulo', texto: 'Has llegado al final' },
  { clave: 'ui.fin.gracias', quien: 'reme', tipo: 'bocadillo', texto: 'Gracias por probarlo. El barrio queda apuntado.' },
  { clave: 'ui.fin.pulsa', quien: 'juego', tipo: 'rotulo', texto: 'Pulsa «Terminar» para guardar tu partida.' },
  { clave: 'ui.fin.terminar', quien: 'juego', tipo: 'boton', texto: 'Terminar (Intro)' },
  { clave: 'ui.fin.hecho_titulo', quien: 'juego', tipo: 'rotulo', texto: 'Guardado' },
  { clave: 'ui.fin.hecho', quien: 'juego', tipo: 'rotulo', texto: 'Ya puedes dejar el ordenador.' },
  { clave: 'ui.fin.sin_guardar', quien: 'juego', tipo: 'rotulo', texto: 'Este ordenador no deja guardar. Avisa a tu maestro.' },
  { clave: 'ui.fin.barrio', quien: 'juego', tipo: 'rotulo', texto: 'el barrio, con sus luces' },
  { clave: 'ui.fin.maestro_sin_descarga', quien: 'juego', tipo: 'rotulo', texto: 'Tu maestro copiará los números de este ordenador.' },
  // Lo que el pie de la entrada le dice al maestro de este ordenador
  { clave: 'ui.entrada.marca_monedas', quien: 'juego', tipo: 'rotulo', texto: 'Este ordenador hace el cajón de monedas.' },
  { clave: 'ui.entrada.marca_sin_descarga', quien: 'juego', tipo: 'rotulo', texto: 'Este ordenador no descarga el archivo.' },
  { clave: 'ui.siguiente.compra', quien: 'juego', tipo: 'boton', texto: 'Elige una obra nueva' },
  { clave: 'ui.siguiente.compra_detalle', quien: 'juego', tipo: 'rotulo', texto: 'Hay {n} obras que puedes pagar. Mira el mapa.' },
  { clave: 'ui.siguiente.compra_detalle_una', quien: 'juego', tipo: 'rotulo', texto: 'Hay una obra que puedes pagar. Mira el mapa.' },
  { clave: 'ui.tarea.son', quien: 'juego', tipo: 'rotulo', texto: 'Son {n}.' },
]);

/** Cómo se nombra cada caja dentro de una frase, con su artículo. */
export const CON_ARTICULO = Object.freeze({
  conserjeria: 'la Conserjería',
  panaderia: 'la Panadería',
  papeleria: 'la Papelería',
  huerto: 'el Huerto',
  cancela: 'la cancela',
  fuente: 'la fuente',
  porche: 'el porche',
  albero: 'el albero',
  naranjos: 'los naranjos',
  'pista-pintada': 'la pista',
  'reloj-de-la-fachada': 'el reloj',
  persianas: 'las persianas',
  aula: 'el Aula nueva', // la llave corta del rato final (decisión 4)
});

/** El nombre corto de cada personaje, para la cabecera de su bocadillo. */
export const NOMBRE_DE = Object.freeze({
  reme: 'Reme',
  rafa: 'Rafa',
  yoli: 'Yoli',
  dire: 'El dire',
  apoyo: 'La seño de apoyo',
  juego: '',
});

/** Las frases de sabor de cada tendero al empezar un turno (claves de datos/textos-calle-1.json). */
export const FRASE_DEL_TURNO = Object.freeze({
  rafa: 'c1.comun.rafa.molletes',
  yoli: 'c1.comun.yoli.etiqueta',
  reme: 'c1.comun.reme.refran_mano',
});

/** La pista de un tendero cuando la cuenta no trae la suya. */
export const PISTA_DE = Object.freeze({
  rafa: 'c1.comun.rafa.pista_filas',
  yoli: 'c1.comun.yoli.pista_cajas',
});

/** Los textos de la pantalla, solo para quien los lee con ojos de maestro (la pantalla de datos). */
export const ROTULOS_DE_DATOS = Object.freeze({
  titulo: 'Datos de este puesto',
  titulo_sin_sesion: 'Este ordenador · todavía no hay ninguna partida',
  sin_sesion: 'Aquí solo se deciden las dos marcas de este ordenador. Los números salen cuando hay una partida.',
  volver_sin_sesion: 'Volver a la entrada',
  // Solo sale si la partida se jugó con los dibujos (prototipo/?dibujos): no es de un niño del piloto.
  con_dibujos: 'Jugada con dibujos (?dibujos): no es del piloto. Bórrala antes de que juegue un niño.',
  guardado_si: 'El registro está guardado en este navegador.',
  guardado_no: 'Este navegador NO deja guardar: copia estos números a mano.',
  descargar: 'Descargar el archivo',
  volver: 'Volver al juego',
  nueva: 'Empezar otra (esta se guarda aparte)',
  nueva_seguro: '¿Empezar otra? Esta partida no se borra: se guarda aparte.',
  nueva_palabra: 'OTRA',
  nueva_no: 'No, dejarla',
  borrar: 'Borrar del todo este ordenador',
  borrar_seguro: '¿Borrar del todo? No queda ninguna copia. Descarga antes el archivo, o copia los números.',
  borrar_palabra: 'BORRAR',
  para_hacerlo: 'Para hacerlo, teclea esta palabra:',
  tecleado: 'Llevas tecleado:',
  descargado: 'Archivo descargado. Para descargarlo otra vez, pulsa el botón.',
  marcas: 'Este ordenador · lo decide el maestro · «Borrar del todo» no lo quita',
  marca_monedas_si: 'Cajón de monedas: SÍ',
  marca_monedas_no: 'Cajón de monedas: NO',
  marca_descarga_si: 'Descarga al terminar: SÍ',
  marca_descarga_no: 'Descarga al terminar: NO',
  cambiar: 'Pulsa para cambiar',
  marca_seguro: '¿Cambiar esta marca del ordenador? Es cosa del maestro.',
  marca_palabra: 'CAMBIAR',
  descargar_seguro: 'Este ordenador está marcado para NO descargar (sin visto bueno de la dirección). ¿Descargar de todos modos?',
  descargar_palabra: 'DESCARGAR',
  hay_aparte: 'En este navegador hay además otra partida apartada.',
  apartada: 'Esta es la partida apartada, no la de ahora.',
  anterior: 'Descargar la partida anterior',
  sin_dato: '—',
  sin_llave_corta: 'no le tocó',
  comprada: 'comprada',
  sin_comprar: 'sin comprar',
  inaugurada: 'inaugurada',
  sin_salto: 'no',
  con_tarea: 'con una tarea a medias',
});

/** La puerta del maestro «#saltar» (decisión 6): para el maestro, no para el niño. */
export const ROTULOS_DE_SALTAR = Object.freeze({
  titulo: 'Saltar a los tres enunciados',
  esta_en: 'Ahora está en:',
  que_pasa: 'Lo hecho hasta aquí se queda guardado. Se salta lo que falta, también el cajón de monedas.',
  para_hacerlo: 'Para saltar, teclea esta palabra:',
  palabra: 'SALTAR',
  tecleado: 'Llevas tecleado:',
  volver: 'No, volver al juego',
  sin_partida: 'En este ordenador no hay ninguna partida de hoy.',
  no_hace_falta: 'No hay nada que saltar: aún no ha empezado, o ya está en los enunciados.',
});
