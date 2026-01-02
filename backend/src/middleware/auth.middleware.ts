import type { FastifyReply, FastifyRequest } from 'fastify'
import jwt from 'jsonwebtoken'
import { JWT_SECRET } from '../lib/config.js'

export async function authMiddleware(request: FastifyRequest, reply: FastifyReply) {
  const authHeader = request.headers.authorization
  
  if (!authHeader) {
    reply.status(401).send({ message: 'Unauthorized: No token provided' })
    return
  }

  try {
    const token = authHeader.replace('Bearer ', '')
    const decoded = jwt.verify(token, JWT_SECRET) as { userId: string }
    request.user = decoded
  } catch (err) {
    reply.status(401).send({ message: 'Unauthorized: Invalid token' })
    return
  }
}

// Extend FastifyRequest to include user
declare module 'fastify' {
  interface FastifyRequest {
    user: { userId: string }
  }
}