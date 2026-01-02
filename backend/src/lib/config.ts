export const getEnv = (key: string, fallback: string): string => {
  return process.env[key] || fallback
}

export const JWT_SECRET = getEnv('JWT_SECRET', 'secret')
export const PORT = Number(getEnv('PORT', '8080'))
