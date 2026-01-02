import { WSClient } from './ws'
import { vi } from 'vitest'

describe('WSClient', () => {
  let mockWebSocket: any
  const url = 'ws://localhost:8080'

  beforeEach(() => {
    vi.useFakeTimers()
    mockWebSocket = {
      send: vi.fn(),
      close: vi.fn(),
      onmessage: null,
      onclose: null,
    }
    // Fix: Use a regular function instead of an arrow function to be used as a constructor
    global.WebSocket = vi.fn(function() {
      return mockWebSocket
    }) as any
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('connects and handles messages', () => {
    const client = new WSClient(url)
    const onMessage = vi.fn()
    client.connect(onMessage)

    expect(global.WebSocket).toHaveBeenCalledWith(url)

    const eventData = { event: 'TASK_CREATED', data: { id: '1' } }
    mockWebSocket.onmessage({ data: JSON.stringify(eventData) })

    expect(onMessage).toHaveBeenCalledWith(eventData)
  })

  it('reconnects on close', () => {
    const client = new WSClient(url)
    client.connect(vi.fn())

    mockWebSocket.onclose()
    vi.advanceTimersByTime(3000)

    expect(global.WebSocket).toHaveBeenCalledTimes(2)
  })

  it('disconnects correctly', () => {
    const client = new WSClient(url)
    client.connect(vi.fn())
    client.disconnect()

    expect(mockWebSocket.close).toHaveBeenCalled()
    expect(mockWebSocket.onclose).toBeNull()
  })

  it('disconnects safely when not connected', () => {
    const client = new WSClient(url)
    client.disconnect()
    // Should not throw
  })

  it('handles malformed messages', () => {
    const client = new WSClient(url)
    const consoleSpy = vi.spyOn(console, 'error').mockImplementation(() => {})
    client.connect(vi.fn())

    mockWebSocket.onmessage({ data: 'invalid json' })

    expect(consoleSpy).toHaveBeenCalledWith('Failed to parse WS message', expect.any(Error))
  })
})