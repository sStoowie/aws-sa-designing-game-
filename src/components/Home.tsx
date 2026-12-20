import { useState } from 'react'
import type { LucideIcon } from 'lucide-react'
import {
  ArrowUpRight, CheckCircle2, Clock, Cloud, Database, Flame, Gauge,
  GraduationCap, Lock, Network, Play, School, Search, ShieldCheck, Sparkles, Sprout, Trophy,
} from 'lucide-react'
import { cases } from '../cases'
import { lessons } from '../data/lessons'
import { th } from '../i18n/th'
import { useGame } from '../store/game'
import type { Mode } from '../types'
import { skeleton, mediumStart } from '../data/layout'

const modes: Mode[] = ['tutorial', 'easy', 'medium', 'hard', 'extreme']
const modeTheme: Record<Mode, { icon: LucideIcon; color: string; iconBg: string; glow: string; shadow: string }> = {
  tutorial: { icon: GraduationCap, color: 'text-sky-600 dark:text-sky-300', iconBg: 'bg-sky-100 dark:bg-sky-950', glow: 'rgba(14,165,233,.14)', shadow: 'rgba(14,165,233,.18)' },
  easy: { icon: Sprout, color: 'text-emerald-600 dark:text-emerald-300', iconBg: 'bg-emerald-100 dark:bg-emerald-950', glow: 'rgba(16,185,129,.14)', shadow: 'rgba(16,185,129,.18)' },
  medium: { icon: Gauge, color: 'text-violet-600 dark:text-violet-300', iconBg: 'bg-violet-100 dark:bg-violet-950', glow: 'rgba(139,92,246,.14)', shadow: 'rgba(139,92,246,.18)' },
  hard: { icon: Flame, color: 'text-orange-600 dark:text-orange-300', iconBg: 'bg-orange-100 dark:bg-orange-950', glow: 'rgba(249,115,22,.15)', shadow: 'rgba(249,115,22,.2)' },
  extreme: { icon: Sparkles, color: 'text-rose-600 dark:text-rose-300', iconBg: 'bg-rose-100 dark:bg-rose-950', glow: 'rgba(244,63,94,.14)', shadow: 'rgba(244,63,94,.18)' },
}

