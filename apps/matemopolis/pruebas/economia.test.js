// Pruebas de la economía y del reloj de Matemópolis (capítulo 1).
//
// Uso:  node --test apps/matemopolis/pruebas/economia.test.js      (o, desde apps/matemopolis/:  node --test)
//
// Tres grupos:
//   1. Los datos (datos/economia.json) son leíbles por un niño de 3.º y no se contradicen.
//   2. Las reglas (sim/economia.js) hacen lo que dice diseno/01-economia-y-reloj.md.
//   3. «La comprobación que importa» del apartado 2.1 del concepto y las siete cotas del final
//      de su apartado 7, medidas con los alumnos robot de herramientas/simular-economia.js.
//
// Las pruebas marcadas «todo» son cotas que hoy NO se cumplen y se sabe por qué (está contado
// en el apartado 8 del documento). Node las ejecuta y las enseña como pendientes, sin dar la
// tanda por fallada: así el número sigue a la vista cada vez que alguien toque un precio.

import { describe, it, before } from 'node:test';
import assert from 'node:assert/strict';
import * as eco from '../sim/economia.js';
import * as sim from '../herramientas/simular-economia.js';

const datos = sim.leerDatos();
const MIN = 60;

// Una partida en la tercera jornada, como la de Vera: dos tiendas, cancela y los arreglos de la semana 2.
function partidaDeLaSemana3() {
  const p = eco.crearPartida(datos);
  p.hechas.push('panaderia', 'papeleria', 'cancela', 'albero', 'naranjos');
  p.primera_tienda = 'panaderia';
  p.jornadas_jugadas = 2;
  p.ladrillos = 230;
  p.estrellas = 4;
  return p;
}

function abrir(p, semana = 3, extra = {}) {
  return eco.abrirJornada(p, datos, { semana, ...extra }).partida;
}

// =============================================================================================
describe('1. Los datos de la primera calle', () => {
  const cat = eco.catalogo(datos).lista;

  it('cada bloque del archivo lleva su comentario', () => {
    for (const [clave, bloque] of Object.entries(datos)) {
      if (bloque && typeof bloque === 'object' && !Array.isArray(bloque)) {
        assert.ok(typeof bloque.comentario === 'string' && bloque.comentario.length > 20, `falta el comentario de «${clave}»`);
      }
    }
  });

  it('todos los precios son enteros redondos (múltiplos de 10) y caben en 9 999', () => {
    const precios = [...cat.map((o) => [o.id, o.precio]), ...datos.adornos.lista.map((a) => [a.id, a.precio])];
    for (const [id, precio] of precios) {
      assert.ok(Number.isInteger(precio) && precio >= 0 && precio <= 9999, `${id}: ${precio}`);
      assert.equal(precio % 10, 0, `${id} cuesta ${precio}, que no es múltiplo de 10`);
    }
  });

  it('las cajas y las pagas son múltiplos de 5, para que los ladrillos siempre acaben en 0 o en 5', () => {
    const cifras = [datos.inicio.ladrillos, datos.inicio.mision_tres_clientes_paga, datos.turnos.caja_puesto, datos.turnos.caja_tienda,
      datos.pedidos.caja, datos.caja_de_la_noche.vecinos, datos.caja_de_la_noche.por_tienda_abierta, datos.caja_de_la_noche.por_mejora,
      datos.almacen.base, datos.almacen.por_arreglo, datos.hucha_de_la_fiesta.meta, datos.gestion.descuento_presupuesto];
    for (const c of cifras) assert.equal(c % 5, 0, `${c} no es múltiplo de 5`);
  });

  it('los números que fija el concepto siguen siendo los del concepto', () => {
    assert.equal(datos.jornada.minutos, 25);
    assert.equal(datos.jornada.jornadas_del_capitulo, 12);
    assert.equal(datos.inicio.ladrillos, 80);
    assert.equal(eco.obraDelCatalogo(datos, 'panaderia').precio, 50);
    assert.equal(eco.obraDelCatalogo(datos, 'papeleria').precio, 50);
    assert.deepEqual([eco.obraDelCatalogo(datos, 'cancela').precio, eco.obraDelCatalogo(datos, 'cancela').obra_min], [60, 8]);
    assert.deepEqual([eco.obraDelCatalogo(datos, 'huerto').precio, eco.obraDelCatalogo(datos, 'huerto').obra_min], [240, 24]);
    assert.deepEqual([eco.obraDelCatalogo(datos, 'aula').precio, eco.obraDelCatalogo(datos, 'aula').obra_min], [100, 24]);
    assert.equal(eco.obraDelCatalogo(datos, 'fuente').precio, 40);
    assert.deepEqual([eco.obraDelCatalogo(datos, 'porche').precio, eco.obraDelCatalogo(datos, 'porche').obra_min], [50, 10]);
    assert.deepEqual([datos.turnos.caja_puesto, datos.turnos.caja_tienda], [30, 50]);
    assert.deepEqual([datos.turnos.clientes_normal, datos.turnos.clientes_corto], [5, 3]);
    assert.deepEqual(datos.caja_de_la_noche.vecinos + 2 * datos.caja_de_la_noche.por_tienda_abierta, 50);
    assert.equal(datos.caja_de_la_noche.por_mejora, 5);
    assert.deepEqual([datos.chispas.ronda, datos.chispas.gestion, datos.chispas.turno['5'], datos.chispas.turno['3'], datos.chispas.pedido['3'], datos.chispas.pedido['1']], [1, 2, 2, 3, 4, 8]);
    assert.equal(datos.chispas.minutos_por_chispa, 1);
    assert.equal(datos.farol.capacidad, 6);
    assert.deepEqual([datos.tope_de_paga.turnos, datos.tope_de_paga.pedidos, datos.tope_de_paga.parte_despues_del_tope], [4, 2, 0.5]);
    assert.equal(datos.adelanto_de_la_noche.minutos, 15);
    assert.deepEqual([datos.jornada.tope_por_dia, datos.jornada.tope_por_semana], [1, 3]);
  });

  it('el calendario tiene las 12 semanas y cada obra se abre en una sola', () => {
    assert.deepEqual(datos.calendario.semanas.map((s) => s.semana), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]);
    const abiertas = datos.calendario.semanas.flatMap((s) => s.abre);
    assert.equal(new Set(abiertas).size, abiertas.length, 'hay una obra abierta dos veces');
    for (const id of abiertas) assert.ok(eco.catalogo(datos).porId[id], `el calendario abre «${id}», que no existe`);
    for (const obra of cat) {
      if (datos.inicio.hechas.includes(obra.id)) continue;
      assert.ok(abiertas.includes(obra.id), `«${obra.id}» no se abre en ninguna semana`);
    }
  });

  it('cada mejora es de un lugar que existe, y la llave del lugar llega antes que su mejora', () => {
    for (const m of datos.mejoras.lista) {
      const lugar = eco.catalogo(datos).porId[m.lugar];
      assert.ok(lugar && lugar.tipo === 'lugar', `${m.id}: lugar «${m.lugar}»`);
      assert.ok(lugar.semana <= eco.obraDelCatalogo(datos, m.id).semana);
    }
  });

  it('la hucha de la fiesta tiene tope, que es el número más alto del ciclo, y su meta cabe de sobra', () => {
    assert.equal(datos.hucha_de_la_fiesta.tope, 9999);
    assert.ok(datos.hucha_de_la_fiesta.meta < datos.hucha_de_la_fiesta.tope);
  });

  it('el almacén, con todos los arreglos hechos, tampoco pasa de 9 999', () => {
    assert.ok(datos.almacen.base + datos.almacen.por_arreglo * datos.arreglos.lista.length <= 9999);
  });

  it('las dos variantes de la calle que esperan decisión son de números leíbles: precios redondos y cada obra en una sola semana', () => {
    const d = sim.variante(datos, 'una-pequena-por-llave');
    const lista = eco.catalogo(d).lista;
    assert.equal(lista.length - d.inicio.hechas.length, 26);
    const abiertas = d.calendario.semanas.flatMap((x) => x.abre);
    assert.equal(new Set(abiertas).size, abiertas.length);
    for (const semana of [5, 6, 7, 8, 9, 10]) {
      const pequenas = lista.filter((o) => o.semana === semana && o.precio <= 80 && o.tipo === 'arreglo');
      assert.equal(pequenas.length, 1, `semana ${semana}: una obra pequeña`);
      assert.equal(pequenas[0].precio % 10, 0);
    }
    const m = sim.variante(datos, 'mejoras-que-rinden');
    assert.equal(m.caja_de_la_noche.por_mejora % 5, 0);
    assert.equal(m.turnos.caja_tienda_mejorada % 5, 0);
  });

  it('el almacén vacío de arreglos ya alcanza para la compra más cara', () => {
    const masCara = Math.max(...cat.map((o) => o.precio));
    assert.ok(datos.almacen.base >= masCara, `almacén ${datos.almacen.base}, compra más cara ${masCara}`);
  });

  it('los niveles del cole piden cosas que se pueden conseguir', () => {
    const arreglos = datos.arreglos.lista.length;
    for (const n of datos.cole.niveles) {
      const semana = eco.obraDelCatalogo(datos, n.id).semana;
      const arreglosAbiertos = cat.filter((o) => o.tipo === 'arreglo' && o.semana <= semana).length;
      assert.ok(n.pide_arreglos <= arreglosAbiertos && n.pide_arreglos <= arreglos, `${n.id} pide ${n.pide_arreglos} arreglos y en su semana hay ${arreglosAbiertos}`);
      // Con dos estrellas por semana desde la segunda, quien no falta llega a tiempo.
      assert.ok(n.pide_estrellas <= eco.estrellasDeReferencia(datos, semana), `${n.id} pide ${n.pide_estrellas} estrellas`);
    }
  });

  it('la referencia de estrellas del calendario no baja nunca y sigue después de la semana 12', () => {
    for (let s = 2; s <= 20; s += 1) assert.ok(eco.estrellasDeReferencia(datos, s) >= eco.estrellasDeReferencia(datos, s - 1));
    assert.equal(eco.estrellasDeReferencia(datos, 1), 0);
    assert.equal(eco.estrellasDeReferencia(datos, 14), eco.estrellasDeReferencia(datos, 12) + 4);
  });
});

