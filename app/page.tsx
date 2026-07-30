'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, BookOpen, Bot, Check, ChevronRight, CircleCheck, Headphones, Leaf, Library, LogIn, LogOut, Mic, Play, Repeat2, RotateCcw, Sparkles, Timer, Volume2, X } from 'lucide-react'
import AiExpressionAssistant, { type AiExpression } from './components/AiExpressionAssistant'

type Rating = 1 | 2 | 3
type RecordItem = { rating: Rating; score: number; answer: string; due: string; attempts: number }
type Word = { term: string; meaning: string; example: string; stage: 0 | 1 | 2 }
type AiSentence = AiExpression & { createdAt: string }
type MaterialItem = { title: string; source: string; level: string; duration: string; color: string; sentences: Array<{ text: string; translation: string }> }

const materials = [
  { title: 'The Art of Noticing', source: 'The Daily Practice', level: 'B2', duration: '04:32', color: '#ed5a7d', sentences: [
    { text: 'Attention is the beginning of devotion.', translation: '专注，是投入的开始。' },
    { text: 'We often move through the world without truly seeing it.', translation: '我们常常穿行于世界，却没有真正看见它。' },
    { text: 'A small pause can return the ordinary to us.', translation: '片刻停顿，能让日常重新回到我们身边。' },
  ]},
  { title: 'A City Built for Walking', source: 'Urban Stories', level: 'B1', duration: '03:18', color: '#35a898', sentences: [
    { text: 'The best streets invite people to slow down.', translation: '最好的街道让人愿意放慢脚步。' },
    { text: 'Trees make a city feel both quieter and more alive.', translation: '树木让城市既安静又有生机。' },
  ]},
  { title: 'Why We Remember Music', source: 'Science Weekly', level: 'C1', duration: '05:06', color: '#f1a63a', sentences: [
    { text: 'Music gives memory a rhythm and a place to return to.', translation: '音乐赋予记忆节奏，也给它一个回归之处。' },
  ]},
  { title: 'Confident Small Talk', source: 'Everyday Speaking', level: 'A2', duration: '06:20', color: '#7b9f78', sentences: [
    { text: 'It is lovely to finally meet you in person.', translation: '很高兴终于在线下见到你。' },
    { text: 'What have you been working on lately?', translation: '你最近在忙些什么？' },
    { text: 'I have heard so many good things about this place.', translation: '我听说过很多关于这个地方的好评。' },
    { text: 'Would you like to grab a coffee sometime?', translation: '改天要不要一起喝杯咖啡？' },
  ]},
  { title: 'Speak Up at Work', source: 'Workplace English', level: 'B2', duration: '08:45', color: '#6b879c', sentences: [
    { text: 'Could you walk me through your main concern?', translation: '你能详细说明一下你最主要的顾虑吗？' },
    { text: 'I would like to add one point to that discussion.', translation: '我想为刚才的讨论补充一点。' },
    { text: 'Let us make sure we are aligned on the next steps.', translation: '让我们确认一下对后续步骤的理解是一致的。' },
    { text: 'I can send you a short summary by this afternoon.', translation: '今天下午前我可以发给你一份简短总结。' },
    { text: 'That sounds reasonable from my perspective.', translation: '从我的角度看，这听起来很合理。' },
  ]},
  { title: 'Express Your Opinion', source: 'Fluent Conversation', level: 'C1', duration: '09:10', color: '#a47772', sentences: [
    { text: 'I understand your point, but I see it differently.', translation: '我理解你的观点，但我的看法有所不同。' },
    { text: 'The way I see it, context matters more than speed.', translation: '在我看来，背景情境比速度更重要。' },
    { text: 'There is a strong argument to be made for both sides.', translation: '双方其实都有很充分的理由。' },
    { text: 'Let me rephrase that so my meaning is clearer.', translation: '让我换一种说法，把意思表达得更清楚。' },
  ]},
]
const todaySentences = [
  { text: 'Small steps still move you forward.', translation: '小步前进，也是在向前。' },
  { text: 'Let me think about that for a moment.', translation: '让我想一下这个问题。' },
  { text: 'I would be happy to help with that.', translation: '我很乐意帮忙。' },
  { text: 'That sounds like a great idea.', translation: '听起来是个很棒的主意。' },
  { text: 'Could you say that a little more slowly?', translation: '你可以说慢一点吗？' },
]
const getTodaySentence = () => todaySentences[Math.floor(Date.now() / 86400000) % todaySentences.length]

