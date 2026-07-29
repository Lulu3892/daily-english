import bcrypt from 'bcryptjs'
import { NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'

export async function POST(request: Request) {
  const { name, email, password } = await request.json()
  const normalizedEmail = String(email || '').trim().toLowerCase()
  if (!String(name || '').trim() || !normalizedEmail || String(password || '').length < 6) return NextResponse.json({ error: '请填写昵称、有效邮箱和至少 6 位密码' }, { status: 400 })
  if (await prisma.user.findUnique({ where: { email: normalizedEmail } })) return NextResponse.json({ error: '这个邮箱已经注册，请直接登录' }, { status: 409 })
  await prisma.user.create({ data: { name: String(name).trim(), email: normalizedEmail, passwordHash: await bcrypt.hash(password, 12) } })
  return NextResponse.json({ message: '注册成功，请登录' }, { status: 201 })
}
