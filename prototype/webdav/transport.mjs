/** Isolated WebDAV file primitives; not imported by Calendar or a sync engine. */
export class DavError extends Error {
  constructor(code, status = 0) {
    super(code)
    this.name = 'DavError'
    this.code = code
    this.status = status
  }
}

function strongETag(value) {
  return typeof value === 'string' && /^"[\x21\x23-\x7e\x80-\xff]*"$/.test(value)
}

export function createTransport({endpoint, username, appPassword, fetchImpl = fetch, timeoutMs = 15000, maxBytes = 1048576}) {
  const base = new URL(endpoint)
  if (base.protocol !== 'https:' || base.username || base.password || base.search || base.hash
      || /[\s\\]/.test(endpoint) || !base.pathname.endsWith('/')) throw new DavError('invalid_endpoint')
  if (!username || username.includes(':') || /[\r\n]/.test(username) || !appPassword) throw new DavError('invalid_credentials')
  if (!Number.isInteger(timeoutMs) || timeoutMs < 1 || !Number.isInteger(maxBytes) || maxBytes < 1) throw new DavError('invalid_limits')
  const encoded = new TextEncoder().encode(`${username}:${appPassword}`)
  const authorization = 'Basic ' + btoa(Array.from(encoded, byte => String.fromCharCode(byte)).join(''))
  let disconnected = false
  const pending = new Set()

  function fileURL(name) {
    // Deliberately one app-owned filename, never an arbitrary URL or nested path.
    if (!/^[a-zA-Z0-9][a-zA-Z0-9_-]{0,119}\.json$/.test(name)) throw new DavError('invalid_filename')
    return new URL(name, base).href
  }

  async function request(name, method, headers = {}, body, consume = response => response) {
    if (disconnected) throw new DavError('disconnected')
    const url = fileURL(name)
    const controller = new AbortController()
    pending.add(controller)
    const timer = setTimeout(() => controller.abort(), timeoutMs)
    try {
      const response = await fetchImpl(url, {method, headers: {Authorization: authorization, ...headers}, body,
        credentials: 'omit', redirect: 'error', cache: 'no-store', referrerPolicy: 'no-referrer', signal: controller.signal})
      return await consume(response)
    } catch (error) {
      if (error instanceof DavError) throw error
      // A PUT may have committed before transport failure. Caller must reconcile;
      // blindly resending it could overwrite a later version.
      throw new DavError(disconnected ? 'disconnected' : method === 'PUT' ? 'write_outcome_unknown' : 'connection_failed')
    } finally {
      clearTimeout(timer)
      pending.delete(controller)
    }
  }

  function check(response) {
    if (response.status === 401 || response.status === 403) throw new DavError('authorization_failed', response.status)
    if (response.status === 412) throw new DavError('version_conflict', 412)
    if (response.status === 429 || response.status === 507) throw new DavError('quota_or_rate_limit', response.status)
    if (!response.ok) throw new DavError('remote_error', response.status)
  }

  return {
    async read(name) {
      return request(name, 'GET', {}, undefined, async response => {
      if (response.status === 404) return null
      check(response)
      const etag = response.headers.get('ETag')
      if (!strongETag(etag)) throw new DavError('strong_etag_required')
      const reader = response.body?.getReader()
      if (!reader) throw new DavError('invalid_body')
      const chunks = []
      let length = 0
      try {
        while (true) {
          const {done, value} = await reader.read()
          if (done) break
          length += value.length
          if (length > maxBytes) throw new DavError('file_too_large')
          chunks.push(value)
        }
      } catch (error) {
        await reader.cancel().catch(() => {})
        throw error instanceof DavError ? error : new DavError('connection_failed')
      } finally {
        reader.releaseLock()
      }
      const bytes = new Uint8Array(length)
      let offset = 0
      for (const chunk of chunks) { bytes.set(chunk, offset); offset += chunk.length }
      try { return {text: new TextDecoder('utf-8', {fatal: true}).decode(bytes), etag} }
      catch { throw new DavError('invalid_utf8') }
      })
    },
    async write(name, text, expectedETag = null) {
      if (typeof text !== 'string' || new TextEncoder().encode(text).length > maxBytes) throw new DavError('invalid_or_oversized_body')
      if (expectedETag !== null && !strongETag(expectedETag)) throw new DavError('strong_etag_required')
      const response = await request(name, 'PUT', {
        'Content-Type': 'application/json; charset=utf-8',
        ...(expectedETag === null ? {'If-None-Match': '*'} : {'If-Match': expectedETag}),
      }, text)
      check(response)
      // PUT ETags are optional; caller must read back and verify before activation.
      return {verificationRequired: true}
    },
    disconnect() {
      disconnected = true
      for (const controller of pending) controller.abort()
    },
  }
}
