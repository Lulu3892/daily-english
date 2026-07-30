import { NextResponse } from 'next/server'
import { currentUser } from '@/lib/auth'
import { prisma } from '@/lib/prisma'

type Scene = 'interview' | 'travel' | 'workplace' | 'daily'

const sceneNames: Record<Scene, string> = {
  interview: '面试',
  travel: '旅行',
  workplace: '职场',
  daily: '日常交流',
}

const demos: Record<Scene, { english: string; translation: string; tone: string; usage: string }> = {
  interview: {
    english: 'I am excited about this role because it combines user insight with practical problem-solving.',
    translation: '我对这个岗位很感兴趣，因为它结合了用户洞察和解决实际问题的能力。',
    tone: '积极、自信，但不会显得过度夸张。',
    usage: '适合回答“为什么对这个岗位感兴趣”，后面可以继续补充一段具体经历。',
  },
  travel: {
    english: 'Could you point me toward the easiest way to get downtown?',
    translation: '你能告诉我去市中心最方便的方式吗？',
    tone: '礼貌、自然，比直接说“Where is downtown?”更完整。',
    usage: '适合在机场、车站或酒店向工作人员问路。',
  },
  workplace: {
    english: 'Could we take a moment to clarify the next steps and who is responsible for each one?',
    translation: '我们能花一点时间确认下一步安排，以及每项任务由谁负责吗？',
    tone: '专业、协作，不会给人命令式的感觉。',
    usage: '适合会议收尾或项目分工不够明确时使用。',
  },
  daily: {
    english: 'That sounds good to me. Just let me know what time works best for you.',
    translation: '我觉得可以，你告诉我什么时间最方便就好。',
    tone: '轻松、友好，适合熟人之间商量安排。',
    usage: '适合回复聚会、吃饭或其他日常邀约。',
  },
}

function isScene(value: unknown): value is Scene {
  return value === 'interview' || value === 'travel' || value === 'workplace' || value === 'daily'
}

function parseModelOutput(output: string) {
  const cleaned = output.replace(/^```(?:json)?\s*/i, '').replace(/\s*```$/, '').trim()
  if (cleaned.startsWith('{') && cleaned.endsWith('}')) {
    try {
      const parsed = JSON.parse(cleaned)
      if (parsed.english && parsed.translation && parsed.tone && parsed.usage) {
        if (/[,，:：;；-]$/.test(parsed.english.trim())) throw new Error('SiliconFlow returned an incomplete English sentence')
        if (/[\u3400-\u9fff]/.test(String(parsed.english))) throw new Error('Invalid mixed-language English output')
        return parsed
      }
    } catch {}
  }

  const fields: Record<string, string> = {}
  const labels = ['ENGLISH', 'TRANSLATION', 'TONE', 'USAGE'] as const
  const allLabels = labels.join('|')
  for (const label of labels) {
    const pattern = new RegExp(`(?:^|\\n)[-*#\\s]*\\*{0,2}${label}\\*{0,2}\\s*[:：]\\s*([\\s\\S]*?)(?=\\n[-*#\\s]*\\*{0,2}(?:${allLabels})\\*{0,2}\\s*[:：]|$)`, 'i')
    const match = cleaned.match(pattern)
    if (match) fields[label.toLowerCase()] = match[1].replace(/\s*\r?\n\s*/g, ' ').trim()
  }
  if (fields.english && fields.translation && fields.tone && fields.usage) {
    if (/[,，:：;；-]$/.test(fields.english)) throw new Error('SiliconFlow returned an incomplete English sentence')
    if (/[\u3400-\u9fff]/.test(fields.english)) throw new Error('Invalid mixed-language English output')
    return fields
  }
  throw new Error(`SiliconFlow returned an unsupported response (length: ${cleaned.length})`)
}

export async function POST(request: Request) {
  const user = await currentUser()
  if (!user) return NextResponse.json({ error: '请先登录后再使用 AI 表达助手。' }, { status: 401 })

  const body = await request.json().catch(() => null)
  const input = typeof body?.input === 'string' ? body.input.trim() : ''
  const scene: Scene = isScene(body?.scene) ? body.scene : 'daily'
  if (input.length < 2 || input.length > 500) {
    return NextResponse.json({ error: '请输入 2 到 500 个字符的表达意图。' }, { status: 400 })
  }

  const today = new Date().toISOString().slice(0, 10)
  const allowed = await prisma.$transaction(async transaction => {
    const usage = await transaction.aiDailyUsage.findUnique({ where: { userId_date: { userId: user.id, date: today } } })
    const dailyLimit = Number(process.env.AI_DAILY_LIMIT || 5)
    if (usage && usage.count >= dailyLimit) return false
    await transaction.aiDailyUsage.upsert({
      where: { userId_date: { userId: user.id, date: today } },
      create: { userId: user.id, date: today, count: 1 },
      update: { count: { increment: 1 } },
    })
    return true
  })
  if (!allowed) return NextResponse.json({ error: '今天的 5 次 AI 体验已经用完，明天再来练习吧。' }, { status: 429 })

  const apiKey = process.env.SILICONFLOW_API_KEY
  if (!apiKey) {
    return NextResponse.json({ ...demos[scene], scene: sceneNames[scene], mode: 'demo' })
  }

  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 30000)
    const response = await fetch('https://api.siliconflow.cn/v1/chat/completions', {
      method: 'POST',
      signal: controller.signal,
      headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: process.env.SILICONFLOW_MODEL || 'Qwen/Qwen2.5-7B-Instruct',
        temperature: 0.2,
        max_tokens: 350,
        stream: false,
        messages: [
          {
            role: 'system',
            content: 'The ENGLISH field must contain natural English only. Never copy Chinese characters into ENGLISH. TRANSLATION, TONE and USAGE must use simplified Chinese.',
          },
          {
            role: 'system',
            content: '你是一名面向中国学习者的英语口语教练。必须完整保留用户输入中的每个分句、转折、时间和人物关系，不得只翻译前半句，也不得增加用户没有表达的信息。给出自然、简洁、可以直接说出口的英语。每个字段必须完整，英文不能以逗号、冒号、分号或连字符结尾。只输出以下四个标签，不要使用 JSON、Markdown 或额外说明；内容较长时可以在标签内容内自然换行：\nENGLISH: 完整的自然英语\nTRANSLATION: 推荐英语的完整简体中文含义\nTONE: 简短的中文语气说明\nUSAGE: 简短的中文使用场景',
          },
          { role: 'user', content: `场景：${sceneNames[scene]}\n用户想表达：${input}` },
        ],
      }),
    }).finally(() => clearTimeout(timeout))
    if (!response.ok) {
      const details = await response.text()
      throw new Error(`SiliconFlow request failed: ${response.status} ${details.slice(0, 200)}`)
    }
    const data = await response.json()
    const outputText = data.choices?.[0]?.message?.content
    if (typeof outputText !== 'string' || !outputText.trim()) throw new Error('SiliconFlow returned an empty response')
    const result = parseModelOutput(outputText)
    return NextResponse.json({ ...result, scene: sceneNames[scene], mode: 'ai' })
  } catch (error) {
    console.error('SiliconFlow expression generation failed', error)
    return NextResponse.json({ ...demos[scene], scene: sceneNames[scene], mode: 'demo', fallback: true })
  }
}