const initialWords: Word[] = [
  { term: 'devotion', meaning: '投入；热爱', example: 'Attention is the beginning of devotion.', stage: 0 },
  { term: 'ordinary', meaning: '平常的；普通的', example: 'Notice the beauty in ordinary moments.', stage: 0 },
]
const wordMeanings: Record<string, string> = {
  a: '一个；一件', about: '关于；大约', add: '补充；添加', alive: '有活力的；活着的', aligned: '一致的；对齐的',
  and: '和；并且', argument: '论点；理由', art: '艺术；技巧', attention: '注意力；专注', be: '是；成为',
  beginning: '开始；开端', best: '最好的', both: '两者都', built: '建造；建立', but: '但是',
  by: '在……之前；通过', can: '能够；可以', city: '城市', clearer: '更清楚的', coffee: '咖啡',
  concern: '担忧；关切的问题', context: '背景；语境', could: '可以；能否', differently: '不同地', discussion: '讨论',
  devotion: '投入；热爱', expression: '表达；措辞', finally: '终于；最终', for: '为了；对于', good: '好的；不错的',
  grab: '一起去吃或喝；抓住', have: '有；已经', heard: '听说；听见', i: '我', in: '在……里面',
  invite: '邀请；吸引', is: '是', it: '它；这件事', lately: '最近', let: '让；允许',
  like: '喜欢；想要', lovely: '令人愉快的；可爱的', main: '主要的', make: '使得；制作', matters: '很重要；有影响',
  me: '我（宾格）', meet: '见面；认识', memory: '记忆', more: '更多；更加', music: '音乐',
  next: '下一个；接下来的', noticing: '留意；观察', of: '……的', on: '关于；在……上', one: '一个；一点',
  opinion: '观点；意见', ordinary: '平常的；普通的', pause: '停顿；暂停', people: '人们', person: '本人；亲自',
  perspective: '角度；观点', place: '地方；场所', point: '观点；要点', quiet: '安静的', quieter: '更安静的',
  reasonable: '合理的', remember: '记得；想起', rephrase: '换一种说法', return: '返回；回归', rhythm: '节奏',
  see: '看见；理解', seeing: '看见；观察', send: '发送', short: '简短的', side: '一方；一面',
  slow: '慢下来；缓慢的', so: '如此；所以', sounds: '听起来', speed: '速度', step: '步骤；一步',
  steps: '步骤；措施', streets: '街道', strong: '有力的；强烈的', summary: '总结；摘要', sure: '确定的；确保',
  talk: '交谈；谈话', that: '那；那个', the: '这；那个（定冠词）', things: '事情；东西', this: '这；这个',
  through: '穿过；从头到尾', to: '向；为了；到', trees: '树木', truly: '真正地', understand: '理解',
  us: '我们（宾格）', walking: '步行；走路', way: '方式；看法', we: '我们', what: '什么',
  why: '为什么；原因', with: '和；带着', work: '工作；起作用', working: '正在做；工作', world: '世界',
  would: '会；想要', you: '你；你们', your: '你的；你们的', afternoon: '下午', sometime: '改天；某个时候',
}
const clean = (text: string) => text.toLowerCase().replace(/[^a-z0-9' ]/g, '').trim().split(/\s+/).filter(Boolean)
const maskWord = (example: string, term: string) => example.replace(new RegExp(`\\b${term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\b`, 'gi'), '_____')
const dateAfter = (days: number) => { const d = new Date(); d.setDate(d.getDate() + days); return d.toISOString().slice(0, 10) }
const displayDate = (value: string) => new Intl.DateTimeFormat('zh-CN', { month: 'short', day: 'numeric' }).format(new Date(`${value}T12:00:00`))

export default function Home() {
  const [tab, setTab] = useState<'practice' | 'assistant' | 'review' | 'words'>('practice')
  const [material, setMaterial] = useState(0)
  const [step, setStep] = useState(0)
  const [answer, setAnswer] = useState('')
  const [revealed, setRevealed] = useState(false)
  const [records, setRecords] = useState<Record<string, RecordItem>>({})
  const [words, setWords] = useState<Word[]>(initialWords)
  const [aiSentences, setAiSentences] = useState<AiSentence[]>([])
  const [playing, setPlaying] = useState(false)
  const [loop, setLoop] = useState(false)
  const [speed, setSpeed] = useState(0.8)
  const [plays, setPlays] = useState(0)
  const [loginOpen, setLoginOpen] = useState(false)
  const [entered, setEntered] = useState(false)
  const [mode, setMode] = useState<'emergency' | 'full'>('emergency')
  const [user, setUser] = useState('')
  const [emergencyUntil, setEmergencyUntil] = useState(0)
  const [now, setNow] = useState(Date.now())
  const [cloudReady, setCloudReady] = useState(false)
  const [cloudStatus, setCloudStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle')
  const [addedWord, setAddedWord] = useState('')
  const hydrated = useRef(false)

  useEffect(() => {
    try {
      const saved = localStorage.getItem('daily-english-progress')
      const savedWords = localStorage.getItem('daily-english-words')
      const savedAiSentences = localStorage.getItem('daily-english-ai-sentences')
      const savedUser = localStorage.getItem('daily-english-user')
      const savedEmergency = Number(localStorage.getItem('daily-english-emergency') || 0)
      if (saved) setRecords(JSON.parse(saved))
      if (savedWords) setWords(JSON.parse(savedWords).map((word: Word) => ({ ...word, meaning: word.meaning === '待补充释义' ? (wordMeanings[word.term] || word.meaning) : word.meaning, stage: word.stage ?? 0 })))
      if (savedAiSentences) setAiSentences(JSON.parse(savedAiSentences))
      if (savedUser) setUser(savedUser)
      if (savedEmergency > Date.now()) setEmergencyUntil(savedEmergency)
    } finally { hydrated.current = true }
    fetch('/api/auth/me').then(response => response.ok ? response.json() : null).then(data => { if (data?.user) { setUser(data.user.name); localStorage.setItem('daily-english-user', data.user.name) } }).catch(() => {})
  }, [])
  useEffect(() => { if (hydrated.current) localStorage.setItem('daily-english-progress', JSON.stringify(records)) }, [records])
  useEffect(() => { if (hydrated.current) localStorage.setItem('daily-english-words', JSON.stringify(words)) }, [words])
  useEffect(() => { if (hydrated.current) localStorage.setItem('daily-english-ai-sentences', JSON.stringify(aiSentences)) }, [aiSentences])
  useEffect(() => {
    if (!user) { setCloudReady(false); return }
    let active = true; setCloudStatus('idle')
    fetch('/api/learning').then(response => response.ok ? response.json() : Promise.reject()).then(data => {
      if (!active || !data.state) return
      setRecords(data.state.records || {})
      setWords((data.state.words || []).map((word: Word) => ({ ...word, stage: word.stage ?? 0 })))
      setAiSentences(data.state.aiSentences || [])
    }).catch(() => { if (active) setCloudStatus('error') }).finally(() => { if (active) setCloudReady(true) })
    return () => { active = false }
  }, [user])
  useEffect(() => {
    if (!user || !cloudReady) return
    setCloudStatus('saving')
    const timer = window.setTimeout(() => fetch('/api/learning', { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ records, words, aiSentences }) }).then(response => { if (!response.ok) throw new Error(); setCloudStatus('saved') }).catch(() => setCloudStatus('error')), 800)
    return () => window.clearTimeout(timer)
  }, [records, words, aiSentences, user, cloudReady])
  useEffect(() => {
    if (!emergencyUntil) return
    const timer = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(timer)
  }, [emergencyUntil])

  const aiMaterial = { title: 'My AI Expressions', source: 'AI 私人表达库', level: 'AI', duration: '随时更新', color: '#E58889', sentences: aiSentences.map(item => ({ text: item.english, translation: item.translation })) }
  const allMaterials = aiSentences.length ? [...materials, aiMaterial] : materials
  const current = allMaterials[material] || allMaterials[0]
  const visibleMaterials = mode === 'emergency' ? materials.slice(0, 3) : allMaterials
  const sentence = current.sentences[step]
  const key = `${material}-${step}`
  const phraseChunks = sentence.text.split(' ').reduce<string[]>((chunks, word, index) => { if (index % 3 === 0) chunks.push(word); else chunks[chunks.length - 1] += ` ${word}`; return chunks }, [])
  const total = visibleMaterials.reduce((sum, item) => sum + item.sentences.length, 0)
  const mastery = useMemo(() => Math.round(Object.values(records).reduce((sum, item) => sum + item.score, 0) / total), [records, total])
  const reviewItems = Object.entries(records).filter(([, item]) => item.rating < 3)
  const emergencySeconds = Math.max(0, Math.ceil((emergencyUntil - now) / 1000))
  const emergencyTime = `${String(Math.floor(emergencySeconds / 60)).padStart(2, '0')}:${String(emergencySeconds % 60).padStart(2, '0')}`
  const todaySentence = getTodaySentence()

  function scoreAnswer() {
    const target = clean(sentence.text); const typed = clean(answer)
    if (!target.length) return 0
    const matches = target.filter((word, index) => typed[index] === word).length
    return Math.round(matches / target.length * 100)
  }
  function speak() {
    if (!('speechSynthesis' in window)) return
    speechSynthesis.cancel(); setPlaying(true); setPlays(value => value + 1)
    const utterance = new SpeechSynthesisUtterance(sentence.text)
    utterance.lang = 'en-US'; utterance.rate = speed
    utterance.onend = () => { setPlaying(false); if (loop) window.setTimeout(speak, 650) }
    speechSynthesis.speak(utterance)
  }
  function stopAudio() { speechSynthesis?.cancel(); setPlaying(false); setLoop(false) }
  function speakPhrase(text: string) { if (!('speechSynthesis' in window)) return; speechSynthesis.cancel(); const utterance = new SpeechSynthesisUtterance(text); utterance.lang = 'en-US'; utterance.rate = speed; speechSynthesis.speak(utterance) }
  function rate(rating: Rating) {
    const selfScore = rating === 1 ? 30 : rating === 2 ? 65 : 100
    const score = selfScore
    const prior = records[key]
    const interval = rating === 1 ? 1 : rating === 2 ? Math.min(3 + (prior?.attempts || 0) * 2, 14) : 30
    setRecords(value => ({ ...value, [key]: { rating, score, answer, due: dateAfter(interval), attempts: (prior?.attempts || 0) + 1 } }))
  }
  function next() { stopAudio(); setStep(value => Math.min(current.sentences.length - 1, value + 1)); setAnswer(''); setRevealed(false); setPlays(0) }
  function selectMaterial(index: number) { stopAudio(); setMaterial(index); setStep(0); setAnswer(''); setRevealed(false); setPlays(0); setTab('practice') }
  function addWord(word: string) {
    const term = word.toLowerCase().replace(/[^a-z'-]/g, '')
    if (!term) return
    const meaning = wordMeanings[term] || '常用口语词汇'
    setWords(value => value.some(item => item.term === term) ? value.map(item => item.term === term ? { ...item, meaning: item.meaning === '待补充释义' ? meaning : item.meaning, example: sentence.text, stage: 0 } : item) : [...value, { term, meaning, example: sentence.text, stage: 0 }])
    setAddedWord(term); window.setTimeout(() => setAddedWord(value => value === term ? '' : value), 700)
  }
  function addAiSentence(result: AiExpression, addToReview: boolean) {
    const existingIndex = aiSentences.findIndex(item => item.english.toLowerCase() === result.english.toLowerCase())
    const sentenceIndex = existingIndex >= 0 ? existingIndex : aiSentences.length
    if (existingIndex < 0) setAiSentences(value => [...value, { ...result, createdAt: new Date().toISOString() }])
    setMaterial(materials.length); setStep(sentenceIndex); setAnswer(''); setRevealed(false); setPlays(0)
    if (addToReview) {
      const aiKey = `${materials.length}-${sentenceIndex}`
      const prior = records[aiKey]
      setRecords(value => ({ ...value, [aiKey]: { rating: 1, score: 30, answer: result.english, due: dateAfter(0), attempts: (prior?.attempts || 0) + 1 } }))
      setTab('review')
    } else setTab('practice')
  }
  function saveAiFeedback(result: AiExpression, feedback: 'helpful' | 'off') {
    setAiSentences(value => {
      const existing = value.some(item => item.english.toLowerCase() === result.english.toLowerCase())
      return existing ? value.map(item => item.english.toLowerCase() === result.english.toLowerCase() ? { ...item, feedback } : item) : [...value, { ...result, feedback, createdAt: new Date().toISOString() }]
    })
  }
  function startEmergency() { const until = Date.now() + 30 * 60 * 1000; localStorage.setItem('daily-english-emergency', String(until)); setEmergencyUntil(until); setNow(Date.now()); setMode('emergency'); setMaterial(0); setLoginOpen(false); setEntered(true); setTab('practice') }
  function login(name: string) { localStorage.setItem('daily-english-user', name); setUser(name); setMode('full'); setMaterial(0); setLoginOpen(false); setEntered(true) }
  async function logout() { await fetch('/api/auth/logout', { method: 'POST' }).catch(() => {}); localStorage.removeItem('daily-english-user'); setUser(''); backHome() }
  function backHome() { stopAudio(); setEntered(false); setLoginOpen(false) }

  if (!entered) return <Landing onLogin={() => setLoginOpen(true)} onEmergency={startEmergency} loginOpen={loginOpen} closeLogin={() => setLoginOpen(false)} onLoginSubmit={login} />

  return <main className="min-h-screen relative overflow-hidden bg-[#F9F0ED]">
    <div className="fixed inset-0 bg-[#F9F0ED]" />
    <div className="petal w-52 h-52 bg-pink-400 left-[8%] bottom-[-70px]" /><div className="petal w-40 h-40 bg-cyan-300 right-[9%] top-[9%]" />
    <div className="relative min-h-screen max-w-[1440px] mx-auto p-4 md:p-7 flex flex-col gap-5">
      <header className="glass rounded-[8px] min-h-16 px-3 sm:px-4 md:px-6 py-3 flex flex-wrap md:flex-nowrap items-center justify-between gap-3">
        <div className="order-1 flex items-center gap-2 shrink-0">{mode === 'emergency' && <button onClick={backHome} title="返回首页" className="h-10 px-3 soft rounded-[6px] flex items-center gap-2 text-sm font-bold"><ArrowLeft size={18} /><span>返回</span></button>}<button onClick={() => setTab('practice')} className="flex items-center gap-2 font-bold text-base sm:text-lg md:text-xl"><span className="w-10 h-10 bg-[#567357] text-white grid place-items-center rounded-full shrink-0"><Leaf size={20} /></span><span className="whitespace-nowrap">每日英练</span></button></div>
        <nav className={`order-3 md:order-2 w-full md:w-auto grid gap-1 soft p-1 rounded-[7px] ${mode === 'full' ? 'grid-cols-4' : 'grid-cols-1'}`}>{(mode === 'full' ? [['practice', '练习', Mic], ['assistant', 'AI 表达', Bot], ['review', '复练', RotateCcw], ['words', '单词本', BookOpen]] : [['practice', '急救口语', Mic]]).map(([id, label, Icon]) => { const TabIcon = Icon as typeof Mic; return <button key={id as string} onClick={() => setTab(id as 'practice' | 'assistant' | 'review' | 'words')} className={`min-w-0 h-12 md:h-9 px-1 md:px-3 rounded-[5px] flex flex-col md:flex-row items-center justify-center gap-1 md:gap-2 ${tab === id ? 'bg-white shadow-sm text-[#E58889]' : 'text-[#517069]'}`}><TabIcon size={16} /><span className="text-[11px] md:text-sm leading-none whitespace-nowrap">{label as string}</span></button> })}</nav>
        <div className="order-2 md:order-3 flex items-center gap-2 shrink-0">
          {mode === 'emergency' && <div className="hidden md:flex items-center gap-2 h-10 px-3 rounded-[6px] bg-[#f7dfe0] text-[#925051] border border-[#E58889]"><Timer size={16} /><div><p className="text-[10px] leading-none">30 分钟急救</p><p className="font-bold leading-tight tabular-nums">{emergencyTime}</p></div></div>}
          {mode === 'full' && <div className="hidden md:block h-10 px-3 py-1 rounded-[6px] bg-[#e9f0e7] text-[#567357] border border-[#cbd9c8]"><p className="text-[10px] leading-none">完整训练</p><p className="font-bold leading-tight">19 个句子</p></div>}
          <div className="hidden sm:block text-right px-2"><p className="text-xs text-[#6a827b]">综合掌握度</p><p className="font-bold text-lg">{mastery}%</p></div>
          {user ? <div className="flex items-center gap-2"><span className="hidden lg:block text-sm font-bold max-w-24 truncate">{user}</span><button title="退出登录" onClick={logout} className="h-10 px-3 soft rounded-[6px] flex items-center gap-2 text-sm font-bold"><LogOut size={17} /><span>退出</span></button></div> : <button onClick={() => setLoginOpen(true)} className="h-10 px-3 md:px-4 bg-[#173d34] text-white rounded-[6px] flex items-center gap-2"><LogIn size={17} /><span>登录</span></button>}
        </div>
        {mode === 'emergency' && <div aria-live="polite" className="order-4 md:hidden w-full min-h-12 px-4 rounded-[6px] bg-[#f7dfe0] text-[#925051] border border-[#E58889] flex items-center justify-between gap-3"><span className="flex items-center gap-2 text-sm font-bold"><Timer size={17} />30 分钟急救剩余</span><strong className="text-lg tabular-nums">{emergencySeconds > 0 ? emergencyTime : '00:00'}</strong></div>}
      </header>

      <div className={`grid gap-5 flex-1 ${tab === 'practice' ? 'lg:grid-cols-[300px_1fr]' : 'grid-cols-1'}`}>
        {tab === 'practice' && <aside className="glass rounded-[8px] p-4"><div className="flex items-center justify-between mb-4"><div><h2 className="font-bold flex gap-2 items-center"><Library size={18} />选择口语材料</h2><p className="text-xs text-[#74837d] mt-1">{mode === 'full' ? '完整课程 · 多场景表达' : '急救精选 · 高频短句'}</p></div><span className="text-xs text-[#668078]">{visibleMaterials.length} 组</span></div><div className="grid sm:grid-cols-3 lg:grid-cols-1 gap-3">{visibleMaterials.map((item, index) => <button key={item.title} onClick={() => selectMaterial(index)} className={`text-left p-4 rounded-[7px] border transition ${material === index ? 'bg-white border-[#E58889] shadow-md' : 'bg-white border-[#e5d8d4] hover:border-[#E58889]'}`}><div className="flex justify-between"><span style={{ background: item.color }} className="text-white text-[11px] px-2 py-1 rounded-full">{item.level}</span><span className="text-xs text-[#69817a]">{item.duration}</span></div><h3 className="font-bold mt-3 leading-snug">{item.title}</h3><p className="text-xs text-[#69817a] mt-1">{item.source} · {item.sentences.length} 句跟读</p></button>)}</div></aside>}

        <section className="glass rounded-[8px] p-4 sm:p-5 md:p-8 min-h-[670px]">
          {tab === 'practice' && <div className="mb-6 rounded-[7px] border border-[#d7e0d3] bg-[#eef3eb] p-4 flex flex-wrap items-center justify-between gap-3"><div><p className="text-xs font-bold text-[#567357]">今日一句</p><p className="mt-1 font-bold text-[#334a38]">{todaySentence.text}</p><p className="text-sm text-[#65766c] mt-1">{todaySentence.translation}</p></div><button onClick={() => { speechSynthesis.cancel(); const u = new SpeechSynthesisUtterance(todaySentence.text); u.lang = 'en-US'; u.rate = 0.85; speechSynthesis.speak(u) }} className="h-10 px-3 rounded-[6px] bg-[#567357] text-white flex items-center gap-2"><Volume2 size={16} />听一句</button></div>}
          {tab === 'practice' && <><div className="flex flex-wrap justify-between gap-3"><div><p className="text-xs text-[#e33e70] font-bold">{current.level} · {current.source}</p><h1 className="text-2xl md:text-3xl font-bold mt-1">{current.title}</h1></div><div className="text-sm text-[#627b73]">第 {step + 1} / {current.sentences.length} 句</div></div>
            <div className="mt-5 h-1.5 bg-white/60 rounded-full overflow-hidden"><div className="h-full bg-[#ec497c]" style={{ width: `${(step + 1) / current.sentences.length * 100}%` }} /></div>
            <div className="mt-6 rounded-[7px] bg-[#F9F0ED] border border-[#e5d8d4] px-4 sm:px-5 py-6 text-center"><p className="text-xs font-bold text-[#E58889]">本句跟读 · 点击单词可收藏</p><p className="mt-3 text-xl sm:text-2xl md:text-3xl font-bold leading-[1.7] text-[#334a38]">{sentence.text.split(' ').map((word, index) => { const term = word.toLowerCase().replace(/[^a-z'-]/g, ''); return <button key={`${word}-${index}`} onClick={() => addWord(word)} title="加入本轮单词复习" className={`mr-1 sm:mr-2 px-0.5 sm:px-1 rounded-[4px] transition-colors duration-300 ${addedWord === term ? 'bg-[#dcead9] text-[#567357]' : 'hover:bg-[#f4dddd] hover:text-[#a34d50]'}`}>{word}</button> })}</p><p className="mt-2 text-sm text-[#6b786f]">{sentence.translation}</p></div>
            <div className="my-5 flex flex-col items-center"><button onClick={playing ? stopAudio : speak} title={playing ? '停止标准读音' : '播放标准读音'} className={`h-12 px-6 rounded-[6px] text-white flex gap-3 items-center font-bold transition active:scale-95 ${playing ? 'bg-[#E58889]' : 'bg-[#567357]'}`}>{playing ? <Volume2 size={20} /> : <Play size={19} fill="currentColor" />}{playing ? '停止播放' : '听标准读音'}</button><p className="mt-2 text-xs text-[#617a72]">已播放 {plays} 次</p>
              <div className="flex items-center gap-2 mt-3"><button onClick={() => setLoop(value => !value)} className={`h-9 px-3 rounded-[6px] flex gap-2 items-center text-sm border ${loop ? 'bg-[#567357] text-white border-[#567357]' : 'bg-white border-[#e5d8d4]'}`}><Repeat2 size={16} />循环示范</button><div className="soft rounded-[6px] p-1 flex">{[0.7, 0.8, 1].map(value => <button key={value} onClick={() => setSpeed(value)} className={`w-12 h-7 text-xs rounded-[4px] ${speed === value ? 'bg-white text-[#E58889] shadow-sm' : ''}`}>{value}x</button>)}</div></div>
            </div>
            <div className="mt-6"><div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3"><div><h3 className="font-bold">意群开口练</h3><p className="text-xs text-[#71827c] mt-1 leading-5">点击短语听分段发音，每段模仿两遍，再连成完整句子。</p></div><span className="w-fit shrink-0 px-2.5 py-1 rounded-full bg-[#f7e3e3] text-xs text-[#a8585a] font-bold">{phraseChunks.length} 个意群</span></div><div className="mt-3 grid grid-cols-1 sm:flex sm:flex-wrap gap-3">{phraseChunks.map((phrase, index) => <button key={phrase} onClick={() => speakPhrase(phrase)} className="w-full sm:w-auto min-h-14 px-4 bg-white border border-[#d7ded4] rounded-[6px] flex items-center gap-3 text-left text-[#405943] hover:border-[#567357]"><Volume2 size={16} className="text-[#E58889] shrink-0" /><span className="min-w-0"><small className="block text-[10px] text-[#8a998e]">意群 {index + 1}</small><span className="leading-6">{phrase}</span></span></button>)}</div></div>
            <div className="mt-5 grid grid-cols-2 sm:flex gap-3"><button onClick={() => { setAnswer(sentence.text); setRevealed(true) }} className="col-span-2 sm:col-span-1 px-4 sm:px-5 min-h-11 bg-[#567357] text-white rounded-[6px] flex justify-center gap-2 items-center"><Check size={17} />我已经开口练了一遍</button><button onClick={() => speakPhrase(sentence.text)} className="px-3 sm:px-4 min-h-11 soft rounded-[6px] flex justify-center gap-2 items-center"><Volume2 size={17} />再听完整句</button><button onClick={next} disabled={step === current.sentences.length - 1} className="sm:ml-auto px-3 sm:px-5 min-h-11 bg-[#567357] text-white rounded-[6px] flex justify-center gap-2 items-center disabled:opacity-35">下一句<ChevronRight size={17} /></button></div>
            {revealed && <SpeakingResult sentence={sentence.text} record={records[key]} onRate={rate} />}</>}
          {tab === 'assistant' && mode === 'full' && <AiExpressionAssistant onAddPractice={result => addAiSentence(result, false)} onAddReview={result => addAiSentence(result, true)} onFeedback={saveAiFeedback} />}
          {tab === 'review' && <Review materials={allMaterials} records={records} setRecords={setRecords} onPractice={(mi, si) => { setMaterial(mi); setStep(si); setAnswer(''); setRevealed(false); setTab('practice') }} />}
          {tab === 'words' && <Words words={words} setWords={setWords} />}
        </section>
      </div><footer className="text-center text-xs text-[#557069] pb-2">每天开口一点，让表达自然生长。</footer>
    </div>
    {loginOpen && <LoginModal onClose={() => setLoginOpen(false)} onLogin={login} onEmergency={startEmergency} />}
  </main>
}

function Landing({ onLogin, onEmergency, loginOpen, closeLogin, onLoginSubmit }: { onLogin: () => void; onEmergency: () => void; loginOpen: boolean; closeLogin: () => void; onLoginSubmit: (email: string) => void }) {
  return <main className="min-h-screen relative overflow-hidden bg-[#F9F0ED]">
    <div className="absolute inset-0 bg-[#F9F0ED]" />
    <div className="petal w-72 h-72 bg-pink-400 -left-20 bottom-[-90px]" /><div className="petal w-60 h-60 bg-cyan-300 right-[6%] top-[16%]" /><div className="petal w-36 h-36 bg-yellow-300 left-[30%] top-[22%]" />
    <header className="relative z-10 min-h-16 px-4 py-3 md:px-10 flex items-center justify-between gap-3 border-b border-[#e7d9d5] bg-[#F9F0ED]">
      <div className="flex items-center gap-2 md:gap-3 min-w-0"><span className="w-10 h-10 md:w-11 md:h-11 bg-[#567357] text-white grid place-items-center rounded-full shrink-0"><Leaf size={20} /></span><div className="min-w-0"><p className="font-bold text-lg md:text-xl leading-tight text-[#567357] whitespace-nowrap">每日英练</p><p className="hidden sm:block text-[10px] tracking-[.18em] text-[#E58889] font-bold">DAILY ENGLISH</p></div></div>
      <div className="flex items-center gap-2 shrink-0"><button onClick={onLogin} className="h-10 sm:h-11 px-3 sm:px-5 rounded-[5px] bg-transparent border border-[#567357] text-[#567357] text-sm sm:text-base font-bold whitespace-nowrap">登录</button><button onClick={onEmergency} className="h-10 sm:h-11 px-3 sm:px-5 md:px-6 rounded-[5px] bg-[#567357] text-white text-sm sm:text-base font-bold whitespace-nowrap">开始口语训练</button></div>
    </header>
    <section className="relative z-10 min-h-[calc(100vh-80px)] flex items-center justify-center px-5 py-12">
      <div className="max-w-5xl w-full text-center">
        <span className="inline-flex items-center gap-2 px-4 py-2 rounded-[5px] bg-[#f4dddd] border border-[#E58889] text-[#8f5354] text-sm font-bold"><Mic size={16} />每日开口 · 意群训练</span>
        <h1 className="mt-7 text-5xl sm:text-6xl md:text-7xl font-bold leading-[1.08] text-[#567357]">英语口语训练</h1>
        <p className="mt-3 text-2xl md:text-3xl font-bold text-[#E58889]">30 分钟开口计划</p>
        <div className="mt-7 mx-auto w-fit max-w-3xl px-6 py-3">
          <p className="text-base md:text-xl leading-8 text-[#405943] font-semibold">不用死背整段模板，从一句自然表达开始。<br className="hidden sm:block" />每天跟读 30 分钟，听得准、说得清、表达更流利。</p>
          <p className="mt-2 text-lg md:text-2xl font-bold text-[#E58889]">敢开口，才会越说越流利。</p>
        </div>
        <div className="mt-8 flex flex-wrap justify-center gap-3"><button onClick={onEmergency} className="h-14 px-7 bg-[#567357] text-white rounded-[5px] font-bold text-lg flex items-center gap-3"><Mic size={19} />开始 30 分钟跟读</button><button onClick={() => document.getElementById('features')?.scrollIntoView({ behavior: 'smooth' })} className="h-14 px-7 rounded-[5px] bg-transparent border border-[#567357] text-[#567357] font-bold text-lg">了解更多</button></div>
        <div className="mt-10 grid grid-cols-2 md:grid-cols-4 gap-3 max-w-3xl mx-auto">{['标准发音示范', '意群分段训练', '薄弱句子复练', 'AI 情景表达'].map(label => <div key={label} className="bg-[#fffdfc] border border-[#e5d8d4] rounded-[5px] h-14 flex items-center justify-center gap-2 text-sm md:text-base"><Check size={17} className="text-[#E58889]" />{label}</div>)}</div>
      </div>
    </section>
    <section id="features" className="relative z-10 bg-[#fffdfc] border-y border-[#eadeda] px-5 py-20 md:py-28">
      <div className="max-w-6xl mx-auto"><div className="text-center"><span className="inline-block px-4 py-2 rounded-[5px] bg-[#f4dddd] text-[#98585a] text-sm font-bold">开口前的内心小剧场</span><h2 className="mt-5 text-3xl md:text-5xl font-bold text-[#334a38]">英语都到嘴边了，怎么又咽回去了？</h2><p className="mt-4 text-[#69796d]">别担心，不是你一个人卡在这里。我们专治这些“开口困难户”。</p></div>
        <div className="grid md:grid-cols-3 gap-5 mt-12">
          <article className="border border-[#eadeda] bg-[#F9F0ED] rounded-[7px] p-7"><span className="w-12 h-12 rounded-[6px] bg-[#E58889] text-white grid place-items-center"><Mic size={21} /></span><h3 className="mt-6 text-xl font-bold">脑子会说，嘴巴临时请假</h3><p className="mt-3 text-[#68786c] leading-7">单词认识一大堆，一到开口只剩“嗯…那个…you know”。不用憋大招，先把一句话说顺。</p></article>
          <article className="border border-[#eadeda] bg-[#F9F0ED] rounded-[7px] p-7"><span className="w-12 h-12 rounded-[6px] bg-[#E58889] text-white grid place-items-center"><Volume2 size={21} /></span><h3 className="mt-6 text-xl font-bold">跟着视频学，进度条比你还忙</h3><p className="mt-3 text-[#68786c] leading-7">倒退、暂停、再倒退，句子还没学会，鼠标先练出了肌肉。这里一句一播，省手也省心。</p></article>
          <article className="border border-[#eadeda] bg-[#F9F0ED] rounded-[7px] p-7"><span className="w-12 h-12 rounded-[6px] bg-[#E58889] text-white grid place-items-center"><Sparkles size={21} /></span><h3 className="mt-6 text-xl font-bold">整句太长，舌头半路迷路</h3><p className="mt-3 text-[#68786c] leading-7">长句不用一口吞。拆成几个自然意群，逐段听、逐段说，最后再把整句接起来。</p></article>
        </div>
      </div>
    </section>
    <section className="relative z-10 bg-[#F9F0ED] px-5 py-20 md:py-28">
      <div className="max-w-6xl mx-auto"><div className="text-center"><span className="inline-block px-4 py-2 rounded-[5px] bg-[#e5eee2] text-[#567357] text-sm font-bold">省事三件套</span><h2 className="mt-5 text-3xl md:text-5xl font-bold text-[#334a38]">不绕路，打开就能练</h2><p className="mt-4 text-[#69796d]">没有复杂菜单，没有学习仪式感表演，只有马上用得上的开口训练。</p></div>
        <div className="grid md:grid-cols-3 gap-5 mt-12">
          <article className="bg-[#e8efe5] border border-[#cfddcc] rounded-[7px] p-7"><span className="w-12 h-12 rounded-[6px] bg-white text-[#567357] grid place-items-center"><Play size={21} fill="currentColor" /></span><h3 className="mt-6 text-xl font-bold">先听标准句，再放心开口</h3><p className="mt-3 text-[#5d7061] leading-7">每句都有标准读音，支持慢速和循环。舌头还没热身？先听两遍，不催你。</p></article>
          <article className="bg-[#e8efe5] border border-[#cfddcc] rounded-[7px] p-7"><span className="w-12 h-12 rounded-[6px] bg-white text-[#567357] grid place-items-center"><Repeat2 size={21} /></span><h3 className="mt-6 text-xl font-bold">一句没说顺，就只练这一句</h3><p className="mt-3 text-[#5d7061] leading-7">不用拖着整段重来。哪里卡住点哪里，把最费劲的句子练到不费劲。</p></article>
          <article className="bg-[#e8efe5] border border-[#cfddcc] rounded-[7px] p-7"><span className="w-12 h-12 rounded-[6px] bg-white text-[#567357] grid place-items-center"><Sparkles size={21} /></span><h3 className="mt-6 text-xl font-bold">练完自评，薄弱句自动回来</h3><p className="mt-3 text-[#5d7061] leading-7">从清晰度、节奏和自然度判断这一遍。没说顺的句子按计划再次出现。</p></article>
        </div>
        <div className="text-center mt-12"><button onClick={onEmergency} className="h-14 px-8 bg-[#567357] text-white rounded-[5px] font-bold text-lg inline-flex items-center gap-3"><Mic size={19} />免费开口试一轮</button><p className="text-xs text-[#74837d] mt-3">不用登录，30 分钟够你和“开不了口”聊聊了</p></div>
      </div>
    </section>
    {loginOpen && <LoginModal onClose={closeLogin} onLogin={onLoginSubmit} onEmergency={onEmergency} />}
  </main>
}

function LoginModal({ onClose, onLogin, onEmergency }: { onClose: () => void; onLogin: (email: string) => void; onEmergency: () => void }) {
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [submitting, setSubmitting] = useState(false)
  async function submit(event: React.FormEvent) {
    event.preventDefault(); setError(''); setSuccess('')
    if (authMode === 'register' && password !== confirmPassword) { setError('两次输入的密码不一致'); return }
    setSubmitting(true)
    try {
      const response = await fetch(`/api/auth/${authMode}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, email, password }) })
      const data = await response.json()
      if (!response.ok) { setError(data.error || '操作失败，请稍后再试'); return }
      if (authMode === 'register') {
        setAuthMode('login'); setName(''); setPassword(''); setConfirmPassword('')
        setSuccess('注册成功，请使用刚才的邮箱和密码登录。')
      } else onLogin(data.user.name)
    } catch { setError('暂时无法连接服务器，请确认 MySQL 已启动') }
    finally { setSubmitting(false) }
  }
  return <div className="fixed inset-0 z-50 bg-[#17352e]/35 backdrop-blur-sm grid place-items-center p-4" onMouseDown={event => { if (event.target === event.currentTarget) onClose() }}>
    <div role="dialog" aria-modal="true" aria-label="登录或注册每日英练" className="glass w-full max-w-[460px] max-h-[94vh] overflow-y-auto rounded-[8px] p-6 md:p-8 relative">
      <button title="关闭" onClick={onClose} className="absolute right-4 top-4 w-9 h-9 soft rounded-full grid place-items-center"><X size={18} /></button>
      <span className="w-12 h-12 bg-[#567357] text-white grid place-items-center rounded-full"><Leaf size={22} /></span>
      <h2 className="text-2xl font-bold mt-5">{authMode === 'login' ? '登录每日英练' : '注册每日英练'}</h2><p className="text-sm text-[#637a72] mt-2">{authMode === 'login' ? '回来继续你的跟读和复练计划。' : '创建账号，长期保存口语训练进度。'}</p>
      <div className="mt-5 soft p-1 rounded-[6px] grid grid-cols-2"><button onClick={() => { setAuthMode('login'); setError(''); setSuccess('') }} className={`h-9 rounded-[4px] text-sm font-bold ${authMode === 'login' ? 'bg-white shadow-sm text-[#567357]' : 'text-[#71827c]'}`}>登录</button><button onClick={() => { setAuthMode('register'); setError(''); setSuccess('') }} className={`h-9 rounded-[4px] text-sm font-bold ${authMode === 'register' ? 'bg-white shadow-sm text-[#567357]' : 'text-[#71827c]'}`}>注册</button></div>
      <form onSubmit={submit} className="mt-5 space-y-4">
        {authMode === 'register' && <label className="block"><span className="text-sm font-bold">昵称</span><input required value={name} onChange={event => setName(event.target.value)} placeholder="怎么称呼你" className="mt-2 w-full h-11 rounded-[6px] bg-white border border-[#e5d8d4] px-3 outline-none focus:ring-2 focus:ring-[#E58889]" /></label>}
        <label className="block"><span className="text-sm font-bold">邮箱</span><input type="email" required value={email} onChange={event => setEmail(event.target.value)} placeholder="name@example.com" className="mt-2 w-full h-11 rounded-[6px] bg-white border border-[#e5d8d4] px-3 outline-none focus:ring-2 focus:ring-[#E58889]" /></label>
        <label className="block"><span className="text-sm font-bold">密码</span><input type="password" required minLength={6} value={password} onChange={event => setPassword(event.target.value)} placeholder="至少 6 位" className="mt-2 w-full h-11 rounded-[6px] bg-white border border-[#e5d8d4] px-3 outline-none focus:ring-2 focus:ring-[#E58889]" /></label>
        {authMode === 'register' && <label className="block"><span className="text-sm font-bold">确认密码</span><input type="password" required minLength={6} value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} placeholder="再输入一次密码" className="mt-2 w-full h-11 rounded-[6px] bg-white border border-[#e5d8d4] px-3 outline-none focus:ring-2 focus:ring-[#E58889]" /></label>}
        {success && <p role="status" className="text-sm text-[#466548] bg-[#e8f1e6] border border-[#cbdcc8] rounded-[5px] p-3">{success}</p>}
        {error && <p role="alert" className="text-sm text-[#a43e47] bg-[#fae5e5] border border-[#efc5c6] rounded-[5px] p-3">{error}</p>}
        <button disabled={submitting} type="submit" className="w-full h-11 bg-[#567357] text-white rounded-[6px] font-bold disabled:opacity-50">{submitting ? '请稍候…' : authMode === 'login' ? '登录' : '创建账号'}</button>
      </form>
      <div className="my-5 flex items-center gap-3 text-xs text-[#75867f]"><span className="h-px bg-white flex-1" />暂时不想登录<span className="h-px bg-white flex-1" /></div>
      <button onClick={onEmergency} className="w-full min-h-16 p-3 rounded-[7px] bg-[#fff0f4] border border-[#ffc8d7] text-left flex items-center gap-3"><span className="w-10 h-10 rounded-full bg-[#ed4d7c] text-white grid place-items-center shrink-0"><Mic size={19} /></span><span><strong className="block text-[#a9254c]">30 分钟口语训练</strong><span className="text-xs text-[#7a5d66]">无需登录，立即开始意群开口练习</span></span><ChevronRight className="ml-auto text-[#c8325e]" size={18} /></button>
    </div>
  </div>
}

function SpeakingResult({ sentence, record, onRate }: { sentence: string; record?: RecordItem; onRate: (rating: Rating) => void }) {
  return <div className="mt-5 rounded-[7px] bg-[#fff8f6] border border-[#e8cfca] p-5"><div className="flex items-center gap-2"><Sparkles size={18} className="text-[#E58889]" /><h3 className="font-bold">开口完成，给自己一个真实反馈</h3></div><p className="mt-3 text-[#405943] leading-7">{sentence}</p><div className="mt-4 grid sm:grid-cols-3 gap-3 text-sm"><div className="bg-white border border-[#eadeda] rounded-[5px] p-3"><strong>清晰度</strong><p className="text-xs text-[#71827c] mt-1">词尾辅音有没有读完整？</p></div><div className="bg-white border border-[#eadeda] rounded-[5px] p-3"><strong>节奏感</strong><p className="text-xs text-[#71827c] mt-1">意群之间停顿，不要逐词蹦。</p></div><div className="bg-white border border-[#eadeda] rounded-[5px] p-3"><strong>自然度</strong><p className="text-xs text-[#71827c] mt-1">第二遍尝试少看文字说出来。</p></div></div><div className="mt-4 pt-4 border-t border-[#ead9d3] flex flex-wrap items-center gap-2"><span className="text-sm mr-1">这一遍感觉：</span>{([['需要重练', 1], ['基本流利', 2], ['表达自然', 3]] as const).map(([label, value]) => <button key={value} onClick={() => onRate(value)} className={`px-4 py-2 text-sm rounded-[5px] border ${record?.rating === value ? 'bg-[#567357] text-white border-[#567357]' : 'bg-white border-[#e5d8d4]'}`}>{label}</button>)}{record && <span className="text-xs text-[#65776f] ml-auto">口语掌握度 {record.score}% · {displayDate(record.due)} 再练</span>}</div></div>
}

function Review({ materials, records, setRecords, onPractice }: { materials: MaterialItem[]; records: Record<string, RecordItem>; setRecords: (value: Record<string, RecordItem>) => void; onPractice: (material: number, sentence: number) => void }) {
  const items = Object.entries(records).filter(([, item]) => item.rating < 3).sort((a, b) => a[1].due.localeCompare(b[1].due))
  return <div><p className="text-xs font-bold text-[#e33e70]">REVIEW PLAN</p><h1 className="text-3xl font-bold mt-1">错句复习队列</h1><p className="text-[#627b73] mt-2">系统会根据理解程度安排下一次训练。</p><div className="mt-7">{!items.length ? <Empty /> : <div className="space-y-3">{items.map(([key, item]) => { const [mi, si] = key.split('-').map(Number); const sentence = materials[mi].sentences[si]; const due = item.due <= new Date().toISOString().slice(0, 10); return <div key={key} className="bg-white/60 rounded-[7px] p-5 flex flex-wrap md:flex-nowrap justify-between gap-4"><div><div className="flex gap-2 items-center"><span className={`text-xs px-2 py-1 rounded-full ${due ? 'bg-[#ed4d7c] text-white' : 'bg-[#e8eee8]'}`}>{due ? '今日待练' : `${displayDate(item.due)} 再练`}</span><span className="text-xs text-[#687b74]">掌握度 {item.score}% · 已练 {item.attempts} 次</span></div><p className="font-semibold mt-3">{sentence.text}</p><p className="text-sm text-[#657a74] mt-1">{sentence.translation}</p></div><button onClick={() => onPractice(mi, si)} className="h-10 px-4 bg-[#173d34] text-white rounded-[6px] flex gap-2 items-center shrink-0"><Play size={16} />再次训练</button></div> })}</div>}</div><button onClick={() => { localStorage.removeItem('daily-english-progress'); setRecords({}) }} className="mt-6 text-xs text-[#71827c] underline">清空复习记录</button></div>
}
function Words({ words, setWords }: { words: Word[]; setWords: (value: Word[]) => void }) {
  const [round, setRound] = useState<1 | 2>(1)
  const [index, setIndex] = useState(0)
  const [revealed, setRevealed] = useState(false)
  const [spelling, setSpelling] = useState('')
  const [feedback, setFeedback] = useState('')
  const [spellingCorrect, setSpellingCorrect] = useState(false)
  const queue = round === 1 ? words.filter(word => word.stage === 0) : words.filter(word => word.stage === 1)
  const current = queue[index % Math.max(queue.length, 1)]
  const learned = words.filter(word => word.stage === 2).length
  function nextCard() { setIndex(value => queue.length ? (value + 1) % queue.length : 0); setRevealed(false); setSpelling(''); setFeedback(''); setSpellingCorrect(false) }
  function passRoundOne() { if (!current) return; setWords(words.map(word => word.term === current.term ? { ...word, stage: 1 } : word)); setIndex(0); setRevealed(false) }
  function checkSpelling() { if (!current) return; if (spelling.trim().toLowerCase() === current.term.toLowerCase()) { setSpellingCorrect(true); setFeedback('拼写正确！你已经稳稳记住这个词了。') } else { setSpellingCorrect(false); setFeedback(`再想想：首字母是 ${current.term[0].toUpperCase()}，共 ${current.term.length} 个字母。`) } }
  function finishSpelling() { if (!current) return; setWords(words.map(word => word.term === current.term ? { ...word, stage: 2 } : word)); setIndex(0); setSpelling(''); setFeedback(''); setSpellingCorrect(false) }
  return <div><div className="flex flex-wrap justify-between gap-4"><div><p className="text-xs font-bold text-[#E58889]">TWO-ROUND REVIEW</p><h1 className="text-3xl font-bold mt-1">两轮单词复习</h1><p className="text-[#627b73] mt-2">先认词义，再回想拼写。两轮通过才算真正掌握。</p></div><div className="flex gap-4 text-center"><div><strong className="text-xl text-[#567357]">{words.filter(word => word.stage === 0).length}</strong><p className="text-xs text-[#74837d]">待认词义</p></div><div><strong className="text-xl text-[#E58889]">{words.filter(word => word.stage === 1).length}</strong><p className="text-xs text-[#74837d]">待拼写</p></div><div><strong className="text-xl text-[#567357]">{learned}</strong><p className="text-xs text-[#74837d]">已掌握</p></div></div></div>
    <div className="mt-7 soft p-1 rounded-[6px] grid grid-cols-2 max-w-md"><button onClick={() => { setRound(1); setIndex(0); setRevealed(false); setSpellingCorrect(false) }} className={`h-10 rounded-[4px] font-bold ${round === 1 ? 'bg-white text-[#567357] shadow-sm' : 'text-[#74837d]'}`}>第一轮 · 认词义</button><button onClick={() => { setRound(2); setIndex(0); setFeedback(''); setSpellingCorrect(false) }} className={`h-10 rounded-[4px] font-bold ${round === 2 ? 'bg-white text-[#567357] shadow-sm' : 'text-[#74837d]'}`}>第二轮 · 拼写</button></div>
    {!current ? <div className="mt-6 h-72 soft rounded-[7px] grid place-items-center text-center"><div><CircleCheck className="mx-auto text-[#567357]" size={36} /><h3 className="font-bold mt-4">这一轮已经清空</h3><p className="text-sm text-[#74837d] mt-2">{round === 1 ? '第一轮通过的单词已进入拼写复习。' : '当前单词都已完成两轮复习。'}</p></div></div> : <div className="mt-6 max-w-2xl bg-white border border-[#e5d8d4] rounded-[7px] p-6 md:p-8"><div className="flex justify-between"><span className="text-xs font-bold text-[#E58889]">{round === 1 ? '看到英文，回想意思' : '看到释义，拼出英文'}</span><button title="从单词本移除" onClick={() => { setWords(words.filter(word => word.term !== current.term)); setIndex(0) }} className="text-[#71857f] hover:text-[#E58889]">×</button></div>{round === 1 ? <><h2 className="text-4xl font-bold mt-8 text-center">{current.term}</h2><button onClick={() => setRevealed(true)} className="mx-auto mt-7 min-h-11 px-5 border border-[#567357] text-[#567357] rounded-[5px] block">{revealed ? current.meaning : '显示释义'}</button>{revealed && <><p className="mt-4 text-center font-bold text-[#E58889]">答得不错，这个词已经和你混熟了！</p><p className="mt-3 text-sm text-center text-[#62776f]">“{current.example}”</p><div className="mt-6 flex justify-center"><button onClick={passRoundOne} className="h-10 px-6 bg-[#567357] text-white rounded-[5px]">记住了，下一个</button></div></>}</> : <><p className="mt-8 text-center text-xl font-bold text-[#567357]">{current.meaning}</p><p className="mt-3 text-sm text-center text-[#74837d]">例句提示：{maskWord(current.example, current.term)}</p><input value={spelling} disabled={spellingCorrect} onChange={event => setSpelling(event.target.value)} onKeyDown={event => { if (event.key === 'Enter') checkSpelling() }} placeholder="输入英文单词" autoComplete="off" className="mt-7 w-full h-12 border border-[#e5d8d4] rounded-[6px] px-4 text-center text-lg outline-none focus:ring-2 focus:ring-[#E58889] disabled:bg-[#f3f7f1]" />{spellingCorrect ? <div className="mt-5 rounded-[6px] bg-[#e8f1e6] border border-[#cbdcc8] p-4"><p className="font-bold text-[#567357] text-center">{feedback}</p><p className="mt-3 text-center text-[#405943]">{current.example}</p><button onClick={finishSpelling} className="mt-4 mx-auto h-10 px-6 bg-[#567357] text-white rounded-[5px] block">看清楚了，下一个</button></div> : <><div className="mt-4 flex justify-center gap-3"><button onClick={nextCard} className="h-10 px-5 soft rounded-[5px]">暂时跳过</button><button onClick={checkSpelling} disabled={!spelling.trim()} className="h-10 px-5 bg-[#567357] text-white rounded-[5px] disabled:opacity-40">检查拼写</button></div>{feedback && <p className="text-sm text-center mt-4 text-[#a34d50]">{feedback}</p>}</>}</>}</div>}
  </div>
}
function Empty() { return <div className="h-72 grid place-items-center text-center soft rounded-[7px]"><div><div className="mx-auto w-14 h-14 rounded-full bg-white grid place-items-center text-[#567357]"><CircleCheck /></div><h3 className="font-bold mt-4">今天没有需要复练的句子</h3><p className="text-sm text-[#687e77] mt-2">完成跟读并选择“需要重练”或“基本清楚”，系统会自动安排复练。</p></div></div> }
