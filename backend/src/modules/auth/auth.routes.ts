import type { FastifyInstance } from 'fastify'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import prisma from '../../lib/prisma.js'
import { JWT_SECRET } from '../../lib/config.js'

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
})

export async function authRoutes(app: FastifyInstance) {
  app.post('/login', async (request, reply) => {
    const result = loginSchema.safeParse(request.body)
    if (!result.success) {
      return reply.status(400).send({ message: 'Invalid input', errors: result.error.format() })
    }

    const { email, password } = result.data

    if (email === 'test@example.com' && password === 'password123') {
      const user = { id: '1', email: 'test@example.com', name: 'Test User' }
      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '1d' })
      return { token, user }
    }

    return reply.status(401).send({ message: 'Invalid credentials' })
  })
}