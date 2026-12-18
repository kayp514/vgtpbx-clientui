export interface RealtimeAuthHandlerOptions {
  /** Realtime server base URL, for example `https://realtime.example.com`. */
  serverUrl: string | undefined
  /** The app's realtime API key. Server only; never sent to the browser. */
  apiKey: string | undefined
  /** The signed-in user's ID from the app's session, or null when signed out. */
  getUserId: () => Promise<string | null | undefined>
  /** Replaceable for tests. */
  fetch?: typeof fetch
}

type Handler = (request: Request) => Promise<Response>

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } })

const unauthorized = () =>
  json({ success: false, error: { code: 'UNAUTHORIZED', message: 'Not authenticated' } }, 401)

/**
 * Route handlers for the realtime auth flow, mounted by the app as
 * `<authUrl>/auth` and `<authUrl>/keys` (POST).
 *
 * Both require a signed-in user. The realtime client ID is the session's user ID,
 * never a value from the request body, and the API key is added here on the server.
 *
 * Until the realtime server issues short-lived tokens (VGT-117), the key exchange
 * cannot check that `sessionId` belongs to the caller; the server does not expose that.
 */
export function createRealtimeAuthHandlers(options: RealtimeAuthHandlerOptions): {
  auth: Handler
  keys: Handler
} {
  const doFetch = options.fetch ?? fetch

  const configured = () => {
    if (!options.serverUrl || !options.apiKey) {
      console.error('Realtime auth: serverUrl or apiKey is not configured')
      return false
    }
    return true
  }

  const auth: Handler = async () => {
    const userId = await options.getUserId()
    if (!userId) return unauthorized()
    if (!configured()) return json({ error: 'Realtime is not configured' }, 500)

    try {
      const response = await doFetch(`${options.serverUrl}/api/auth`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clientId: userId, apiKey: options.apiKey }),
      })
      if (!response.ok) throw new Error(`realtime server answered ${response.status}`)

      const { sessionId, serverPublicKey } = await response.json()
      return json({ sessionId, serverPublicKey })
    } catch (error) {
      console.error('Realtime auth error:', error)
      return json({ error: 'Authentication failed' }, 500)
    }
  }

  const keys: Handler = async (request) => {
    const userId = await options.getUserId()
    if (!userId) return unauthorized()
    if (!configured()) return json({ error: 'Realtime is not configured' }, 500)

    let body: { sessionId?: unknown; clientPublicKey?: unknown }
    try {
      body = await request.json()
    } catch {
      return json({ error: 'Invalid JSON body' }, 400)
    }
    const { sessionId, clientPublicKey } = body
    if (typeof sessionId !== 'string' || typeof clientPublicKey !== 'string' || !sessionId || !clientPublicKey) {
      return json({ error: 'Missing sessionId or clientPublicKey' }, 400)
    }

    try {
      const response = await doFetch(`${options.serverUrl}/api/auth/keys`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sessionId, clientPublicKey }),
      })
      if (!response.ok) throw new Error(`realtime server answered ${response.status}`)
      return json(await response.json())
    } catch (error) {
      console.error('Realtime key exchange error:', error)
      return json({ error: 'Key exchange failed' }, 500)
    }
  }

  return { auth, keys }
}
