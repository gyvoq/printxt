export const config = { matcher: '/((?!_vercel).*)' };

const DIAS = 60;
const enc = new TextEncoder();

async function assinar(senha) {
  const key = await crypto.subtle.importKey('raw', enc.encode(senha), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = await crypto.subtle.sign('HMAC', key, enc.encode('printxt-ok'));
  return Array.from(new Uint8Array(sig)).map(b => b.toString(16).padStart(2, '0')).join('');
}

function igual(a, b) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

function pagina(erro) {
  const html = `<!DOCTYPE html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Printxt</title><style>*{box-sizing:border-box}body{margin:0;min-height:100vh;display:flex;align-items:center;justify-content:center;background:#f4f7f5;color:#14231a;font:16px system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;padding:16px}form{background:#fff;border:1px solid #dbe4de;border-radius:16px;padding:28px;width:100%;max-width:340px}h1{margin:0 0 16px;font-size:26px}h1 b{color:#16a34a}input{width:100%;font:inherit;min-height:48px;padding:10px 14px;border-radius:10px;border:1px solid #dbe4de;margin-bottom:12px}button{width:100%;font:inherit;font-weight:600;min-height:48px;border:0;border-radius:12px;background:#16a34a;color:#fff;cursor:pointer}p{color:#c0392b;margin:0 0 12px;font-size:14px}</style></head><body><form method="POST"><h1>Print<b>xt</b></h1>${erro ? '<p>Senha incorreta.</p>' : ''}<input type="password" name="senha" placeholder="Senha" autocomplete="current-password" autofocus required><button type="submit">Entrar</button></form></body></html>`;
  return new Response(html, { status: erro ? 401 : 200, headers: { 'content-type': 'text/html; charset=utf-8', 'cache-control': 'no-store' } });
}

export default async function middleware(request) {
  const senha = process.env.SITE_PASSWORD;
  if (!senha) return new Response('Defina SITE_PASSWORD na Vercel.', { status: 500 });

  const token = await assinar(senha);
  const cookies = request.headers.get('cookie') || '';
  const m = cookies.match(/(?:^|;\s*)printxt_auth=([a-f0-9]+)/);
  if (m && igual(m[1], token)) {
    return new Response(null, { headers: { 'x-middleware-next': '1' } });
  }

  if (request.method === 'POST') {
    let enviada = '';
    try {
      const form = await request.formData();
      enviada = String(form.get('senha') || '');
    } catch (_) {}
    if (enviada && igual(await assinar(enviada), token)) {
      return new Response(null, {
        status: 303,
        headers: {
          location: new URL(request.url).pathname,
          'set-cookie': `printxt_auth=${token}; Max-Age=${DIAS * 86400}; Path=/; HttpOnly; Secure; SameSite=Lax`,
          'cache-control': 'no-store'
        }
      });
    }
    return pagina(true);
  }

  return pagina(false);
}
