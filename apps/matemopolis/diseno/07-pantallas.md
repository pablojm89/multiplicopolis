# Matemópolis · 07 · Las pantallas

**Resumen.** Hay trece maquetas de cajas grises que se pueden abrir (`diseno/maquetas/index.html`) y 31 capturas, una por cada estado. Enseñan dónde va cada cosa, qué dice y qué tecla hace qué, con los textos de la jornada de Vera. El juego usa solo **tres disposiciones** (el mapa, la pantalla de trabajo y la pantalla entera) y toda la pantalla crece o encoge a la vez con la ventana, así que nada se descoloca entre 1024 × 600 y 1920 × 1080 (comprobado con un programa en cinco tamaños). Ninguna letra baja de 16 píxeles a 1366 × 768 y todo lo que se pulsa mide al menos 64 píxeles de lado (comprobado en los 31 estados). Lo que queda flojo: a 1024 × 600 la letra más pequeña mide 2,6 mm; con «letra grande» y una letra del sistema más ancha que la de aquí, el mapa no cabe; y faltan por dibujar las pantallas que salen de las respuestas de Pablo posteriores al concepto (parejas, título por calle, reto con tiempo).

Escrito el 29-11-2026 y repasado el mismo día en una segunda pasada (apartado 10.1: qué se corrigió al mirar otra vez cada captura). Fuente de verdad: `diseno/00-concepto.md` (apartados 2, 4.1, 10 y 12.1). Los textos de pantalla salen de `datos/textos-calle-1.json` cuando existen allí.

**Cómo leerlo.** «Comprobado» significa que se ha ejecutado o calculado en esta sesión (el apartado 10 dice cómo). «(supuesto)» es una decisión de diseño sin probar con alumnado. Ninguna maqueta la ha visto todavía una persona.

**Dos palabras que se repiten.** Una *unidad de pantalla* es la medida con la que está hecho todo: vale 16 píxeles cuando la ventana mide 1366 × 768 y 12 píxeles cuando mide 1024 × 600 (para quien programe: es el `rem`, y su tamaño sale del ancho y del alto de la ventana). Un *estado* de una maqueta es la misma pantalla en otro momento: antes de responder, después de acertar, después de fallar.

---

## 1. Qué hay y cómo se abre

| Qué | Dónde |
|---|---|
| Las maquetas (HTML y una hoja de estilos común) | `apps/matemopolis/diseno/maquetas/` · se empieza por `index.html` |
| Las capturas a 1366 × 768 | `apps/matemopolis/diseno/maquetas/capturas/` (31 imágenes) |
| Las mismas a 1024 × 600 | `apps/matemopolis/diseno/maquetas/capturas/1024x600/` |
| Las herramientas que hacen las capturas y miden | `apps/matemopolis/diseno/maquetas/herramientas/`: `capturar.js` (capturas), `comprobar.js` (letra, zonas, contraste, nada cortado) y `recorrer.js` (enlaces, tabulador, abrir sin servidor y móvil). Se ejecutan con `node`; necesitan Playwright, que no es parte del juego |

**Para verlas.** Desde el móvil, lo más cómodo son las capturas de este documento. Las maquetas también se abren en el móvil: la pantalla sale encogida arriba (se amplía con dos dedos) y debajo hay una tira oscura, que no es parte del juego, con los estados de esa maqueta y un botón de «letra grande» (comprobado en un móvil simulado de 360 × 760). En un ordenador basta con abrir `index.html` con doble clic, o con `node .claude/serve.js` y la dirección `http://localhost:4321/apps/matemopolis/diseno/maquetas/`.

**Qué es gris y qué no.** Las cajas con un aspa son huecos para ilustraciones y llevan escrito qué irá dentro. Lo que está dibujado de verdad (monedas, bandejas, barras, azulejos, medallas, contadores) es lo que el juego pintará por programa, como manda el concepto. Solo hay grises y un azul, que marca la acción principal y lo que está elegido. Los lugares «a color» se distinguen en la maqueta por una banda azul arriba; los dormidos, por las rayas.

**Qué no son.** No hay juego detrás: no se puede responder, no corre ningún reloj y los botones solo llevan de una maqueta a otra. Los pulsos, las olas de color y los saltos de la franja no se ven en una captura.

---

## 2. Mapa de navegación

### 2.1 Todas las pantallas de la primera calle

El concepto calcula «unas treinta pantallas». Contadas una a una, con sus capas, salen 42. Trece tienen maqueta.

| N.º | Pantalla | Disposición | Maqueta |
|---|---|---|---|
| 1 | Portada con el barrio dormido (primera vez, elegir ficha, barrio dormido) | Entera | **01** |
| 2 | «Dale a la luz» y elegir figurita (primeros cinco minutos) | Entera | — |
| 3 | Elegir alias y ver el carné | Entera | **12** |
| 4 | Poner nombre al cole (lista cerrada) | Entera | — (igual que el alias) |
| 5 | Recordatorio de Reme e inauguración pendiente | Entera | **07**, estados 1 y 2 |
| 6 | La caja de la noche y las llaves nuevas | Entera | **07**, estado 3 |
| 7 | El mapa de la calle, con «Lo siguiente» y el panel del lugar | Mapa | **02** |
| 8 | El panel del cole: nivel, arreglos y puerta de nivel | Mapa | — (como el estado 4 de **02**) |
| 9 | Decorar: toldos, nombre de la tienda, adornos y el mando «antes y después» | Mapa | — |
| 10 | El solar libre: elegir una de tres cosas | Entera | — |
| 11 | El buzón: un papel de Tachón («¿cuela?») | Trabajo | — |
| 12 | Confirmar «Tocar el timbre ya» | Capa | — |
| 13 | Aviso tranquilo «En dos minutos suena el timbre» | Rótulo en el mapa | — |
| 14 | Turno: llenar o marcar en un dibujo (bandejas, cajas, cuadrícula) | Trabajo | **03**, estados 1 y 2 |
| 15 | Turno: teclear un número | Trabajo | **03**, estado 3 |
| 16 | Turno: poner monedas | Trabajo | **04** |
| 17 | Turno: ordenar con clics | Trabajo | — |
| 18 | Turno: elegir entre opciones | Trabajo | — (se ve en **05**, estado 2) |
| 19 | Poner la hora | Trabajo | — |
| 20 | Fin del turno: la caja y la revancha | Trabajo | — |
| 21 | El tablón de la plaza: tres pedidos | Mapa, sin columna | **05**, estado 1 |
| 22 | Un problema del tablón, con las barras | Trabajo | **05**, estados 2 y 3 |
| 23 | Fin del pedido: paga y estrella del tablón | Trabajo | — |
| 24 | Ronda de obra | Trabajo | **06** |
| 25 | Turno del Aula: los carteles de la puerta | Trabajo | — |
| 26 | Ayuda | Capa sobre el trabajo | — |
| 27 | «Enséñame uno» (ejemplo resuelto) | Capa sobre el trabajo | — |
| 28 | «Esto aún no lo hemos dado» | Capa sobre el trabajo | — |
| 29 | Pausa | Capa | — |
| 30 | Inauguración | Entera | **07** |
| 31 | El cole sube de nivel | Entera | — (misma plantilla que la 30) |
| 32 | El timbre: resumen y resguardo | Entera | **08** |
| 33 | Talleres de tarde: elegir | Mapa, sin columna | **09** |
| 34 | Una tanda | Trabajo | **10** |
| 35 | Mi libreta | Mapa, sin columna | **11** |
| 36 | El álbum (vecinos, amigos, trofeos de Tachón) | Mapa, sin columna | — |
| 37 | Zona del maestro: entrada con clave | Entera | — |
| 38 | Zona del maestro: montaje | Mapa, sin columna | **13** |
| 39 | Zona del maestro: fichas de este ordenador (hoja de ajustes, restablecer, partida de rescate) | Mapa, sin columna | — |
| 40 | Zona del maestro: galería de momentos | Mapa, sin columna | — |
| 41 | Zona del maestro: imprimibles, «qué cubre esta versión» y borrar datos | Mapa, sin columna | — |
| 42 | Aviso de móvil tumbado, con «Verlo igualmente» | Entera | — |

