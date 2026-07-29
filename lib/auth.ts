import { cookies } from 'next/headers'
import { prisma } from './prisma'

export const SESSION_COOKIE = 'daily_english_session'

export async function currentUser() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  if (!token) return null
  const session = await prisma.session.findUnique({ where: { token }, include: { user: true } })
  if (!session || session.expiresAt <= new Date()) return null
  return { id: session.user.id, name: session.user.name, email: session.user.email }
}
