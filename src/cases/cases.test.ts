import { describe,expect,it } from 'vitest'
import { caseById,cases } from './index'
import { groups,serviceById } from '../data/services'
import { modeConfig } from '../data/modes'
import { modelDiagram } from '../data/layout'

const known=new Set([...Object.keys(serviceById),...groups.map(g=>g.id)])
const serviceRef=(id:string)=>id.split('@')[0]

describe('case catalog',()=>{
 it('contains 21 unique real-world cases split by complexity',()=>{
  expect(cases).toHaveLength(21)
  expect(new Set(cases.map(c=>c.id)).size).toBe(cases.length)
  expect(Object.fromEntries(['easy','medium','hard','extreme'].map(level=>[level,cases.filter(c=>c.difficulty===level).length]))).toEqual({easy:3,medium:6,hard:6,extreme:6})
 })
 it('only references services available in the palette',()=>{
  for(const c of cases){
   const ids=[...c.rules.requiredServices.map(r=>r.service),...c.rules.anyOf.flatMap(r=>r.services),...c.rules.forbidden.map(r=>r.service),...c.rules.requiredEdges.flatMap(r=>[r.from,r.to,...(r.alternatives??[]).flatMap(a=>[a.from,a.to])]),...c.rules.propertyRules.map(r=>r.service),...c.rules.mustHaves,...c.modelServices,...c.modelEdges.flatMap(e=>[serviceRef(e[0]),serviceRef(e[1])])]
   expect(ids.filter(id=>!known.has(id)),c.id).toEqual([])
  }
 })
 it('keeps every model edge valid and every model service connected',()=>{
  for(const c of cases){
   const connected=new Set(c.modelEdges.flatMap(e=>[serviceRef(e[0]),serviceRef(e[1])]))
   expect([...new Set(c.modelServices)].filter(id=>!connected.has(id)),`${c.id} has floating model nodes`).toEqual([])
   expect(c.modelEdges.flatMap(e=>[serviceRef(e[0]),serviceRef(e[1])]).filter(id=>!known.has(id)),`${c.id} has missing endpoints`).toEqual([])
  }
 })
 it('shows at least one valid scored edge alternative in every model answer',()=>{
  for(const c of cases){const has=(from:string,to:string)=>c.modelEdges.some(e=>serviceRef(e[0])===from&&serviceRef(e[1])===to);const missing=c.rules.requiredEdges.filter(r=>!has(r.from,r.to)&&!(r.alternatives??[]).some(a=>has(a.from,a.to)));expect(missing.map(r=>`${r.from}>${r.to}`),c.id).toEqual([])}
 })
 it('uses association semantics for WAF and runtime-to-ECR direction for image pulls',()=>{
  for(const c of cases){for(const edge of c.modelEdges){if(serviceRef(edge[0])==='waf')expect(edge[3],`${c.id} WAF edge`).toBe('association');if(serviceRef(edge[1])==='ecr')expect(['ec2','ecs','eks']).toContain(serviceRef(edge[0]));expect(`${serviceRef(edge[0])}>${serviceRef(edge[1])}`).not.toBe('sqs>vpn');expect(`${serviceRef(edge[0])}>${serviceRef(edge[1])}`).not.toBe('sqs>stepFunctions')}}
 })
 it('assigns placement by case instead of forcing every EC2 private',()=>{
  expect(caseById['database-separation-basic'].placementProfile).toBe('public-ec2-private-db')
  expect(caseById['basic-web-db'].placementProfile).toBe('internet-alb-private-app')
  expect(caseById['static-site-basic'].placementProfile).toBe('none')
 })
 it('pins DR recovery targets to the recovery Region and ERP delivery to the queue worker',()=>{
  const dr=caseById['insurance-dr'],diagram=modelDiagram(dr.modelServices,dr.modelEdges,dr.modelLayout,dr.placementProfile),recoveryEdge=diagram.edges.find(e=>String(e.label).includes('recovery launch')),target=diagram.nodes.find(n=>n.id===recoveryEdge?.target);let parent=target?.parentId,recovery=false;while(parent){const node=diagram.nodes.find(n=>n.id===parent);if(String(node?.data.label).includes('Recovery Region'))recovery=true;parent=node?.parentId}expect(recovery).toBe(true)
  const erp=caseById['hybrid-web-erp'],erpDiagram=modelDiagram(erp.modelServices,erp.modelEdges,erp.modelLayout,erp.placementProfile),poll=erpDiagram.edges.find(e=>String(e.label).includes('poll / consume')),delivery=erpDiagram.edges.find(e=>String(e.label).includes('ERP API'));expect(poll?.source).toBe(delivery?.source)
 })
 it('disables countdown timers in every mode',()=>expect(Object.values(modeConfig).every(config=>config.timer===0)).toBe(true))
})
