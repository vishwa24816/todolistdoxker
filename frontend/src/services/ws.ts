import { Task } from '@taskboard/shared'

export type WSEvent = 
  | { event: 'TASK_CREATED'; data: Task }
  | { event: 'TASK_UPDATED'; data: Task }
  | { event: 'TASK_DELETED'; data: { id: string } }

export class WSClient {
  private socket: WebSocket | null = null
  private url: string

  constructor(url: string) {
    this.url = url
  }

  connect(onMessage: (data: WSEvent) => void) {
    this.socket = new WebSocket(this.url)

    this.socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data) as WSEvent
        onMessage(data)
      } catch (err) {
        console.error('Failed to parse WS message', err)
      }
    }

    this.socket.onclose = () => {
      setTimeout(() => this.connect(onMessage), 3000) // Reconnect
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.onclose = null
      this.socket.close()
    }
  }
}

const wsUrl = process.env.NEXT_PUBLIC_WS_URL || 'ws://127.0.0.1:8080/ws'
export const wsClient = new WSClient(wsUrl)
