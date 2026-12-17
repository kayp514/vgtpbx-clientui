import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import type { SIPConfig } from '../src/core/types'

// sip.js is replaced by a small fake: the core module only needs the
// constructors, makeURI, start/register and the state emitters.
const sip = vi.hoisted(() => {
  const state = {
    userAgents: [] as Array<{ options: Record<string, unknown>; start: ReturnType<typeof vi.fn> }>,
    registerers: [] as Array<{ register: ReturnType<typeof vi.fn>; listeners: Array<(s: string) => void> }>,
    registerError: null as Error | null,
  }
  return state
})

vi.mock('sip.js', () => {
  class UserAgent {
    options: Record<string, unknown>
    configuration: { uri: unknown; viaHost: string }
    contact = { uri: null as unknown }
    transport: Record<string, unknown> = {}
    start = vi.fn(async () => {})
    constructor(options: Record<string, unknown>) {
      this.options = options
      this.configuration = { uri: options.uri, viaHost: String(options.viaHost) }
      sip.userAgents.push(this)
    }
    static makeURI(value: string) {
      const [, user, host] = /^sip:([^@]*)@([^:;]*)/.exec(value) ?? []
      return { user, host, toString: () => value }
    }
  }
  class Registerer {
    state = 'Initial'
    listeners: Array<(s: string) => void> = []
    stateChange = { addListener: (fn: (s: string) => void) => this.listeners.push(fn) }
    register = vi.fn(async () => {
      if (sip.registerError) throw sip.registerError
      this.state = 'Registered'
      this.listeners.forEach((fn) => fn('Registered'))
    })
    constructor() {
      sip.registerers.push(this)
    }
  }
  return {
    UserAgent,
    Registerer,
    RegistererState: { Initial: 'Initial', Registered: 'Registered', Unregistered: 'Unregistered', Terminated: 'Terminated' },
    SessionState: {},
    Inviter: class {},
    Invitation: class {},
    Session: class {},
    Web: {
      defaultSessionDescriptionHandlerFactory: () => () => ({}),
      SessionDescriptionHandler: class {},
    },
  }
})
vi.mock('sip.js/lib/platform/web/transport', () => ({
  Transport: class {
    constructor() {}
  },
}))
vi.mock('sip.js/lib/core/messages', () => ({}))
vi.mock('sip.js/lib/api/emitter', () => ({}))

const config: SIPConfig = {
  username: '1001',
  password: 'secret',
  server: 'sip.example.test',
  port: 7443,
  protocol: 'tls',
  socket: 'wss',
  domain: 'sip.example.test',
}

async function loadCore() {
  vi.resetModules()
  return {
    call: await import('../src/core/call'),
    network: await import('../src/core/network'),
  }
}

beforeEach(() => {
  sip.userAgents.length = 0
  sip.registerers.length = 0
  sip.registerError = null
  vi.spyOn(console, 'log').mockImplementation(() => {})
  vi.spyOn(console, 'warn').mockImplementation(() => {})
  vi.spyOn(console, 'error').mockImplementation(() => {})
  vi.stubGlobal('fetch', vi.fn(async () => ({ json: async () => ({ ip: '203.0.113.7' }) })))
  Object.defineProperty(navigator, 'mediaDevices', {
    configurable: true,
    value: { getUserMedia: vi.fn(async () => ({ getTracks: () => [] })) },
  })
})

afterEach(() => {
  vi.restoreAllMocks()
  vi.unstubAllGlobals()
})

describe('initializeSIP', () => {
  it('fails without credentials and creates no user agent', async () => {
    const { call } = await loadCore()
    await expect(call.initializeSIP(null)).resolves.toEqual({
      status: 'error',
      message: 'SIP configuration not found',
    })
    expect(sip.userAgents).toHaveLength(0)
  })

  it('builds the user agent from the given credentials and registers', async () => {
    const { call } = await loadCore()
    const result = await call.initializeSIP(config)

    expect(result.status).toBe('success')
    expect(sip.userAgents).toHaveLength(1)
    const { options, start } = sip.userAgents[0]
    expect(String(options.uri)).toBe('sip:1001@sip.example.test')
    expect(options.transportOptions).toMatchObject({ server: 'wss://sip.example.test:7443/ws' })
    expect(options.authorizationUsername).toBe('1001')
    expect(options.authorizationPassword).toBe('secret')
    expect(options.viaHost).toBe('203.0.113.7')
    expect(start).toHaveBeenCalledOnce()
    expect(sip.registerers[0].register).toHaveBeenCalledOnce()
    expect(call.isUserAgentRegistered()).toBe(true)
  })

  it('does not create a second user agent', async () => {
    const { call } = await loadCore()
    await call.initializeSIP(config)
    await expect(call.initializeSIP(config)).resolves.toMatchObject({ status: 'warning' })
    expect(sip.userAgents).toHaveLength(1)
  })

  it('reports a failed registration and notifies connection listeners', async () => {
    const { call, network } = await loadCore()
    const listener = vi.fn()
    network.addConnectionListener(listener)
    sip.registerError = new Error('401')

    const result = await call.initializeSIP(config)

    expect(result.status).toBe('error')
    expect(listener).toHaveBeenCalledWith(
      expect.objectContaining({ transport: 'error', sip: 'error' }),
    )
  })

  it('forwards registration state changes to the handler', async () => {
    const { call } = await loadCore()
    const handler = vi.fn()
    call.handleRegistrationStateChange(handler)
    await call.initializeSIP(config)
    expect(handler).toHaveBeenCalledWith('Registered')
  })
})

describe('calls without a session', () => {
  it('refuses an outgoing call before initialization', async () => {
    const { call } = await loadCore()
    const onState = vi.fn()
    await expect(call.makeOutgoingCall('5551234', onState)).resolves.toEqual({
      status: 'error',
      message: 'UserAgent not initialized',
    })
  })

  it('returns a warning for mute and DTMF with no active call', async () => {
    const { call } = await loadCore()
    expect(call.mute()).toMatchObject({ status: 'warning' })
    expect(call.sendDTMF('5')).toMatchObject({ status: 'warning' })
  })
})

describe('connection listeners', () => {
  it('deliver state until removed', async () => {
    const { network } = await loadCore()
    const listener = vi.fn()
    network.addConnectionListener(listener)
    network.notifyConnectionState('connected', 'registered')
    expect(listener).toHaveBeenCalledWith(
      expect.objectContaining({ transport: 'connected', sip: 'registered' }),
    )

    network.removeConnectionListener(listener)
    network.notifyConnectionState('disconnected', 'disconnected')
    expect(listener).toHaveBeenCalledTimes(1)
  })
})
