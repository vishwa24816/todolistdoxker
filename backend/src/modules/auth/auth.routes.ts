import type { FastifyInstance } from 'fastify'
import jwt from 'jsonwebtoken'
import { z } from 'zod'
import prisma from '../../lib/prisma.js'
import { JWT_SECRET } from '../../lib/config.js'
import bcrypt from 'bcryptjs'

import redis from '../../lib/redis.js'



const authSchema = z.object({

  email: z.string().email(),

  password: z.string().min(6),

  name: z.string().optional(),

})



const storeSessionMetadata = async (userId: string, app: FastifyInstance) => {

  try {

    await redis.set(`session:${userId}`, JSON.stringify({

      lastSeen: new Date().toISOString(),

      userAgent: 'unknown', // Could extract from request headers if needed

    }), 'EX', 86400) // 24 hours

  } catch (err) {

    app.log.error('Redis session error:', err)

  }

}



export async function authRoutes(app: FastifyInstance) {

  app.post('/signup', async (request, reply) => {

    const result = authSchema.safeParse(request.body)

    if (!result.success) {

      return reply.status(400).send({ message: 'Invalid input', errors: result.error.format() })

    }



    const { email, password, name } = result.data



    const existingUser = await prisma.user.findUnique({

      where: { email },

    })



    if (existingUser) {

      return reply.status(409).send({ message: 'User already exists' })

    }



    const hashedPassword = await bcrypt.hash(password, 10)



    const user = await prisma.user.create({

      data: {

        email,

        password: hashedPassword,

        name,

      },

    })



    await storeSessionMetadata(user.id, app)



    const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '1d' })

    return {

      token,

      user: {

        id: user.id,

        email: user.email,

        name: user.name,

      },

    }

  })



  app.post('/login', async (request, reply) => {

    const result = authSchema.pick({ email: true, password: true }).safeParse(request.body)

    if (!result.success) {

      return reply.status(400).send({ message: 'Invalid input', errors: result.error.format() })

    }



    const { email, password } = result.data



    const user = await prisma.user.findUnique({

      where: { email },

    })



    if (user && (await bcrypt.compare(password, user.password))) {

      await storeSessionMetadata(user.id, app)

      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '1d' })

      return {

        token,

        user: {

          id: user.id,

          email: user.email,

          name: user.name,

        },

      }

    }



    // Fallback for the seeded user if it wasn't hashed (just for development convenience)

    if (user && user.password === password) {

      await storeSessionMetadata(user.id, app)

      const token = jwt.sign({ userId: user.id }, JWT_SECRET, { expiresIn: '1d' })

      return {

        token,

        user: {

          id: user.id,

          email: user.email,

          name: user.name,

        },

      }

    }



    return reply.status(401).send({ message: 'Invalid credentials' })

  })

}
