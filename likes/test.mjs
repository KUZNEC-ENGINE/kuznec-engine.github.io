import assert from 'node:assert/strict'

const origin = 'http://127.0.0.1:3030'
const address = 'http://127.0.0.1:8787/'
const a = crypto.randomUUID(), b = crypto.randomUUID()
async function request(method, token, article='sdl', site=origin) {
  const headers = {origin:site}
  if (token) headers['X-Voter'] = token
  const response = await fetch(address+article, {method, headers})
  if (response.status !== 200) return response.status
  assert.equal(response.headers.get('access-control-allow-origin'), origin)
  return response.json()
}

assert.equal(await request('GET', a, 'sdl', 'https://example.org'), 403)
assert.equal(await request('GET', a, 'missing'), 404)
assert.ok(Number.isInteger((await request('GET', a, 'kon')).count))
assert.equal(await request('OPTIONS'), 204)
assert.equal(await request('PUT', 'invalid'), 400)
assert.equal(await request('DELETE'), 400)
const {count} = await request('GET')
assert.ok(Number.isInteger(count))
try {
  const results = await Promise.all([request('PUT',a), request('PUT',a)])
  for (const result of results) assert.deepEqual(result, {count:count+1,liked:true})
  assert.deepEqual(await request('GET',b), {count:count+1,liked:false})
  assert.deepEqual(await request('PUT',b), {count:count+2,liked:true})
  assert.equal((await request('GET',a,'kova-0-4-0')).liked, false)
  assert.deepEqual(await request('DELETE',a), {count:count+1,liked:false})
  assert.deepEqual(await request('DELETE',a), {count:count+1,liked:false})
} finally {
  await request('DELETE',a)
  await request('DELETE',b)
}
assert.deepEqual(await request('GET'), {count,liked:false})
console.log('Local D1 checks passed')
