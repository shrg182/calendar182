import {entryRoute} from './entryRoutes.mjs';
import {passwordRoute,appAccountPattern} from './passwordAuth.mjs';
import {validateSettings} from '../../src/shensha.ts';

const encoder = new TextEncoder();
const idPattern = /^[A-Za-z0-9_-]{16,100}$/;
const proofPattern = /^[A-Za-z0-9_-]{43}$/;
const tokenPattern = /^[a-f0-9]{64}$/;
const noteColumns = 'id,date,text,deleted,revision';
const record = row => ({...row, deleted: Boolean(row.deleted)});
export class ApiError extends Error {
  constructor(status, message) { super(message); this.status = status; }
}
const fail = (status, message) => { throw new ApiError(status, message); };
export async function digest(value) {
  return [...new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(value)))].map(n => n.toString(16).padStart(2, '0')).join('');
}
export function randomToken() { return [...crypto.getRandomValues(new Uint8Array(32))].map(n => n.toString(16).padStart(2, '0')).join(''); }
export async function challenge(value) {
  const bytes = new Uint8Array(await crypto.subtle.digest('SHA-256', encoder.encode(value)));
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}
function config(env) {
  const client = new URL(env.CLIENT_URL), backend = new URL(env.BACKEND_URL);
  const local = url => ['127.0.0.1', 'localhost'].includes(url.hostname);
  for (const url of [client, backend]) if ((url.protocol !== 'https:' && !(env.LOCAL_TEST_ONLY === 'true' && local(url))) || url.username || url.password || url.search || url.hash) fail(503, 'Invalid service configuration.');
  if (backend.pathname !== '/' || !env.GITHUB_CLIENT_ID || !env.GITHUB_CLIENT_SECRET || /REPLACE-/i.test(env.GITHUB_CLIENT_ID + backend.hostname)) fail(503, 'GitHub sign-in is not configured.');
  const ids = (env.ALLOWED_GITHUB_IDS || '').split(',').map(s => s.trim()).filter(Boolean);
  if (!ids.length || ids.some(id => !/^[1-9][0-9]{0,19}$/.test(id))) fail(503, 'Account access is not configured.');
  return {client, backend, ids, cookie: backend.protocol === 'https:' ? '__Host-c182_oauth' : 'c182_oauth_local'};
}
export function sqliteQuery(env, fetcher = fetch) {
  const gateway = new URL(env.SQLITE_CLOUD_GATEWAY);
  if (gateway.protocol !== 'https:' || !/^[a-z0-9.-]+\.gateway\.sqlite\.cloud$/.test(gateway.hostname) || gateway.pathname !== '/' || gateway.search || gateway.hash || gateway.username || gateway.password || gateway.port || !env.SQLITE_CLOUD_API_KEY || !/^[A-Za-z0-9_-]+\.sqlite$/.test(env.SQLITE_CLOUD_DATABASE)) fail(503, 'SQLite Cloud is not configured.');
  return async (sql, bind = []) => {
    const response = await fetcher(new URL('/v2/weblite/sql', gateway), {
      method: 'POST', redirect: 'manual', signal: AbortSignal.timeout(15000),
      headers: {'Authorization': `Bearer ${env.SQLITE_CLOUD_API_KEY}`, 'Content-Type': 'application/json'},
      body: JSON.stringify({sql, bind, database: env.SQLITE_CLOUD_DATABASE}),
    });
    if (!response.ok) {
      const error = await response.text();
      if (error.includes('operation_identity_conflict')) fail(409, 'Operation ID reused with different content.');
      fail(503, 'Cloud storage unavailable. Saved changes are retained; retry later.');
    }
    const value = await response.json();
    if (!value || !Array.isArray(value.data) || value.errors) fail(503, 'Unexpected cloud storage response.');
    return value.data;
  };
}
export async function readJson(request, maximum = 150000) {
  if (request.headers.get('Content-Type')?.split(';')[0] !== 'application/json') fail(400, 'JSON required.');
  const reader = request.body?.getReader();
  if (!reader) fail(400, 'JSON required.');
  let size = 0; const chunks = [];
  try {
    while (true) {
      const {done, value} = await reader.read(); if (done) break;
      size += value.byteLength;
      if (size > maximum) { await reader.cancel(); fail(413, 'Request too large.'); }
      chunks.push(value);
    }
  } finally { reader.releaseLock(); }
  const bytes = new Uint8Array(size); let at = 0;
  for (const chunk of chunks) { bytes.set(chunk, at); at += chunk.byteLength; }
  try {
    const value = JSON.parse(new TextDecoder('utf-8', {fatal: true, ignoreBOM: false}).decode(bytes));
    if (!value || typeof value !== 'object' || Array.isArray(value)) throw Error();
    return value;
  } catch { fail(400, 'Invalid JSON.'); }
}
function validDate(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date < '1901-01-01' || date > '2100-12-31') return false;
  const parsed = new Date(`${date}T12:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}
function validOperation(op) {
  return op && typeof op.id === 'string' && idPattern.test(op.id) && validDate(op.date)
    && typeof op.text === 'string' && op.text.length <= 20000 && op.text.isWellFormed()
    && typeof op.deleted === 'boolean' && (op.deleted ? op.text === '' : Boolean(op.text.trim()));
}
function integer(value, maximum = Number.MAX_SAFE_INTEGER) {
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(Number(value)) || Number(value) > maximum) fail(400, 'Invalid pagination.');
  return Number(value);
}
function canonical(value) {
  if (Array.isArray(value)) return value.map(canonical);
  if (value && typeof value === 'object') return Object.fromEntries(Object.keys(value).sort().map(key => [key, canonical(value[key])]));
  return value;
}
// Dependencies are injectable only by the local test runner, never from request data.
export function createService({query: injectedQuery = undefined, fetcher = fetch, now = () => Date.now()} = {}) {
  return {async fetch(request, env) {
    let cfg;
    const headers = {'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff', 'Referrer-Policy': 'no-referrer', 'Vary': 'Origin'};
    const json = (data, status = 200, extra = {}) => new Response(JSON.stringify(data), {status, headers: {...headers, 'Content-Type': 'application/json', ...extra}});
    try {
      cfg = config(env);
      const url = new URL(request.url), time = Math.floor(now() / 1000);
      if (url.origin !== cfg.backend.origin) fail(403, 'Unexpected service address.');
      const origin = request.headers.get('Origin');
      if (origin && origin !== cfg.client.origin) fail(403, 'Origin not allowed.');
      if (origin === cfg.client.origin) Object.assign(headers, {'Access-Control-Allow-Origin': origin});
      if (request.method === 'OPTIONS') {
        if (origin !== cfg.client.origin) fail(403, 'Origin not allowed.');
        const requested = (request.headers.get('Access-Control-Request-Headers') || '').toLowerCase().split(',').map(s => s.trim()).filter(Boolean);
        if (requested.some(s => !['authorization', 'content-type', 'x-calendar-account'].includes(s))) fail(403, 'Headers not allowed.');
        return new Response(null, {status: 204, headers: {...headers, 'Access-Control-Allow-Methods': 'GET, POST, OPTIONS', 'Access-Control-Allow-Headers': 'Authorization, Content-Type, X-Calendar-Account', 'Access-Control-Max-Age': '600'}});
      }
      if (!['GET', 'POST'].includes(request.method)) fail(405, 'Method not allowed.');
      if (request.method === 'POST' && origin !== cfg.client.origin) fail(403, 'Origin required.');
      const query = injectedQuery || sqliteQuery(env, fetcher);
      if (url.pathname === '/health' && request.method === 'GET') return json({service: 'calendar182-sqlitecloud', configured: true, storageVerified: false});
      const epoch = async () => {
        const rows = await query("SELECT value FROM c182_meta WHERE key='epoch'");
        if (rows.length !== 1 || !/^[a-f0-9]{32}$/.test(rows[0].value)) fail(503, 'Cloud schema needs initialization.');
        return rows[0].value;
      };
      const allowed = async (account,hash) => {
        if(/^github-[1-9][0-9]{0,19}$/.test(account))return cfg.ids.includes(account.slice(7));
        if(env.PASSWORD_LOGIN_ENABLED!=='true'||!appAccountPattern.test(account)||!hash)return false;
        const rows=await query('SELECT u.account FROM c182_users u JOIN c182_password_sessions s ON s.account=u.account AND s.credential_version=u.credential_version WHERE u.account=? AND u.disabled=0 AND s.hash=? AND s.expires>?',[account,hash,time]);
        return rows.length===1;
      };
      const sessionData = async session => ({account: session.account, epoch: await epoch(), login: session.login, expiresAt: new Date(session.expires * 1000).toISOString()});
      const authContext={request,path:url.pathname,env,query,time,json,fail,digest,randomToken,readJson,sessionData};
      if(['/auth/options','/auth/register','/auth/password','/auth/recover'].includes(url.pathname)){
        const response=await passwordRoute(authContext);if(response)return response;
      }
      if (url.pathname === '/auth/start' && request.method === 'GET') {
        const proof = url.searchParams.get('challenge');
        if (!proofPattern.test(proof || '')) fail(400, 'Login proof required.');
        const bucket = Math.floor(time / 60);
        const key = await digest(`${env.GITHUB_CLIENT_SECRET}:${request.headers.get('CF-Connecting-IP') || 'local'}:${bucket}`);
        const limit = await query('INSERT INTO c182_limits(key,count,expires) VALUES (?,1,?) ON CONFLICT(key) DO UPDATE SET count=count+1 RETURNING count', [key, time + 120]);
        if (limit[0]?.count > 10) fail(429, 'Too many sign-in attempts. Wait one minute.');
        // Bound transient authentication state without touching saved calendar data.
        for (const table of ['c182_oauth', 'c182_handoffs', 'c182_sessions', 'c182_limits']) await query(`DELETE FROM ${table} WHERE expires<=?`, [time]);
        const state = randomToken(), verifier = randomToken();
        await query('INSERT INTO c182_oauth VALUES (?,?,?,?)', [await digest(state), proof, verifier, time + 600]);
        const authorize = new URL('https://github.com/login/oauth/authorize');
        authorize.search = new URLSearchParams({client_id: env.GITHUB_CLIENT_ID, redirect_uri: `${cfg.backend.origin}/auth/callback`, scope: '', state, code_challenge: await challenge(verifier), code_challenge_method: 'S256'}).toString();
        return new Response(null, {status: 302, headers: {...headers, Location: authorize.href, 'Set-Cookie': `${cfg.cookie}=${state}; Path=/; HttpOnly; SameSite=Lax; Max-Age=600${cfg.backend.protocol === 'https:' ? '; Secure' : ''}`}});
      }
      if (url.pathname === '/auth/callback' && request.method === 'GET') {
        const state = url.searchParams.get('state'), code = url.searchParams.get('code');
        const cookie = (request.headers.get('Cookie') || '').split(';').map(s => s.trim()).find(s => s.startsWith(`${cfg.cookie}=`))?.slice(cfg.cookie.length + 1);
        if (!tokenPattern.test(state || '') || cookie !== state || !code || code.length > 512 || url.searchParams.has('error')) fail(400, 'GitHub sign-in was cancelled or could not be verified.');
        const rows = await query('DELETE FROM c182_oauth WHERE state_hash=? AND expires>? RETURNING proof,verifier', [await digest(state), time]);
        if (rows.length !== 1) fail(400, 'Sign-in expired. Start again.');
        const response = await fetcher('https://github.com/login/oauth/access_token', {method: 'POST', redirect: 'manual', signal: AbortSignal.timeout(15000), headers: {'Accept': 'application/json', 'Content-Type': 'application/json'}, body: JSON.stringify({client_id: env.GITHUB_CLIENT_ID, client_secret: env.GITHUB_CLIENT_SECRET, code, redirect_uri: `${cfg.backend.origin}/auth/callback`, code_verifier: rows[0].verifier})});
        if (!response.ok) fail(502, 'GitHub sign-in is temporarily unavailable.');
        const token = await response.json();
        if (typeof token.access_token !== 'string' || token.error || token.token_type?.toLowerCase() !== 'bearer' || (token.scope && token.scope !== 'read:user')) fail(401, 'GitHub sign-in could not be verified.');
        const userResponse = await fetcher('https://api.github.com/user', {redirect: 'manual', signal: AbortSignal.timeout(15000), headers: {'Authorization': `Bearer ${token.access_token}`, 'Accept': 'application/vnd.github+json', 'User-Agent': 'Calendar182', 'X-GitHub-Api-Version': '2022-11-28'}});
        if (!userResponse.ok) fail(401, 'GitHub identity could not be verified.');
        const user = await userResponse.json();
        if (!Number.isSafeInteger(user.id) || user.id <= 0 || typeof user.login !== 'string' || !/^[A-Za-z0-9-]{1,39}$/.test(user.login)) fail(401, 'Invalid GitHub identity.');
        const account = `github-${user.id}`;
        if (!await allowed(account)) fail(403, 'This Calendar182 preview is restricted to invited accounts.');
        // Never persist or send the GitHub access token to the calendar browser.
        const handoff = randomToken();
        await query('INSERT INTO c182_handoffs VALUES (?,?,?,?,?)', [await digest(handoff), account, user.login, rows[0].proof, time + 60]);
        const nonce = randomToken();
        const message = JSON.stringify({type: 'calendar182-github-login', code: handoff}).replaceAll('<', '\\u003c');
        const target = JSON.stringify(cfg.client.origin);
        const html = `<!doctype html><meta charset="utf-8"><title>Calendar182 sign-in</title><p>Signed in. You can close this window and return to Calendar182.</p><script nonce="${nonce}">if(window.opener){window.opener.postMessage(${message},${target});window.close();}</script>`;
        return new Response(html, {headers: {...headers, 'Content-Type': 'text/html; charset=utf-8', 'Content-Security-Policy': `default-src 'none'; script-src 'nonce-${nonce}'; base-uri 'none'; frame-ancestors 'none'`, 'Set-Cookie': `${cfg.cookie}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0${cfg.backend.protocol === 'https:' ? '; Secure' : ''}`}});
      }
      if (url.pathname === '/auth/exchange' && request.method === 'POST') {
        const data = await readJson(request, 2048);
        if (!tokenPattern.test(data.code || '') || !/^[A-Za-z0-9_-]{43,128}$/.test(data.verifier || '')) fail(400, 'Invalid sign-in proof.');
        const rows = await query('DELETE FROM c182_handoffs WHERE hash=? AND proof=? AND expires>? RETURNING account,login', [await digest(data.code), await challenge(data.verifier), time]);
        if (rows.length !== 1 || !await allowed(rows[0].account)) fail(401, 'Sign-in expired. Start again.');
        const bearer = randomToken(), session = {...rows[0], expires: time + 3600};
        await query('INSERT INTO c182_sessions VALUES (?,?,?,?)', [await digest(bearer), session.account, session.login, session.expires]);
        return json({...await sessionData(session), token: bearer});
      }
      const bearer = request.headers.get('Authorization')?.match(/^Bearer ([a-f0-9]{64})$/)?.[1];
      if (!bearer) fail(401, 'Sign in to synchronize.');
      const hash = await digest(bearer);
      const sessions = await query('SELECT account,login,expires FROM c182_sessions WHERE hash=? AND expires>?', [hash, time]);
      if (sessions.length !== 1 || !await allowed(sessions[0].account,hash)) fail(401, 'Sign-in expired. Your local changes are retained.');
      const session = sessions[0], account = session.account;
      const expected = request.headers.get('X-Calendar-Account');
      if (expected && expected !== account) fail(401, 'Reconnect the same account. Your local changes are retained.');
      if(url.pathname.startsWith('/api/v2/'))return await entryRoute({request,path:url.pathname,env,account,query,readJson,json,fail,epoch});
      if(url.pathname==='/api/invitations'){const response=await passwordRoute({...authContext,session});if(response)return response;}
      if (url.pathname === '/api/session' && request.method === 'GET') return json(await sessionData(session));
      if (url.pathname === '/auth/logout' && request.method === 'POST') { await query('DELETE FROM c182_sessions WHERE hash=?', [hash]); return json({signedOut: true}); }
      if (url.pathname === '/auth/logout-all' && request.method === 'POST') { await query('DELETE FROM c182_sessions WHERE account=?', [account]); return json({signedOut: true}); }
      const serviceEpoch = await epoch();
      if (request.method === 'POST' && ['/api/operations', '/api/shensha'].includes(url.pathname)) {
        const data = await readJson(request);
        if (data.epoch !== serviceEpoch) fail(409, 'Service identity changed. Export a backup before investigating.');
        const op = data.operation;
        if (url.pathname === '/api/operations') {
          if (!validOperation(op)) fail(400, 'Invalid note operation.');
          const rows = await query(`INSERT INTO c182_changes(account,id,date,text,deleted) VALUES (?,?,?,?,?) ON CONFLICT(account,id) DO UPDATE SET id=excluded.id RETURNING ${noteColumns}`, [account, op.id, op.date, op.text, Number(op.deleted)]);
          if (rows.length !== 1) fail(503, 'Note acknowledgement unavailable. Retry the saved change.');
          return json({record: record(rows[0])});
        }
        if (!op || typeof op.id !== 'string' || !idPattern.test(op.id) || !Number.isSafeInteger(op.base) || op.base < 0) fail(400, 'Invalid settings operation.');
        let settings;
        try { settings = JSON.stringify(canonical(validateSettings(op.settings))); } catch { fail(400, 'Invalid Shensha settings.'); }
        // Immutable retry acknowledgement precedes CAS; a later edit must not
        // turn a previously accepted retry into a fresh conflicting write.
        const old = await query('SELECT base,settings,revision FROM c182_settings WHERE account=? AND id=?', [account, op.id]);
        if (old.length) {
          if (old[0].base !== op.base || old[0].settings !== settings) fail(409, 'Operation ID reused with different content.');
          return json({accepted: true, revision: old[0].revision, settings: JSON.parse(settings), epoch: serviceEpoch});
        }
        const inserted = await query('INSERT INTO c182_settings(account,id,base,settings) SELECT ?,?,?,? WHERE ?=COALESCE((SELECT MAX(revision) FROM c182_settings WHERE account=?),0) ON CONFLICT(account,id) DO NOTHING RETURNING revision,settings', [account, op.id, op.base, settings, op.base, account]);
        const retried = inserted.length ? inserted : await query('SELECT revision,settings,base FROM c182_settings WHERE account=? AND id=?', [account, op.id]);
        if (retried.length) {
          if (retried[0].settings !== settings || (retried[0].base !== undefined && retried[0].base !== op.base)) fail(409, 'Operation ID reused with different content.');
          return json({accepted: true, revision: retried[0].revision, settings: JSON.parse(settings), epoch: serviceEpoch});
        }
        const latest = await query('SELECT revision,settings FROM c182_settings WHERE account=? ORDER BY revision DESC LIMIT 1', [account]);
        return json({accepted: false, revision: latest[0]?.revision || 0, settings: latest.length ? JSON.parse(latest[0].settings) : null, epoch: serviceEpoch});
      }
      if (url.pathname === '/api/changes' && request.method === 'GET') {
        const cursor = integer(url.searchParams.get('cursor') ?? '0'), limit = integer(url.searchParams.get('limit') ?? '100', 100);
        if (!limit) fail(400, 'Invalid pagination.');
        const maximum = await query('SELECT COALESCE(MAX(revision),0) AS maximum FROM c182_changes WHERE account=?', [account]);
        if (cursor > maximum[0].maximum) fail(409, 'Cursor ahead of cloud data. Preserve local data.');
        const rows = await query(`SELECT ${noteColumns} FROM c182_changes WHERE account=? AND revision>? ORDER BY revision LIMIT ?`, [account, cursor, limit + 1]);
        const page = rows.slice(0, limit);
        return json({changes: page.map(record), cursor: page.at(-1)?.revision ?? cursor, hasMore: rows.length > limit, epoch: serviceEpoch});
      }
      if (url.pathname === '/api/history' && request.method === 'GET') {
        const date = url.searchParams.get('date'); if (!validDate(date)) fail(400, 'Invalid date.');
        return json({history: (await query(`SELECT ${noteColumns} FROM c182_changes WHERE account=? AND date=? ORDER BY revision DESC LIMIT 100`, [account, date])).map(record)});
      }
      if (url.pathname === '/api/shensha' && request.method === 'GET') {
        const rows = await query('SELECT revision,settings FROM c182_settings WHERE account=? ORDER BY revision DESC LIMIT 1', [account]);
        return json({epoch: serviceEpoch, revision: rows[0]?.revision || 0, settings: rows.length ? JSON.parse(rows[0].settings) : null});
      }
      fail(404, 'Not found.');
    } catch (error) {
      return json({error: error instanceof ApiError ? error.message : 'Service unavailable. Your local changes are retained.'}, error instanceof ApiError ? error.status : 503);
    }
  }};
}
export default createService();
