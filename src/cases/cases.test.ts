import { describe,expect,it } from 'vitest'
import { cases } from './index'
import { groups,serviceById } from '../data/services'
import { modeConfig } from '../data/modes'

const known=new Set([...Object.keys(serviceById),...groups.map(g=>g.id)])

describe('case catalog',()=>{
 it('contains 21 unique real-world cases split by complexity',()=>{
  expect(cases).toHaveLength(21)
  expect(new Set(cases.map(c=>c.id)).size).toBe(cases.length)
  expect(Object.fromEntries(['easy','medium','hard','extreme'].map(level=>[level,cases.filter(c=>c.difficulty===level).length]))).toEqual({easy:3,medium:6,hard:6,extreme:6})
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
