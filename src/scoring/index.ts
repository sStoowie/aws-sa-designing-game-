import type { CaseSpec,DesignEdge,DesignNode,FeedbackItem,Mode,ScoreResult,Severity } from '../types'
import { modeConfig,modeRank } from '../data/modes'
import { checkCidrs } from './cidr'

const sev=(points:number):Severity=>points>=1?'Critical':points>=.5?'Major':'Minor'
const fb=(severity:Severity,title:string,why:string,fix:string,delta:number):FeedbackItem=>({severity,title,why,fix,delta})
const get=(obj:Record<string,unknown>,path:string)=>path.split('.').reduce<unknown>((a,k)=>a&&typeof a==='object'?(a as Record<string,unknown>)[k]:undefined,obj)

export function scoreDesign(spec:CaseSpec,mode:Mode,nodes:DesignNode[],edges:DesignEdge[],options:{hints?:number;secondsLeft?:number;assumptions?:string[]}={}):ScoreResult{
 const cfg=modeConfig[mode],ids=nodes.map(n=>n.data.serviceId),unique=new Set(ids),feedback:FeedbackItem[]=[];let earned=0,possible=0,penalties=0
 const has=(id:string)=>unique.has(id)
 for(const r of spec.rules.requiredServices){if(r.minDifficulty&&modeRank[mode]<modeRank[r.minDifficulty])continue;possible+=r.points;if(ids.filter(id=>id===r.service).length>=(r.minCount??1))earned+=r.points;else feedback.push(fb(sev(r.points),`ขาด ${r.service}${r.minCount&&r.minCount>1?` อย่างน้อย ${r.minCount} ตัว`:''}`,r.reason,`เพิ่ม ${r.service}${r.minCount&&r.minCount>1?` ให้ครบ ${r.minCount} ตัว`:''} แล้วเชื่อมกับ flow หลัก`,-r.points))}
 for(const r of spec.rules.anyOf){possible+=r.points;if(r.services.some(has))earned+=r.points;else feedback.push(fb(sev(r.points),`ต้องเลือก ${r.services.join(' หรือ ')}`,r.reason,`เพิ่มอย่างน้อยหนึ่งตัว: ${r.services.join(', ')}`,-r.points))}
 const connected=(from:string,to:string,relation?:string)=>edges.some(e=>nodes.find(n=>n.id===e.source)?.data.serviceId===from&&nodes.find(n=>n.id===e.target)?.data.serviceId===to&&(!relation||(e.data?.style??'request')===relation))
 for(const r of spec.rules.requiredEdges){possible+=r.points;const valid=connected(r.from,r.to,r.relation)||(r.alternatives??[]).some(a=>connected(a.from,a.to,r.relation));if(valid)earned+=r.points;else{const choices=[`${r.from} → ${r.to}`,...(r.alternatives??[]).map(a=>`${a.from} → ${a.to}`)];feedback.push(fb('Major',`flow ขาด ${choices.join(' หรือ ')}`,r.reason,`ลากเส้นตามทิศของ flow ที่เลือก`,-r.points))}}
 for(const r of spec.rules.forbidden)if(has(r.service)){penalties+=r.penalty*cfg.penaltyMultiplier;feedback.push(fb('Critical',`${r.service} ไม่เหมาะกับโจทย์`,r.reason,`เอา ${r.service} ออกแล้วใช้บริการที่ตรง pain point`,-r.penalty))}
 for(const id of unique)if(!spec.rules.justified.includes(id)&&!['cloud','region','vpc','az','publicSubnet','privateSubnet','asg','sg','onprem','igw','nat','vgw','internet','admin','mobile','users'].includes(id)){penalties+=.3*cfg.penaltyMultiplier;feedback.push(fb('Minor',`${id} ไม่ผูกกับ pain point`,'เพิ่ม cost และความซับซ้อนโดยไม่มีเหตุผลจากโจทย์',`เอา ${id} ออก หรืออธิบายใน trade-off`,-.3))}
 if(cfg.properties)for(const r of spec.rules.propertyRules){possible+=r.points;const targets=nodes.filter(n=>n.data.serviceId===r.service);const ok=targets.some(n=>{const actual=get(n.data.properties,r.key);return typeof r.value==='string'&&r.value.includes(',')?r.value.split(',').every(v=>String(actual??'').includes(v)):actual===r.value});if(ok)earned+=r.points;else feedback.push(fb('Major',`ตั้งค่า ${r.service}.${r.key} ยังไม่ตรง`,r.reason,`เลือกค่า ${String(r.value)}`,-r.points))}
 if(cfg.placement){penalties+=scorePlacement(spec,nodes,feedback,cfg.penaltyMultiplier);for(const issue of checkCidrs(nodes,spec.onPremCidr)){penalties+=.2*cfg.penaltyMultiplier;feedback.push(fb('Minor','CIDR มีปัญหา',issue.message,'ปรับช่วง CIDR ไม่ให้ทับกันและให้อยู่ใน VPC',-.2))}}
 const hintPenalty=(options.hints??0)*cfg.hintCost;penalties+=hintPenalty
 if(hintPenalty)feedback.push(fb('Minor',`ใช้ Hint ${(options.hints??0)} ครั้ง`,`โหมด ${mode} หัก ${cfg.hintCost} คะแนนต่อ Hint`,'ลองอ่าน pain point และวาด request flow ก่อนเปิด Hint',-hintPenalty))
 const raw=possible?earned/possible*10:0,score=Math.max(0,Math.min(10,Math.round((raw-penalties)*10)/10)),order={Critical:0,Major:1,Minor:2};feedback.sort((a,b)=>order[a.severity]-order[b.severity])
 return{score,passed:score>=7,badge:score>=9?'ระดับ SA ตัวจริง':undefined,feedback,earned,possible}
}

