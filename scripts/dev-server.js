#!/usr/bin/env node
// Serveur de développement local, sans dépendance.
//  * sert le site comme Vercel (cleanUrls, trailingSlash, dossiers non publiés en 404) ;
//  * simule Supabase sur /sb (Auth anonyme + RPC) en appelant les VRAIES fonctions sv_*
//    sur un PostgreSQL local préparé par scripts/preparer-base-locale.sh.
// Usage : PGHOST=/tmp PGPORT=5433 PGUSER=postgres node scripts/dev-server.js   → http://localhost:3000
'use strict';

const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { execFile } = require('child_process');

const RACINE = path.join(__dirname, '..');
const PORT = Number(process.env.PORT || 3000);
const BASE = process.env.SV_DEV_DB || 'sv_dev';
const NON_PUBLIES = ['/docs', '/contenu', '/scripts', '/supabase', '/package.json', '/node_modules', '/.git', '/CLAUDE.md', '/README.md'];
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json', '.svg': 'image/svg+xml', '.webp': 'image/webp', '.png': 'image/png', '.woff': 'font/woff', '.ico': 'image/x-icon' };

function psql(sql) {
  return new Promise((resolve, reject) => {
    execFile('psql', ['-X', '-q', '-tA', '-v', 'ON_ERROR_STOP=1', '-d', BASE, '-c', sql], { maxBuffer: 20 * 1024 * 1024 }, (err, stdout, stderr) => {
      if (err) {
        const m = String(stderr).match(/ERROR:\s+([^\n]+)/);
        return reject(new Error(m ? m[1] : String(stderr || err.message)));
      }
      resolve(stdout);
    });
  });
}
function dollar(texte) {
  let tag = 'v';
  while (texte.includes(`$${tag}$`)) tag += 'x';
  return `$${tag}$${texte}$${tag}$`;
}
const b64 = (o) => Buffer.from(JSON.stringify(o)).toString('base64url');
const unb64 = (s) => { try { return JSON.parse(Buffer.from(s, 'base64url').toString()); } catch (e) { return null; } };

function jetons(claims) {
  return { access_token: 'local.' + b64(claims), refresh_token: 'refresh.' + b64(claims), token_type: 'bearer', expires_in: 3600,
    expires_at: Math.floor(Date.now() / 1000) + 3600, user: { id: claims.sub, is_anonymous: claims.is_anonymous } };
}
function claimsDepuis(req) {
  const h = req.headers.authorization || '';
  const m = h.match(/^Bearer local\.(.+)$/);
  return m ? unb64(m[1]) : null;
}
function envoyer(res, statut, corps, type) {
  res.writeHead(statut, { 'Content-Type': type || 'application/json', 'Cache-Control': 'no-store' });
  res.end(typeof corps === 'string' || Buffer.isBuffer(corps) ? corps : JSON.stringify(corps));
}
function lireCorps(req) {
  return new Promise((resolve) => { let d = ''; req.on('data', (c) => { d += c; }); req.on('end', () => resolve(d)); });
}