// =============================================================================================
describe('2. Las reglas', () => {
  it('los primeros cinco minutos cuadran con el concepto: 80 − 50 = 30, + 30 = 60, − 60 = 0', () => {
    let p = abrir(eco.crearPartida(datos), 1);
    assert.equal(p.ladrillos, 80);
    assert.equal(p.jornada.caja_de_la_noche, 0, 'la primera jornada no tiene caja de la noche');
    let r = eco.comprar(p, datos, 'papeleria', 1);
    assert.ok(r.ok);
    assert.equal(r.eventos[0].minutos, 2, 'la primera tienda tarda 2 minutos');
    p = r.partida;
    assert.equal(p.ladrillos, 30);
    p = eco.avanzar(p, datos, 15).partida;
    r = eco.anotarAcierto(p, datos, 'gestion'); // «2 bandejas de 5 molletes»: 2 chispas
    p = r.partida;
    assert.ok(p.hechas.includes('papeleria'), 'con el primer acierto la obra termina');
    p = eco.cobrarMisionDeTresClientes(p, datos).partida;
    assert.equal(p.ladrillos, 60);
    r = eco.comprar(p, datos, 'cancela', 1);
    p = r.partida;
    assert.equal(p.ladrillos, 0);
    assert.equal(p.obras[0].restante_seg, 8 * MIN);
    assert.equal(eco.minutosDeObra(p, datos, 'panaderia'), 25, 'la otra tienda ya tarda lo normal');
  });

  it('la caja de la noche de la tercera jornada es de 50: 30 de los vecinos y 10 de cada tienda', () => {
    const caja = eco.cajaDeLaNoche(partidaDeLaSemana3(), datos);
    assert.deepEqual([caja.vecinos, caja.tiendas, caja.mejoras, caja.total], [30, 20, 0, 50]);
    const p = partidaDeLaSemana3();
    p.hechas.push('horno-nuevo');
    assert.equal(eco.cajaDeLaNoche(p, datos).total, 55, 'una mejora deja 5 más');
  });

  it('la caja de la noche es la misma tras un día o tras un mes, y se recoge una sola vez', () => {
    const p = abrir(partidaDeLaSemana3(), 3, { hoy: '2027-01-25' });
    const q = abrir(partidaDeLaSemana3(), 7, { hoy: '2027-02-22' });
    assert.equal(p.jornada.caja_de_la_noche, 50);
    assert.equal(q.jornada.caja_de_la_noche, 50);
    const r = eco.recogerCajaDeLaNoche(p, datos);
    assert.equal(r.partida.ladrillos, 280, '230 + 50, como Vera');
    assert.equal(eco.recogerCajaDeLaNoche(r.partida, datos).partida.ladrillos, 280);
  });

  it('el turno de Vera: cuatro a la primera y uno corregido dejan 45 ladrillos; la revancha no cambia la caja', () => {
    const p = abrir(partidaDeLaSemana3());
    const r = eco.cobrarTurno(p, datos, { lugar: 'panaderia', resultados: ['primera', 'primera', 'primera', 'corregido', 'primera'], revancha: 'primera' });
    assert.equal(r.ladrillos, 45);
    assert.equal(r.bien_atendido, true);
  });

  it('el turno corto reparte la misma caja que el normal, y el puesto provisional paga 30', () => {
    const p = abrir(partidaDeLaSemana3());
    assert.equal(eco.cajaDelTurno(p, datos, { lugar: 'panaderia', resultados: ['primera', 'primera', 'primera'] }).ladrillos, 50);
    assert.equal(eco.cajaDelTurno(p, datos, { lugar: 'panaderia', resultados: Array(5).fill('primera') }).ladrillos, 50);
    assert.equal(eco.cajaDelTurno(p, datos, { lugar: 'huerto', resultados: Array(5).fill('primera') }).ladrillos, 30, 'el Huerto aún es un puesto');
    assert.equal(eco.cajaDelTurno(p, datos, { lugar: 'huerto', resultados: ['primera', 'primera', 'primera'] }).ladrillos, 30);
    for (const resultados of [['primera', 'corregido', 'corregido'], ['corregido', 'corregido', 'corregido'], ['primera', 'primera', 'corregido']]) {
      assert.equal(eco.cajaDelTurno(p, datos, { lugar: 'panaderia', resultados }).ladrillos % 5, 0);
    }
  });

  it('el pedido de Vera: tres problemas y uno corregido pagan 50 y dan la estrella del tablón', () => {
    const p = abrir(partidaDeLaSemana3());
    const r = eco.cobrarPedido(p, datos, { resultados: ['primera', 'primera', 'corregido'] });
    assert.equal(r.ladrillos, 50);
    assert.ok(r.partida.jornada.estrellas_hoy.includes('tablon'));
    assert.equal(eco.cajaDelPedido(p, datos, { resultados: ['primera'] }).ladrillos, 60, 'el pedido corto paga lo mismo');
    assert.equal(eco.cajaDelPedido(p, datos, { resultados: ['primera', 'primera'] }).ladrillos, 60);
  });

  it('las chispas por acierto son las del concepto, y los pedidos de dos y de tres problemas dan lo mismo en total', () => {
    assert.equal(eco.chispasPorAcierto(datos, 'ronda'), 1);
    assert.equal(eco.chispasPorAcierto(datos, 'gestion'), 2);
    assert.equal(eco.chispasPorAcierto(datos, 'turno', 5), 2);
    assert.equal(eco.chispasPorAcierto(datos, 'turno', 3), 3);
    assert.equal(eco.chispasPorAcierto(datos, 'pedido', 3), 4);
    assert.equal(eco.chispasPorAcierto(datos, 'pedido', 1), 8);
    assert.equal(2 * eco.chispasPorAcierto(datos, 'pedido', 2), 3 * eco.chispasPorAcierto(datos, 'pedido', 3));
  });

  it('una chispa quita un minuto de obra; sin obra va al farol, que guarda 6; lo demás, a la hucha', () => {
    let p = abrir(partidaDeLaSemana3());
    p = eco.recogerCajaDeLaNoche(p, datos).partida;
    p = eco.comprar(p, datos, 'huerto', 3).partida;
    p = eco.anotarAcierto(p, datos, 'turno', 5).partida;
    assert.equal(p.obras[0].restante_seg, 22 * MIN);
    // Sin obra en marcha:
    let q = abrir(partidaDeLaSemana3());
    for (let i = 0; i < 5; i += 1) q = eco.anotarAcierto(q, datos, 'turno', 5).partida; // 10 chispas
    assert.equal(q.chispas_farol, 6);
    assert.equal(q.hucha, 4 * datos.farol.ladrillos_de_hucha_por_chispa_que_rebosa);
    // Al comprar, las del farol se pueden poner en la obra nueva:
    q = eco.recogerCajaDeLaNoche(q, datos).partida;
    q = eco.comprar(q, datos, 'aula', 3, { usar_farol: true }).partida;
    assert.equal(q.chispas_farol, 0);
    assert.equal(q.obras[0].restante_seg, 18 * MIN);
  });

  it('las chispas que sobran al terminar una obra no se pierden: van al farol', () => {
    let p = abrir(partidaDeLaSemana3());
    p = eco.recogerCajaDeLaNoche(p, datos).partida;
    p = eco.comprar(p, datos, 'fuente', 3).partida; // 5 minutos
    p = eco.darChispas(p, datos, 8).partida;
    assert.ok(p.hechas.includes('fuente'));
    assert.equal(p.chispas_farol, 3);
  });

  it('pasado el tope de paga (4 turnos y 2 pedidos) la caja es la mitad y las chispas siguen igual', () => {
    let p = abrir(partidaDeLaSemana3());
    const cinco = Array(5).fill('primera');
    for (let i = 0; i < 4; i += 1) {
      const r = eco.cobrarTurno(p, datos, { lugar: i % 2 ? 'panaderia' : 'papeleria', resultados: cinco });
      assert.equal(r.ladrillos, 50);
      p = r.partida;
    }
    assert.equal(eco.cobrarTurno(p, datos, { lugar: 'panaderia', resultados: cinco }).ladrillos, 25);
    for (let i = 0; i < 2; i += 1) {
      const r = eco.cobrarPedido(p, datos, { resultados: ['primera', 'primera', 'primera'] });
      assert.equal(r.ladrillos, 60);
      p = r.partida;
    }
    assert.equal(eco.cobrarPedido(p, datos, { resultados: ['primera', 'primera', 'primera'] }).ladrillos, 30);
    assert.equal(eco.chispasPorAcierto(datos, 'turno', 5), 2);
  });

  it('la estrella de mostrador pide dos turnos bien atendidos en dos lugares distintos', () => {
    let p = abrir(partidaDeLaSemana3());
    const bien = ['primera', 'primera', 'primera', 'corregido', 'corregido'];
    const mal = ['primera', 'primera', 'corregido', 'corregido', 'corregido'];
    p = eco.cobrarTurno(p, datos, { lugar: 'panaderia', resultados: bien }).partida;
    p = eco.cobrarTurno(p, datos, { lugar: 'panaderia', resultados: bien }).partida;
    assert.equal(p.jornada.estrellas_hoy.length, 0, 'dos turnos en el mismo lugar no bastan');
    p = eco.cobrarTurno(p, datos, { lugar: 'papeleria', resultados: mal }).partida;
    assert.equal(p.jornada.estrellas_hoy.length, 0, 'menos de la mitad a la primera no cuenta');
    const r = eco.cobrarTurno(p, datos, { lugar: 'papeleria', resultados: mal, revancha: 'primera' });
    assert.deepEqual(r.partida.jornada.estrellas_hoy, ['mostrador'], 'la revancha acertada cuenta como acierto');
    const otra = eco.cobrarTurno(r.partida, datos, { lugar: 'conserjeria', resultados: bien }).partida;
    assert.deepEqual(otra.jornada.estrellas_hoy, ['mostrador'], 'solo una de mostrador por jornada');
  });

  it('quien va por debajo del calendario gana cada estrella doble hasta alcanzarlo', () => {
    const p = partidaDeLaSemana3();
    p.estrellas = 0; // llegó en la semana 6 y la referencia es 9
    let q = abrir(p, 6);
    q = eco.cobrarPedido(q, datos, { resultados: ['primera'] }).partida;
    assert.equal(q.estrellas, 2);
    q = eco.ganarEstrella(q, datos, 'mejora').partida;
    assert.equal(q.estrellas, 4);
    assert.equal(eco.ganarEstrella(q, datos, 'mejora').partida.estrellas, 4, 'una de mejora por jornada');
    const alDia = partidaDeLaSemana3();
    alDia.estrellas = 9;
    assert.equal(eco.cobrarPedido(abrir(alDia, 6), datos, { resultados: ['primera'] }).partida.estrellas, 10);
  });

  it('fallar no quita nada: ni ladrillos, ni chispas, ni estrellas, ni tiempo de obra', () => {
    let p = abrir(partidaDeLaSemana3());
    p = eco.recogerCajaDeLaNoche(p, datos).partida;
    p = eco.comprar(p, datos, 'huerto', 3).partida;
    const antes = { ladrillos: p.ladrillos, chispas: p.chispas_farol, estrellas: p.estrellas, obra: p.obras[0].restante_seg };
    const r = eco.cobrarTurno(p, datos, { lugar: 'panaderia', resultados: Array(5).fill('corregido'), revancha: 'fallo' });
    assert.ok(r.partida.ladrillos >= antes.ladrillos);
    assert.equal(r.ladrillos, 25, 'todo corregido cobra la mitad');
    assert.equal(r.partida.chispas_farol, antes.chispas);
    assert.equal(r.partida.estrellas, antes.estrellas);
    assert.equal(r.partida.obras[0].restante_seg, antes.obra);
  });

  it('lo que no cabe en el almacén va a la hucha de la fiesta y no se pierde', () => {
    const p = abrir(partidaDeLaSemana3());
    const tope = eco.capacidadDelAlmacen(p, datos);
    assert.equal(tope, datos.almacen.base + 3 * datos.almacen.por_arreglo);
    p.ladrillos = tope - 20;
    const r = eco.cobrarTurno(p, datos, { lugar: 'panaderia', resultados: Array(5).fill('primera') });
    assert.equal(r.partida.ladrillos, tope);
    assert.equal(r.partida.hucha, 30);
  });

  it('con una cuadrilla solo cabe una obra; el nivel 2 pide estrellas y arreglos y da la segunda', () => {
    let p = abrir(partidaDeLaSemana3(), 4);
    p.ladrillos = 400;
    assert.equal(eco.estadoDeObra(p, datos, 'cole-2', 4).estado, 'cerrada', 'con 4 estrellas aún no');
    assert.equal(eco.estadoDeObra(p, datos, 'cole-2', 4).estrellas, 1);
    assert.equal(eco.estadoDeObra(p, datos, 'solar', 5).falta, 'nivel');
    p = eco.comprar(p, datos, 'aula', 4).partida;
    assert.equal(eco.puedeComprar(p, datos, 'fuente', 4).motivo, 'sin-cuadrilla');
    p.estrellas = 5;
    p.obras = [];
    assert.equal(eco.estadoDeObra(p, datos, 'cole-2', 3).falta, 'llave', 'el nivel 2 se abre en la semana 4');
    p = eco.comprar(p, datos, 'cole-2', 4).partida;
    p = eco.darChispas(p, datos, 60).partida;
    assert.equal(p.nivel_cole, 2);
    assert.equal(eco.cuadrillas(p, datos), 2);
    p.ladrillos = 600;
    assert.throws(() => eco.comprar(p, datos, 'solar', 5), /pieza/);
    p = eco.comprar(p, datos, 'solar', 5, { pieza: 'templete' }).partida;
    assert.equal(p.pieza_del_solar, 'templete');
    assert.ok(eco.puedeComprar({ ...p, ladrillos: 500 }, datos, 'fuente', 5).ok, 'con dos cuadrillas caben dos obras');
  });

  it('una mejora pide que su lugar esté abierto', () => {
    const p = abrir(partidaDeLaSemana3(), 8);
    assert.equal(eco.estadoDeObra(p, datos, 'horno-nuevo', 8).estado, 'disponible');
    assert.equal(eco.estadoDeObra(p, datos, 'riego', 8).falta, 'lugar-abierto');
    assert.equal(eco.estadoDeObra(p, datos, 'horno-nuevo', 5).falta, 'llave');
  });

  it('ponerAlDia: la obra cuenta el tiempo que pasa mientras se piensa, a favor del niño', () => {
    let p = abrir(partidaDeLaSemana3());
    p = eco.recogerCajaDeLaNoche(p, datos).partida;
    p = eco.comprar(p, datos, 'huerto', 3).partida;
    p = eco.ponerAlDia(p, datos, 1_000_000).partida; // primera lectura: solo apunta la hora
    assert.equal(p.obras[0].restante_seg, 24 * MIN);
    const r = eco.ponerAlDia(p, datos, 1_000_000 + 32_000); // 32 segundos pensando una cuenta
    assert.equal(r.segundos_contados, 32);
    assert.equal(r.partida.obras[0].restante_seg, 24 * MIN - 32);
    assert.equal(r.partida.jornada.segundos, 32, 'la campana cuenta lo mismo');
  });

  it('ponerAlDia: un hueco largo solo cuenta el salto máximo, el reloj hacia atrás no cuenta y fuera de jornada no pasa nada', () => {
    let p = abrir(partidaDeLaSemana3());
    p = eco.recogerCajaDeLaNoche(p, datos).partida;
    p = eco.comprar(p, datos, 'huerto', 3).partida;
    p = eco.ponerAlDia(p, datos, 5_000_000).partida;
    let r = eco.ponerAlDia(p, datos, 5_000_000 + 3_600_000); // el ordenador se durmió una hora
    assert.equal(r.segundos_contados, datos.jornada.salto_maximo_seg);
    r = eco.ponerAlDia(r.partida, datos, 4_000_000); // alguien atrasa el reloj
    assert.equal(r.segundos_contados, 0);
    r = eco.ponerAlDia(r.partida, datos, 4_010_000);
    assert.equal(r.segundos_contados, 10, 'después sigue contando con normalidad');
    // Tras el timbre, entre sesiones, no pasa nada: ni un día ni un mes.
    const cerrada = eco.tocarElTimbre(r.partida).partida;
    const resto = cerrada.obras[0].restante_seg;
    let q = eco.ponerAlDia(cerrada, datos, 10_000_000).partida;
    q = eco.ponerAlDia(q, datos, 10_000_000 + 30 * 24 * 3_600_000).partida;
    assert.equal(q.obras[0].restante_seg, resto);
  });

  it('la campana no pasa del timbre: la obra deja de avanzar al final de la jornada', () => {
    let p = abrir(partidaDeLaSemana3());
    p = eco.recogerCajaDeLaNoche(p, datos).partida;
    p = eco.avanzar(p, datos, 2 * MIN).partida;
    p = eco.comprar(p, datos, 'huerto', 3).partida;
    const r = eco.avanzar(p, datos, 60 * MIN);
    assert.equal(r.segundos_contados, 23 * MIN);
    assert.equal(r.partida.obras[0].restante_seg, 1 * MIN, 'mirando, el Huerto del minuto 2 no termina hoy');
    assert.ok(r.eventos.some((e) => e.tipo === 'timbre'));
    assert.equal(eco.avanzar(r.partida, datos, 60).segundos_contados, 0);
  });

  it('la noche: Reme adelanta 15 minutos de cada obra, una sola vez; si no se inaugura nada, hace un regalo', () => {
    let p = abrir(partidaDeLaSemana3());
    p = eco.recogerCajaDeLaNoche(p, datos).partida;
    p = eco.avanzar(p, datos, 15 * MIN).partida;
    p = eco.comprar(p, datos, 'huerto', 3).partida;
    p = eco.avanzar(p, datos, 10 * MIN).partida; // quedan 14 minutos al sonar el timbre
    p = eco.tocarElTimbre(p).partida;
    const r = eco.abrirJornada(p, datos, { semana: 4 });
    assert.ok(r.partida.hechas.includes('huerto'), 'le quedaban 15 minutos o menos: aparece terminado');
    assert.ok(r.partida.por_inaugurar.includes('huerto'), 'la jornada empieza con una inauguración');
    assert.ok(!r.eventos.some((e) => e.tipo === 'regalo-de-reme'));
    assert.equal(r.partida.jornada.caja_de_la_noche, 60, 'el Huerto recién abierto ya entra en la caja');
    // Sin obra en marcha: regalo de Reme, que no toca los ladrillos.
    const sinObra = eco.tocarElTimbre(abrir(partidaDeLaSemana3())).partida;
    const s = eco.abrirJornada(sinObra, datos, { semana: 4 });
    assert.ok(s.eventos.some((e) => e.tipo === 'regalo-de-reme'));
    assert.equal(s.partida.ladrillos, sinObra.ladrillos);
    // Una obra larga no termina con la noche, y el adelanto no se repite al retomar.
    let larga = abrir(partidaDeLaSemana3(), 6);
    larga.ladrillos = 300;
    larga = eco.comprar(larga, datos, 'horno-nuevo', 6).partida;
    larga = eco.tocarElTimbre(larga).partida;
    const t = eco.abrirJornada(larga, datos, { semana: 7 });
    assert.equal(t.partida.obras[0].restante_seg, (60 - 15) * MIN);
    assert.ok(t.eventos.some((e) => e.tipo === 'regalo-de-reme'));
    const retomada = eco.abrirJornada(t.partida, datos, { semana: 7 });
    assert.equal(retomada.partida.obras[0].restante_seg, (60 - 15) * MIN);
    assert.equal(retomada.partida.jornadas_jugadas, t.partida.jornadas_jugadas, 'retomar no es otra jornada');
  });

  it('si ya hay algo que inaugurar al abrir la jornada, Reme no hace regalo (la jornada ya empieza con una inauguración)', () => {
    // La fuente termina con las chispas de un turno cobrado después del timbre: queda por inaugurar.
    let p = abrir(partidaDeLaSemana3());
    p = eco.recogerCajaDeLaNoche(p, datos).partida;
    p = eco.comprar(p, datos, 'fuente', 3).partida;
    p = eco.tocarElTimbre(p).partida;
    p = eco.darChispas(p, datos, 6).partida;
    assert.ok(p.por_inaugurar.includes('fuente'));
    const r = eco.abrirJornada(p, datos, { semana: 4 });
    assert.ok(!r.eventos.some((e) => e.tipo === 'regalo-de-reme'));
    assert.equal(r.partida.regalos_de_reme, p.regalos_de_reme);
  });

  it('el tercer tamaño de turno (dos clientes) está apagado en los datos y solo lo enciende una variante', () => {
    assert.equal(datos.turnos.muy_corto_desde_seg_por_cuenta, null);
    assert.equal(eco.clientesDelTurno(datos, 200), 3, 'apagado: a 200 segundos sigue siendo de tres');
    const d = sim.variante(datos, 'turno-de-dos');
    assert.equal(eco.clientesDelTurno(d, 60), 3);
    assert.equal(eco.clientesDelTurno(d, 80), 2);
    assert.equal(eco.clientesDelTurno(d, 30), 5);
    assert.equal(eco.chispasPorAcierto(d, 'turno', 2), 4);
    const caja = eco.cajaDelTurno(eco.crearPartida(d), d, { lugar: 'panaderia', resultados: ['primera', 'primera'] });
    assert.equal(caja.ladrillos, 30, 'misma caja de puesto que el turno de cinco');
  });

  it('una jornada cortada se retoma donde quedó: conserva los minutos y no da otra caja de la noche', () => {
    let p = abrir(partidaDeLaSemana3(), 3, { hoy: '2027-01-25' });
    p = eco.recogerCajaDeLaNoche(p, datos).partida;
    p = eco.ponerAlDia(p, datos, 1000).partida;
    p = eco.ponerAlDia(p, datos, 1000 + 7 * MIN * 1000 / 4).partida; // pasan 105 segundos
    const segundos = p.jornada.segundos;
    assert.equal(eco.puedeAbrirJornada(p, datos, '2027-01-27', 3).motivo, 'hay-una-jornada-a-medias');
    const r = eco.abrirJornada(p, datos, { semana: 3, hoy: '2027-01-27' });
    assert.equal(r.eventos[0].tipo, 'jornada-retomada');
    assert.equal(r.partida.jornada.segundos, segundos);
    assert.equal(r.partida.jornada.caja_de_la_noche, 0);
    assert.equal(r.partida.ladrillos, p.ladrillos);
    // El hueco entre el corte y la vuelta no cuenta:
    assert.equal(eco.ponerAlDia(r.partida, datos, 999_999_999).segundos_contados, 0);
  });

  it('topes de jornadas: una al día y tres por semana, y el maestro o la familia pueden cambiarlos', () => {
    let p = eco.crearPartida(datos);
    for (const hoy of ['2027-01-11', '2027-01-12', '2027-01-13']) {
      assert.ok(eco.puedeAbrirJornada(p, datos, hoy, 1).ok);
      p = eco.tocarElTimbre(abrir(p, 1, { hoy })).partida;
      assert.equal(eco.puedeAbrirJornada(p, datos, hoy, 1).motivo, 'tope-del-dia');
    }
    assert.equal(eco.puedeAbrirJornada(p, datos, '2027-01-14', 1).motivo, 'tope-de-la-semana');
    assert.ok(eco.puedeAbrirJornada(p, datos, '2027-01-18', 2).ok);
    assert.equal(eco.puedeAbrirJornada(p, datos, '2027-01-18', 2, { tope_por_semana: 0 }).ok, false);
  });

  it('la semana de la clase sale de la fecha de inicio, no de las jornadas jugadas', () => {
    assert.equal(eco.semanaDeClase('2027-01-11', '2027-01-11'), 1);
    assert.equal(eco.semanaDeClase('2027-01-11', '2027-01-17'), 1);
    assert.equal(eco.semanaDeClase('2027-01-11', '2027-01-18'), 2);
    assert.equal(eco.semanaDeClase('2027-01-11', '2027-03-29'), 12);
    assert.equal(eco.semanaDeClase('2027-01-11', '2027-01-04'), 1, 'antes del inicio cuenta como semana 1');
    assert.equal(eco.semanaDeClase('2027-01-11', '2027-01-15', 2), 2, 'con dos pasos por semana, el viernes ya es el paso 2');
  });

  it('el tamaño del turno y del pedido sale del ritmo propio o de la marca del maestro', () => {
    assert.equal(eco.clientesDelTurno(datos, 32), 5, 'Vera');
    assert.equal(eco.clientesDelTurno(datos, 60), 3, 'Dani');
    assert.equal(eco.clientesDelTurno(datos, 32, true), 3, 'marcado en su ficha');
    assert.equal(eco.clientesDelTurno(datos, null), 5, 'sin datos todavía');
    assert.equal(eco.problemasDelPedido(datos, 32), 3);
    assert.equal(eco.problemasDelPedido(datos, 42), 2);
    assert.equal(eco.problemasDelPedido(datos, 60), 1);
  });

  it('la hucha de la fiesta no pasa de su tope; lo que ya no cabe no se apunta en ningún contador', () => {
    let p = abrir(partidaDeLaSemana3());
    p.hucha = datos.hucha_de_la_fiesta.tope - 10;
    p.ladrillos = eco.capacidadDelAlmacen(p, datos);
    const r = eco.cobrarTurno(p, datos, { lugar: 'panaderia', resultados: Array(5).fill('primera') });
    assert.equal(r.partida.hucha, datos.hucha_de_la_fiesta.tope);
    assert.equal(r.partida.cuenta.ladrillos_sin_sitio, 40);
    assert.ok(r.eventos.some((e) => e.tipo === 'hucha-llena'));
    // Lo mismo con las chispas que rebosan del farol y con un pedido de la fiesta.
    let q = r.partida;
    q.chispas_farol = datos.farol.capacidad;
    q = eco.darChispas(q, datos, 3).partida;
    assert.equal(q.hucha, datos.hucha_de_la_fiesta.tope);
    q = eco.cobrarPedido(q, datos, { resultados: ['primera'], de_fiesta: true }).partida;
    assert.equal(q.hucha, datos.hucha_de_la_fiesta.tope);
  });

  it('la chocolatada se celebra una vez por jornada como mucho, aunque la hucha dé para más', () => {
    const p = abrir(partidaDeLaSemana3(), 12);
    p.nivel_cole = 3;
    p.hucha = 3 * datos.hucha_de_la_fiesta.meta;
    const r = eco.celebrarLaFiesta(p, datos, 12);
    assert.ok(r.ok);
    assert.equal(eco.celebrarLaFiesta(r.partida, datos, 12).ok, false, 'otra en la misma jornada, no');
    assert.equal(eco.estadoDeLaFiesta(r.partida, datos, 12).ya_hoy, true);
    const manana = abrir(eco.tocarElTimbre(r.partida).partida, 12);
    assert.ok(eco.celebrarLaFiesta(manana, datos, 12).ok, 'en la jornada siguiente, sí');
  });

  it('la mejora no cambia la caja del turno de su lugar, salvo en la variante «mejoras-que-rinden»', () => {
    const p = abrir(partidaDeLaSemana3(), 7);
    p.hechas.push('horno-nuevo');
    const cinco = Array(5).fill('primera');
    assert.equal(eco.cajaDelTurno(p, datos, { lugar: 'panaderia', resultados: cinco }).ladrillos, 50);
    const d = sim.variante(datos, 'mejoras-que-rinden');
    assert.equal(eco.cajaDelTurno(p, d, { lugar: 'panaderia', resultados: cinco }).ladrillos, 60);
    assert.equal(eco.cajaDelTurno(p, d, { lugar: 'papeleria', resultados: cinco }).ladrillos, 50, 'solo el lugar mejorado');
    assert.equal(eco.cajaDeLaNoche(p, d).mejoras, 15);
  });

  it('la chocolatada pide el cole en nivel 3, la hucha llena y la semana 12', () => {
    const p = partidaDeLaSemana3();
    p.hucha = datos.hucha_de_la_fiesta.meta + 40;
    assert.equal(eco.estadoDeLaFiesta(p, datos, 12).se_puede_celebrar, false, 'falta el nivel 3');
    p.nivel_cole = 3;
    assert.equal(eco.estadoDeLaFiesta(p, datos, 11).se_puede_celebrar, false, 'falta el calendario');
    const r = eco.celebrarLaFiesta(p, datos, 12);
    assert.ok(r.ok);
    assert.equal(r.partida.hucha, 40, 'lo que sobra se queda para la siguiente');
    assert.equal(r.partida.fiestas, 1);
  });

  it('ninguna regla cambia la partida que recibe', () => {
    const p = abrir(partidaDeLaSemana3());
    const foto = JSON.stringify(p);
    eco.recogerCajaDeLaNoche(p, datos);
    eco.comprar(p, datos, 'fuente', 3);
    eco.darChispas(p, datos, 9);
    eco.avanzar(p, datos, 90);
    eco.ponerAlDia(p, datos, 123456);
    eco.cobrarTurno(p, datos, { lugar: 'panaderia', resultados: ['primera', 'corregido', 'primera'] });
    eco.cobrarPedido(p, datos, { resultados: ['primera'] });
    eco.ganarEstrella(p, datos, 'oro');
    eco.tocarElTimbre(p);
    assert.equal(JSON.stringify(p), foto);
  });

  it('la simulación es reproducible: misma semilla, mismo resultado', () => {
    const escenario = { jornadas_por_semana: 1, respuestas: 20 };
    const a = sim.simular(datos, sim.ROBOTS.medio, escenario, 1234, 6);
    const b = sim.simular(datos, sim.ROBOTS.medio, escenario, 1234, 6);
    assert.deepEqual(a.jornadas.map((j) => [j.ladrillos, j.respuestas, j.obras_hechas]), b.jornadas.map((j) => [j.ladrillos, j.respuestas, j.obras_hechas]));
  });
});

