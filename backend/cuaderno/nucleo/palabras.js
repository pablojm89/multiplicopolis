// Las dos listas cerradas de las que salen los usuarios y las contraseñas (diseño, apartados 3.1 y 3.2).
// Ninguna palabra lleva tilde ni eñe. Cambiar estas listas no afecta a los usuarios ni a las contraseñas ya creados.

// 60 animales: con los números del 10 al 99 dan 5.400 usuarios posibles.
export const ANIMALES = (
  "lince nutria buho zorro lobo oso ciervo tejon erizo ardilla liebre conejo halcon aguila gaviota delfin pulpo rana grillo abeja " +
  "mariposa libelula cangrejo camaleon lagarto koala panda tigre leon jirafa cebra camello canguro pinguino flamenco garza cuervo gorrion jilguero mirlo " +
  "cisne gallo caballo jabali gamo corzo liron salmon trucha tiburon medusa orca castor mapache tucan colibri lechuza grulla gacela puma"
).split(" ");

// 500 palabras: con dos cifras detrás (00 a 99) dan 50.000 contraseñas posibles.
// Ninguna es un animal de la lista de arriba: una tarjeta «Usuario caballo-40 · Contraseña jirafa95» haría que un
// niño tocase «Jirafa 41» en la lista y gastara los intentos de un compañero. Lo vigila una prueba.
export const PALABRAS = [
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
