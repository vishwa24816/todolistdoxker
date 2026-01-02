import { buildApp } from '../../app';
describe('Auth Module', () => {
    it('should return a JWT on successful login', async () => {
        const app = buildApp();
        const response = await app.inject({
            method: 'POST',
            url: '/auth/login',
            payload: {
                email: 'test@example.com',
                password: 'password123',
            },
        });
        expect(response.statusCode).toBe(200);
        const payload = JSON.parse(response.payload);
        expect(payload).toHaveProperty('token');
        expect(payload).toHaveProperty('user');
    });
    it('should return 400 for invalid input', async () => {
        const app = buildApp();
        const response = await app.inject({
            method: 'POST',
            url: '/auth/login',
            payload: {
                email: 'not-an-email',
                password: '123',
            },
        });
        expect(response.statusCode).toBe(400);
        expect(JSON.parse(response.payload)).toHaveProperty('message', 'Invalid input');
    });
    it('should return 401 for invalid credentials', async () => {
        const app = buildApp();
        const response = await app.inject({
            method: 'POST',
            url: '/auth/login',
            payload: {
                email: 'test@example.com',
                password: 'wrong-password',
            },
        });
        expect(response.statusCode).toBe(401);
        expect(JSON.parse(response.payload)).toHaveProperty('message', 'Invalid credentials');
    });
});
//# sourceMappingURL=auth.test.js.map