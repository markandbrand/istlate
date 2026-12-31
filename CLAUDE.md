# IsItLate? — normas del proyecto

## 1. Cada llamada a /api/flight cuesta dinero de verdad

El plan de AeroDataBox da **5.000 unidades al mes**. Una búsqueda gasta
**entre 4 y 10**. O sea que el mes entero son unas **800 búsquedas**.

El 28/11/2026 se agotó la cuota del mes y la web se quedó sin datos. La causa
principal no fue el tráfico: fueron bucles de comprobación que llamaban a
`/api/flight` cada 10 segundos para ver si un despliegue había entrado. Tres
bucles, más de 180 unidades apuntadas en una tarde.

**Normas, sin excepción:**

- **Para saber si un despliegue ha entrado, mirar `/version.json`.** Es un
  archivo estático, es gratis y trae el commit desplegado. **Nunca** llamar a
  `/api/flight` para eso.
- **Una sola búsqueda real por despliegue** al verificar, no varias.
- Abrir `/vuelo/XXXX` en un navegador **ejecuta una búsqueda real**. Cuenta.
- Nada de bucles contra la API. Si hace falta esperar, se espera mirando
  `/version.json`.

### La siembra de estadísticas

Hay una excepción pensada: `/api/sembrar` pide historiales a propósito para
llenar las páginas de puntualidad. Gasta 6 unidades por vuelo.

- Solo funciona si existe la variable `CLAVE_SIEMBRA` en Cloudflare, y hay
  que mandarla en cada llamada. Sin ella contesta 503 y no hace nada.
- **Esa llave no se escribe nunca en el código.** Se pone a mano en
  Cloudflare. Desde el 28/12/2026 se queda puesta de forma permanente, por
  decisión del dueño: son 40 caracteres aleatorios y lo peor que podría
  pasar si alguien la adivinara son 650 unidades en un día. Así la
  siguiente siembra no necesita ni tocar Cloudflare ni un despliegue.
  Antes se borraba después de cada tanda, y eran dos despliegues de baile
  cada vez.
- `?listar=1` enseña qué vuelos hay sin pagar un solo historial. Mirar
  siempre la lista antes de gastar.
- No se engancha al despliegue ni al tráfico. Solo a petición.
- Tiene presupuesto propio: **150 unidades al día para el tráfico** y **650
  para sembrar**, en dos cuentas separadas. Sembrar no puede dejar la web
  sin búsquedas, y una tarde de visitas no puede frenar una siembra.

El 23/12/2026 se sembró el corredor de Baleares: 68 vuelos publicados por
unas 530 unidades. La llave se borró después.

Del 24 al 26/12/2026 se sembró Canarias en tres noches, parando cada una
cuando saltaba el tope: Gran Canaria, Tenerife Norte y Sur, Lanzarote,
Fuerteventura, La Palma, El Hierro y La Gomera. La web pasó de 68 a 182
vuelos publicados y de 138 a 366 direcciones, por unas 1.300 unidades.

Lo que decide qué se siembra y qué no: **las islas, porque ahí el avión no
tiene alternativa**. Un Madrid-Barcelona cancelado se resuelve con el AVE;
un Palma-Madrid te deja tirado. Las rutas peninsulares costarían lo mismo
y no nos diferencian, así que quedan fuera, igual que una isla con el
extranjero. Lo siguiente con sentido sería Alicante y Málaga con las islas.

El 28/12/2026 se cerró el corredor: Alicante y Málaga (solo 9 vuelos a
islas: en invierno casi no vuelan allí) y Madrid y Barcelona hacia las
islas (82). Unas 550 unidades. Pero el rendimiento fue flojo: de 91 vuelos
sembrados solo se publicaron 15. La razón es que un panel de salidas de
isla está lleno de vuelos diarios, y desde Madrid o Barcelona hay muchas
rutas de tres días por semana, que en siete días no juntan las cinco
llegadas que pedimos. Los otros 76 quedan guardados y se publican solos
cuando acumulen. Conclusión para la próxima: **descubrir desde la isla
rinde mucho más que desde la península**.

La noche del 29/12/2026 se volvió a pasar por las ocho islas y habían
aparecido 119 vuelos nuevos en los paneles. Se sembraron 75 antes de que
saltara el tope, y se publicaron 22. Eso confirma lo de arriba con
números: desde la isla se publica cerca de un tercio de lo que se siembra,
y desde la península menos de un sexto.

La noche del 30/12/2026 se sembraron 62 vuelos más (229 publicados, 472
direcciones) y, sobre todo, se apuntó el nombre de la aerolínea de 213
vuelos. Eso sale GRATIS del descubrimiento, que ya estaba pagado, y es lo
que hace posible la clasificación por aerolínea.

La noche del 31/12/2026 se cerró la tanda: 240 vuelos publicados y 494
direcciones de vuelo. Tres noches de 654 unidades cada una, y el mes
termina con unas 450 sin gastar, que es la reserva que queríamos dejar.

Un límite que conviene saber: **a unos 50 vuelos medidos no se les podrá
poner nunca el nombre de la aerolínea**. El nombre solo llega en el
descubrimiento, que lee el panel de salidas de HOY; un vuelo sembrado hace
una semana cuyo horario ya cambió no vuelve a aparecer en ningún panel, y
no hay forma barata de atribuirlo. La clasificación por aerolínea dice
cuántos son, en vez de aparentar que los cubre todos.

Y una cosa que no es evidente: los paneles de salidas cambian cada día, así
que *siempre* aparecerán vuelos nuevos sin sembrar. «Terminado» quiere
decir que el rendimiento ya no compensa, no que no quede nada.

## 2. La web no miente nunca

Dos fallos graves han salido de romper esto, y los dos llegaron a usuarios:

- Un fallo del servidor enseñaba un **vuelo de ejemplo** como si fuera el
  buscado (`OFFLINE_FALLBACK`, ahora solo en desarrollo).
- Un formulario de email **tiraba los correos a la basura** diciendo que
  apuntaba a la gente (`LISTA_ESPERA_ACTIVA`, apagado hasta que envíe).

Si algo no funciona, se dice. Preferimos un error honesto a un dato inventado.
Antes de enseñar una función, comprobar que hace lo que dice.

## 3. Nunca devolver un 502

Cloudflare **destruye el cuerpo de cualquier respuesta 502** y la sustituye
por su página de texto plano, sin cabeceras. El navegador no la puede leer.
Para «el proveedor falla» se usa **503**. Hay comprobación que lo impide.

## 4. Antes de subir

`npm run check` (97 comprobaciones) y `npm run build`. Y si el cambio se ve
en pantalla, **mirarlo en un navegador antes de decir que funciona**.

Cloudflare despliega desde la rama **`main`**. Un push a la rama de trabajo
no publica nada.

## 5. Lenguaje

El código, los comentarios y los mensajes de commit van **en español**. El
dueño no es programador: los comentarios explican *por qué*, no *qué*.
