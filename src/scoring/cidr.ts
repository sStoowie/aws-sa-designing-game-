export type CidrRange={start:number;end:number;prefix:number}
export function parseCidr(value:string):CidrRange|null{
 const m=value.trim().match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})\/(\d|[12]\d|3[0-2])$/)
 if(!m)return null
 const oct=m.slice(1,5).map(Number),prefix=Number(m[5]); if(oct.some(n=>n>255))return null
 const ip=(((oct[0]*256+oct[1])*256+oct[2])*256+oct[3])>>>0
 const size=2**(32-prefix); const start=Math.floor(ip/size)*size
 if(ip!==start)return null
 return {start,end:start+size-1,prefix}
}
export const contains=(outer:CidrRange,inner:CidrRange)=>outer.start<=inner.start&&outer.end>=inner.end
export const overlaps=(a:CidrRange,b:CidrRange)=>a.start<=b.end&&b.start<=a.end
export type CidrIssue={type:'invalid'|'outside'|'overlap'|'onprem';nodeId:string;message:string}
export function checkCidrs(nodes:{id:string;parentId?:string;data:{serviceId:string;cidr?:string}}[],onPrem?:string):CidrIssue[]{
 const issues:CidrIssue[]=[]; const ranges=new Map<string,CidrRange>()
 for(const n of nodes){if(!n.data.cidr)continue;const r=parseCidr(n.data.cidr);if(!r)issues.push({type:'invalid',nodeId:n.id,message:'CIDR ไม่ถูกต้อง ต้องเป็น network address เช่น 10.0.1.0/24'});else ranges.set(n.id,r)}
 const vpcs=nodes.filter(n=>n.data.serviceId==='vpc'&&ranges.has(n.id)); const subs=nodes.filter(n=>['publicSubnet','privateSubnet'].includes(n.data.serviceId)&&ranges.has(n.id))
 const ancestorVPC=(n:typeof nodes[number])=>{let p=n.parentId;while(p){const x=nodes.find(a=>a.id===p);if(!x)break;if(x.data.serviceId==='vpc')return x;p=x.parentId}return undefined}
 for(const sub of subs){const v=ancestorVPC(sub)??vpcs[0];if(v&&!contains(ranges.get(v.id)!,ranges.get(sub.id)!))issues.push({type:'outside',nodeId:sub.id,message:'subnet อยู่นอกช่วง VPC ทำให้ route กันไม่ได้'})}
 for(let i=0;i<subs.length;i++)for(let j=i+1;j<subs.length;j++)if(overlaps(ranges.get(subs[i].id)!,ranges.get(subs[j].id)!))issues.push({type:'overlap',nodeId:subs[j].id,message:'subnet ทับช่วงกัน AWS จะสร้างจริงไม่ได้'})
 const on=onPrem?parseCidr(onPrem):null;if(on)for(const v of vpcs)if(overlaps(on,ranges.get(v.id)!))issues.push({type:'onprem',nodeId:v.id,message:'VPC ทับช่วง on-prem ทำให้ VPN route สับสน'})
 return issues
}
