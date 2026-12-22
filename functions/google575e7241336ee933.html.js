/**
 * Verificación de propiedad para Google Search Console.
 *
 * Google pide este archivo en su dirección EXACTA, con .html al final. Y
 * Cloudflare Pages, por su cuenta, redirige cualquier /algo.html a /algo:
 * el contenido llegaba bien pero con un 301 por medio, y la verificación de
 * Google puede fallar por eso.
 *
 * Una función gana a ese comportamiento y responde 200 en la dirección que
 * Google espera. El archivo estático sigue en public/ por si acaso.
 *
 * NO BORRAR mientras la propiedad siga verificada en Search Console.
 */
export const onRequestGet = () =>
  new Response('google-site-verification: google575e7241336ee933.html', {
    status: 200,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' },
  })