### 2.2 Qué pantalla lleva a cuál

El dibujo resume el camino de una jornada; la tabla de debajo lo dice entero. Las flechas son botones que pulsa el niño, salvo las dos marcadas «solo», que llegan sin pulsar nada (el timbre, cuando se llena la campana, y la inauguración que esperaba a que acabara una tarea).

```
PORTADA ── Empezar / su ficha ──► inauguración pendiente ──► CAJA DE LA NOCHE ──► MAPA
   ├── Talleres · Mi libreta · Mirar mi barrio   (con el barrio dormido)
   └── Zona del maestro

MAPA ── bocadillo o «Echar una mano» ──► TURNO ──► revancha y caja ──► MAPA
     ── Tablón ──► TRES PEDIDOS ──► PROBLEMAS ──► paga y estrella ──► MAPA
     ── «Échale una mano a Reme» ──► RONDA DE OBRA ──► MAPA
     ── «Lo calculo yo» ──► UNA CUENTA ──► MAPA
     ── Talleres ──► CINCO PUERTAS ──► TANDA ──► TALLERES
     ── Mi libreta ──► LIBRETA ──► ÁLBUM

al acabar cualquier tarea, si una obra terminó ── (solo) ──► INAUGURACIÓN ──► MAPA
campana llena ── (solo) ──┐
«Tocar el timbre ya» ─────┴──► TIMBRE ── Salir ──► PORTADA (barrio dormido)
```

| Desde | Qué hace el niño | Llega a |
|---|---|---|
| Portada, la primera vez | «Empezar» | Los primeros cinco minutos: luz, figurita, primera tienda (mapa), primer turno, inauguración, alias y carné, nombre del cole. Después, el mapa |
| Portada, con fichas | Pulsa su ficha | Si le queda jornada: recordatorio e inauguración, caja de la noche y mapa. Si ya la ha hecho hoy: la portada con el barrio dormido |
| Portada, barrio dormido | «Talleres de tarde», «Mi libreta», «Mirar y decorar mi barrio» | Talleres · Libreta · Mapa sin bocadillos ni compras |
| Portada | «Zona del maestro» | Clave y montaje |
| Inauguración | «Corta la cinta» y «Seguir» | La caja de la noche (si es la apertura de la jornada) o el mapa |
| Caja de la noche | «Recoger» | Mapa |
| Mapa | Pulsa un solar | El mismo mapa, con el panel de ese lugar abierto a la derecha |
| Mapa | Pulsa el bocadillo de un tendero, o «Echar una mano» en su panel, o una línea de «Lo siguiente» | Turno en ese lugar |
| Mapa | «Lo calculo yo» en el panel de una compra | Pantalla de trabajo con una sola cuenta; al responder, vuelve al mapa |
| Mapa | «Échale una mano a Reme» (panel de una obra o «Lo siguiente») | Ronda de obra |
| Mapa | Tablón de la plaza | El tablón con tres pedidos |
| Mapa | Buzón con carta | Papel de Tachón |
| Mapa | «Talleres» · «Mi libreta» | Talleres · Libreta |
| Mapa | «Tocar el timbre ya» y confirmar | Timbre |
| Tablón | Elige un pedido | Sus problemas, uno detrás de otro; al terminar, paga y estrella, y vuelve al mapa |
| Turno | Atiende al último cliente | Revancha (si hubo algún fallo o ayuda), caja del turno y mapa |
| Turno, pedido o ronda | Termina y había una obra acabada esperando | Inauguración, y después el mapa |
| Cualquier pantalla de trabajo | «Pausa» | Capa con dos botones: «Seguir» y «Volver al mapa». Lo hecho se conserva |
| Cualquier pantalla de la jornada | Se llena la campana | Timbre. Si hay una cuenta o un turno a medias, se termina antes y se paga |
| Timbre | «Salir» | Portada con el barrio dormido |
| Talleres | Elige una de las cinco puertas | Tanda de 10 |
| Tanda | Termina | Resumen de la tanda y vuelta a los talleres |
| Libreta | «El álbum» | Álbum |
| Zona del maestro | «Guardar» o «Salir» | Portada |

Tres reglas de navegación que se cumplen en todas las maquetas:

1. **Ninguna cuenta se abre sola.** A una pantalla de trabajo se llega siempre porque el niño ha pulsado un bocadillo o un botón (regla 2 del apartado 4.1 del concepto).
2. **Comprar, recoger, inaugurar y decorar no preguntan nada.** En las maquetas 02 y 07 no hay ninguna casilla de respuesta.
3. **Siempre hay una salida a la vista y nunca hace perder nada:** «Cerrar» en un panel, «Pausa» en una pantalla de trabajo, «Volver al mapa» en talleres y libreta. Las tres responden a la tecla Esc.

---

## 3. Las tres disposiciones y sus medidas

Medidas a 1366 × 768 (comprobado: medidas en el navegador sobre las maquetas).

| Disposición | Zonas | Medidas |
|---|---|---|
| **Mapa** | Barra de arriba · mapa · columna derecha | Barra: 1366 × 80. Mapa: 974 × 688. Columna: 392 × 688 |
| **Trabajo** | Franja de la obra · pantalla de trabajo · columna de ayudas | Franja: 1366 × 80. Trabajo: 1134 × 688. Ayudas: 232 × 688 |
| **Entera** | Una escena y uno o dos botones | 1366 × 768 |

«Mapa, sin columna» es la misma barra de arriba con una hoja debajo (tablón, talleres, libreta y zona del maestro).

La pantalla entera se dibuja con unidades de pantalla y ocupa siempre al menos 85,4 por 48 unidades. Si la ventana es más ancha o más alta de lo normal, lo que crece es el centro (el mapa o la zona de trabajo), nunca la letra por un lado y los botones por otro.

---

## 4. Pantalla a pantalla: zonas, textos y lo que no hay

### 4.1 Portada con el barrio dormido (maqueta 01)

![Portada, la primera vez](maquetas/capturas/01-portada-e1.png)

| Zona | Qué hay |
|---|---|
| Fondo | Una sola lámina con el barrio entero dormido y en gris: las seis zonas de los seis capítulos. En una ventana hay luz (la Conserjería) y Céntimo cruza la calle: algo se mueve antes de tocar nada |
| Cartel del centro | «Matemópolis», «El cole y su barrio» y un solo botón: «Empezar» |
| Esquina de abajo a la derecha | «Zona del maestro» (pide la clave) |

No hay menú, ni ajustes, ni pantalla de alias por delante: la primera vez, un Intro y se juega.

![Portada con fichas](maquetas/capturas/01-portada-e2.png)

Cuando el ordenador ya tiene fichas, el cartel pregunta «¿Quién eres?» y enseña cada ficha con su figurita y su alias, más «Ficha nueva». Debajo va el número del ordenador, que es el dato del carné de papel. Caben cuatro fichas a la vista; si hay más, la lista pasa de cuatro en cuatro (supuesto).

![Portada con el barrio dormido](maquetas/capturas/01-portada-e3.png)

Después del timbre, o si ya se ha jugado la jornada de hoy, el barrio duerme. Quedan abiertos los talleres, la libreta y «Mirar y decorar mi barrio». No hay ningún botón de «otra jornada».

### 4.2 El mapa de la calle en plena jornada (maqueta 02)

Momento: minuto 2 de la jornada de Vera. Acaba de comprar el Huerto y le quedan 40 ladrillos.

![Mapa con el Huerto en obras y su panel](maquetas/capturas/02-mapa-e1.png)

