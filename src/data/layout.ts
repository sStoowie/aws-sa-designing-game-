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
export function modelDiagram(services:string[],links:[string,string,string?][]):{nodes:DesignNode[];edges:DesignEdge[]}{
 const region=group('region',230,120,900,620,undefined,th.groupLabels.region),vpc=group('vpc',35,60,810,500,region.id,th.groupLabels.vpc),aza=group('az',25,55,365,390,vpc.id,'AZ a'),azb=group('az',420,55,365,390,vpc.id,'AZ b'),suba=group('privateSubnet',20,65,325,285,aza.id,th.groupLabels.privateSubnet),subb=group('privateSubnet',20,65,325,285,azb.id,th.groupLabels.privateSubnet)
 const base=[region,vpc,aza,azb,suba,subb];let actor=0,global=0,a=0,b=0
 const nodes=[...base,...services.map((id,i)=>{const def=serviceById[id],isActor=['users','mobile','admin','internet','onprem'].includes(id),isWork=['ec2','ecs','fargate','rds','aurora','elasticache'].includes(id),isEntry=['alb','nlb','nat','igw'].includes(id);if(id==='onprem')return group('onprem',15,130+(actor++)*150,190,120,undefined,'Corporate data center');if(isActor)return node(id,20,140+(actor++)*115,undefined,def?.name||id);if(isWork){const target=(i%2?subb:suba),slot=target===suba?a++:b++;return node(id,35+(slot%2)*150,70+Math.floor(slot/2)*120,target.id,def?.name||id)}if(isEntry)return node(id,90+(global++)*155,25,vpc.id,def?.name||id);return node(id,260+(global++%5)*165,20+Math.floor(global/5)*95,undefined,def?.name||id)})]
 const find=(id:string)=>nodes.find(n=>n.data.serviceId===id)
 const edges:DesignEdge[]=links.flatMap(([fromId,toId,label],i)=>{const from=find(fromId),to=find(toId);if(!from||!to)return[];return[{id:`me-${i}`,source:from.id,target:to.id,label:`${i+1}. ${label||''}`,type:'smoothstep',animated:false,markerEnd:{type:MarkerType.ArrowClosed},data:{step:i+1,style:'request' as const}}]});return{nodes,edges}
}
