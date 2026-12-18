import { describe, it, expect, vi } from 'vitest'
import { createRealtimeAuthHandlers } from '../src/nextjs/server'

const ok = (body: unknown) => new Response(JSON.stringify(body), { status: 200 })
const post = (body: unknown) =>
  new Request('https://app.example/api/ternsecure-realtime/x', { method: 'POST', body: JSON.stringify(body) })

function setup(userId: string | null, fetchImpl = vi.fn(async () => ok({ sessionId: 's1', serverPublicKey: 'pk' }))) {
  const handlers = createRealtimeAuthHandlers({
    serverUrl: 'https://rt.example',
    apiKey: 'secret',
    getUserId: async () => userId,
    fetch: fetchImpl as unknown as typeof fetch,
  })
  return { ...handlers, fetchImpl }
}

describe('createRealtimeAuthHandlers', () => {
  it('refuses both routes without a signed-in user', async () => {
    const { auth, keys, fetchImpl } = setup(null)
    expect((await auth(post({}))).status).toBe(401)
    expect((await keys(post({ sessionId: 's', clientPublicKey: 'k' }))).status).toBe(401)
    expect(fetchImpl).not.toHaveBeenCalled()
  })

  it('uses the session user as clientId and adds the API key on the server', async () => {
    const { auth, fetchImpl } = setup('user-1')
    const response = await auth(post({ clientId: 'someone-else', apiKey: 'from-browser' }))

    expect(response.status).toBe(200)
    expect(await response.json()).toEqual({ sessionId: 's1', serverPublicKey: 'pk' })
    expect(fetchImpl).toHaveBeenCalledWith('https://rt.example/api/auth', expect.objectContaining({
      body: JSON.stringify({ clientId: 'user-1', apiKey: 'secret' }),
    }))
  })

  it('forwards the key exchange and validates its body', async () => {
    const { keys, fetchImpl } = setup('user-1', vi.fn(async () => ok({ success: true })))
    expect((await keys(post({ sessionId: 's1' }))).status).toBe(400)

    const response = await keys(post({ sessionId: 's1', clientPublicKey: 'cpk' }))
    expect(response.status).toBe(200)
    expect(fetchImpl).toHaveBeenCalledWith('https://rt.example/api/auth/keys', expect.objectContaining({
      body: JSON.stringify({ sessionId: 's1', clientPublicKey: 'cpk' }),
    }))
  })

  it('answers 500 when the realtime server fails or is not configured', async () => {
    const { auth } = setup('user-1', vi.fn(async () => new Response('', { status: 401 })))
    expect((await auth(post({}))).status).toBe(500)

    const unconfigured = createRealtimeAuthHandlers({ serverUrl: undefined, apiKey: undefined, getUserId: async () => 'u' })
    expect((await unconfigured.auth(post({}))).status).toBe(500)
  })
})
