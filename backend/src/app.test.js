import { buildApp } from './app';
import jwt from 'jsonwebtoken';
describe('App', () => {
    it('should return health status', async () => {
        const app = buildApp();
        const response = await app.inject({
            method: 'GET',
            url: '/health',
        });
        expect(response.statusCode).toBe(200);
        expect(JSON.parse(response.payload)).toEqual({ status: 'ok', taskStatus: 'DONE' });
    });
    it('should return 401 for protected route without token', async () => {
        const app = buildApp();
        const response = await app.inject({
            method: 'GET',
            url: '/protected',
        });
        expect(response.statusCode).toBe(401);
    });
    it('should return 401 for protected route with invalid token', async () => {
        const app = buildApp();
        const response = await app.inject({
            method: 'GET',
            url: '/protected',
            headers: {
                authorization: 'Bearer invalid-token',
            },
        });
        expect(response.statusCode).toBe(401);
    });
    it('should return 200 for protected route with valid token', async () => {
        const app = buildApp();
        const token = jwt.sign({ userId: '1' }, process.env.JWT_SECRET || 'secret');
        const response = await app.inject({
            method: 'GET',
            url: '/protected',
            headers: {
                authorization: `Bearer ${token}`,
            },
        });
        expect(response.statusCode).toBe(200);
        expect(JSON.parse(response.payload)).toEqual({ message: 'Welcome user 1' });
    });
});
//# sourceMappingURL=app.test.js.map