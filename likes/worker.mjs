const articles = new Set([
  'sdl', 'kon', 'kova-0-1-0', 'kova-0-2-0', 'kova-0-3-0', 'kova-0-3-1',
  'kova-0-3-2', 'kova-0-3-3', 'kova-0-4-0'
])

const state = `SELECT
  COALESCE((SELECT likes FROM totals WHERE article = ?1), 0) AS count,
  EXISTS(SELECT 1 FROM likes WHERE article = ?1 AND voter = ?2) AS liked`

export default {
  async fetch(request, env) {
    const headers = {
      'Access-Control-Allow-Origin': env.SITE_ORIGIN,
      'Access-Control-Allow-Methods': 'GET, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'X-Voter',
      'Access-Control-Max-Age': '3600',
      'Cache-Control': 'no-store',
      'Vary': 'Origin'
    }
    const reject = status => new Response(null, {status, headers})
    if (request.headers.get('Origin') !== env.SITE_ORIGIN) return reject(403)
    const article = new URL(request.url).pathname.slice(1)
    if (!articles.has(article)) return reject(404)
    const method = request.method
    if (method === 'OPTIONS') return reject(204)
    if (!['GET', 'PUT', 'DELETE'].includes(method)) return reject(405)

    const token = request.headers.get('X-Voter')
    if (token !== null || method !== 'GET') {
      if (!/^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/.test(token)) return reject(400)
    }
    if (method !== 'GET') {
      const key = request.headers.get('CF-Connecting-IP') || 'local'
      const {success} = await env.WRITES.limit({key})
      if (!success) return reject(429)
    }

    // Store only a digest of the random per-article browser token.
    const voter = token ? new Uint8Array(await crypto.subtle.digest('SHA-256',
      new TextEncoder().encode(article + ':' + token))) : null
    const values = [article, voter]
    const read = env.DB.prepare(state).bind(...values)
    let result
    if (method === 'GET') {
      result = await read.first()
    } else {
      const sql = method === 'PUT'
        ? 'INSERT OR IGNORE INTO likes (article, voter) VALUES (?, ?)'
        : 'DELETE FROM likes WHERE article = ? AND voter = ?'
      const [, snapshot] = await env.DB.batch([env.DB.prepare(sql).bind(...values), read])
      result = snapshot.results[0]
    }
    return Response.json({count:result.count, liked:!!result.liked}, {headers})
  }
}