| Zona | Qué hay | Detalle |
|---|---|---|
| **Barra de arriba** | Figurita y alias; ladrillos, chispas («0 de 6», las del farol) y estrellas, cada contador con su forma; la campana de la jornada, que se va llenando; «Tocar el timbre ya»; «Talleres» y «Mi libreta» | La campana es una barra sin números (supuesto: así no mete prisa). Los tres contadores no se pulsan |
| **Mapa, fila de arriba** | Talleres de tarde, Aula, el colegio (doble de ancho), Conserjería de Reme, Huerto | Solares fijos. Cada uno enseña su nombre, su dibujo, su estado con una palabra y su precio o su reloj |
| **Mapa, la calle** | El farol de Reme con seis huecos de chispa; los arreglos del cole que tienen llave (Fuente, Porche) con su precio; los vecinos; Céntimo; el buzón | Los arreglos se pulsan igual que un solar |
| **Mapa, fila de abajo** | Panadería, Papelería, Tablón de la plaza, Solar libre de la plaza y, en gris, la Frutería del capítulo siguiente | La Frutería dormida es la «meta a la vista»: «La plaza del Mercado todavía duerme» |
| **Bocadillos** | Sobre quien tiene algo que ofrecer: «¿Me echas una mano?» | Se pulsan. Nunca tapan el nombre del lugar |
| **«Lo siguiente»** | Tres cosas que se pueden hacer ahora, cada una con su tecla (1, 2, 3) | Sin barras de progreso que vengan ya empezadas. Propone el lugar donde al motor le faltan respuestas |
| **Panel del lugar pulsado** | Nombre, «Cerrar», estado, y los botones de ese lugar en ese estado | En una compra aparece **«Lo calculo yo: las lechugas»**, optativo: si no se pulsa, no pasa nada |
| **La figurita** | Una etiqueta con el alias sobre el lugar pulsado | En el juego, la figurita salta a ese lugar; no recorre un camino |

Los cuatro estados de un lugar están a la vista a la vez: dormido (Solar libre, Frutería), con llave (Aula, Fuente, Porche), en obras (Huerto) y abierto (Panadería, Papelería, Conserjería).

![Mapa con el panel del Aula, que no se puede construir todavía](maquetas/capturas/02-mapa-e2.png)

**Un botón que no se puede usar dice por qué.** «Construir · 100 ladrillos · 24 min» sale apagado, con borde de rayas, y debajo: «Te faltan 60 ladrillos. La cuadrilla está en el Huerto». Nunca hay una regla callada.

![Mapa con el panel de la Panadería](maquetas/capturas/02-mapa-e3.png)

En un lugar abierto, la acción principal es «Echar una mano» (Intro). La mejora va debajo, con su precio y su duración.

![Mapa con el panel de un solar dormido](maquetas/capturas/02-mapa-e4.png)

Un solar dormido también se pulsa, y su panel dice cuándo se abre. Aquí va el cartel honesto de la puerta de nivel: «Te faltan 2 estrellas. Se ganan echando una mano».

### 4.3 Turno en la Panadería: el de las bandejas (maqueta 03)

Momento: minuto 2:40, primer cliente del turno de cinco.

![Turno, llenando bandejas](maquetas/capturas/03-turno-bandejas-e1.png)

| Zona | Qué hay |
|---|---|
| **Franja de la obra** | La obra en curso («el Huerto», «Quedan 22 min») y su barra, **quietas**. A su derecha, en qué cliente va (cinco puntos numerados). Al final, «Tocar el timbre ya» |
| **Izquierda** | Quién pide (mostrador de frente), el papel con lo que pide y, abajo, el tendero con su bocadillo |
| **Centro** | El juego del lugar. Aquí: el montón de molletes por colocar y seis bandejas que se llenan con un clic. Abajo, «Vaciar la última» y el botón principal, «Listo» |
| **Derecha** | «Ayuda», «Enséñame uno» y, porque Vera todavía no tiene plata en esta destreza, «Esto aún no lo hemos dado». Abajo, «Pausa» |

Se ofrecen seis bandejas y hacen falta cuatro, para que el número de bandejas dibujadas no dé la respuesta.

![Turno, después de acertar](maquetas/capturas/03-turno-bandejas-e2.png)

**Después de acertar** la franja da un salto: de 22 a 19 minutos (uno que ha pasado mientras pensaba y dos de las chispas). El trozo ganado se ve con otra trama y una etiqueta («3 minutos menos»). Es el único efecto, dura menos de un segundo y no hay confeti, ni «¡Correcto!», ni suma de puntos.

![Turno, un fallo se ve en las bandejas](maquetas/capturas/03-turno-bandejas-e3.png)

**Después de fallar** (cuarto cliente: «3 bandejas de 6 molletes: ¿cuántos van?», y Vera teclea 16) no sale ningún cartel rojo. Las tres bandejas se ven con sus filas, Rafa dice «Cuéntalos por filas.», la primera respuesta queda a un lado, en gris, y hay una casilla nueva. Las cuentas que se teclean llevan siempre un teclado de números en pantalla, además del teclado de verdad; su tecla «Borrar» enseña debajo la tecla Retroceso.

### 4.4 La vuelta con monedas (maqueta 04)

![La vuelta, poniendo monedas](maquetas/capturas/04-vuelta-monedas-e1.png)

Doña Angustias debe 1 € 60 cts y paga con 5 €. A la izquierda, el papel con lo que debe y el billete, dibujado. Abajo, Rafa comenta al cliente («Doña Angustias, con su billete de siempre.»): a mitad de turno nadie vuelve a pedir «¿me echas una mano?». En el centro, arriba, las monedas que Vera lleva puestas; debajo, el cajón, con seis monedas que se pulsan (cada una enseña su tecla, del 1 al 6). El dinero va siempre en dos unidades, sin coma: «1 € 60 cts».

La pantalla **no suma** lo que lleva puesto (supuesto: la cuenta es del niño; se podría enseñar el total como apoyo en bronce, y está en las preguntas).

![La vuelta, tras un fallo](maquetas/capturas/04-vuelta-monedas-e2.png)

La misma pantalla sirve en la Papelería. Tras un fallo (debe 70 cts, paga con 2 € y Vera da 1 € 20 cts) «se abre el cajón»: arriba queda lo que dio, en gris, y una recta con dos saltos convierte el error en un problema más pequeño con los mismos datos: de 70 cts a 1 €, y de 1 € a 2 €. Yoli dice «Cuenta desde 70 cts hasta 2 €.».

### 4.5 Pedido del tablón con las barras (maqueta 05)

![El tablón de la plaza](maquetas/capturas/05-pedido-tablon-e1.png)

El tablón enseña tres pedidos con su premio a la vista. Como todavía no hay ninguna cuenta delante, se ve la barra de arriba entera. Solo el primer título es del concepto («El desayuno del viernes»); los otros dos («Cuadernos para la clase» y «La valla del huerto») están inventados para la maqueta, y ninguno nombra un curso, porque la misma calle sirve para 3.º y para 4.º.

![Un problema con dos dibujos de barras](maquetas/capturas/05-pedido-tablon-e2.png)

| Zona | Qué hay |
|---|---|
| Franja | La obra, quieta, y «Pedido · problema 1 de 3» |
| Izquierda | El papel del pedido: dos frases cortas y **la pregunta en línea aparte**. Debajo, el dibujo de la situación, que nunca delata la operación |
| Centro, paso 1 | «¿Qué dibujo cuenta lo que pasa?»: dos dibujos de barras. El elegido lleva recuadro azul y la palabra «ELEGIDO» |
| Centro, paso 2 | La casilla del número, la unidad elegida de una lista corta («molletes», «bandejas», «euros») y «Comprobar» |
| Derecha | «Ayuda: represéntalo», «Enséñame uno», «Esto aún no lo hemos dado» y «Pausa» |

Nadie anuncia la operación: ni el título, ni un personaje, ni el lugar. La ayuda es siempre «represéntalo».