async function supabase(req, res, url) {
  const chemin = url.pathname.replace(/^\/sb/, '');
  const corps = req.method === 'POST' ? await lireCorps(req) : '';
  try {
    if (chemin === '/auth/v1/signup') {
      const uid = crypto.randomUUID();
      await psql(`insert into auth.users(id) values ('${uid}')`);
      return envoyer(res, 200, jetons({ sub: uid, role: 'authenticated', is_anonymous: true }));
    }
    if (chemin === '/auth/v1/token' && url.searchParams.get('grant_type') === 'password') {
      // Professeur local : tout compte de public.profiles ayant une adresse, mot de passe « demo-prof »
      const { email, password } = JSON.parse(corps || '{}');
      const id = /^[^'\\\s]+@[^'\\\s]+$/.test(email || '') && password === 'demo-prof'
        ? (await psql(`select id from public.profiles where lower(email) = lower('${email}')`)).trim() : '';
      if (!id) return envoyer(res, 400, { error: 'invalid_grant', error_description: 'Invalid login credentials' });
      return envoyer(res, 200, jetons({ sub: id, role: 'authenticated', is_anonymous: false }));
    }
    if (chemin === '/auth/v1/recover') return envoyer(res, 200, {});
    if (chemin === '/auth/v1/token') {
      const r = JSON.parse(corps || '{}').refresh_token || '';
      const claims = unb64(r.replace(/^refresh\./, ''));
      if (!claims) return envoyer(res, 400, { error_description: 'Invalid Refresh Token' });
      return envoyer(res, 200, jetons(claims));
    }
    if (chemin === '/auth/v1/logout') return envoyer(res, 204, '');
    // Fonctions sv_* et fonctions communes YEPPA utilisées par la console
    const m = chemin.match(/^\/rest\/v1\/rpc\/(sv_[a-z_]+|supprimer_partie|archiver_partie|mes_forfaits)$/);
    if (m) {
      const claims = claimsDepuis(req);
      if (!claims) return envoyer(res, 401, { message: 'JWT manquant' });
      const nom = m[1];
      const info = (await psql(`select proretset from pg_proc p join pg_namespace n on n.oid = p.pronamespace where n.nspname = 'public' and p.proname = '${nom}'`)).trim();
      if (!info) return envoyer(res, 404, { message: `fonction ${nom} introuvable` });
      const args = JSON.parse(corps || '{}');
      const liste = Object.keys(args).filter((k) => /^p_[a-z_]+$/.test(k)).map((k) => {
        const v = args[k];
        if (v === null || v === undefined) return `${k} => null`;
        const texte = typeof v === 'object' ? JSON.stringify(v) : String(v);
        return `${k} => ${dollar(texte)}`;
      }).join(', ');
      const appel = `public.${nom}(${liste})`;
      const expr = info === 't' ? `coalesce((select json_agg(t) from ${appel} t), '[]'::json)` : `to_json(${appel})`;
      const sortie = await psql(`set role authenticated; select set_config('request.jwt.claims', ${dollar(JSON.stringify(claims))}, false); select ${expr};`);
      const lignes = sortie.trim().split('\n');
      return envoyer(res, 200, lignes[lignes.length - 1] || 'null');
    }
    return envoyer(res, 404, { message: 'route inconnue' });
  } catch (e) {
    // Base locale absente (avant le lot 3) : même réponse que Supabase pour une fonction inexistante
    if (/database .* does not exist|could not connect|ENOENT|No such file/i.test(e.message)) {
      return envoyer(res, 404, { code: 'PGRST202', message: 'base locale absente : ' + e.message });
    }
    return envoyer(res, 400, { code: 'P0001', message: e.message });
  }
}

function fichier(res, url) {
  let p = decodeURIComponent(url.pathname);
  if (NON_PUBLIES.some((x) => p === x || p.startsWith(x + '/'))) return envoyer(res, 404, 'Not found', 'text/plain');
  if (!p.endsWith('/') && !path.extname(p) && fs.existsSync(path.join(RACINE, p, 'index.html'))) {
    res.writeHead(308, { Location: p + '/' }); return res.end();
  }
  if (p.endsWith('/')) p += 'index.html';
  const complet = path.join(RACINE, p);
  if (!complet.startsWith(RACINE) || !fs.existsSync(complet) || fs.statSync(complet).isDirectory()) return envoyer(res, 404, 'Not found', 'text/plain');
  envoyer(res, 200, fs.readFileSync(complet), TYPES[path.extname(complet)] || 'application/octet-stream');
}

http.createServer((req, res) => {
  const url = new URL(req.url, 'http://localhost');
  if (url.pathname.startsWith('/sb/')) return supabase(req, res, url);
  return fichier(res, url);
}).listen(PORT, () => console.log(`Serveur local : http://localhost:${PORT} (base ${BASE})`));
