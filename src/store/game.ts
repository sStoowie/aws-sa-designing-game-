import { create } from 'zustand'
import { applyEdgeChanges,applyNodeChanges,type EdgeChange,type NodeChange } from '@xyflow/react'
import type { Attempt,DesignEdge,DesignNode,Mode,ScoreResult } from '../types'
import { lesson2Start } from '../data/layout'

type Page='home'|'game'|'history'
type Snap={nodes:DesignNode[];edges:DesignEdge[]}
type GameState={page:Page;mode:Mode;caseId?:string;lessonId?:string;nodes:DesignNode[];edges:DesignEdge[];selectedId?:string;assumptions:string;hints:number;score?:ScoreResult;showSolution:boolean;startedAt:number;history:Attempt[];completedLessons:string[];past:Snap[];future:Snap[];dark:boolean;twist?:string;
 setPage:(p:Page)=>void;startCase:(id:string,mode:Mode,nodes:DesignNode[])=>void;startLesson:(id:string)=>void;setNodes:(nodes:DesignNode[],save?:boolean)=>void;setEdges:(edges:DesignEdge[],save?:boolean)=>void;onNodesChange:(c:NodeChange<DesignNode>[])=>void;onEdgesChange:(c:EdgeChange<DesignEdge>[])=>void;commit:()=>void;undo:()=>void;redo:()=>void;setSelected:(id?:string)=>void;setAssumptions:(s:string)=>void;useHint:()=>void;setScore:(s?:ScoreResult)=>void;setShowSolution:(v:boolean)=>void;addAttempt:(a:Attempt)=>void;completeLesson:(id:string)=>void;toggleDark:()=>void;setTwist:(s:string)=>void;reset:()=>void}
const load=<T,>(k:string,fallback:T):T=>{try{return JSON.parse(localStorage.getItem(k)||'') as T}catch{return fallback}}
export const useGame=create<GameState>((set,get)=>({page:'home',mode:'tutorial',nodes:[],edges:[],assumptions:'',hints:0,showSolution:false,startedAt:Date.now(),history:load('sa-history',[]),completedLessons:load('sa-lessons',[]),past:[],future:[],dark:load('sa-dark',false),
 setPage:page=>set({page}),
 startCase:(caseId,mode,nodes)=>{const saved=load<{nodes:DesignNode[];edges:DesignEdge[];assumptions:string}|null>(`sa-save-${caseId}-${mode}`,null);const restored=mode==='easy'&&saved&&!saved.nodes.some(n=>n.data.serviceId==='vpc')?null:saved;set({page:'game',caseId,lessonId:undefined,mode,nodes:restored?.nodes??nodes,edges:restored?.edges??[],assumptions:restored?.assumptions??'',hints:0,score:undefined,showSolution:false,startedAt:Date.now(),past:[],future:[],twist:undefined})},
 startLesson:lessonId=>set({page:'game',lessonId,caseId:undefined,mode:'tutorial',nodes:lessonId==='lesson-2'?lesson2Start():[],edges:[],assumptions:'',hints:0,score:undefined,showSolution:false,startedAt:Date.now(),past:[],future:[]}),
 setNodes:(nodes,save=false)=>{if(save)get().commit();set({nodes})},setEdges:(edges,save=false)=>{if(save)get().commit();set({edges})},
 onNodesChange:c=>set({nodes:applyNodeChanges(c,get().nodes)}),onEdgesChange:c=>set({edges:applyEdgeChanges(c,get().edges)}),
 commit:()=>set(s=>({past:[...s.past.slice(-29),{nodes:s.nodes,edges:s.edges}],future:[]})),
 undo:()=>set(s=>{const x=s.past.at(-1);if(!x)return{};return{nodes:x.nodes,edges:x.edges,past:s.past.slice(0,-1),future:[{nodes:s.nodes,edges:s.edges},...s.future]}}),
 redo:()=>set(s=>{const x=s.future[0];if(!x)return{};return{nodes:x.nodes,edges:x.edges,future:s.future.slice(1),past:[...s.past,{nodes:s.nodes,edges:s.edges}]}}),
 setSelected:selectedId=>set({selectedId}),setAssumptions:assumptions=>set({assumptions}),useHint:()=>set(s=>({hints:s.hints+1})),setScore:score=>set({score}),setShowSolution:showSolution=>set({showSolution}),
 addAttempt:a=>set(s=>{const history=[a,...s.history];localStorage.setItem('sa-history',JSON.stringify(history));return{history}}),
 completeLesson:id=>set(s=>{const completedLessons=[...new Set([...s.completedLessons,id])];localStorage.setItem('sa-lessons',JSON.stringify(completedLessons));return{completedLessons}}),
 toggleDark:()=>set(s=>{localStorage.setItem('sa-dark',JSON.stringify(!s.dark));return{dark:!s.dark}}),setTwist:twist=>set({twist}),
 reset:()=>set({nodes:[],edges:[],assumptions:'',score:undefined,past:[],future:[],hints:0})
}))