![Un problema, tras un fallo](maquetas/capturas/05-pedido-tablon-e3.png)

Tras un fallo («Yoli tenía 120 cuadernos y ha vendido 45»; Vera teclea 85) aparecen las barras con los mismos datos y la seño de apoyo dice lo del concepto: «A 120 le quitas 40 y son 80. ¿Y si quitas 5 más?». En la franja se ve que el Huerto ha terminado mientras tanto («El Huerto, terminado · Espera la cinta»): la inauguración espera a que acabe el pedido.

### 4.6 Ronda de obra (maqueta 06)

![Ronda de obra, cuenta 2 de 5](maquetas/capturas/06-ronda-obra-e1.png)

«Échale una mano a Reme»: cinco cuentas rápidas que no fingen ser otra cosa. A la izquierda, Reme y la pared: cada acierto coloca una hilera de azulejos. En el centro, la cuenta desnuda, la casilla y el teclado. No hay «Esto aún no lo hemos dado», porque la ronda solo trae cálculo ya trabajado. **No hay reloj ni cuenta atrás.**

![Ronda de obra, hecha](maquetas/capturas/06-ronda-obra-e2.png)

Al terminar, la franja dice «El Aula, terminada · Espera la cinta», Reme dice «Ronda hecha. ¡El Aula ya está!» y el botón principal lleva a la inauguración. La cuenta corregida se ve con otro punto (gris y de rayas), sin rojo.

### 4.7 Inauguración (maqueta 07)

![Inauguración, antes de cortar la cinta](maquetas/capturas/07-inauguracion-e1.png)

Pantalla entera. La fachada, todavía en gris, con la cinta; Reme recuerda dónde se quedó («Dejaste en obras la Papelería. Ya está.»); un solo botón: «Corta la cinta» (barra espaciadora).

![Inauguración, la ola de color](maquetas/capturas/07-inauguracion-e2.png)

El color sale de la puerta y recorre la fachada: es la única animación hecha a medida de la primera calle. A la izquierda queda dicho **qué cambia** al abrir (turno de 50 ladrillos en vez de 30 y 10 ladrillos cada noche) y llegan 3 vecinos. Aquí no se pregunta nada.

![La caja de la noche](maquetas/capturas/07-inauguracion-e3.png)

La caja de la noche enseña la suma escrita (30 + 10 + 10 = 50) y «Tenías 230 ladrillos. Ahora tienes 280». Es matemática que se ve y que nadie pregunta. A la izquierda, las llaves nuevas, como en la jornada de Vera: el Aula, el Huerto, la fuente y el porche, «Tú eliges el orden».

### 4.8 El timbre: resumen y resguardo (maqueta 08)

![El timbre, resumen de Vera](maquetas/capturas/08-timbre-e1.png)

| Zona | Qué hay |
|---|---|
| Izquierda | «Ha sonado el timbre.» y cuatro líneas, siempre en el mismo orden: las cuentas, lo aprendido, **un solo hueso** y lo que viene. Al pie, sin botón: «Los talleres de tarde siguen abiertos, si te apetece.» |
| Derecha, arriba | El resguardo: «Copia estas dos líneas en tu resguardo:», el alias y las dos líneas |
| Derecha, abajo | Un solo botón, grande: «Salir» |

No se ven ladrillos, ni chispas, ni estrellas, ni un «¿una más?».

![El timbre, con aviso para el maestro](maquetas/capturas/08-timbre-e2.png)

El segundo estado es el de quien lleva dos sesiones atascado: la segunda línea del resguardo dice «Pide ayuda con: las bandejas de 6.». Si la clase usa el cartel de bombillas, sale además cuántas se colorean, las mismas para todos.

### 4.9 Talleres de tarde: elegir qué practicar (maqueta 09)

![Talleres, las cinco puertas](maquetas/capturas/09-talleres-e1.png)

A la izquierda, el edificio, con una ventana encendida por cada tanda terminada, y dicho sin disfraz: «Aquí se practica. No da ladrillos ni chispas.». A la derecha, las cinco puertas del concepto: una destreza concreta, lo de un lugar, mis huesos, repaso mezclado y el cartel de la puerta. El cartel dice «Lo recomienda el dire. No es obligatorio.» y no lleva fecha ni marca de pendiente.

![Talleres, una destreza concreta](maquetas/capturas/09-talleres-e2.png)

Cada destreza enseña su medalla. Las tablas dejan elegir «todas o una sola» (es lo que pidió Pablo: «solo la tabla del 7»). En la maqueta está elegido «Todas». Practicar una sola tabla cuenta para la destreza, pero la medalla es de la destreza entera, las tres tablas juntas (supuesto: así lo agrupa el apartado 12.2 del concepto). Lo que aún no toca se ve apagado, con la etiqueta «TODAVÍA NO» y el motivo debajo.

### 4.10 Una tanda (maqueta 10)

![Tanda, cuenta 4 de 10](maquetas/capturas/10-tanda-e1.png)

Pantalla limpia: sin clientes, sin decorado, sin obra y sin reloj. Arriba, qué se practica («Las tablas del 3, del 4 y del 6») y diez puntos numerados. En el centro, la cuenta, la casilla y el teclado.

![Tanda terminada](maquetas/capturas/10-tanda-e2.png)

Al terminar: cuántas a la primera y cuántas corregidas, la marca personal (privada), la medalla si la hay (aquí, plata en las tablas del 3, del 4 y del 6), la ventana que se enciende y el vecino de visita. El botón principal vuelve a los talleres.

### 4.11 Mi libreta (maqueta 11)

![Mi libreta en la jornada 3](maquetas/capturas/11-libreta-e1.png)

Las destrezas van agrupadas por lugar, cada una con su medalla. A la derecha, qué significa cada medalla, dicho para el niño, y los vecinos. **No hay** porcentajes, ni tiempos, ni comparación con nadie, ni casillas vacías de «te falta».

![Mi libreta más adelante](maquetas/capturas/11-libreta-e2.png)

Más adelante aparecen el oro, el diamante y una medalla «por sacarle brillo» (con trama de rayas y borde discontinuo). Cada medalla tiene una forma distinta y su palabra escrita al lado.

### 4.12 Carné de delegado (maqueta 12)

![Elegir el alias](maquetas/capturas/12-carne-e1.png)

Doce alias de la lista cerrada y «Ver otros doce». **No hay ningún sitio donde escribir**: el juego no admite nombres. Abajo a la izquierda se ve que la obra de la cancela sigue mientras tanto.

![El carné para copiar](maquetas/capturas/12-carne-e2.png)

El carné enseña la figurita, el alias y el número de ordenador, en letra muy grande para copiarlo en la tarjeta de papel. El botón dice lo que el niño acaba de hacer: «Ya lo he copiado».

### 4.13 Zona del maestro: el montaje (maqueta 13)

![Zona del maestro, montaje](maquetas/capturas/13-maestro-montaje-e1.png)

| Zona | Qué hay |
|---|---|
| Barra | «Zona del maestro · Ordenador n.º 12» y «Salir de la zona del maestro» |
| Pestañas | Montaje · Fichas de este ordenador · Galería de momentos · Imprimibles · Qué cubre esta versión · Borrar datos |
| Dos columnas | Los ajustes del apartado 9 del concepto: curso, fecha de inicio de la clase, minutos por jornada, jornadas por semana, cómo se calcula, techo de contenidos, bloques abiertos, tratamiento y figura del dire. Se añaden dos: el número de este ordenador y si la clase usa el cartel de bombillas |
| Pie | Tres avisos en dos líneas y «Guardar» |

Todo se elige en listas y botones: tampoco aquí hay texto libre. Lo elegido se ve en negro y con una marca de visto.

---

## 5. Manejo con ratón y con teclado