function scorePlacement(spec:CaseSpec,nodes:DesignNode[],feedback:FeedbackItem[],multiplier:number){
 const profile=spec.placementProfile??'none';if(profile==='none')return 0;let penalty=0
 const inGroup=(n:DesignNode,id:string)=>{let p=n.parentId;while(p){const parent=nodes.find(x=>x.id===p);if(!parent)break;if(parent.data.serviceId===id)return true;p=parent.parentId}return false}
 const requireTier=(services:string[],tier:'publicSubnet'|'privateSubnet',why:string)=>{for(const n of nodes.filter(x=>services.includes(x.data.serviceId))){if(!inGroup(n,tier)){penalty+=.5*multiplier;feedback.push(fb('Major',`${n.data.label} ต้องอยู่ใน ${tier==='publicSubnet'?'Public':'Private'} subnet`,why,`ย้าย ${n.data.label} ไป ${tier==='publicSubnet'?'Public':'Private'} subnet`,-.5))}}}
 if(profile==='public-ec2-private-db'){requireTier(['ec2'],'publicSubnet','EC2 รับ traffic จาก Internet โดยตรงในเคส single-server นี้');requireTier(['rds','aurora'],'privateSubnet','database ไม่ควรรับ Internet โดยตรง')}
 if(profile==='internet-alb-private-app'){requireTier(['alb','nlb','nat'],'publicSubnet','internet-facing entry และ NAT ต้องมี route ไป Internet Gateway');requireTier(['ec2','ecs','eks','fargate','rds','aurora','elasticache'],'privateSubnet','application และ database รับ traffic ผ่าน public entry ไม่รับ Internet ตรง')}
 if(profile==='private-workloads')requireTier(['ec2','ecs','eks','fargate','rds','aurora','elasticache','fsx','managedAd'],'privateSubnet','workload ภายในและข้อมูลสำคัญควรอยู่ private tier')
 if(profile==='public-ec2-private-db')for(const n of nodes.filter(n=>n.data.serviceId==='ec2'&&n.data.properties.assignPublicIp!==true)){penalty+=.4*multiplier;feedback.push(fb('Major',`${n.data.label} ต้องมี Public IP`,'เคสนี้ไม่มี public load balancer จึงต้องมี public IPv4/IPv6 เพื่อรับ traffic','เปิด Assign public IP และจำกัด Security Group เฉพาะ port ที่ใช้',-.4))}
 if(profile==='internet-alb-private-app'){
  for(const n of nodes.filter(n=>['ec2','ecs'].includes(n.data.serviceId)&&n.data.properties.assignPublicIp===true)){penalty+=.4*multiplier;feedback.push(fb('Major',`${n.data.label} ไม่ควรมี Public IP`,'application รับ traffic ผ่าน ALB จึงไม่ต้องเปิด IP สาธารณะ','ปิด Assign public IP',-.4))}
  for(const n of nodes.filter(n=>n.data.serviceId==='alb'&&n.data.properties.scheme==='internal')){penalty+=.4*multiplier;feedback.push(fb('Major','ALB ต้องเป็น internet-facing','โจทย์นี้ใช้ ALB เป็น public entry','ตั้ง Scheme เป็น internet-facing',-.4))}
 }
 for(const n of nodes.filter(n=>['rds','aurora'].includes(n.data.serviceId)&&n.data.properties.publiclyAccessible===true)){penalty+=.5*multiplier;feedback.push(fb('Major',`${n.data.label} ไม่ควร Publicly accessible`,'database รับ connection จาก application tier ภายใน VPC','ปิด Publicly accessible และจำกัด Security Group จาก app tier',-.5))}
 for(const igw of nodes.filter(n=>n.data.serviceId==='igw'))if(!inGroup(igw,'vpc')){penalty+=.4*multiplier;feedback.push(fb('Major','Internet Gateway ต้อง attach กับ VPC','IGW เป็น attachment ของ VPC ไม่ได้อยู่ใน subnet','วาง IGW ที่ขอบ VPC',-.4))}
 const compute=nodes.filter(n=>['ec2','ecs'].includes(n.data.serviceId)),requiredCount=spec.rules.requiredServices.find(r=>['ec2','ecs'].includes(r.service))?.minCount??1
 if(requiredCount>=2){const azs=new Set(compute.map(n=>{let p=n.parentId;while(p){const x=nodes.find(a=>a.id===p);if(x?.data.serviceId==='az')return x.id;p=x?.parentId}return''}).filter(Boolean));if(azs.size<2){penalty+=.8*multiplier;feedback.push(fb('Major','compute ต้องกระจายอย่างน้อย 2 AZ','เคสนี้ต้องทนต่อการเสียหนึ่ง AZ','วาง compute อย่างน้อยหนึ่งตัวในแต่ละ AZ',-.8))}}
 return penalty
}

export{checkCidrs,parseCidr}from'./cidr'
