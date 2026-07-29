import { NextResponse } from 'next/server'
import { cookies } from 'next/headers'
import { prisma } from '@/lib/prisma'
import { SESSION_COOKIE } from '@/lib/auth'

export async function POST() {
  const token = (await cookies()).get(SESSION_COOKIE)?.value
  if (token) await prisma.session.deleteMany({ where: { token } })
  const response = NextResponse.json({ ok: true })
  response.cookies.set(SESSION_COOKIE, '', { httpOnly: true, expires: new Date(0), path: '/' })
  return response
}
