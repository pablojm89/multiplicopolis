// Matemópolis · piezas de medida del piloto · los textos de las tres páginas sueltas.
//
// Tienen la misma forma y las mismas reglas que los de datos/textos-calle-1.json: doce
// palabras como mucho por texto (seis en un botón), ninguno le pone género al jugador y
// ninguno dice «mal». Lo vigila pruebas/piezas-de-medida.test.js.
//
// Las únicas palabras de operación que hay en estas páginas son las de los cuatro botones de
// «¿Qué operación es?» (medida/enunciados-del-piloto.js): ahí son la respuesta, no una pista.
// Los comodines van entre llaves: {n}, {lugar}… Los rellena la pantalla.

export const TEXTOS_DE_MEDIDA = Object.freeze([
  // Comunes a las tres páginas
  { clave: 'med.no_carga', quien: 'juego', tipo: 'rotulo', texto: 'No se ha podido cargar. Avisa a tu maestro.' },
  { clave: 'med.sin_partida', quien: 'juego', tipo: 'rotulo', texto: 'En este ordenador no hay ninguna partida de hoy.' },
  { clave: 'med.otra_pestana', quien: 'juego', tipo: 'rotulo', texto: 'El juego ya está abierto en otra pestaña.' },
  { clave: 'med.cierra_esta', quien: 'juego', tipo: 'rotulo', texto: 'Cierra esta pestaña y sigue en la otra.' },
  { clave: 'med.abre_el_juego', quien: 'juego', tipo: 'rotulo', texto: 'Abre primero el juego.' },
  { clave: 'med.volver', quien: 'juego', tipo: 'boton', texto: 'Volver al juego (Intro)' },
  { clave: 'med.seguir', quien: 'juego', tipo: 'boton', texto: 'Seguir (Intro)' },
  { clave: 'med.empezar', quien: 'juego', tipo: 'boton', texto: 'Empezar (Intro)' },
  { clave: 'med.flechas', quien: 'juego', tipo: 'rotulo', texto: 'Con el teclado: flechas e Intro.' },

  // Las tres puertas
  { clave: 'med.puertas.antes', quien: 'juego', tipo: 'rotulo', texto: 'Las puertas se abren cuando suena el timbre.' },
  { clave: 'med.puertas.despues', quien: 'juego', tipo: 'rotulo', texto: 'El rato de las puertas ya ha pasado.' },
  { clave: 'med.puertas.cambiar', quien: 'juego', tipo: 'boton', texto: 'Cambiar de puerta' },
  { clave: 'med.puertas.se_acaba', quien: 'juego', tipo: 'rotulo', texto: 'Se acaba el rato de las puertas.' },

  // Decorar
  { clave: 'med.decorar.elige', quien: 'juego', tipo: 'rotulo', texto: 'Pulsa una caja abierta y elige su color.' },
  { clave: 'med.decorar.sin_cajas', quien: 'juego', tipo: 'rotulo', texto: 'Todavía no hay ninguna caja abierta.' },
  { clave: 'med.decorar.color', quien: 'juego', tipo: 'rotulo', texto: 'Color del borde: {lugar}' },
  { clave: 'med.decorar.calle', quien: 'juego', tipo: 'rotulo', texto: 'La calle: pon tres bancos donde quieras' },
  { clave: 'med.decorar.bancos', quien: 'juego', tipo: 'rotulo', texto: 'Bancos puestos: {n} de 3' },
  { clave: 'med.decorar.hueco', quien: 'juego', tipo: 'boton', texto: 'Hueco {n}' },
  { clave: 'med.decorar.banco', quien: 'juego', tipo: 'boton', texto: 'Banco' },
  { clave: 'med.decorar.sin_color', quien: 'juego', tipo: 'boton', texto: 'Sin color' },
  { clave: 'med.decorar.azul', quien: 'juego', tipo: 'boton', texto: 'Azul' },
  { clave: 'med.decorar.verde', quien: 'juego', tipo: 'boton', texto: 'Verde' },
  { clave: 'med.decorar.naranja', quien: 'juego', tipo: 'boton', texto: 'Naranja' },
  { clave: 'med.decorar.rojo', quien: 'juego', tipo: 'boton', texto: 'Rojo' },
  { clave: 'med.decorar.morado', quien: 'juego', tipo: 'boton', texto: 'Morado' },

  // El álbum
  { clave: 'med.album.titulo', quien: 'juego', tipo: 'rotulo', texto: 'Lo que has inaugurado' },
  { clave: 'med.album.vacio', quien: 'juego', tipo: 'rotulo', texto: 'Todavía no has inaugurado nada.' },
  { clave: 'med.album.linea_a', quien: 'juego', tipo: 'rotulo', texto: '{lugar}: el primer día, minuto {n}' },
  { clave: 'med.album.linea_b', quien: 'juego', tipo: 'rotulo', texto: '{lugar}: tres semanas después, minuto {n}' },
  { clave: 'med.album.mando', quien: 'juego', tipo: 'rotulo', texto: 'El barrio, antes y después' },
  { clave: 'med.album.antes', quien: 'juego', tipo: 'boton', texto: 'Antes' },
  { clave: 'med.album.despues', quien: 'juego', tipo: 'boton', texto: 'Después' },

  // ¿Qué operación es? (en la puerta y al final)
  { clave: 'med.op.instruccion', quien: 'juego', tipo: 'rotulo', texto: 'Lee y elige. No hay que calcular.' },
  { clave: 'med.op.numero', quien: 'juego', tipo: 'rotulo', texto: 'Pregunta {n} de {m}' },
  { clave: 'med.op.botones', quien: 'juego', tipo: 'rotulo', texto: '¿Qué harías con los números?' },
  { clave: 'med.op.bien', quien: 'juego', tipo: 'rotulo', texto: 'Eso es: {cuenta}' },
  { clave: 'med.op.era', quien: 'juego', tipo: 'rotulo', texto: 'Aquí tocaba: {cuenta}' },
  { clave: 'med.op.otra', quien: 'juego', tipo: 'boton', texto: 'Otra (Intro)' },
  { clave: 'med.op.fin', quien: 'juego', tipo: 'rotulo', texto: 'Ya has visto las cinco. Puedes dar otra vuelta.' },
  { clave: 'med.op.vuelta', quien: 'juego', tipo: 'boton', texto: 'Otra vuelta (Intro)' },

  // Los tres enunciados del final
  { clave: 'med.fin.titulo', quien: 'juego', tipo: 'rotulo', texto: 'Tres preguntas para leer' },
  { clave: 'med.fin.calma', quien: 'reme', tipo: 'bocadillo', texto: 'Lee con calma. No hay que calcular nada.' },
  { clave: 'med.fin.elige', quien: 'reme', tipo: 'bocadillo', texto: 'Solo elige qué harías con los números.' },
  { clave: 'med.fin.ejemplo', quien: 'juego', tipo: 'rotulo', texto: 'Mira un ejemplo' },
  { clave: 'med.fin.ejemplo_boton', quien: 'juego', tipo: 'rotulo', texto: 'Aquí se pulsaría este botón:' },
  { clave: 'med.fin.antes', quien: 'juego', tipo: 'rotulo', texto: 'Las preguntas llegan al final del juego.' },
  { clave: 'med.fin.despues', quien: 'juego', tipo: 'rotulo', texto: 'Ya has contestado las tres preguntas.' },

  // El cajón de monedas
  { clave: 'med.mon.titulo', quien: 'juego', tipo: 'rotulo', texto: 'El cajón de monedas' },
  { clave: 'med.mon.intro_cuatro', quien: 'reme', tipo: 'bocadillo', texto: 'Vas a juntar cuatro cantidades con monedas.' },
  { clave: 'med.mon.intro_maneras', quien: 'reme', tipo: 'bocadillo', texto: 'Dos pulsando y dos arrastrando con el ratón.' },
  { clave: 'med.mon.antes', quien: 'juego', tipo: 'rotulo', texto: 'El cajón de monedas llega al final del juego.' },
  { clave: 'med.mon.numero', quien: 'juego', tipo: 'rotulo', texto: 'Cantidad {n} de {m}' },
  { clave: 'med.mon.junta', quien: 'juego', tipo: 'rotulo', texto: 'Junta' },
  { clave: 'med.mon.como_clic', quien: 'reme', tipo: 'bocadillo', texto: 'Ahora, pulsando: pulsa cada moneda del cajón.' },
  { clave: 'med.mon.como_arrastre', quien: 'reme', tipo: 'bocadillo', texto: 'Ahora, arrastrando: lleva cada moneda hasta el platillo.' },
  { clave: 'med.mon.platillo', quien: 'juego', tipo: 'rotulo', texto: 'El platillo' },
  { clave: 'med.mon.vacio_clic', quien: 'juego', tipo: 'rotulo', texto: 'Aquí caen las monedas que pulses.' },
  { clave: 'med.mon.vacio_arrastre', quien: 'juego', tipo: 'rotulo', texto: 'Suelta aquí las monedas.' },
  { clave: 'med.mon.cajon_clic', quien: 'juego', tipo: 'rotulo', texto: 'El cajón: pulsa una moneda o su tecla' },
  { clave: 'med.mon.cajon_arrastre', quien: 'juego', tipo: 'rotulo', texto: 'El cajón: arrastra las monedas con el ratón' },
  { clave: 'med.mon.quitar', quien: 'juego', tipo: 'boton', texto: 'Quitar la última' },
  { clave: 'med.mon.listo', quien: 'juego', tipo: 'boton', texto: 'Listo (Intro)' },
  { clave: 'med.mon.aun_no', quien: 'reme', tipo: 'bocadillo', texto: 'No sale {dinero}. Cuenta otra vez.' },
  { clave: 'med.mon.pon_monedas', quien: 'reme', tipo: 'bocadillo', texto: 'Pon monedas en el platillo.' },
  { clave: 'med.mon.bien', quien: 'reme', tipo: 'bocadillo', texto: 'Eso es: {dinero}.' },
  { clave: 'med.mon.arrastrala', quien: 'reme', tipo: 'bocadillo', texto: 'Aquí se arrastra: llévala al platillo sin soltar el botón.' },
  { clave: 'med.mon.pulsala', quien: 'reme', tipo: 'bocadillo', texto: 'Aquí no se arrastra: pulsa la moneda.' },
  { clave: 'med.mon.quitar_arrastre', quien: 'juego', tipo: 'rotulo', texto: 'Para quitar una, arrástrala fuera del platillo.' },
  { clave: 'med.mon.quitar_clic', quien: 'juego', tipo: 'rotulo', texto: 'Para quitar una, púlsala en el platillo.' },
  { clave: 'med.mon.lleno', quien: 'reme', tipo: 'bocadillo', texto: 'No caben más monedas en el platillo.' },
  { clave: 'med.mon.pasar', quien: 'juego', tipo: 'boton', texto: 'Pasar a la siguiente' },
  { clave: 'med.mon.fin', quien: 'reme', tipo: 'bocadillo', texto: 'Ya está. Gracias por probar las dos maneras.' },

  // La puerta del maestro del cajón de monedas (monedas.html#maestro). No lo lee ningún niño.
  { clave: 'med.maestro.titulo', quien: 'juego', tipo: 'rotulo', texto: 'Para el maestro: el cajón de monedas' },
  { clave: 'med.maestro.si', quien: 'juego', tipo: 'rotulo', texto: 'Este ordenador SÍ hará el cajón de monedas.' },
  { clave: 'med.maestro.no', quien: 'juego', tipo: 'rotulo', texto: 'Este ordenador NO hará el cajón de monedas.' },
  { clave: 'med.maestro.cuando', quien: 'juego', tipo: 'rotulo', texto: 'Sale solo, antes de las tres preguntas del final.' },
  { clave: 'med.maestro.poner', quien: 'juego', tipo: 'boton', texto: 'Que lo haga' },
  { clave: 'med.maestro.quitar', quien: 'juego', tipo: 'boton', texto: 'Que no lo haga' },
  { clave: 'med.maestro.sin_memoria', quien: 'juego', tipo: 'rotulo', texto: 'Este navegador no deja guardarlo. Abre la página a mano.' },
]);

/** Los cinco colores del borde, con su nombre: nunca se distinguen solo por el color. */
export const COLORES_DEL_BORDE = Object.freeze([
  Object.freeze({ id: 'azul', clave: 'med.decorar.azul', color: '#1f5fa8' }),
  Object.freeze({ id: 'verde', clave: 'med.decorar.verde', color: '#2e7d32' }),
  Object.freeze({ id: 'naranja', clave: 'med.decorar.naranja', color: '#d9730d' }),
  Object.freeze({ id: 'rojo', clave: 'med.decorar.rojo', color: '#c62828' }),
  Object.freeze({ id: 'morado', clave: 'med.decorar.morado', color: '#6a3fa0' }),
]);
