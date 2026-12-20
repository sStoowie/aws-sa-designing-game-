import {describe,expect,it} from 'vitest'
import {scoreDesign} from './index'
import {checkCidrs,parseCidr} from './cidr'
import type {CaseSpec,DesignEdge,DesignNode,Mode} from '../types'
const n=(id:string,serviceId:string,properties:Record<string,unknown>={},parentId?:string):DesignNode=>({id,type:'serviceNode',position:{x:0,y:0},parentId,data:{serviceId,label:serviceId,properties}})
const e=(from:string,to:string):DesignEdge=>({id:from+to,source:from,target:to})
const spec=(patch:Partial<CaseSpec['rules']>={}):CaseSpec=>({id:'x',tag:'x',title:'x',time:'1',persona:'x',profile:'x',pains:[],specs:[],unknowns:[],modelServices:[],modelEdges:[],hints:[],twist:[],rules:{requiredServices:[],anyOf:[],forbidden:[],requiredEdges:[],propertyRules:[],mustHaves:[],justified:['a','b','x','y','ec2','rds','privateSubnet','az'],...patch}})
describe('scoring rules',()=>{
 it('scores required services and reports a missing one',()=>{const s=spec({requiredServices:[{service:'a',points:1,reason:'need a'},{service:'b',points:1,reason:'need b'}]});const r=scoreDesign(s,'easy',[n('1','a')],[]);expect(r.score).toBe(5);expect(r.feedback[0].title).toContain('b')})
 it('enforces a minimum service count',()=>{const s=spec({requiredServices:[{service:'ec2',points:1,reason:'two AZs',minCount:2}]});expect(scoreDesign(s,'easy',[n('1','ec2')],[]).score).toBe(0);expect(scoreDesign(s,'easy',[n('1','ec2'),n('2','ec2')],[]).score).toBeGreaterThan(0)})
 it('counts anyOf once',()=>{const s=spec({anyOf:[{services:['a','b'],points:1,reason:'choice'}]});expect(scoreDesign(s,'easy',[n('1','b')],[]).score).toBe(10)})
 it('applies forbidden and unjustified penalties',()=>{const s=spec({requiredServices:[{service:'a',points:1,reason:'a'}],forbidden:[{service:'x',penalty:2,reason:'bad'}]});const r=scoreDesign(s,'hard',[n('1','a'),n('2','x'),n('3','mystery')],[]);expect(r.score).toBeLessThan(8);expect(r.feedback.some(x=>x.title.includes('pain point'))).toBe(true)})
 it('requires directed edges',()=>{const s=spec({requiredEdges:[{from:'a',to:'b',points:1,reason:'flow'}]});expect(scoreDesign(s,'easy',[n('1','a'),n('2','b')],[e('2','1')]).score).toBe(0);expect(scoreDesign(s,'easy',[n('1','a'),n('2','b')],[e('1','2')]).score).toBe(10)})
 it('checks only properties defined by the case',()=>{const s=spec({requiredServices:[{service:'rds',points:1,reason:'db'}],propertyRules:[{service:'rds',key:'multiAz',value:true,points:1,reason:'ha'}]});const nodes=[n('sub','privateSubnet'),n('1','rds',{multiAz:false},'sub')];expect(scoreDesign(s,'easy',nodes,[]).score).toBe(5);expect(scoreDesign(s,'hard',nodes,[]).score).toBe(5)})
 it('scores case must-haves consistently across levels',()=>{const s=spec({requiredServices:[{service:'a',points:1,reason:'a'}],mustHaves:['b']});expect(scoreDesign(s,'easy',[n('1','a')],[]).score).toBe(8);expect(scoreDesign(s,'medium',[n('1','a')],[]).score).toBe(8)})
 it('scores private placement and two AZs',()=>{const s=spec({requiredServices:[{service:'ec2',points:1,reason:'web'}]});const bad=[n('web','ec2')];const good=[n('az1','az'),n('az2','az'),n('sub1','privateSubnet',{},'az1'),n('sub2','privateSubnet',{},'az2'),n('w1','ec2',{},'sub1'),n('w2','ec2',{},'sub2')];expect(scoreDesign(s,'medium',bad,[]).score).toBeLessThan(scoreDesign(s,'medium',good,[]).score)})
 it('keeps hints free and case penalties consistent across levels',()=>{const s=spec({requiredServices:[{service:'a',points:1,reason:'a'}],forbidden:[{service:'x',penalty:1,reason:'bad'}]});const nodes=[n('1','a'),n('2','x')];expect(scoreDesign(s,'easy',nodes,[],{hints:1}).score).toBe(9);expect(scoreDesign(s,'hard',nodes,[],{hints:1}).score).toBe(9);expect(scoreDesign(s,'extreme',nodes,[],{hints:0}).score).toBe(9)})
})
describe('CIDR checks',()=>{
 it('validates network notation',()=>{expect(parseCidr('10.0.0.0/16')).not.toBeNull();expect(parseCidr('10.0.1.2/24')).toBeNull();expect(parseCidr('999.0.0.0/16')).toBeNull()})
 it('detects outside, overlap, and on-prem overlap',()=>{const nodes=[n('v','vpc'),n('s1','privateSubnet',{},'v'),n('s2','privateSubnet',{},'v')];nodes[0].data.cidr='192.168.0.0/16';nodes[1].data.cidr='10.0.1.0/24';nodes[2].data.cidr='10.0.1.0/24';const kinds=checkCidrs(nodes,'192.168.0.0/16').map(x=>x.type);expect(kinds).toContain('outside');expect(kinds).toContain('overlap');expect(kinds).toContain('onprem')})
})
