import prisma from './src/lib/prisma.js'

async function main() {
  const user = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      id: '1',
      email: 'test@example.com',
      password: 'password123', // should be hashed in real app
      name: 'Test User'
    }
  })
  console.log('Test user created:', user)
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect())