**Con ratón: un clic y otro clic.** Nada se arrastra. Para comprar: clic en el solar y clic en el botón del panel. Para llenar una bandeja, poner una moneda o elegir un dibujo: un clic. El arrastre queda como prueba del piloto, no como manera de jugar.

**Con teclado: cada botón enseña su tecla** dentro de un recuadro pequeño, al lado del texto.

### 5.1 Teclas que valen en todas partes

| Tecla | Qué hace |
|---|---|
| **Intro** | La acción principal de la pantalla, que es siempre el botón azul: «Empezar», «Listo», «Comprobar», «Dar la vuelta», «Seguir», «Recoger», «Salir» |
| **Barra espaciadora** | Pulsa lo que tiene el foco. En la inauguración corta la cinta. En las bandejas llena otra |
| **Esc** | Un paso atrás sin perder nada: cierra el panel, abre la pausa en una pantalla de trabajo, vuelve al mapa desde talleres o libreta |
| **Tabulador** (y Mayúsculas + Tabulador) | Recorre todo lo que se pulsa, en orden de lectura. El foco se ve con un borde grueso |
| **Flechas** | En el mapa saltan de un solar al vecino. En una pantalla de trabajo se mueven entre las piezas (bandejas, monedas, opciones, unidades). Mueven también el mando «antes y después» y las agujas del reloj |
| **Retroceso** | Deshace el último gesto: borra una cifra, quita la última moneda, vacía la última bandeja |

### 5.2 Teclas de cada pantalla

| Pantalla | Teclas |
|---|---|
| Portada | Intro empieza · los números eligen ficha · N «Ficha nueva» · con el barrio dormido: T talleres, L libreta, M mirar mi barrio |
| Mapa | 1, 2 y 3 hacen lo de «Lo siguiente» · T talleres · L libreta · flechas e Intro para abrir el panel de un solar · en el panel: Intro la acción principal, C «Lo calculo yo», R la ronda con Reme, Esc cerrar |
| Bandejas (y lo que se marca en un dibujo) | Clic o barra espaciadora llena otra · Retroceso vacía la última · Intro «Listo» |
| Teclear un número | Las cifras escriben · Retroceso borra · Tabulador pasa a la segunda casilla (céntimos, resto) · flechas para la unidad · Intro «Comprobar» |
| Monedas | 1 a 6 ponen la moneda que lleva ese número · Retroceso quita la última · Intro «Dar la vuelta» |
| Elegir entre opciones | 1, 2, 3 y 4 eligen · Intro confirma |
| Tablón | 1, 2 y 3 eligen pedido · Esc vuelve al mapa |
| Cualquier pantalla de trabajo | A «Ayuda» · E «Enséñame uno» · N «Esto aún no lo hemos dado» · Esc «Pausa» |
| Inauguración | Barra espaciadora corta la cinta · Intro sigue |
| Timbre | Intro «Salir» |
| Talleres | 1 a 5 las cinco puertas · L libreta · Esc vuelve |
| Tanda terminada | Intro vuelve a los talleres · O otra tanda |
| Libreta | T talleres · B el álbum · Esc vuelve |
| Carné | Flechas e Intro eligen alias · O «Ver otros doce» · Intro «Ya lo he copiado» |

### 5.3 Cuatro reglas del teclado

1. **Los números hacen una sola cosa cada vez.** En una pantalla donde se teclea la respuesta, las cifras escriben y nada más. Donde hay opciones o monedas, eligen. Si una pantalla tiene las dos cosas (el problema con dos dibujos), van una detrás de otra: primero 1 o 2 elige el dibujo y, en cuanto está elegido, las cifras pasan a la casilla. Manda lo que tiene el recuadro azul.
2. **Las letras nunca hacen falta para responder,** así que quedan libres para los atajos (A, E, N, T, L…). Ninguna respuesta se escribe con letras: las unidades se eligen de una lista.
3. **«Tocar el timbre ya» no tiene tecla** y pide confirmar («¿Tocar el timbre? Sí / Seguir jugando»). Se toca con el ratón, o llegando con el tabulador. Así nadie cierra su jornada por un dedo mal puesto (supuesto).
4. **«Salir», en el timbre, tarda tres segundos en hacer caso a Intro** (supuesto). El timbre puede llegar justo después de confirmar una respuesta con Intro, y un segundo Intro de inercia se saltaría el resguardo.

Al llegar al mapa, el foco empieza en la primera línea de «Lo siguiente», no en la barra de arriba. En las maquetas el tabulador empieza por la barra (comprobado); en el juego hay que cambiar ese orden.

---

## 6. Los estados de cada lugar

Los cuatro estados son los del concepto (apartado 6.1): dormido, con llave, en obras y abierto. La tabla añade dos filas que no son estados nuevos: el momento en que la obra ha terminado y espera la cinta, y el segundo nivel de un lugar abierto. En el juego, el gris es un filtro sobre la misma imagen. En todos los casos el estado va **escrito con su palabra**, no solo pintado.

| Estado | Cómo se ve en el mapa | Qué pone en el solar | Qué ofrece su panel | Intro |
|---|---|---|---|---|
| **Dormido** | En gris y con la persiana bajada (maqueta: rayas y borde discontinuo) | «DORMIDO» y cuándo se abre | Solo información: con qué llave o con qué nivel del cole se abre. En la puerta de nivel, cuántas estrellas faltan y cómo se ganan | Nada |
| **Con llave** | El puesto provisional (toldo y mesa) sobre el solar en gris | «CON LLAVE», el precio y «Te faltan N» | «Construir» con precio y duración; si no se puede, por qué. «Echar una mano en el puesto» (media caja) | Construir, si se puede; si no, echar una mano |
| **En obras** | Andamio y reloj | «EN OBRAS», «Quedan N min» y la barra | «Lo calculo yo» (una vez por obra), «Échale una mano a Reme» y, si hay chispas en el farol, «Ponerle N chispas» | Échale una mano a Reme |
| **En obras, ya terminada** (un momento: dura hasta cortar la cinta) | La cinta puesta, todavía en gris | «LISTO» (supuesto) | «Inaugurar» | Inaugurar |
| **Abierto, nivel 1** | A color | «ABIERTO» y «Deja 10 cada noche» | «Echar una mano» (turno), «Mejorar» con precio y duración, y decorar cuando toque | Echar una mano |
| **Abierto, nivel 2** | A color, con su segundo aspecto | «ABIERTO», nivel 2 y lo que deja cada noche | «Echar una mano» y decorar | Echar una mano |

Marcas que se suman a cualquier estado, siempre con forma o con texto y no solo con color:

| Marca | Cuándo | Cómo |
|---|---|---|
| Bocadillo | El tendero ofrece un turno, o Reme una ronda | Un bocadillo con texto sobre el lugar; se pulsa |
| «Lince 7» | El lugar pulsado | Recuadro azul grueso y la etiqueta con el alias (en el juego, la figurita) |
| Placa | La destreza de ese lugar llegó a oro | Una placa con texto en la fachada |
| Vecino de visita | Una destreza llegó a plata en los talleres | Una figurita con su nombre en la plaza |
| Cartel de Tachón | Una trampa coló | Un cartel con texto en un solar, hasta la jornada siguiente |
| Céntimo | Siempre | Duerme en la obra que más prisa corre |

Los **arreglos del cole** (cancela, fuente, porche) son piezas pequeñas sobre la calle y pasan por dormido, con llave, en obras y hecho. El **tablón** y los **talleres** están siempre abiertos desde que aparecen. El **colegio** está siempre abierto y enseña su nivel, la placa con los vecinos y lo que falta para el nivel siguiente.

Con el barrio dormido (fuera de jornada) el mapa se puede mirar y decorar, pero no hay bocadillos, ni botones de compra, ni «Lo siguiente» (supuesto).

---

## 7. Qué se ve y qué no se ve mientras hay una cuenta delante

Es la regla 4 del apartado 4.1 del concepto («nada se mueve y la campana no se ve»), bajada a la pantalla.

