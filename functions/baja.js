/**
 * Baja de la lista de correo: /baja?t=<token>
 *
 * Una página mínima y servida por el servidor, no por la aplicación, para que
 * funcione aunque todo lo demás falle. Darse de baja tiene que ser lo más
 * fácil de toda la web: es un derecho, no un trámite.
 *
 * Un clic y fuera. Sin pedir contraseña, sin «¿seguro?», sin encuestas.
 */
import { darDeBaja } from '../src/lib/suscriptores.js'

export const onRequestGet = async ({ request, env }) => {
  const url = new URL(request.url)
  const token = url.searchParams.get('t')
  const en = url.searchParams.get('lang') === 'en'
  let hecho = false
  try {
    hecho = (await darDeBaja(env, token)).encontrado
  } catch (err) {
    console.error('[isitlate] fallo al dar de baja:', err)
  }

  const t = en
    ? {
        bien: 'Done. You are unsubscribed.',
        sub: 'We will not email you again. No hard feelings.',
        mal: 'We could not process that link.',
        malSub: 'Write to us and we will remove you by hand.',
        volver: 'Back to IsItLate?',
      }
    : {
        bien: 'Listo. Te hemos dado de baja.',
        sub: 'No volveremos a escribirte. Sin rencores.',
        mal: 'No hemos podido procesar ese enlace.',
        malSub: 'Escríbenos y te damos de baja a mano.',
        volver: 'Volver a IsItLate?',
      }

  const html = `<!doctype html>
<html lang="${en ? 'en' : 'es'}"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>${hecho ? t.bien : t.mal}</title>
<style>
  :root{color-scheme:light dark;--f:#1c1b1a;--s:#5c5956;--bg:#eaf4fd}
  @media(prefers-color-scheme:dark){:root{--f:#f5f3f0;--s:#a8a29b;--bg:#16202a}}
  body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;
       background:var(--bg);color:var(--f);text-align:center;
       font:16px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",system-ui,sans-serif}
  h1{font-size:1.6rem;margin:.2em 0 .3em}
  p{color:var(--s);margin:0 0 1.6em}
  a{color:inherit}
</style></head><body><main>
  <div style="font-size:2.6rem">${hecho ? '👋' : '🤔'}</div>
  <h1>${hecho ? t.bien : t.mal}</h1>
  <p>${hecho ? t.sub : t.malSub}</p>
  <a href="/">${t.volver}</a>
</main></body></html>`

  return new Response(html, {
    status: 200,
    headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store', 'x-robots-tag': 'noindex' },
  })
}
