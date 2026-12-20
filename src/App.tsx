import { useEffect } from 'react'
import { History as HistoryIcon, Home as HomeIcon, Moon, Sparkles, Sun } from 'lucide-react'
import { useGame } from './store/game'
import { th } from './i18n/th'
import { Home } from './components/Home'
import { History } from './components/History'
import { GameCanvas } from './components/GameCanvas'

export default function App() {
  const { page, setPage, dark, toggleDark } = useGame()
  useEffect(() => { document.documentElement.classList.toggle('dark', dark) }, [dark])

  return <div className="app-shell min-h-screen text-slate-900 dark:text-slate-100">
    <header className="app-header flex h-[57px] items-center px-5">
      <button className="group flex items-center gap-3" onClick={() => setPage('home')}>
        <span className="brand-mark text-[10px] font-black">AWS</span>
        <span className="text-left leading-tight">
          <span className="flex items-center gap-1.5 text-[15px] font-black tracking-tight">
            {th.appName}<Sparkles size={13} className="text-orange-500 transition group-hover:rotate-12" />
          </span>
          <span className="block text-[9px] font-semibold uppercase tracking-[.18em] text-slate-400">Architecture Playground</span>
        </span>
      </button>
      <nav className="ml-auto flex items-center gap-1.5">
        <button className={`btn-secondary ${page === 'home' ? '!border-orange-300 !bg-orange-50 text-orange-700 dark:!bg-orange-950/40 dark:text-orange-300' : ''}`} onClick={() => setPage('home')}>
          <HomeIcon size={15}/>{th.nav.home}
        </button>
        <button className={`btn-secondary ${page === 'history' ? '!border-violet-300 !bg-violet-50 text-violet-700 dark:!bg-violet-950/40 dark:text-violet-300' : ''}`} onClick={() => setPage('history')}>
          <HistoryIcon size={15}/>{th.nav.history}
        </button>
        <button className="btn-secondary !rounded-full !p-2.5" onClick={toggleDark} title={dark ? th.nav.light : th.nav.dark}>
          {dark ? <Sun size={16}/> : <Moon size={16}/>} 
        </button>
      </nav>
    </header>
    {page === 'home' ? <Home/> : page === 'history' ? <History/> : <GameCanvas/>}
  </div>
}
