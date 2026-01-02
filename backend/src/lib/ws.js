import websocket from '@fastify/websocket';
export let broadcast = (event, data) => { };
export default async function setupWS(app) {
    await app.register(websocket);
    app.get('/ws', { websocket: true }, (connection, req) => {
        app.log.info('Client connected to WebSocket');
        connection.socket.on('close', () => {
            app.log.info('Client disconnected');
        });
    });
    broadcast = (event, data) => {
        const payload = JSON.stringify({ event, data });
        for (const client of app.websocketServer.clients) {
            if (client.readyState === 1) { // OPEN
                client.send(payload);
            }
        }
    };
}
//# sourceMappingURL=ws.js.map