import assert from 'node:assert/strict';
import {DatabaseSync} from 'node:sqlite';
import {readFileSync} from 'node:fs';
import {createService,challenge,ApiError} from './worker.mjs';

export function fixture(t, options = {}) {
  const db = new DatabaseSync(':memory:');
  db.exec(readFileSync(new URL('./schema.sql', import.meta.url), 'utf8'));
  t?.after(() => db.close());
  let time = Date.parse('2026-12-02T15:00:00Z'), broken = false;
  const calls = [];
  const query = async (sql, bind = []) => {
    if (broken) throw Error('private upstream failure must not be exposed');
    try { return db.prepare(sql).all(...bind); }
    catch (error) { if (error.message.includes('operation_identity_conflict')) throw new ApiError(409, 'Operation ID reused with different content.'); throw error; }
  };
  const env = {CLIENT_URL: 'https://calendar.test/calendar182/', BACKEND_URL: 'https://api.calendar.test', GITHUB_CLIENT_ID: 'test-client', GITHUB_CLIENT_SECRET: 'test-secret-not-real', ALLOWED_GITHUB_IDS: '101,202', ...options};
  const fetcher = async (url, init) => {
    calls.push({url: String(url), init});
    if (String(url) === 'https://github.com/login/oauth/access_token') {
      const body = JSON.parse(init.body);
      assert.equal(body.client_secret, env.GITHUB_CLIENT_SECRET);
      assert.ok(body.code_verifier.length >= 43);
      return Response.json({access_token: `private-github-${body.code}`, token_type: 'bearer', scope: ''});
    }
    if (String(url) === 'https://api.github.com/user') {
      const id = Number(init.headers.Authorization.match(/code-(\d+)/)?.[1]);
      return Response.json({id, login: `user-${id}`});
    }
    throw Error(`Unexpected test endpoint ${url}`);
  };
  const service = createService({query, fetcher, now: () => time});
  const request = async (path, body, token, extra = {}) => {
    const headers = {Origin: new URL(env.CLIENT_URL).origin, ...(body === undefined ? {} : {'Content-Type': 'application/json'}), ...(token ? {Authorization: `Bearer ${token}`} : {}), ...extra};
    const response = await service.fetch(new Request(env.BACKEND_URL + path, {method: body === undefined ? 'GET' : 'POST', headers, body: body === undefined ? undefined : JSON.stringify(body)}), env);
    return response;
  };
  const begin = async (verifier = 'a'.repeat(64)) => {
    const response = await request(`/auth/start?challenge=${await challenge(verifier)}`);
    assert.equal(response.status, 302);
    const authorize = new URL(response.headers.get('Location'));
    assert.equal(authorize.origin, 'https://github.com');
    assert.equal(authorize.searchParams.get('scope'), '');
    assert.equal(authorize.searchParams.get('code_challenge_method'), 'S256');
    return {state: authorize.searchParams.get('state'), cookie: response.headers.get('Set-Cookie').split(';')[0], verifier};
  };
  const callback = async (start, id = 101, extra = {}) => request(`/auth/callback?state=${start.state}&code=code-${id}`, undefined, undefined, {Cookie: start.cookie, ...extra});
  const handoff = async (id = 101) => {
    const start = await begin(); const response = await callback(start, id);
    assert.equal(response.status, 200, await response.clone().text());
    const text = await response.text();
    assert.equal(text.includes('private-github'), false);
    assert.equal(text.includes(env.GITHUB_CLIENT_SECRET), false);
    assert.match(response.headers.get('Content-Security-Policy'), /frame-ancestors 'none'/);
    assert.ok(text.includes(`,"https://calendar.test"`));
    const code = JSON.parse(text.match(/postMessage\((\{.*?\}),/)[1]).code;
    return {start, code};
  };
  const login = async (id = 101) => {
    const {start, code} = await handoff(id);
    const response = await request('/auth/exchange', {code, verifier: start.verifier});
    assert.equal(response.status, 200);
    return response.json();
  };
  return {db,env,request,begin,callback,handoff,login,calls,query,service,advance: seconds => {time += seconds * 1000;},breakStorage: value => {broken = value;}};
}
