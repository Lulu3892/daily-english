'use client'

import { useState } from 'react'
import { Bot, BriefcaseBusiness, Check, Loader2, MessageCircle, Plane, Play, RotateCcw, Sparkles, Volume2 } from 'lucide-react'

export type AiExpression = {
  english: string
  translation: string
  tone: string
  usage: string
  scene: string
  mode?: 'ai' | 'demo'
  fallback?: boolean
  feedback?: 'helpful' | 'off'
}

const scenes = [
  { id: 'interview', label: '面试', icon: BriefcaseBusiness, prompt: '例如：我想说明自己虽然经验不多，但学习和落地速度很快' },
  { id: 'travel', label: '旅行', icon: Plane, prompt: '例如：想礼貌询问能不能延迟退房' },
  { id: 'workplace', label: '职场', icon: MessageCircle, prompt: '例如：我不同意这个方案，但想委婉地提出另一个方向' },
  { id: 'daily', label: '日常', icon: Sparkles, prompt: '例如：想说这周有点忙，下周再约饭' },
] as const

export default function AiExpressionAssistant({ onAddPractice, onAddReview, onFeedback }: { onAddPractice: (result: AiExpression) => void; onAddReview: (result: AiExpression) => void; onFeedback: (result: AiExpression, feedback: 'helpful' | 'off') => void }) {
  const [scene, setScene] = useState<(typeof scenes)[number]['id']>('interview')
  const [input, setInput] = useState('')
  const [result, setResult] = useState<AiExpression | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState<'helpful' | 'off' | ''>('')
  const selected = scenes.find(item => item.id === scene) || scenes[0]

  async function generate() {
    if (input.trim().length < 2) return
    setLoading(true); setError(''); setResult(null)
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 35000)
    try {
      const response = await fetch('/api/ai-expression', { method: 'POST', signal: controller.signal, headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ scene, input }) })
      const data = await response.json()
      if (!response.ok) throw new Error(data.error || '生成失败')
      setResult(data); setFeedback('')
    } catch (requestError) {
      setError(requestError instanceof Error && requestError.name === 'AbortError' ? '等待时间过长，本次生成已停止。请检查网络后再试。' : requestError instanceof Error ? requestError.message : '生成失败，请稍后再试。')
    } finally { window.clearTimeout(timeout); setLoading(false) }
  }

  function speak() {
    if (!result || !('speechSynthesis' in window)) return
    speechSynthesis.cancel()
    const utterance = new SpeechSynthesisUtterance(result.english)
    utterance.lang = 'en-US'; utterance.rate = 0.85
    speechSynthesis.speak(utterance)
  }

  return <div>
    <div className="flex items-start gap-3"><span className="w-11 h-11 rounded-[6px] bg-[#567357] text-white grid place-items-center shrink-0"><Bot size={21} /></span><div><p className="text-xs font-bold text-[#E58889]">AI EXPRESSION COACH</p><h1 className="text-3xl font-bold mt-1">把“我想说”变成自然口语</h1><p className="text-[#627b73] mt-2">不用先翻译得完美。告诉我你的意思，我来帮你整理成真正说得出口的英文。</p></div></div>

    <div className="mt-7"><p className="text-sm font-bold">1. 选择使用场景</p><div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">{scenes.map(item => { const Icon = item.icon; return <button key={item.id} onClick={() => { setScene(item.id); setResult(null); setError('') }} className={`h-12 rounded-[6px] border flex items-center justify-center gap-2 font-bold ${scene === item.id ? 'bg-[#567357] text-white border-[#567357]' : 'bg-white border-[#e5d8d4] text-[#52685a]'}`}><Icon size={17} />{item.label}</button> })}</div></div>

    <div className="mt-6"><label htmlFor="expression-input" className="text-sm font-bold">2. 输入你想表达的中文或英文</label><textarea id="expression-input" value={input} onChange={event => setInput(event.target.value)} placeholder={selected.prompt} maxLength={500} className="mt-3 w-full min-h-32 resize-y rounded-[7px] bg-white border border-[#e5d8d4] p-4 leading-7" /><div className="mt-3 flex items-center justify-between gap-3"><span className="text-xs text-[#7a8980]">{input.length}/500</span><button onClick={generate} disabled={loading || input.trim().length < 2} className="h-11 px-5 rounded-[6px] bg-[#E58889] text-white font-bold flex items-center gap-2 disabled:opacity-45">{loading ? <Loader2 className="animate-spin" size={18} /> : <Sparkles size={18} />}{loading ? '正在润色…' : '生成自然表达'}</button></div></div>

    {error && <p role="alert" className="mt-5 rounded-[6px] bg-[#fae5e5] border border-[#efc5c6] p-4 text-sm text-[#a43e47]">{error}</p>}
    {result?.fallback && <p className="mt-5 rounded-[6px] bg-[#fff3df] border border-[#efd6aa] p-4 text-sm text-[#8a652d]">AI 暂时没有返回结果，下面展示同场景示例，不是对本次输入的翻译。</p>}
    {result && <div className="mt-7 rounded-[7px] bg-[#fffdfc] border border-[#decfca] overflow-hidden"><div className="px-5 py-3 bg-[#eef3eb] border-b border-[#d7e0d3] flex items-center justify-between gap-3"><span className="text-xs font-bold text-[#567357]">{result.scene} · 推荐表达</span><span className="text-[11px] text-[#74837d]">{result.mode === 'demo' ? '示例库演示' : 'AI 已生成'}</span></div><div className="p-5 md:p-7"><div className="flex items-start gap-3"><button onClick={speak} title="播放推荐表达" className="w-11 h-11 rounded-full bg-[#567357] text-white grid place-items-center shrink-0"><Volume2 size={19} /></button><div><p className="text-xl md:text-2xl font-bold leading-relaxed text-[#334a38]">{result.english}</p><p className="mt-2 text-sm text-[#65766c]">{result.translation}</p></div></div><div className="mt-6 grid md:grid-cols-2 gap-3"><div className="rounded-[6px] bg-[#F9F0ED] border border-[#e5d8d4] p-4"><p className="text-xs font-bold text-[#E58889]">语气感觉</p><p className="mt-2 text-sm leading-6">{result.tone}</p></div><div className="rounded-[6px] bg-[#F9F0ED] border border-[#e5d8d4] p-4"><p className="text-xs font-bold text-[#E58889]">适合什么时候说</p><p className="mt-2 text-sm leading-6">{result.usage}</p></div></div><div className="mt-6 rounded-[6px] bg-[#f8f3f0] border border-[#eadeda] p-4"><p className="text-sm font-bold">这句话对你有帮助吗？</p><div className="mt-3 flex flex-wrap gap-2"><button onClick={() => { setFeedback('helpful'); onFeedback(result, 'helpful') }} className={`h-10 px-4 rounded-[5px] border text-sm font-bold ${feedback === 'helpful' ? 'bg-[#e8f1e6] border-[#567357] text-[#567357]' : 'bg-white border-[#e5d8d4]'}`}>有帮助</button><button onClick={() => { setFeedback('off'); onFeedback(result, 'off') }} className={`h-10 px-4 rounded-[5px] border text-sm font-bold ${feedback === 'off' ? 'bg-[#f4dddd] border-[#E58889] text-[#925051]' : 'bg-white border-[#e5d8d4]'}`}>不太符合我的意思</button></div>{feedback && <p className="mt-2 text-xs text-[#71827c]">已记录你的反馈，后续会用来优化推荐。</p>}</div><div className="mt-5 flex flex-wrap gap-3"><button onClick={() => onAddPractice(result)} className="h-11 px-5 bg-[#567357] text-white rounded-[6px] font-bold flex items-center gap-2"><Play size={17} />加入跟读练习</button><button onClick={() => onAddReview(result)} className="h-11 px-5 bg-white border border-[#567357] text-[#567357] rounded-[6px] font-bold flex items-center gap-2"><RotateCcw size={17} />加入复习计划</button><button onClick={() => { setResult(null); setInput(''); setFeedback('') }} className="h-11 px-4 text-[#6b7d72] flex items-center gap-2"><Check size={16} />换一句</button></div></div></div>}
  </div>
}