| Se ve | No se ve |
|---|---|
| La franja con la obra en curso y lo que le queda, **quietas** | La campana de la jornada |
| En qué cliente, problema o cuenta va (puntos numerados) | Los ladrillos, las chispas y las estrellas |
| Quién pide y qué pide; la pregunta, en línea aparte | El mapa, «Lo siguiente» y los bocadillos de otros personajes |
| El juego del lugar o la casilla, y el teclado de números | Ningún reloj, cuenta atrás ni tiempo por cuenta |
| «Ayuda», «Enséñame uno» y, cuando toca, «Esto aún no lo hemos dado» | Ningún aviso: ni el de «en dos minutos suena el timbre», ni llaves nuevas, ni vecinos que llegan |
| «Pausa» y «Tocar el timbre ya» | Ninguna animación ni nada que parpadee, salvo el cursor de la casilla |
| | La palabra «mal», el color rojo o una cruz |
| | Cuánto paga esa cuenta |

Lo que pasa **al confirmar**, y solo entonces, en menos de un segundo:

1. Si acierta a la primera, la franja salta: el tiempo que ha pasado mientras pensaba más las chispas. Si no hay ninguna obra, la franja dice «Sin obra: las chispas van al farol» y se enciende una luz (no tiene maqueta).
2. Si falla, el error se ve en el dibujo (las bandejas con sus filas, el cajón abierto, las barras) y aparece una casilla nueva. La franja también salta, pero solo el tiempo pasado.
3. Lo que se ha quedado esperando sale después, por este orden: el aviso de los dos minutos, la inauguración pendiente y el timbre. El timbre nunca corta una cuenta ni un turno: se terminan y se pagan.

Entre cliente y cliente sí hay vida (entra, pone cara, se va, caen las monedas), pero no tiene maqueta porque es movimiento.

---

## 8. Tamaños mínimos

Milímetros calculados para un portátil de 11,6 pulgadas a 1366 × 768 (0,188 mm por píxel) y para uno de 10,1 pulgadas a 1024 × 600 (0,216 mm por píxel). Comprobado por cálculo; nadie lo ha medido sobre una pantalla de verdad.

### 8.1 Letra

| Para qué | Unidades | A 1366 × 768 | A 1024 × 600 |
|---|---|---|---|
| **Mínimo de cualquier texto del juego:** rótulos, la tecla de un botón, la línea pequeña de un botón | 1 | 16 px · 3,0 mm | 12 px · 2,6 mm |
| Texto corriente y botones | 1,125 | 18 px · 3,4 mm | 13,5 px · 2,9 mm |
| Títulos de panel y botón principal | 1,375 | 22 px · 4,1 mm | 16,5 px · 3,6 mm |
| **Enunciados y preguntas** | 1,5 | 24 px · 4,5 mm | 18 px · 3,9 mm |
| Títulos de pantalla y la cuenta de la ronda | 2 | 32 px · 6,0 mm | 24 px · 5,2 mm |
| El número que se teclea | 2,5 | 40 px · 7,5 mm | 30 px · 6,5 mm |
| La cuenta de una tanda («4 × 6 =») | 4,5 | 72 px · 13,5 mm | 54 px · 11,7 mm |

- **«Letra grande»** (hoja de ajustes de una ficha) multiplica la letra por 1,2: el mínimo pasa a 19 px a 1366 × 768. Las monedas crecen con la letra, para que «50 cts» siga cabiendo dentro.
- El estado de un lugar va en mayúsculas («ABIERTO»). El resto, en minúsculas y con frases completas.
- No se usa ninguna tipografía de fuera: la del sistema de cada ordenador.

### 8.2 Zonas que se pulsan

| Qué | Mínimo en unidades | A 1366 × 768 | A 1024 × 600 |
|---|---|---|---|
| **Cualquier cosa que se pulse** (ancho y alto) | 4 × 4 | 64 × 64 px · 12 mm | 48 × 48 px · 10,4 mm |
| **Acción principal** (el botón azul) | 5 de alto × 12 de ancho | 80 × 192 px · 15 × 36 mm | 60 × 144 px · 13 × 31 mm |
| Botones de ayuda | 5 de alto | 80 px | 60 px |
| Monedas | 5 de diámetro | 80 px · 15 mm | 60 px · 13 mm |
| Teclas del teclado de números | 4 × 4 | 64 × 64 px | 48 × 48 px |
| Bandejas | 10,6 × 7,4 | 169 × 118 px | 127 × 90 px |
| Solares del mapa | 9,4 × 17,2 | 151 × 275 px | 113 × 218 px |
| Separación entre dos cosas que se pulsan | 0,4 | 6 px | 5 px |

La investigación técnica pedía 12 mm en cualquier control y 20 mm en lo principal, pensando en el dedo. Aquí se cumplen los 12 mm a 1366 × 768 y el botón principal se queda en 15 mm de alto, con 36 de ancho. Con ratón sobra; con el dedo, en tableta, queda por probar.

### 8.3 Dos avisos sobre el tamaño real

1. **Las barras del navegador se comen la pantalla.** Con una ventana útil de 1366 × 650, que es lo que deja un navegador con sus barras, todo queda al 85 %: la letra mínima baja a 13,5 px (2,5 mm) (comprobado). El acceso directo del escritorio debería abrir el juego a pantalla completa. Está en las preguntas.
2. **A 1024 × 600 no se rompe nada, pero la letra pequeña es pequeña** (2,6 mm). Si en el centro no hay ningún equipo así, se puede dejar de mirar ese tamaño.

---

## 9. Lista de comprobación de accesibilidad

«Sí (programa)» significa que lo mide `herramientas/comprobar.js` en las 31 capturas. «Sí (a ojo)» significa que se ha mirado en las capturas. «Falta» es para cuando exista el juego.

