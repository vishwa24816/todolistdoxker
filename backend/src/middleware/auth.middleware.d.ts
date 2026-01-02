import type { FastifyReply, FastifyRequest } from 'fastify';
export declare function authMiddleware(request: FastifyRequest, reply: FastifyReply): Promise<undefined>;
declare module 'fastify' {
    interface FastifyRequest {
        user: {
            userId: string;
        };
    }
}
//# sourceMappingURL=auth.middleware.d.ts.map