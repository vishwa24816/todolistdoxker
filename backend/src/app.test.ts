import { buildApp } from './app'

describe('App', () => {
  it('should return health status', async () => {
    const app = buildApp()
    const response = await app.inject({
      method: 'GET',
      url: '/health',
    })

    expect(response.statusCode).toBe(200)
    expect(JSON.parse(response.payload)).toEqual({ status: 'ok', taskStatus: 'DONE' })
  })
})