export function Home() {
  const { mode, history, completedLessons, startCase, startLesson } = useGame()
  const setMode = (m: Mode) => useGame.setState({ mode: m })
  const easyLocked = false

  return <main className="relative mx-auto max-w-7xl px-8 pb-16 pt-8">
    <div className="pointer-events-none absolute -left-24 top-80 h-72 w-72 rounded-full bg-orange-300/10 blur-3xl"/>
    <div className="pointer-events-none absolute -right-28 top-[34rem] h-80 w-80 rounded-full bg-violet-400/10 blur-3xl"/>

    <section className="hero-grid mb-10 min-h-[310px] rounded-[32px] p-10 text-white">
      <div className="relative z-10 grid h-full grid-cols-[1.3fr_.7fr] items-center gap-10">
        <div>
          <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[.22em] text-orange-200 backdrop-blur">
            <Sparkles size={13}/> Architecture practice game
          </div>
          <h1 className="hero-glow gradient-text max-w-3xl text-5xl font-black leading-[1.12] tracking-[-.035em]">{th.appName}</h1>
          <p className="mt-4 max-w-xl text-[15px] leading-7 text-slate-300">{th.tagline}</p>
          <div className="mt-7 flex flex-wrap gap-2">
            {['React Flow canvas', `${cases.length} customer cases`, 'Thai beginner friendly'].map(item => <span key={item} className="rounded-full border border-white/10 bg-white/[.07] px-3 py-1.5 text-[10px] font-semibold text-slate-300 backdrop-blur">✓ {item}</span>)}
          </div>
        </div>
        <div className="relative mx-auto h-[220px] w-full max-w-[360px]">
          <div className="absolute left-1/2 top-1/2 h-36 w-36 -translate-x-1/2 -translate-y-1/2 rounded-full bg-orange-400/20 blur-3xl"/>
          <div className="absolute left-4 top-8 rounded-2xl border border-white/15 bg-white/10 p-3 shadow-2xl backdrop-blur-md">
            <Cloud className="text-orange-300" size={29}/><span className="mt-1 block text-[9px] font-bold">CloudFront</span>
          </div>
          <div className="absolute left-[42%] top-[38%] rounded-2xl border border-orange-300/30 bg-slate-950/55 p-4 shadow-2xl backdrop-blur-md">
            <Network className="text-sky-300" size={34}/><span className="mt-1 block text-[10px] font-bold">VPC</span>
          </div>
          <div className="absolute bottom-5 right-3 rounded-2xl border border-white/15 bg-white/10 p-3 shadow-2xl backdrop-blur-md">
            <Database className="text-violet-300" size={29}/><span className="mt-1 block text-[9px] font-bold">Amazon RDS</span>
          </div>
          <div className="absolute right-5 top-2 rounded-2xl border border-white/15 bg-white/10 p-3 shadow-2xl backdrop-blur-md">
            <ShieldCheck className="text-emerald-300" size={27}/><span className="mt-1 block text-[9px] font-bold">AWS WAF</span>
          </div>
          <svg className="absolute inset-0 h-full w-full opacity-50" viewBox="0 0 360 220" fill="none"><path d="M72 61C130 61 133 101 177 111M218 112C267 95 278 51 310 45M214 125C255 137 267 173 300 183" stroke="url(#line)" strokeWidth="1.5" strokeDasharray="5 5"/><defs><linearGradient id="line"><stop stopColor="#FFB84D"/><stop offset="1" stopColor="#8B5CF6"/></linearGradient></defs></svg>
        </div>
      </div>
    </section>

    <div className="mb-4 flex items-end justify-between">
      <div><div className="section-kicker">Choose your challenge</div><h2 className="text-2xl font-black tracking-tight">{th.home.chooseMode}</h2></div>
      <div className="text-xs text-slate-400">เลือกความยาก แล้วเริ่มวาด architecture ได้เลย</div>
    </div>
    <div className="mb-12 grid grid-cols-5 overflow-hidden rounded-[26px] border border-slate-200/80 bg-white/60 p-1.5 shadow-[0_14px_40px_rgba(15,23,42,.06)] backdrop-blur-xl dark:border-slate-700/70 dark:bg-slate-900/55">
      {modes.map(m => {
        const theme = modeTheme[m], Icon = theme.icon, locked = m === 'easy' && easyLocked, active = mode === m
        return <button key={m} onClick={() => setMode(m)} disabled={locked}
          style={{ '--mode-glow': theme.glow, '--mode-shadow': theme.shadow } as React.CSSProperties}
          className={`relative min-h-[104px] rounded-[20px] p-3.5 text-left transition duration-200 hover:bg-white/80 dark:hover:bg-slate-800/70 ${active ? 'bg-gradient-to-br from-orange-50 to-violet-50 shadow-sm ring-1 ring-orange-200 dark:from-orange-950/40 dark:to-violet-950/30 dark:ring-orange-800' : ''}`}>
          <div className="relative z-10 mb-4 flex items-center justify-between">
            <span className={`grid h-10 w-10 place-items-center rounded-xl ${theme.iconBg} ${theme.color}`}><Icon size={20}/></span>
            {active && <span className="rounded-full bg-orange-100 px-2 py-1 text-[9px] font-black uppercase tracking-wider text-orange-700 dark:bg-orange-950 dark:text-orange-300">Selected</span>}
            {locked && <Lock size={16} className="text-slate-400"/>}
          </div>
          <div className="relative z-10 mb-1.5 text-lg font-black">{th.modes[m]}</div>
          <p className="relative z-10 text-[11px] leading-5 text-slate-500 dark:text-slate-400">{locked ? th.home.locked : th.modeHelp[m]}</p>
        </button>
      })}
    </div>

    {mode === 'tutorial' ? <TutorialCards completedLessons={completedLessons} startLesson={startLesson}/> : <CaseCards mode={mode} history={history} startCase={startCase}/>} 
  </main>
}

function TutorialCards({ completedLessons, startLesson }: { completedLessons: string[]; startLesson: (id: string) => void }) {
  return <>
    <div className="mb-4 flex items-end justify-between">
      <div><div className="section-kicker">Learn by doing</div><h2 className="flex items-center gap-2 text-2xl font-black tracking-tight"><School className="text-orange-500"/>{th.home.lessons}</h2></div>
      <span className="text-xs text-slate-400">3 บท · เรียนทีละ step · ไม่มีการหักคะแนน</span>
    </div>
    <div className="relative grid grid-cols-3 overflow-hidden rounded-[28px] border-y border-slate-200/80 bg-white/35 backdrop-blur-sm dark:border-slate-700/70 dark:bg-slate-900/25">
      {lessons.map((lesson, index) => {
        const done = completedLessons.includes(lesson.id)
        return <button key={lesson.id} onClick={() => startLesson(lesson.id)} className="group relative border-r border-slate-200/70 text-left transition last:border-r-0 hover:bg-white/65 dark:border-slate-700/70 dark:hover:bg-slate-800/45">
          <div className={`h-1.5 bg-gradient-to-r ${index === 0 ? 'from-sky-400 via-cyan-400 to-emerald-400' : index === 1 ? 'from-violet-400 via-fuchsia-400 to-pink-400' : 'from-orange-400 via-amber-400 to-yellow-300'}`}/>
          <div className="p-5">
            <div className="mb-5 flex items-center justify-between">
              <span className="rounded-full border border-sky-200 bg-sky-50 px-2.5 py-1 text-[10px] font-bold text-sky-700 dark:border-sky-800 dark:bg-sky-950 dark:text-sky-300">บทที่ {index + 1} · {lesson.tag}</span>
              {done ? <span className="grid h-8 w-8 place-items-center rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950"><CheckCircle2 size={18}/></span> : <ArrowUpRight size={18} className="text-slate-300 transition group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-orange-500"/>}
            </div>
            <h3 className="mb-3 text-lg font-black leading-snug">{lesson.title}</h3>
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-400"><Clock size={14}/>{lesson.time} {th.home.minutes}</div>
          </div>
        </button>
      })}
    </div>
  </>
}

