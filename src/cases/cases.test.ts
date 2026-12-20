import { describe,expect,it } from 'vitest'
import { cases } from './index'
import { groups,serviceById } from '../data/services'
import { modeConfig } from '../data/modes'

const known=new Set([...Object.keys(serviceById),...groups.map(g=>g.id)])

describe('case catalog',()=>{
 it('contains 17 unique real-world cases',()=>{
  expect(cases).toHaveLength(17)
  expect(new Set(cases.map(c=>c.id)).size).toBe(cases.length)
 })
 it('only references services available in the palette',()=>{
  for(const c of cases){
   const ids=[...c.rules.requiredServices.map(r=>r.service),...c.rules.anyOf.flatMap(r=>r.services),...c.rules.forbidden.map(r=>r.service),...c.rules.requiredEdges.flatMap(r=>[r.from,r.to,...(r.allowVia??[])]),...c.rules.propertyRules.map(r=>r.service),...c.rules.mustHaves,...c.modelServices,...c.modelEdges.flatMap(e=>[e[0],e[1]])]
   expect(ids.filter(id=>!known.has(id)),c.id).toEqual([])
  }
 })
 it('disables countdown timers in every mode',()=>{
  expect(Object.values(modeConfig).every(config=>config.timer===0)).toBe(true)
 })
})
