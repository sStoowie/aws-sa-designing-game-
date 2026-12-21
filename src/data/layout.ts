import { MarkerType } from '@xyflow/react'
import type { DesignEdge,DesignNode } from '../types'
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
export function modelDiagram(services:string[],links:[string,string,string?][],layout:'none'|'network'|'hybrid'='network'):{nodes:DesignNode[];edges:DesignEdge[]}{
 const dockerOnEc2=services.includes('ecr')&&services.includes('ec2'),serviceLabel=(id:string)=>id==='ec2'&&dockerOnEc2?'EC2 · Docker':serviceById[id]?.name||id
 if(layout==='none'){
  const nodes=services.map((id,i)=>node(id,100+(i%4)*190,110+Math.floor(i/4)*145,undefined,serviceLabel(id)))
  return{nodes,edges:modelEdges(nodes,links)}
 }
 const region=group('region',250,80,1050,700,undefined,th.groupLabels.region),vpc=group('vpc',35,55,960,590,region.id,th.groupLabels.vpc)
 const aza=group('az',25,55,440,480,vpc.id,'AZ a'),azb=group('az',495,55,440,480,vpc.id,'AZ b')
 const puba=group('publicSubnet',15,55,410,150,aza.id,th.groupLabels.publicSubnet),pria=group('privateSubnet',15,240,410,200,aza.id,th.groupLabels.privateSubnet)
 const pubb=group('publicSubnet',15,55,410,150,azb.id,th.groupLabels.publicSubnet),prib=group('privateSubnet',15,240,410,200,azb.id,th.groupLabels.privateSubnet)
 const base=[region,vpc,aza,azb,puba,pria,pubb,prib],actors:string[]=['users','mobile','admin','internet'],workloads=new Set(['ec2','ecs','eks','fargate','rds','aurora','elasticache']),entries=new Set(['alb','nlb','nat'])
 let actor=0,global=0,entry=0,work=0
 const nodes=[...base,...services.map(id=>{
  const label=serviceLabel(id)
  if(id==='onprem')return group('onprem',20,160,185,130,undefined,'Corporate data center')
  if(actors.includes(id))return node(id,45,130+(actor++)*120,undefined,label)
  if(id==='igw')return node(id,425,4,vpc.id,label)
  if(entries.has(id)){const parent=entry++%2?puba:pubb;return node(id,45+(Math.floor(entry/2)%2)*155,55,parent.id,label)}
  if(workloads.has(id)){const parent=work++%2?pria:prib;return node(id,45+(Math.floor(work/2)%2)*155,70,parent.id,label)}
  return node(id,270+(global++%6)*155,5+Math.floor(global/6)*90,undefined,label)
 })]
 return{nodes,edges:modelEdges(nodes,links)}
}
function modelEdges(nodes:DesignNode[],links:[string,string,string?][]):DesignEdge[]{
 const used=new Map<string,number>()
 const pick=(id:string,role:string)=>{const found=nodes.filter(n=>n.data.serviceId===id);if(!found.length)return undefined;const key=`${role}:${id}`,index=used.get(key)||0;used.set(key,index+1);return found[index%found.length]}
 return links.flatMap(([fromId,toId,label],i)=>{const from=pick(fromId,'from'),to=pick(toId,'to');if(!from||!to)return[];return[{id:`me-${i}`,source:from.id,target:to.id,label:`${i+1}. ${label||''}`,type:'smoothstep',animated:false,markerEnd:{type:MarkerType.ArrowClosed},data:{step:i+1,style:'request' as const}}]})
}
