// Lista única de las maquetas y de sus estados.
// La usan capturar.js (hace las capturas) y comprobar.js (mide letras, botones y contraste).
// Si se añade una maqueta o un estado, se apunta aquí y en index.html.

export const maquetas = [
  { archivo: '01-portada', titulo: 'Portada con el barrio dormido', estados: ['La primera vez', 'Ya hay fichas', 'El barrio duerme'] },
  { archivo: '02-mapa', titulo: 'El mapa de la calle en plena jornada', estados: ['Huerto en obras', 'Aula con llave', 'Panadería abierta', 'Solar dormido'] },
  { archivo: '03-turno-bandejas', titulo: 'Turno en la Panadería: el de las bandejas', estados: ['Llenando bandejas', 'Tras acertar: salta la franja', 'Un fallo se ve en las bandejas'] },
  { archivo: '04-vuelta-monedas', titulo: 'La vuelta con monedas', estados: ['Poniendo monedas', 'Un fallo abre el cajón'] },
  { archivo: '05-pedido-tablon', titulo: 'Pedido del tablón con las barras', estados: ['El tablón: tres pedidos', 'Problema con dos dibujos de barras', 'Un fallo se ve en las barras'] },
  { archivo: '06-ronda-obra', titulo: 'Ronda de obra', estados: ['Cuenta 2 de 5', 'Ronda hecha'] },
  { archivo: '07-inauguracion', titulo: 'Inauguración', estados: ['Antes de cortar la cinta', 'La ola de color', 'La caja de la noche', 'El título de la calle'] },
  { archivo: '08-timbre', titulo: 'El timbre: resumen y resguardo', estados: ['El resumen de Vera', 'Con aviso para el maestro'] },
  { archivo: '09-talleres', titulo: 'Talleres de tarde: elegir qué practicar', estados: ['Las puertas, con dos carteles y el reto', 'Una destreza concreta', 'El reto con tiempo: elegir', 'Modo tranquilo y cartel de la clase'] },
  { archivo: '10-tanda', titulo: 'Una tanda de los talleres', estados: ['Cuenta 4 de 10', 'Tanda terminada', 'Reto con tiempo: cuenta 6 de 10', 'Reto terminado: la marca'] },
  { archivo: '11-libreta', titulo: 'Mi libreta, con medallas', estados: ['En la jornada 3', 'Más adelante'] },
  { archivo: '12-carne', titulo: 'Carné de delegado', estados: ['Elegir el alias', 'El carné para copiar', 'El carné con título'] },
  { archivo: '13-maestro-montaje', titulo: 'Zona del maestro: el montaje', estados: ['El montaje', 'Los bloques abiertos'] },
];

// Todas las combinaciones maqueta + estado, en orden.
export function pantallas() {
  const lista = [];
  for (const m of maquetas) {
    m.estados.forEach((nombre, i) => {
      lista.push({ archivo: m.archivo, titulo: m.titulo, estado: i + 1, nombre, captura: `${m.archivo}-e${i + 1}.png` });
    });
  }
  return lista;
}