| N.º | Qué se comprueba | Regla | ¿Se cumple en las maquetas? |
|---|---|---|---|
| **Contraste** | | | |
| 1 | Cada texto contra su fondo | Al menos 4,5 a 1 (3 a 1 si la letra pasa de 24 px) | Sí (programa): el más bajo es 5,81 a 1 (texto gris de un botón apagado) |
| 2 | El texto normal | Casi negro sobre blanco o gris claro | Sí (cálculo): entre 10,9 y 17,4 a 1 |
| 3 | El botón principal | Blanco sobre azul | Sí (cálculo): 9,1 a 1 |
| 4 | Los bordes de lo que se pulsa | Al menos 3 a 1 contra el fondo | Sí (cálculo): borde casi negro, 13,6 a 1 sobre el fondo |
| 5 | El contraste con las ilustraciones de verdad y con el filtro gris | Texto siempre sobre una placa lisa, nunca directamente sobre el dibujo | Falta: depende del arte |
| **No depender del color** | | | |
| 6 | El estado de un lugar | Palabra escrita y trama, además del color | Sí (a ojo) |
| 7 | Acierto y fallo | Sin rojo ni verde. El fallo se ve en el dibujo | Sí (a ojo) |
| 8 | A la primera o corregida | Punto relleno o punto gris de borde discontinuo | Sí (a ojo) |
| 9 | Lo elegido | Marca de visto o la palabra «ELEGIDO», además del recuadro | Sí (a ojo) |
| 10 | Las medallas | Cuatro formas distintas, una letra y la palabra al lado | Sí (a ojo) |
| 11 | Ladrillos, chispas y estrellas | Tres formas distintas y su nombre | Sí (a ojo) |
| 12 | Un botón que no se puede usar | Borde discontinuo y el motivo escrito | Sí (a ojo) |
| 13 | Los dibujos de barras | La parte que se quita lleva trama; la que se busca, borde discontinuo y «?» | Sí (a ojo) |
| 14 | Ninguna tarea usa el color como dato | Series por formas, no por colores | Falta: depende de cada generador |
| **Letra y lectura** | | | |
| 15 | Tamaño mínimo | 1 unidad (16 px a 1366 × 768) | Sí (programa): 1 221 textos |
| 16 | Enunciados | 1,5 unidades, tres frases como mucho y la pregunta en línea aparte | Sí (a ojo) en los cinco enunciados de las maquetas |
| 17 | Letra grande | Todo ×1,2 sin que nada se corte | Sí (programa) con la letra de aquí, a 1366 × 768 y a 1024 × 600. **No** con una letra más ancha: fallan 6 de 31 estados |
| 18 | Texto sin justificar y sin mayúsculas en frases | — | Sí (a ojo) |
| 19 | Nada se corta ni se sale de su caja | — | Sí (programa) en cinco tamaños de ventana |
| **Ratón y teclado** | | | |
| 20 | Tamaño de lo que se pulsa | 4 × 4 unidades | Sí (programa): 322 zonas |
| 21 | Dos zonas que se pulsan no se pisan | — | Sí (programa) |
| 22 | Nada exige arrastrar ni doble clic | Un clic y otro clic | Sí (a ojo) |
| 23 | Todo se alcanza con el tabulador | — | A medias: comprobado en el mapa (`recorrer.js`: el tabulador pasa por las 21 cosas que se pulsan). El colegio y la Frutería no se pulsan en la maqueta y sí en el juego |
| 24 | El foco se ve | Borde grueso | Sí (en la hoja de estilos); falta mirarlo jugando |
| 25 | Cada botón enseña su tecla | — | Sí (a ojo), también «Borrar» del teclado de números (Retroceso). No la llevan, adrede, «Tocar el timbre ya» y «Zona del maestro» |
| 26 | Cada botón dice con texto qué hace | — | Sí (programa) |
| **Movimiento, sonido y tiempo** | | | |
| 27 | Nada parpadea ni se mueve con una cuenta delante | Solo el cursor de la casilla | Sí en la maqueta; falta en el juego |
| 28 | Respeta «reducir movimiento» del sistema | La ola de color pasa a ser un fundido | Falta |
| 29 | El sonido viene apagado y nada depende de él | — | Falta |
| 30 | Ninguna cuenta tiene tiempo | — | Sí: no hay ningún reloj en las pantallas de trabajo |
| **Personas** | | | |
| 31 | Ningún campo de texto libre | Alias, nombres y ajustes salen de listas | Sí (a ojo): ni en el carné ni en la zona del maestro |
| 32 | Nada de un alumno se compara con otro | Sin clasificaciones ni porcentajes | Sí (a ojo) en la libreta y en el timbre |
| 33 | Probarlo con niños | Tres o cuatro alumnos: ¿encuentran el bocadillo?, ¿leen el enunciado?, ¿aciertan a pulsar la moneda? | Falta: es del piloto |

---

## 10. Qué se ha comprobado y qué es supuesto

**Comprobado (ejecutado o calculado en la segunda pasada del 29-11-2026, después de las correcciones de 10.1):**

- Las trece maquetas existen y el índice enlaza las trece y sus 31 estados. `recorrer.js` mira los 341 enlaces e imágenes de las 14 páginas (las trece maquetas y el índice) y ninguno lleva a un archivo que no exista.
- Las 31 capturas a 1366 × 768 y las 31 a 1024 × 600 se han hecho con un navegador manejado por programa (un píxel de pantalla por píxel de imagen) y **se han mirado**: las 31 de 1366 × 768 una a una, y de las de 1024 × 600, el mapa, un problema del tablón, las bandejas tras un fallo y el montaje del maestro.
- La comprobación automática (`comprobar.js`) no da ningún fallo a 1366 × 768, 1024 × 600, 1366 × 650, 1920 × 1080 y 1280 × 1024: 1 221 textos y 322 zonas que se pulsan; letra mínima de 1 unidad; zona mínima de 4 × 4 unidades; contraste mínimo de 5,81 a 1.
- Con «letra grande» tampoco da fallos, a 1366 × 768 ni a 1024 × 600, con la letra que pone el navegador de pruebas (Inter).
- Con una letra más ancha (DejaVu Sans) no da fallos a 1366 × 768 ni a 1024 × 600 con letra normal. **Con esa letra ancha y «letra grande» a la vez, fallan 6 de los 31 estados** (los cuatro del mapa, las bandejas tras acertar y el montaje): la barra de arriba del mapa y la franja no caben en una línea.
- En un móvil simulado de 360 × 760, de pie, la maqueta del mapa se ve entera y encogida, con la tira de estados empezando justo debajo; el índice se lee sin ampliar (capturas miradas).
- Abierta desde la carpeta, sin servidor, la maqueta del mapa cambia de estado al pulsar el Aula y abre su panel.
- En el mapa, el tabulador pasa por las 21 cosas que se pulsan; empieza por «Tocar el timbre ya».
- Los milímetros (0,188 mm por píxel en 11,6 pulgadas a 1366 × 768; 0,216 en 10,1 pulgadas a 1024 × 600) y los contrastes de los apartados 8 y 9 (17,4; 13,6; 10,9; 9,1 y 5,81 a 1) están calculados con un programa.

**Qué letra usa de verdad cada ordenador no está comprobado.** El navegador de pruebas pinta con Inter; los ordenadores del centro usarán la suya (Ubuntu en EducaAndOS, Segoe UI en Windows, Roboto en ChromeOS). Por eso se prueba también con DejaVu Sans, que es más ancha que todas ellas (supuesto).

### 10.1 Lo corregido en la segunda pasada

Al mirar otra vez cada captura junto al concepto se cambió esto (todo en las maquetas; ninguna decisión del concepto):

1. **El bocadillo de Rafa tapaba a medias el rótulo de su dibujo** en el mapa (se veía «Rafa» cortado a 1024 × 600). El rótulo del hueco va ahora abajo.
2. **La tecla «Borrar» del teclado de números no enseñaba su tecla.** Ahora lleva «Retroceso» debajo, como el resto de botones.
3. **A mitad de turno, Rafa volvía a decir «¿Me echas una mano?»** en la vuelta con monedas. Ahora comenta al cliente.
4. **Un pedido del tablón se llamaba «Cuadernos para 3.º»,** y la calle es la misma para 3.º y 4.º. Ahora, «Cuadernos para la clase».
5. **La franja decía «Obra en curso: el Huerto · Obra terminada»** y Reme, «Al Aula le quedan 0 minutos». Ahora: «El Huerto, terminado · Espera la cinta» y «Ronda hecha. ¡El Aula ya está!».
6. **La inauguración repetía los vecinos** («y trae 3 vecinos» y, debajo, «Llegan 3 vecinos»). Queda solo lo segundo.
7. **Las llaves nuevas no nombraban los arreglos.** La jornada de Vera dice que la llave abre el Huerto, el Aula, la fuente y el porche; ahora lo dice Reme.
8. **La raya de la suma de la caja de la noche salía en dos alturas.** Ahora es una sola.
9. **La tanda era de «la tabla del 4» y daba la medalla de plata de las tablas del 3, del 4 y del 6.** Una sola tabla no puede certificar las tres. Ahora la tanda es de las tres tablas («Todas», elegido en los talleres).
10. **El cartel de la puerta de los talleres decía «Lo recomienda tu clase».** Lo recomienda el maestro, que en el juego es el dire: «Lo recomienda el dire».
11. **Con «letra grande», «50 cts» no cabía dentro de la moneda** con una letra ancha. Las monedas crecen ahora con la letra.

**Supuesto (decidido aquí, sin probar con nadie):** todo lo marcado así en el texto y, además: que la barra sin números de la campana no meta prisa; que seis bandejas basten para no delatar la respuesta; que un niño de ocho años entienda «ELEGIDO» y la marca de visto; que 12 mm basten para el dedo; que la columna de ayudas a la derecha no moleste a los zurdos; y que la tira de resguardo con el alias le sirva al maestro.

