import { NextResponse } from 'next/server'
import { currentUser } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

export async function GET() {
  const user = await currentUser()
  if (!user) return NextResponse.json({ error: '请先登录' }, { status: 401 })
  const state = await prisma.learningState.findUnique({ where: { userId: user.id } })
  return NextResponse.json({ state: state ? { records: state.records, words: state.words, aiSentences: state.aiSentences, updatedAt: state.updatedAt } : null })
}

export async function PUT(request: Request) {
  const user = await currentUser()
  if (!user) return NextResponse.json({ error: '请先登录' }, { status: 401 })
  const { records, words, aiSentences = [] } = await request.json()
  if (!records || typeof records !== 'object' || !Array.isArray(words) || words.length > 5000 || !Array.isArray(aiSentences) || aiSentences.length > 500) return NextResponse.json({ error: '学习数据格式无效' }, { status: 400 })
  const state = await prisma.learningState.upsert({ where: { userId: user.id }, create: { userId: user.id, records, words, aiSentences }, update: { records, words, aiSentences } })
  return NextResponse.json({ ok: true, updatedAt: state.updatedAt })
}