function CaseCards({ mode, history, startCase }: { mode: Mode; history: ReturnType<typeof useGame.getState>['history']; startCase: ReturnType<typeof useGame.getState>['startCase'] }) {
  const [query,setQuery]=useState('')
  const [category,setCategory]=useState('ทั้งหมด')
  const levelCases=cases.filter(item=>item.difficulty===mode)
  const categories=['ทั้งหมด',...new Set(levelCases.flatMap(item=>item.tag.split(' · ')))]
  const visible=levelCases.filter(item=>(!categories.includes(category)||category==='ทั้งหมด'||item.tag.includes(category))&&`${item.title} ${item.profile} ${item.tag}`.toLowerCase().includes(query.toLowerCase()))
  return <>
    <div className="mb-4 flex items-end justify-between">
      <div><div className="section-kicker">Real-world scenarios · {levelCases.length} cases</div><h2 className="text-2xl font-black tracking-tight">{th.home.cases}</h2></div>
      <span className="rounded-full border border-orange-200 bg-orange-50 px-3 py-1.5 text-[10px] font-bold text-orange-700 dark:border-orange-800 dark:bg-orange-950 dark:text-orange-300">โหมด {th.modes[mode]}</span>
    </div>
    <div className="mb-5 flex flex-wrap items-center gap-2 rounded-2xl border border-slate-200/70 bg-white/55 p-2.5 backdrop-blur dark:border-slate-700 dark:bg-slate-900/50">
      <label className="relative mr-1 w-64"><Search size={14} className="absolute left-3 top-2.5 text-slate-400"/><input className="input !py-2 pl-9" value={query} onChange={e=>setQuery(e.target.value)} placeholder="ค้นหาเคส เช่น Hybrid, DR…"/></label>
      {categories.map(cat=><button key={cat} onClick={()=>setCategory(cat)} className={`rounded-full px-3 py-1.5 text-[10px] font-bold transition ${category===cat?'bg-slate-900 text-white shadow dark:bg-white dark:text-slate-900':'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'}`}>{cat}</button>)}
    </div>
    <div className="grid grid-cols-2 gap-5">
      {visible.map((item, index) => {
        const scores = history.filter(h => h.caseId === item.id && h.mode === mode).map(h => h.score)
        const best = scores.length ? Math.max(...scores) : null
        return <button key={item.id} onClick={() => startCase(item.id, mode, item.modelLayout==='network'?(mode==='easy'?skeleton():mode==='medium'?mediumStart():[]):[])} className="card card-lift group relative overflow-hidden p-6 text-left hover:border-orange-300 dark:hover:border-orange-700">
          <div className={`absolute right-0 top-0 h-28 w-28 rounded-bl-[80px] opacity-[.08] ${index % 3 === 0 ? 'bg-orange-500' : index % 3 === 1 ? 'bg-violet-500' : 'bg-sky-500'}`}/>
          <div className="relative mb-4 flex items-center justify-between">
            <span className="rounded-full border border-orange-200 bg-orange-50 px-2.5 py-1 text-[10px] font-bold text-orange-700 dark:border-orange-800 dark:bg-orange-950 dark:text-orange-300">{item.tag}</span>
            <span className="flex items-center gap-1.5 text-xs font-medium text-slate-400"><Clock size={13}/>{item.time}</span>
          </div>
          <h3 className="relative text-xl font-black leading-snug tracking-tight">{item.title}</h3>
          <p className="relative mt-2 line-clamp-2 text-sm leading-6 text-slate-500 dark:text-slate-400">{item.profile}</p>
          <div className="relative mt-6 flex items-center justify-between border-t border-slate-200/70 pt-4 text-xs dark:border-slate-700/70">
            <span className="flex items-center gap-2"><Trophy size={15} className={best === null ? 'text-slate-300' : 'text-amber-500'}/>{th.home.best}: <b>{best === null ? th.home.never : `${best}/10`}</b></span>
            <span className="flex items-center gap-1.5 rounded-full bg-slate-900 px-3 py-1.5 font-bold text-white opacity-0 transition duration-200 group-hover:opacity-100 dark:bg-white dark:text-slate-900">{th.home.start}<Play size={12} fill="currentColor"/></span>
          </div>
        </button>
      })}
    </div>
    {!visible.length&&<div className="rounded-2xl border border-dashed border-slate-300 p-12 text-center text-sm text-slate-400">ไม่พบเคสที่ค้นหา</div>}
  </>
}
