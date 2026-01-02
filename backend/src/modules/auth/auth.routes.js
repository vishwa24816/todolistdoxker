import jwt from 'jsonwebtoken';
import { z } from 'zod';
import { JWT_SECRET } from '../../lib/config';
const loginSchema = z.object({
    email: z.string().email(),
    password: z.string().min(6),
});
export async function authRoutes(app) {
    app.post('/login', async (request, reply) => {
        const result = loginSchema.safeParse(request.body);
        if (!result.success) {
            return reply.status(400).send({ message: 'Invalid input', errors: result.error.format() });
        }
        const { email, password } = result.data;
        if (email === 'test@example.com' && password === 'password123') {
            const user = { id: '1', email: 'test@example.com', name: 'Test User' };
            const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '1d' });
            return { token, user };
        }
        return reply.status(401).send({ message: 'Invalid credentials' });
    });
}
//# sourceMappingURL=auth.routes.js.map