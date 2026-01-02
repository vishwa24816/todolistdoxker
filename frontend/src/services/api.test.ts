import api from './api'
import MockAdapter from 'axios-mock-adapter'

describe('api service', () => {
  let mock: MockAdapter

  beforeEach(() => {
    mock = new MockAdapter(api)
    localStorage.clear()
  })

  afterEach(() => {
    mock.restore()
  })

  it('should include Authorization header when token exists', async () => {
    localStorage.setItem('token', 'test-token')
    mock.onGet('/test').reply(200, {})

    const response = await api.get('/test')
    expect(response.config.headers?.Authorization).toBe('Bearer test-token')
  })

  it('should not include Authorization header when token is missing', async () => {
    mock.onGet('/test').reply(200, {})

    const response = await api.get('/test')
    expect(response.config.headers?.Authorization).toBeUndefined()
  })
})