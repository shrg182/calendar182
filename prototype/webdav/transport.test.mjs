import {test} from 'node:test'
import assert from 'node:assert/strict'
import {createTransport} from './transport.mjs'

function service() {
  let file = null
  let revision = 0
  let dropResponse = false
  const requests = []
  return {
    requests,
    dropNextResponse() { dropResponse = true },
    async fetch(url, options) {
      requests.push({url, ...options})
      if (options.method === 'GET') return file === null ? new Response(null, {status: 404})
        : new Response(file, {headers: {ETag: `"${revision}"`}})
      const h = options.headers
      if ((h['If-None-Match'] === '*' && file !== null)
          || (h['If-Match'] && h['If-Match'] !== `"${revision}"`)) return new Response(null, {status: 412})
      file = options.body
      revision++
      if (dropResponse) { dropResponse = false; throw new Error('secret remote details') }
      return new Response(null, {status: 204})
    },
  }
}
const config = {endpoint: 'https://dav.example/calendar182/', username: 'synthetic', appPassword: 'test-only'}

test('conditional create/update refuses stale concurrent writers and old retries', async () => {
  const remote = service()
  const a = createTransport({...config, fetchImpl: remote.fetch})
  const b = createTransport({...config, fetchImpl: remote.fetch})
  assert.equal(await a.read('notes.json'), null)
  await a.write('notes.json', 'initial')
  const before = await b.read('notes.json')
  await a.write('notes.json', 'newer', before.etag)
  await assert.rejects(b.write('notes.json', 'stale', before.etag), {code: 'version_conflict'})
  await assert.rejects(b.write('notes.json', 'duplicate create'), {code: 'version_conflict'})
  assert.equal((await a.read('notes.json')).text, 'newer')
  assert.equal(remote.requests[0].credentials, 'omit')
  assert.equal(remote.requests[0].redirect, 'error')
})

test('lost write acknowledgement is uncertain, never automatically retried', async () => {
  const remote = service()
  const client = createTransport({...config, fetchImpl: remote.fetch})
  remote.dropNextResponse()
  await assert.rejects(client.write('notes.json', '中文 synthetic'), {code: 'write_outcome_unknown'})
  assert.equal(remote.requests.length, 1)
  assert.equal((await client.read('notes.json')).text, '中文 synthetic')
})

test('validation prevents unsafe destinations, filenames and unconditional overwrite', async () => {
  for (const endpoint of ['http://dav.example/', 'https://u:p@dav.example/', 'https://dav.example/?x=y']) {
    assert.throws(() => createTransport({...config, endpoint}), {code: 'invalid_endpoint'})
  }
  const remote = service()
  const client = createTransport({...config, fetchImpl: remote.fetch})
  for (const name of ['../notes.json', '/notes.json', 'https://other.example/x.json', '%2e%2e.json']) {
    await assert.rejects(client.read(name), {code: 'invalid_filename'})
  }
  await assert.rejects(client.write('notes.json', 'text', '*'), {code: 'strong_etag_required'})
  assert.equal(remote.requests.length, 0)
  client.disconnect()
  await assert.rejects(client.read('notes.json'), {code: 'disconnected'})
})

test('auth, conflict and quota errors remain distinct without remote body leakage', async () => {
  for (const [status, code] of [[401, 'authorization_failed'], [403, 'authorization_failed'],
    [412, 'version_conflict'], [429, 'quota_or_rate_limit'], [507, 'quota_or_rate_limit'], [500, 'remote_error']]) {
    const client = createTransport({...config, fetchImpl: async () => new Response('private server details', {status})})
    await assert.rejects(client.read('notes.json'), error => error.code === code && !error.message.includes('private'))
  }
})

test('missing/weak ETags, invalid UTF8 and oversized reads cannot enter migration', async () => {
  for (const etag of [null, 'W/"1"']) {
    const client = createTransport({...config, fetchImpl: async () => new Response('{}', {headers: etag ? {ETag: etag} : {}})})
    await assert.rejects(client.read('notes.json'), {code: 'strong_etag_required'})
  }
  const invalid = createTransport({...config, fetchImpl: async () => new Response(new Uint8Array([255]), {headers: {ETag: '"1"'}})})
  await assert.rejects(invalid.read('notes.json'), {code: 'invalid_utf8'})
  const small = createTransport({...config, maxBytes: 2, fetchImpl: async () => new Response('large', {headers: {ETag: '"1"'}})})
  await assert.rejects(small.read('notes.json'), {code: 'file_too_large'})
})

test('timeout covers a stalled response body and disconnect aborts pending reads', async () => {
  function stalledFetch(_url, {signal}) {
    return Promise.resolve(new Response(new ReadableStream({
      start(controller) { signal.addEventListener('abort', () => controller.error(new Error('aborted')), {once: true}) },
    }), {headers: {ETag: '"1"'}}))
  }
  const timed = createTransport({...config, timeoutMs: 10, fetchImpl: stalledFetch})
  await assert.rejects(timed.read('notes.json'), {code: 'connection_failed'})
  const client = createTransport({...config, fetchImpl: stalledFetch})
  const read = client.read('notes.json')
  client.disconnect()
  await assert.rejects(read, error => ['connection_failed', 'disconnected'].includes(error.code))
})
