import { useMemo } from 'react'
import { Background,Controls,ReactFlow,ReactFlowProvider } from '@xyflow/react'
import { AlertTriangle,CheckCircle2,RotateCcw,XCircle } from 'lucide-react'
import type { CaseSpec,DesignEdge,DesignNode,ScoreResult } from '../types'
import { th } from '../i18n/th'
import { modelDiagram } from '../data/layout'
import { nodeTypes } from './Nodes'

export function Feedback({result,spec,nodes,edges,onRetry,onSolution,onHome}:{result:ScoreResult;spec:CaseSpec;nodes:DesignNode[];edges:DesignEdge[];onRetry:()=>void;onSolution:()=>void;onHome:()=>void}){
 return <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-8 backdrop-blur-sm"><div className="card max-h-full w-full max-w-4xl overflow-y-auto p-7"><div className="mb-4 text-xs font-bold uppercase tracking-widest text-slate-500">{th.feedback.title}</div><div className="flex items-start gap-6"><div className={`score-pop flex h-28 w-28 shrink-0 flex-col items-center justify-center rounded-full border-8 ${result.passed?'border-emerald-400 bg-emerald-50 text-emerald-700':'border-red-400 bg-red-50 text-red-700'}`}><strong className="text-4xl">{result.score}</strong><span className="text-xs">/ 10</span></div><div className="flex-1"><div className="flex items-center gap-2">{result.passed?<CheckCircle2 className="text-emerald-500"/>:<XCircle className="text-red-500"/>}<h2 className="text-2xl font-black">{result.badge||(result.passed?th.feedback.pass:th.feedback.fail)}</h2></div><p className="mt-2 text-sm text-slate-500">{spec.title}</p><div className="mt-4 flex gap-2"><button className="btn-secondary" onClick={onHome}>{th.feedback.back}</button><button className="btn-secondary" onClick={onRetry}><RotateCcw size={15}/>{th.feedback.retry}</button><button className="btn-primary" onClick={onSolution}>{th.feedback.solution}</button></div></div></div><div className="mt-7 space-y-3">{result.feedback.length===0&&<div className="rounded-xl bg-emerald-50 p-4 text-emerald-800">ดีไซน์ครอบคลุม requirement หลักครบแล้ว</div>}{result.feedback.map((f,i)=><div key={i} className={`rounded-xl border-l-4 p-4 ${f.severity==='Critical'?'border-red-500 bg-red-50 dark:bg-red-950/30':f.severity==='Major'?'border-orange-500 bg-orange-50 dark:bg-orange-950/30':'border-amber-400 bg-amber-50 dark:bg-amber-950/30'}`}><div className="mb-2 flex items-center gap-2"><AlertTriangle size={16}/><b>{f.severity}: {f.title}</b><span className="ml-auto text-xs font-bold text-red-500">{f.delta}</span></div><div className="grid grid-cols-2 gap-4 text-xs"><p><b>{th.feedback.why}:</b> {f.why}</p><p><b>{th.feedback.fix}:</b> {f.fix}</p></div></div>)}</div></div></div>
}

export function Solution({spec,playerNodes,playerEdges,onClose}:{spec:CaseSpec;playerNodes:DesignNode[];playerEdges:DesignEdge[];onClose:()=>void}){
 const model=useMemo(()=>modelDiagram(spec.modelServices,spec.modelEdges),[spec.id])
 const expected=new Set(spec.modelServices),actual=new Set(playerNodes.map(n=>n.data.serviceId))
 const pnodes=useMemo(()=>playerNodes.map(n=>!expected.has(n.data.serviceId)&&!['cloud','region','vpc','az','publicSubnet','privateSubnet','asg','sg'].includes(n.data.serviceId)?{...n,style:{...n.style,boxShadow:'0 0 0 5px #facc15'}}:n),[playerNodes,spec.id])
 const mnodes=useMemo(()=>model.nodes.map(n=>!actual.has(n.data.serviceId)?{...n,style:{...n.style,boxShadow:'0 0 0 5px #ef4444'}}:n),[model,playerNodes])
 return <div data-testid="solution-modal" className="fixed inset-0 z-[60] bg-slate-950/95 p-5 backdrop-blur-sm">
  <div className="mb-3 flex h-10 items-center text-white"><h2 className="truncate text-xl font-black">{th.feedback.solution}: {spec.title}</h2><div className="ml-auto flex shrink-0 items-center gap-4 text-xs"><span className="text-red-300">{th.feedback.missing}</span><span className="text-yellow-300">{th.feedback.extra}</span><button className="btn-secondary" onClick={onClose}>ปิด</button></div></div>
  <div className="grid h-[calc(100vh-76px)] min-h-0 grid-cols-2 gap-4">
   <ReactFlowProvider><Diagram title={th.feedback.player} nodes={pnodes} edges={playerEdges}/></ReactFlowProvider>
   <ReactFlowProvider><Diagram title={th.feedback.model} nodes={mnodes} edges={model.edges}/></ReactFlowProvider>
  </div>
 </div>
}

function Diagram({title,nodes,edges}:{title:string;nodes:DesignNode[];edges:DesignEdge[]}){
 return <div className="relative min-h-0 overflow-hidden rounded-2xl border border-white/20 bg-slate-50 shadow-2xl dark:bg-slate-950"><div className="absolute left-3 top-3 z-10 rounded-full bg-slate-900 px-3 py-1.5 text-xs font-bold text-white shadow">{title}</div><ReactFlow nodes={nodes} edges={edges} nodeTypes={nodeTypes} fitView fitViewOptions={{padding:.12,maxZoom:1.1}} nodesDraggable={false} nodesConnectable={false} elementsSelectable={false} proOptions={{hideAttribution:true}}><Background/><Controls showInteractive={false}/></ReactFlow></div>
}