**Lo que un programa no puede decir:** si se entiende, si apetece y si un niño acierta a pulsar. Eso es del piloto.

---

## 11. Decisiones tomadas al detallar

| N.º | Decisión | Por qué |
|---|---|---|
| 1 | Toda la pantalla crece o encoge a la vez con la ventana | El concepto pide una sola maquetación apaisada. Así no hay un diseño distinto para cada tamaño ni nada que se descoloque |
| 2 | Tres disposiciones para todo el juego | Menos cosas que programar y que aprender: las ayudas, la salida y el botón principal están siempre en el mismo sitio |
| 3 | El panel del lugar lleva «Cerrar» arriba y debajo los botones, de más importante a menos | Ahorra una fila y deja sitio a la letra grande |
| 4 | Los arreglos del cole van sobre la calle, cada uno con su precio | «Cada solar lleva su precio pintado»; así se ven sin abrir el panel del cole |
| 5 | «Tocar el timbre ya» se queda también en las pantallas de trabajo, sin tecla y con confirmación | El concepto lo quiere «siempre a la vista» |
| 6 | La campana es una barra sin minutos | No meter prisa |
| 7 | El teclado de números está siempre en pantalla en las cuentas que se teclean | Sirve con el ratón, y la tableta lo necesita |
| 8 | Las cifras del teclado hacen una sola cosa cada vez | Evita que un 1 tecleado elija un dibujo |
| 9 | El cajón de monedas no suma lo que se lleva puesto | La cuenta es del niño |
| 10 | La portada tiene tres caras y la zona del maestro entra por una esquina de la portada | El concepto no dice por dónde entra el maestro |
| 11 | El número del ordenador se pone en el montaje; sin montaje, el carné deja el hueco para escribirlo a mano | El carné lo necesita y el juego no puede saberlo |
| 12 | En los talleres, las tablas se pueden practicar todas o una sola | Pablo pidió «solo la tabla del 7» y las destrezas las agrupan de tres en tres |
| 13 | «Letra grande» es ×1,2; en el mapa quita la segunda línea de «Lo siguiente» y ensancha la columna | Es lo máximo que cabe sin rehacer el mapa |
| 14 | Mínimos: 1 unidad de letra, 4 × 4 de zona que se pulsa y 5 × 12 en el botón principal | Salen de la investigación técnica, rebajados en el botón principal porque se juega con ratón |
| 15 | La «cuenta de gestión» («Lo calculo yo») se abre en la pantalla de trabajo y vuelve al mapa | El concepto pone el botón en el panel pero no dice dónde aparece la cuenta |
| 16 | El timbre tiene un solo botón y el resguardo, dos líneas, como en `05-mundo-y-guion.md`. Aquí se añade el alias encima de las dos líneas | Para que el maestro sepa de quién es la tira sin que nadie escriba un nombre en el juego |
| 17 | El pequeño programa de los estados (`estados.js`) es un guion corriente, no un módulo | Tiene que cargarse antes de pintar y funcionar con doble clic desde una carpeta. Las herramientas sí son módulos |
| 18 | Practicar una sola tabla en los talleres cuenta para la destreza, pero la medalla es de la destreza entera (las tres tablas) | Una tanda de la tabla del 4 no puede certificar las del 3 y del 6; el apartado 12.2 del concepto agrupa las tablas de tres en tres |
| 19 | El teclado de números enseña también la tecla de «Borrar» (Retroceso), debajo del texto | «Cada botón enseña su tecla» (apartado 10 del concepto); al lado no cabía a 1024 × 600 |
| 20 | Las monedas crecen con «letra grande» | El valor va escrito dentro de la moneda y tiene que seguir cabiendo |

---

## 12. Lo que no encajaba del concepto y la salida que se ha tomado

1. **«Cada solar dice cuánto falta» choca con la cuenta «¿Cuánto te falta?».** El apartado 6.1 quiere «te faltan 60» pintado en el solar, y la acción 1 del catálogo (apartado 4.2) lo pregunta como cuenta de gestión. Si está pintado, la cuenta está regalada. Salida: el solar lo dice siempre y esa cuenta no sale como «Lo calculo yo».
2. **«Tocar el timbre ya, siempre a la vista» choca con «durante una tarea, sin campana».** Salida: el botón se queda y la barra de la campana se quita.
3. **«La caja de la noche la recoge el niño sumándola» choca con «recoger no pide resolver nada»** y con la tabla de la jornada, que la marca «sin tarea». Salida: la suma se enseña escrita y se recoge con un botón.
4. **El horno nuevo de Rafa sale en la jornada 3 de Vera, y el calendario pone las primeras mejoras en la jornada 6.** Salida: la maqueta sigue la jornada de Vera. Hay que decidir cuál vale.
5. **No son «unas treinta pantallas», son 42** contando las capas. Trece tienen maqueta.
6. **«Que no se rompa desde 1024 × 600»** se cumple, pero la letra más pequeña queda en 2,6 mm, y con las barras del navegador una pantalla de 1366 × 768 se queda en el 85 %. El concepto no dice que el juego se abra a pantalla completa.
7. **«Letra grande» no tiene tamaño en el concepto.** Con ×1,2 el mapa va muy justo y, si el ordenador tiene una letra ancha, no cabe. Para más de ×1,2 haría falta otro mapa, con menos cosas a la vista.
8. **El bocadillo de la seño de apoyo del concepto tiene 14 palabras** («A 120 le quitas 40 y son 80. ¿Y si quitas 5 más?») y el tope de `05-mundo-y-guion.md` es de 12. Se ha dejado como está en el concepto.
9. **«La tabla del 7» como destreza de los talleres choca con las destrezas agrupadas.** El apartado 5 pone «la tabla del 7» como ejemplo de destreza concreta que se entrena, y el 12.2 hace una sola destreza con medalla de «las tablas del 3, 4 y 6». Salida: los talleres dejan practicar una sola tabla, pero la medalla es de la destreza entera. Quien escriba el motor de dominio tiene que decir si cada tabla lleva su propia cuenta por debajo.
10. **Las respuestas de Pablo posteriores al concepto piden pantallas que el concepto no tiene** (están en `BITACORA.md`). No se han dibujado, porque la fuente de esta sección es el concepto:
    - *Parejas según el día:* hace falta elegir dos fichas en la portada y una pantalla de «le toca a…» entre turno y turno. La barra de arriba tendría dos figuritas.
    - *Un título por calle terminada:* tendría su sitio en la libreta y en el carné.
    - *Un reto con tiempo, voluntario y privado:* sería una sexta puerta de los talleres y la única pantalla del juego con un reloj.
    - *Recomendar un taller a un alumno concreto:* cabe en el mismo «cartel de la puerta» de la maqueta 09, cambiando la frase.
    - *Una nota automática:* es de la parte del maestro (entrega 1b) y no toca estas pantallas.

---

## 13. Preguntas para Pablo

1. **¿El acceso directo puede abrir el juego a pantalla completa** en los ordenadores del centro? Si no, todo se ve un 15 % más pequeño.
2. **¿Hay en el centro algún ordenador de 1024 × 600?** Si no hay ninguno, se deja de cuidar ese tamaño.
3. **La campana: ¿barra sola, o barra con los minutos que quedan?**
4. **En la vuelta, ¿la pantalla enseña cuánto lleva puesto el niño,** o lo cuenta él?
5. **En el resguardo, ¿te vale el alias** o prefieres que cada uno escriba su nombre en la tira, a mano?
6. **¿«Tocar el timbre ya» pide confirmar,** o prefieres que cierre a la primera?
7. **Parejas:** ¿se sientan siempre los mismos dos? De eso depende cómo eligen ficha.
8. **¿Cuántos alumnos necesitarían letra grande?** Si son varios, compensa hacerles un mapa propio.
9. **Mirando las capturas del mapa: ¿se entiende a la primera qué se puede pulsar y qué es solo información?**