// =============================================================================================
describe('3. La comprobación que importa y las siete cotas del concepto', () => {
  let R;
  const unaPorSemana = () => R.escenarios.filter((e) => e.escenario.jornadas_por_semana === 1);
  const nombre = (e) => `${e.escenario.jornadas_por_semana} por semana y ${e.escenario.respuestas} respuestas`;
  const TERCIO = 1 / 3;

  before(() => {
    R = sim.medirCotas(datos, { semillas: 40 });
  });

  // ---------------------------------------------------------------------------------------
  describe('La comprobación que importa (2.1): el Huerto del minuto 2', () => {
    it('mirando, no termina en la jornada', () => {
      assert.equal(R.huerto.mirando, null);
    });

    it('echando una mano se inaugura hoy: el robot medio, antes del minuto 12 de media y siempre antes del 15', () => {
      assert.equal(R.huerto.medio.sin_terminar, 0);
      assert.ok(R.huerto.medio.media <= 12, `media ${R.huerto.medio.media}`);
      assert.ok(R.huerto.medio.peor <= 15, `peor caso ${R.huerto.medio.peor}`);
    });

    it('el robot lento también: hacia el minuto 16 como mucho de media, y siempre dentro de la jornada', () => {
      assert.equal(R.huerto.lento.sin_terminar, 0);
      assert.ok(R.huerto.lento.media <= 16, `media ${R.huerto.lento.media}`);
      assert.ok(R.huerto.lento.peor < 25);
    });

    it('con cualquier ritmo: de 20 a 120 segundos por cuenta y con el 65 % de aciertos, siempre termina antes del timbre', () => {
      for (const seg of [20, 30, 39, 40, 50, 60, 75, 90, 105, 120]) {
        const robot = { ...sim.ROBOTS.medio, seg_cliente: seg, seg_ronda: seg * 0.6, seg_problema: seg * 2.5, seg_gestion: seg, acierto: 0.65 };
        for (let s = 1; s <= 30; s += 1) {
          const fin = sim.elHuertoDelMinuto2(datos, robot, sim.RESPUESTAS_DE_REFERENCIA, s * 31).minuto_fin;
          assert.ok(fin !== null && fin < 25, `a ${seg} s por cuenta, semilla ${s}: ${fin}`);
        }
      }
    });
  });

  // ---------------------------------------------------------------------------------------
  describe('Cota 1: un turno adelanta la obra al menos el doble que esperar ese mismo rato', () => {
    it('también a 60 segundos por cuenta y con el 65 % de aciertos (y hasta 90 segundos)', () => {
      for (const v of R.turno.filter((x) => x.seg <= 90)) {
        assert.ok(v.veces >= 2, `a ${v.seg} s y ${v.acierto}: ${v.veces.toFixed(2)} veces`);
      }
    });

    it('a mano: el turno corto de Dani (60 s, dos de cada tres) adelanta casi el triple', () => {
      const t = eco.turnoEsperado(datos, 3, 2 / 3);
      const veces = eco.vecesQueAdelanta(datos, 3 * 60, 3 * 3 * (2 / 3));
      assert.ok(veces >= 2.9 && veces <= 3.1, `${veces}`);
      assert.ok(t.chispas > 6, 'con la revancha, algo más de 6 chispas');
    });

    it('las demás tareas (pedido, cuenta de gestión y ronda) también, a ese mismo ritmo', () => {
      for (const v of R.otras_tareas) assert.ok(v.veces >= 2, `${v.tarea}: ${v.veces.toFixed(2)} veces`);
    });

    it('a 120 segundos por cuenta el turno corto ya no llega al doble', { todo: 'Se queda en 1,9 veces. Solo le pasa a quien tarda más de unos 100 segundos por cliente; el remedio sería un turno de dos clientes.' }, () => {
      const v = R.turno.find((x) => x.seg === 120);
      assert.ok(v.veces >= 2, `${v.veces.toFixed(2)} veces`);
    });
  });

  // ---------------------------------------------------------------------------------------
  describe('Cota 2: en la semana 8, el alumno lento tiene al menos el 85 % de los edificios del medio', () => {
    it('se cumple en los nueve escenarios', () => {
      for (const e of R.escenarios) {
        const parte = e.robots.lento.obras_semana_8 / e.robots.medio.obras_semana_8;
        assert.ok(parte >= 0.85, `${nombre(e)}: ${(parte * 100).toFixed(0)} %`);
      }
    });
  });

  // ---------------------------------------------------------------------------------------
  describe('Cota 3: en cada jornada, al menos tres momentos con dos o más compras posibles, y siempre algo asequible', () => {
    it('siempre algo asequible: en las 12 jornadas hay algún momento con algo que se puede pagar', () => {
      for (const e of unaPorSemana()) {
        for (const robot of ['lento', 'medio', 'rapido', 'sin_cuentas']) {
          assert.equal(e.robots[robot].jornadas_con_algo_asequible, 12, `${robot}, ${nombre(e)}`);
        }
      }
    });

    it('forma cedida: en al menos 5 de las 12 jornadas hay un momento con dos obras que se pueden pagar', () => {
      for (const e of unaPorSemana()) {
        for (const robot of ['lento', 'medio', 'rapido']) {
          assert.ok(e.robots[robot].jornadas_con_1_momento_de_dos_obras >= 5, `${robot}, ${nombre(e)}: ${e.robots[robot].jornadas_con_1_momento_de_dos_obras}`);
        }
      }
    });

    it('forma estricta: tres momentos con dos obras asequibles en cada una de las 12 jornadas', { todo: 'No se cumple ni se puede cumplir con 20 obras: tres compras por jornada durante 12 jornadas son 36 obras o más. Ver el apartado 8 del documento.' }, () => {
      for (const e of unaPorSemana()) {
        assert.equal(e.robots.medio.jornadas_con_3_momentos_de_dos_obras, 12, `${nombre(e)}: ${e.robots.medio.jornadas_con_3_momentos_de_dos_obras} de 12`);
      }
    });
  });

  // ---------------------------------------------------------------------------------------
  describe('Cota 4: la compra más cara de la calle no pide más de dos jornadas de ahorro', () => {
    it('ni al robot lento en la clase más lenta', () => {
      const masCara = R.catalogo.mas_cara.precio;
      for (const e of unaPorSemana()) {
        const jornadas = masCara / e.robots.lento.ladrillos_por_jornada;
        assert.ok(jornadas <= 2, `${nombre(e)}: ${masCara} ladrillos son ${jornadas.toFixed(2)} jornadas del lento`);
      }
    });
  });

  // ---------------------------------------------------------------------------------------
  describe('Cota 5: en la jornada 12 queda algo que comprar y algo que inaugurar; con tres jornadas por semana la calle no se agota antes de la semana 4', () => {
    it('al robot medio y al lento les queda algo abierto (con la llave puesta) que comprar al empezar la jornada 12, en todas las tiradas', () => {
      for (const e of unaPorSemana()) {
        for (const robot of ['lento', 'medio']) {
          assert.equal(e.robots[robot].parte_con_algo_que_comprar_en_la_12, 1, `${robot}, ${nombre(e)}`);
        }
      }
    });

    it('y algo que inaugurar en la jornada 12, en nueve de cada diez tiradas o más', () => {
      for (const e of unaPorSemana()) {
        for (const robot of ['lento', 'medio']) {
          assert.ok(e.robots[robot].parte_con_algo_que_inaugurar_en_la_12 >= 0.9, `${robot}, ${nombre(e)}: ${e.robots[robot].parte_con_algo_que_inaugurar_en_la_12}`);
        }
      }
    });

    it('con tres jornadas por semana nadie termina la calle antes de la semana 4 (jornada 10)', () => {
      for (const e of R.escenarios.filter((x) => x.escenario.jornadas_por_semana === 3)) {
        for (const robot of ['lento', 'medio', 'rapido']) {
          const primera = e.robots[robot].primera_jornada_calle_terminada;
          assert.ok(primera === null || primera >= 10, `${robot}, ${nombre(e)}: jornada ${primera}`);
        }
      }
    });

    it('con dos y tres jornadas por semana también queda algo abierto que comprar en la jornada 12', { todo: 'No: la jornada 12 cae en la semana 6 (dos por semana) o en la 4 (tres por semana), y para entonces el robot medio ya ha hecho todo lo que la llave ha abierto. Con tres por semana tampoco hay nada que inaugurar. Hasta el 28-11 la simulación contaba como «algo que comprar» lo que aún no tenía llave y daba por buena esta cota. Ver el apartado 9.' }, () => {
      for (const e of R.escenarios.filter((x) => x.escenario.jornadas_por_semana > 1)) {
        assert.equal(e.robots.medio.parte_con_algo_que_comprar_en_la_12, 1, nombre(e));
      }
    });

    it('al robot rápido de la clase más rápida también le queda algo que comprar en la jornada 12', { todo: 'No: con 30 respuestas por jornada gana unos 375 ladrillos y termina la calle hacia la jornada 10 u 11. Le queda la hucha de la fiesta. Ver el apartado 8.' }, () => {
      const e = unaPorSemana().find((x) => x.escenario.respuestas === 30);
      assert.equal(e.robots.rapido.parte_con_algo_que_comprar_en_la_12, 1);
    });
  });

  // ---------------------------------------------------------------------------------------
  describe('Cota 6: las chispas escasean; el farol no pasa lleno más de un tercio de la jornada', () => {
    it('con una jornada por semana se cumple para el robot lento y para el medio', () => {
      for (const e of unaPorSemana()) {
        for (const robot of ['lento', 'medio']) {
          assert.ok(e.robots[robot].farol_lleno_media <= TERCIO, `${robot}, ${nombre(e)}: ${(e.robots[robot].farol_lleno_media * 100).toFixed(0)} %`);
        }
      }
    });

    it('y para el rápido en las clases de 15 y de 20 respuestas', () => {
      for (const e of unaPorSemana().filter((x) => x.escenario.respuestas < 30)) {
        assert.ok(e.robots.rapido.farol_lleno_media <= TERCIO, `${nombre(e)}: ${(e.robots.rapido.farol_lleno_media * 100).toFixed(0)} %`);
      }
    });

    it('para el robot rápido de la clase más rápida', { todo: 'No: 39 % de la jornada, porque termina la calle hacia la jornada 10 y desde entonces no tiene obra. Ver el apartado 8.' }, () => {
      const e = unaPorSemana().find((x) => x.escenario.respuestas === 30);
      assert.ok(e.robots.rapido.farol_lleno_media <= TERCIO, `${(e.robots.rapido.farol_lleno_media * 100).toFixed(0)} %`);
    });

    it('con dos y tres jornadas por semana y el calendario por semanas', { todo: 'No: entre el 32 y el 82 % de la jornada, porque las llaves van por semanas y en una de cada tres jornadas (con dos por semana) o en una de cada dos (con tres) no hay nada abierto que comprar. Ver el apartado 9.' }, () => {
      for (const e of R.escenarios.filter((x) => x.escenario.jornadas_por_semana > 1)) {
        assert.ok(e.robots.medio.farol_lleno_media <= TERCIO, `${nombre(e)}: ${(e.robots.medio.farol_lleno_media * 100).toFixed(0)} %`);
      }
    });
  });

  // ---------------------------------------------------------------------------------------
  describe('Cota 7: con una jornada semanal, el alumno lento también abre los cinco lugares de la calle, y gana su título, dentro de las 12 jornadas', () => {
    it('en todas las tiradas, también la peor, y para los tres robots', () => {
      for (const e of unaPorSemana()) {
        for (const robot of ['lento', 'medio', 'rapido']) {
          const r = e.robots[robot];
          assert.equal(r.tiradas_sin_titulo, 0, `${robot}, ${nombre(e)}: ${r.tiradas_sin_titulo} tiradas sin los cinco lugares`);
          assert.ok(r.jornada_titulo_peor <= 12, `${robot}, ${nombre(e)}: jornada ${r.jornada_titulo_peor}`);
        }
      }
    });
  });

  // ---------------------------------------------------------------------------------------
  describe('Además: ningún contador que ve el niño pasa de 9 999 (apartado 3 del concepto)', () => {
    it('ni los ladrillos, ni el farol, ni las estrellas, ni la hucha, ni las fiestas, ni los vecinos, en ninguno de los nueve escenarios', () => {
      for (const e of R.escenarios) {
        for (const [robot, r] of Object.entries(e.robots)) {
          assert.ok(r.contador_mas_alto <= 9999, `${robot}, ${nombre(e)}: ${r.contador_mas_alto}`);
        }
      }
    });
  });

  // ---------------------------------------------------------------------------------------
  describe('Además: qué pasa sin matemáticas (apartado 7 del concepto)', () => {
    it('quien no hace cuentas puede construir a ritmo de reloj, pero el cole no sube de nivel', () => {
      for (const e of R.escenarios) {
        const r = e.robots.sin_cuentas;
        assert.equal(r.nivel_jornada_12, 1, nombre(e));
        assert.equal(r.jornada_nivel_2, null, nombre(e));
        assert.ok(r.obras_jornada_12 >= 5, `${nombre(e)}: ${r.obras_jornada_12} obras`);
        assert.equal(r.estrellas_jornada_12, 0);
      }
    });

    it('el robot medio sube el cole a nivel 2 hacia la jornada 4 y a nivel 3 hacia la 10, como pide el calendario', () => {
      for (const e of unaPorSemana()) {
        assert.ok(e.robots.medio.jornada_nivel_2 <= 5, `${nombre(e)}: nivel 2 en la jornada ${e.robots.medio.jornada_nivel_2}`);
        assert.ok(e.robots.medio.jornada_nivel_3 <= 10, `${nombre(e)}: nivel 3 en la jornada ${e.robots.medio.jornada_nivel_3}`);
        assert.ok(e.robots.lento.jornada_nivel_3 <= 11, `${nombre(e)}: el lento, en la jornada ${e.robots.lento.jornada_nivel_3}`);
      }
    });

    it('la chocolatada llega en la semana 12 a nueve de cada diez robots lentos o más, y a todos los medios', () => {
      for (const e of unaPorSemana()) {
        assert.equal(e.robots.medio.parte_con_fiesta, 1, nombre(e));
        assert.ok(e.robots.lento.parte_con_fiesta >= 0.9, `${nombre(e)}: ${e.robots.lento.parte_con_fiesta}`);
      }
    });

    it('el tiempo con una tarea delante ronda el 60 % de la jornada para el robot medio (entre el 55 y el 70 %)', () => {
      for (const e of unaPorSemana()) {
        const parte = e.robots.medio.parte_con_tarea;
        assert.ok(parte >= 0.55 && parte <= 0.7, `${nombre(e)}: ${(parte * 100).toFixed(0)} %`);
      }
    });
  });
});
