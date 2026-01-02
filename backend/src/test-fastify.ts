import fastify from 'fastify'
const app = fastify()
app.get('/', async () => 'ok')
await app.listen({ port: 8082, host: '0.0.0.0' })
console.log('Test server listening on 8082')
