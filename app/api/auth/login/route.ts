import { randomBytes } from 'crypto'
import bcrypt from 'bcryptjs'
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { SESSION_COOKIE } from '@/lib/auth'

export async function POST(request: Request) {
  const { email, password } = await request.json()
  const user = await prisma.user.findUnique({ where: { email: String(email || '').trim().toLowerCase() } })
  if (!user || !await bcrypt.compare(String(password || ''), user.passwordHash)) return NextResponse.json({ error: '邮箱或密码不正确' }, { status: 401 })
  const token = randomBytes(32).toString('hex'); const expiresAt = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
  await prisma.session.create({ data: { token, userId: user.id, expiresAt } })
  const response = NextResponse.json({ user: { name: user.name, email: user.email } })
  response.cookies.set(SESSION_COOKIE, token, { httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', expires: expiresAt, path: '/' })
  return response
}
