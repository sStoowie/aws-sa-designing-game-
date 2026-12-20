import type { CaseSpec,DesignEdge,DesignNode,FeedbackItem,Mode,ScoreResult,Severity } from '../types'
import { modeConfig,modeRank } from '../data/modes'
import { checkCidrs } from './cidr'
const sev=(points:number):Severity=>points>=1?'Critical':points>=.5?'Major':'Minor'
const fb=(severity:Severity,title:string,why:string,fix:string,delta:number):FeedbackItem=>({severity,title,why,fix,delta})
const get=(obj:Record<string,unknown>,path:string)=>path.split('.').reduce<unknown>((a,k)=>a&&typeof a==='object'?(a as Record<string,unknown>)[k]:undefined,obj)
export function scoreDesign(spec:CaseSpec,mode:Mode,nodes:DesignNode[],edges:DesignEdge[],options:{hints?:number;secondsLeft?:number;assumptions?:string[]}={}):ScoreResult{
 const cfg=modeConfig[mode], ids=nodes.map(n=>n.data.serviceId), unique=new Set(ids), feedback:FeedbackItem[]=[];let earned=0,possible=0,penalties=0
 const has=(id:string)=>unique.has(id)
 for(const r of spec.rules.requiredServices){if(r.minDifficulty&&modeRank[mode]<modeRank[r.minDifficulty])continue;possible+=r.points;if(has(r.service))earned+=r.points;else feedback.push(fb(sev(r.points),`ขาด ${r.service}`,r.reason,`เพิ่ม ${r.service} แล้วเชื่อมกับ flow หลัก`,-r.points))}
 for(const r of spec.rules.anyOf){possible+=r.points;if(r.services.some(has))earned+=r.points;else feedback.push(fb(sev(r.points),`ต้องเลือก ${r.services.join(' หรือ ')}`,r.reason,`เพิ่มอย่างน้อยหนึ่งตัว: ${r.services.join(', ')}`,-r.points))}
 const connected=(from:string,to:string,via:string[]=[]):boolean=>edges.some(e=>{const a=nodes.find(n=>n.id===e.source)?.data.serviceId,b=nodes.find(n=>n.id===e.target)?.data.serviceId;if(a===from&&b===to)return true;if(via.includes(a||'')&&b===to)return true;return a===from&&via.includes(b||'')&&!has(to)})
 for(const r of spec.rules.requiredEdges){possible+=r.points;if(connected(r.from,r.to,r.allowVia))earned+=r.points;else feedback.push(fb('Major',`flow ขาด ${r.from} → ${r.to}`,r.reason,`ลากเส้นตามทิศจาก ${r.from} ไป ${r.to}`,-r.points))}
 for(const r of spec.rules.forbidden)if(has(r.service)){penalties+=r.penalty*cfg.penaltyMultiplier;feedback.push(fb('Critical',`${r.service} ไม่เหมาะกับโจทย์`,r.reason,`เอา ${r.service} ออกแล้วใช้บริการที่ตรง pain point`,-r.penalty))}
 for(const id of unique)if(!spec.rules.justified.includes(id)&&!['cloud','region','vpc','az','publicSubnet','privateSubnet','asg','sg','onprem','igw','nat','vgw','internet','admin','mobile','users'].includes(id)){penalties+=.3*cfg.penaltyMultiplier;feedback.push(fb('Minor',`${id} ไม่ผูกกับ pain point`,'เพิ่ม cost และความซับซ้อนโดยไม่มีเหตุผลจากโจทย์',`เอา ${id} ออก หรืออธิบายใน trade-off`,-.3))}
 if(modeRank[mode]>=modeRank.medium){for(const id of spec.rules.mustHaves){possible+=.25;if(has(id))earned+=.25;else feedback.push(fb('Minor',`ขาด ${id} ซึ่งเป็น operational baseline`,'ระบบจริงต้องมี security, audit, monitoring และ backup',`เพิ่ม ${id} และบอกหน้าที่`,-.25))}}
 if(cfg.properties){for(const r of spec.rules.propertyRules){possible+=r.points;const targets=nodes.filter(n=>n.data.serviceId===r.service);const ok=targets.some(n=>{const actual=get(n.data.properties,r.key);return typeof r.value==='string'&&r.value.includes(',')?r.value.split(',').every(v=>String(actual??'').includes(v)):actual===r.value});if(ok)earned+=r.points;else feedback.push(fb('Major',`ตั้งค่า ${r.service}.${r.key} ยังไม่ตรง`,r.reason,`เลือกค่า ${String(r.value)}`,-r.points))}}
 if(cfg.placement){const parentService=(n:DesignNode,id:string)=>{let p=n.parentId;while(p){const x=nodes.find(a=>a.id===p);if(!x)break;if(x.data.serviceId===id)return true;p=x.parentId}return false};const workload=nodes.filter(n=>['ec2','ecs','rds','aurora'].includes(n.data.serviceId));for(const n of workload)if(!parentService(n,'privateSubnet')){penalties+=.4*cfg.penaltyMultiplier;feedback.push(fb('Major',`${n.data.label} ไม่อยู่ใน Private subnet`,'compute และ DB ไม่ควรรับ Internet โดยตรง',`ย้าย ${n.data.label} เข้า Private subnet`,-.4))}
  const azs=new Set(workload.filter(n=>['ec2','ecs'].includes(n.data.serviceId)).map(n=>{let p=n.parentId;while(p){const x=nodes.find(a=>a.id===p);if(x?.data.serviceId==='az')return x.id;p=x?.parentId}return ''}).filter(Boolean));if(workload.some(n=>['ec2','ecs'].includes(n.data.serviceId))&&azs.size<2){penalties+=.6*cfg.penaltyMultiplier;feedback.push(fb('Major','compute ยังไม่กระจายอย่างน้อย 2 AZ','ถ้า AZ เดียวมีปัญหา เว็บจะล่มทั้งหมด','วาง compute ใน Private subnet ของ AZ a และ AZ b',-.6))}
  for(const issue of checkCidrs(nodes,spec.onPremCidr)){penalties+=.2*cfg.penaltyMultiplier;feedback.push(fb('Minor','CIDR มีปัญหา',issue.message,'ปรับช่วง CIDR ไม่ให้ทับกันและให้อยู่ใน VPC',-.2))}}
 const hintPenalty=(options.hints??0)*cfg.hintCost; penalties+=hintPenalty
 if(hintPenalty)feedback.push(fb('Minor',`ใช้ Hint ${(options.hints??0)} ครั้ง`,`โหมด ${mode} หัก ${cfg.hintCost} คะแนนต่อ Hint`,'ลองอ่าน pain point และวาด request flow ก่อนเปิด Hint',-hintPenalty))
 if(mode==='hard'&&(options.secondsLeft??0)>300){earned+=.2;possible+=.2}
 const raw=possible?earned/possible*10:0;const score=Math.max(0,Math.min(10,Math.round((raw-penalties)*10)/10));const order={Critical:0,Major:1,Minor:2};feedback.sort((a,b)=>order[a.severity]-order[b.severity])
 return {score,passed:score>=7,badge:score>=9?'ระดับ SA ตัวจริง':undefined,feedback,earned,possible}
}
export {checkCidrs,parseCidr} from './cidr'
