import { describe, it, expect, vi } from 'vitest'
import { SubscriptionManager } from '../src/core/subscription-manager'
import type { EventHandler } from '@tern-secure/realtime/nextjs'

function setup() {
  const handlers: Record<string, EventHandler> = {}
  const socket = { emit: vi.fn() }
  const register = vi.fn((event: string, handler: EventHandler) => {
    handlers[event] = handler
    return () => delete handlers[event]
  })
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const manager = new SubscriptionManager(socket as any, register)
  return { manager, socket, handlers }
}

describe('SubscriptionManager', () => {
  it('maps server statuses to message statuses', () => {
    const { manager, socket, handlers } = setup()
    const callback = vi.fn()
    manager.subscribeToMessageStatus(callback)
    expect(socket.emit).toHaveBeenCalledWith('chat:subscribe_status')

    handlers['chat:status']({ messageId: 'm1', status: 'server_received', success: true })
    handlers['chat:status']({ messageId: 'm2', status: 'server_received', success: false })
    handlers['chat:status']({ messageId: 'm3', status: 'delivered' })
    handlers['chat:status']({ messageId: 'm4', status: 'something-else' })

    expect(callback.mock.calls).toEqual([
      ['m1', 'sent'],
      ['m2', 'error'],
      ['m3', 'delivered'],
      ['m4', 'pending'],
    ])
  })

  it('acknowledges a delivery confirmation request instead of reporting it', () => {
    const { manager, socket, handlers } = setup()
    const callback = vi.fn()
    manager.subscribeToMessageStatus(callback)

    handlers['chat:status']({ messageId: 'm1', status: 'confirm_delivery', fromId: 'u2' })

    expect(callback).not.toHaveBeenCalled()
    expect(socket.emit).toHaveBeenCalledWith('chat:status', {
      messageId: 'm1',
      status: 'delivered_confirmed',
      fromId: 'u2',
    })
  })

  it('drops malformed messages', () => {
    const { manager, handlers } = setup()
    const callback = vi.fn()
    manager.subscribeToMessages(callback)

    handlers['chat:message']({ messageId: 'm1' })
    handlers['chat:message']({ messageId: 'm2', roomId: 'r1' })

    expect(callback).toHaveBeenCalledTimes(1)
  })

  it('re-subscribes active subscriptions after recovery and stops after unsubscribe', async () => {
    const { manager, socket } = setup()
    const unsubscribe = manager.subscribeToMessageStatus(vi.fn())
    socket.emit.mockClear()

    await manager.handleRecovery()
    expect(socket.emit).toHaveBeenCalledWith('chat:subscribe_status')

    unsubscribe()
    expect(manager.getActiveSubscriptions()).toEqual([])
  })
})
