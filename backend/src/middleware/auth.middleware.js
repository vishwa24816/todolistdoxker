import jwt from 'jsonwebtoken';
import { JWT_SECRET } from '../lib/config';
export async function authMiddleware(request, reply) {
    try {
        const authHeader = request.headers.authorization;
        if (!authHeader) {
            return reply.status(401).send({ message: 'Unauthorized' });
        }
        const token = authHeader.replace('Bearer ', '');
        const decoded = jwt.verify(token, JWT_SECRET);
        request.user = decoded;
    }
    catch (err) {
        return reply.status(401).send({ message: 'Unauthorized' });
    }
}
//# sourceMappingURL=auth.middleware.js.map