import type { FastifyInstance } from 'fastify'
import websocket from '@fastify/websocket'

export let broadcast = (event: string, data: unknown) => {}



export default async function setupWS(app: FastifyInstance) {

  await app.register(websocket)



  app.get('/ws', { websocket: true }, (connection, req) => {

    app.log.info('Client connected to WebSocket')



    connection.socket.on('close', () => {

      app.log.info('Client disconnected')

    })

  })



  broadcast = (event: string, data: unknown) => {

    const payload = JSON.stringify({ event, data })

    for (const client of app.websocketServer.clients) {

      if (client.readyState === 1) { // OPEN

        client.send(payload)

      }

    }

  }

}
