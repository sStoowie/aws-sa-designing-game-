import { cases } from '../cases'
import { th } from '../i18n/th'
import { useGame } from '../store/game'

export function History(){
 const history=useGame(s=>s.history)
 return <main className="mx-auto max-w-5xl p-8"><h1 className="mb-6 text-3xl font-black">{th.history.title}</h1>{!history.length?<div className="card p-12 text-center text-slate-500">{th.history.empty}</div>:<div className="card overflow-hidden"><table className="w-full text-left text-sm"><thead className="bg-slate-100 text-xs uppercase text-slate-500 dark:bg-slate-800"><tr>{[th.history.date,th.history.case,th.history.mode,th.feedback.score,th.history.best].map(x=><th className="p-4" key={x}>{x}</th>)}</tr></thead><tbody>{history.map(a=>{const best=Math.max(...history.filter(x=>x.caseId===a.caseId&&x.mode===a.mode).map(x=>x.score));return <tr key={a.id} className="border-t border-slate-100 dark:border-slate-700"><td className="p-4">{new Date(a.date).toLocaleString('th-TH')}</td><td className="p-4 font-semibold">{cases.find(c=>c.id===a.caseId)?.title}</td><td className="p-4">{th.modes[a.mode]}</td><td className="p-4"><b className={a.score>=7?'text-emerald-500':'text-red-500'}>{a.score}/10</b></td><td className="p-4">{a.score===best?'🏆 ':''}{best}</td></tr>})}</tbody></table></div>}</main>
}
