import { MarkerType } from '@xyflow/react'
import type { DesignEdge,DesignNode,ModelEdge,PlacementProfile,EdgeRelation } from '../types'
import { th } from '../i18n/th'
import { serviceById } from './services'
let seq=0
export const uid=(prefix='n')=>`${prefix}-${Date.now().toString(36)}-${++seq}`
export function node(serviceId:string,x:number,y:number,parentId?:string,label?:string,props:Record<string,unknown>={}):DesignNode{
 return {id:uid(serviceId),type:serviceId==='cloud'||['region','vpc','az','publicSubnet','privateSubnet','asg','sg','onprem'].includes(serviceId)?'groupNode':'serviceNode',position:{x,y},parentId,extent:parentId?'parent':undefined,data:{serviceId,label:label||serviceId,properties:props},style:undefined}
}
const group=(serviceId:string,x:number,y:number,w:number,h:number,parentId?:string,label?:string):DesignNode=>({...node(serviceId,x,y,parentId,label),style:{width:w,height:h}})
export function skeleton():DesignNode[]{
 const cloud=group('cloud',80,50,1240,780,undefined,th.groupLabels.cloud),region=group('region',40,55,1140,650,cloud.id,th.groupLabels.region),vpc=group('vpc',45,55,1040,540,region.id,th.groupLabels.vpc)
 const aza=group('az',30,55,470,430,vpc.id,'AZ a'),azb=group('az',530,55,470,430,vpc.id,'AZ b')
 const puba=group('publicSubnet',20,55,430,145,aza.id,th.groupLabels.publicSubnet),pria=group('privateSubnet',20,230,430,165,aza.id,th.groupLabels.privateSubnet)
 const pubb=group('publicSubnet',20,55,430,145,azb.id,th.groupLabels.publicSubnet),prib=group('privateSubnet',20,230,430,165,azb.id,th.groupLabels.privateSubnet)
 const igw=node('igw',495,5,vpc.id,'Internet Gateway'),nat1=node('nat',300,75,puba.id,'NAT Gateway'),nat2=node('nat',300,75,pubb.id,'NAT Gateway')
 return [cloud,region,vpc,aza,azb,puba,pria,pubb,prib,igw,nat1,nat2]
}
export function mediumStart():DesignNode[]{const r=group('region',100,70,1100,700,undefined,th.groupLabels.region),v=group('vpc',50,65,980,560,r.id,th.groupLabels.vpc);return[r,v]}
export function lesson2Start():DesignNode[]{
 const cloud=group('cloud',100,55,980,650,undefined,th.groupLabels.cloud),region=group('region',35,50,900,540,cloud.id,th.groupLabels.region),vpc=group('vpc',35,55,820,430,region.id,th.groupLabels.vpc),az=group('az',30,55,750,325,vpc.id,'AZ a'),pub=group('publicSubnet',25,55,330,225,az.id,th.groupLabels.publicSubnet),priv=group('privateSubnet',395,55,330,225,az.id,th.groupLabels.privateSubnet),igw=node('igw',360,5,vpc.id,'Internet Gateway')
 return[cloud,region,vpc,az,pub,priv,igw]
}
export function autoCidr(nodes:DesignNode[]):DesignNode[]{let pub=0,priv=0;return nodes.map(n=>{let cidr=n.data.cidr;if(n.data.serviceId==='vpc')cidr='10.0.0.0/16';if(n.data.serviceId==='publicSubnet')cidr=`10.0.${++pub}.0/24`;if(n.data.serviceId==='privateSubnet')cidr=`10.0.${10+(++priv)}.0/24`;return{...n,data:{...n.data,cidr}}})}
export function modelDiagram(services:string[],links:ModelEdge[],layout:'none'|'network'|'hybrid'|'multi-region'|'hub'='network',placement:PlacementProfile='none'):{nodes:DesignNode[];edges:DesignEdge[]}{
 const dockerOnEc2=services.includes('ecr')&&services.includes('ec2'),serviceLabel=(id:string)=>id==='ec2'&&placement==='public-ec2-private-db'?'EC2 · Public IP':id==='ec2'&&dockerOnEc2?'EC2 · Docker':id==='rds'&&placement!=='none'?'Amazon RDS · Private DB subnets':serviceById[id]?.name||id
 if(layout==='none'){
  const nodes=services.map((id,i)=>node(id,100+(i%4)*190,110+Math.floor(i/4)*145,undefined,serviceLabel(id)))
  return{nodes,edges:modelEdges(nodes,links)}
 }
 if(layout==='multi-region')return multiRegionDiagram(services,links,serviceLabel)
 if(layout==='hub')return hubDiagram(services,links,serviceLabel)
 const region=group('region',250,80,1050,700,undefined,th.groupLabels.region),vpc=group('vpc',35,55,960,590,region.id,th.groupLabels.vpc)
 const aza=group('az',25,55,440,480,vpc.id,'AZ a'),azb=group('az',495,55,440,480,vpc.id,'AZ b')
 const puba=group('publicSubnet',15,55,410,150,aza.id,th.groupLabels.publicSubnet),pria=group('privateSubnet',15,240,410,200,aza.id,th.groupLabels.privateSubnet)
 const pubb=group('publicSubnet',15,55,410,150,azb.id,th.groupLabels.publicSubnet),prib=group('privateSubnet',15,240,410,200,azb.id,th.groupLabels.privateSubnet)
 const base=[region,vpc,aza,azb,puba,pria,pubb,prib],actors=['users','mobile','admin','internet'],privateWorkloads=new Set(['ec2','ecs','eks','fargate','rds','aurora','elasticache','fsx','managedAd']),publicEntries=new Set(['alb','nlb','nat'])
 let actor=0,global=0,pub=0,priv=0
 const putPublic=(id:string,label:string)=>{const parent=pub++%2?puba:pubb;return node(id,45+(Math.floor(pub/2)%2)*155,55,parent.id,label)}
 const putPrivate=(id:string,label:string)=>{const parent=priv++%2?pria:prib;return node(id,45+(Math.floor(priv/2)%2)*155,70,parent.id,label)}
 const nodes=[...base,...services.map(id=>{
  const label=serviceLabel(id)
  if(id==='onprem')return group('onprem',20,160,185,130,undefined,'Corporate data center')
  if(actors.includes(id))return node(id,45,130+(actor++)*120,undefined,label)
  if(id==='igw')return node(id,425,4,vpc.id,label)
  if(publicEntries.has(id))return putPublic(id,label)
  if(id==='ec2'&&placement==='public-ec2-private-db')return putPublic(id,label)
  if(privateWorkloads.has(id))return putPrivate(id,label)
  return node(id,270+(global++%6)*155,5+Math.floor(global/6)*90,undefined,label)
 })]
 return{nodes,edges:modelEdges(nodes,links)}
}
function multiRegionDiagram(services:string[],links:ModelEdge[],label:(id:string)=>string){
 const primary=group('region',210,80,600,650,undefined,'Primary Region · ap-southeast-7'),recovery=group('region',850,80,600,650,undefined,'Recovery Region')
 const vpcA=group('vpc',25,55,550,535,primary.id,'Production VPC'),vpcB=group('vpc',25,55,550,535,recovery.id,'Recovery VPC')
 const pubA=group('publicSubnet',20,55,510,150,vpcA.id,th.groupLabels.publicSubnet),privA=group('privateSubnet',20,245,510,240,vpcA.id,th.groupLabels.privateSubnet)
 const pubB=group('publicSubnet',20,55,510,150,vpcB.id,th.groupLabels.publicSubnet),privB=group('privateSubnet',20,245,510,240,vpcB.id,th.groupLabels.privateSubnet)
 const base=[primary,recovery,vpcA,vpcB,pubA,privA,pubB,privB],count=new Map<string,number>(),global=new Set(['users','internet','route53','cloudfront','iam','cloudtrail']),outside:{[key:string]:number}={}
 const nodes=[...base,...services.map(id=>{const i=count.get(id)||0;count.set(id,i+1);if(global.has(id)){const slot=outside[id]??Object.keys(outside).length;outside[id]=slot;return node(id,20+slot*145,15,undefined,label(id))}const forceRecovery=['drs','backup'].includes(id),targetRegion=forceRecovery?recovery:i%2?recovery:primary,targetPub=i%2?pubB:pubA,targetPriv=i%2?privB:privA;if(['alb','nlb','nat'].includes(id))return node(id,55+(i%2)*160,60,targetPub.id,label(id));if(['ec2','ecs','rds','aurora'].includes(id))return node(id,55+(i%2)*160,75,targetPriv.id,label(id));return node(id,330+(i%2)*150,20,targetRegion.id,label(id))})]
 return{nodes,edges:modelEdges(nodes,links)}
}
function hubDiagram(services:string[],links:ModelEdge[],label:(id:string)=>string){
 const region=group('region',260,70,1120,650,undefined,th.groupLabels.region),prod=group('vpc',35,300,300,270,region.id,'Production VPC'),nonprod=group('vpc',405,300,300,270,region.id,'Non-production VPC'),inspection=group('vpc',775,300,300,270,region.id,'Inspection VPC'),base=[region,prod,nonprod,inspection];let outside=0,inside=0
 const nodes=[...base,...services.map(id=>{if(id==='onprem')return group('onprem',20,170,190,150,undefined,'Corporate data center / branches');if(id==='transitGateway')return node(id,500,105,region.id,label(id));if(['directConnect','vpn'].includes(id))return node(id,210+(outside++)*130,160,undefined,label(id));return node(id,720+(inside++)*145,105,region.id,label(id))})]
 return{nodes,edges:modelEdges(nodes,links)}
}
function modelEdges(nodes:DesignNode[],links:ModelEdge[]):DesignEdge[]{
 const used=new Map<string,number>(),pick=(ref:string,role:string)=>{const [id,indexText]=ref.split('@'),found=nodes.filter(n=>n.data.serviceId===id);if(!found.length)return undefined;if(indexText!==undefined)return found[Number(indexText)];const key=`${role}:${id}`,index=used.get(key)||0;used.set(key,index+1);return found[index%found.length]}
 return links.flatMap(([fromId,toId,label,relation='request'],i)=>{const from=pick(fromId,'from'),to=pick(toId,'to');if(!from||!to)return[];const visual=edgeVisual(relation);return[{id:`me-${i}`,source:from.id,target:to.id,label:relation==='association'?label:`${i+1}. ${label||''}`,type:'smoothstep',animated:false,markerEnd:visual.arrow?{type:MarkerType.ArrowClosed,color:visual.stroke}:undefined,style:{stroke:visual.stroke,strokeDasharray:visual.dash},data:{step:i+1,style:relation}}]})
}
function edgeVisual(relation:EdgeRelation){
 if(relation==='association')return{stroke:'#8b5cf6',dash:'3 4',arrow:false}
 if(relation==='dns')return{stroke:'#0284c7',dash:'5 4',arrow:false}
 if(relation==='network')return{stroke:'#f97316',dash:'6 4',arrow:true}
 if(relation==='imagePull')return{stroke:'#7c3aed',dash:undefined,arrow:true}
 if(relation==='replication'||relation==='backup')return{stroke:'#64748b',dash:'7 5',arrow:true}
 if(relation==='management')return{stroke:'#0ea5e9',dash:'4 3',arrow:true}
 return{stroke:'#334155',dash:undefined,arrow:true}
}
