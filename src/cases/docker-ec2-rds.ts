import type { CaseSpec } from '../types'

export const dockerEc2Rds:CaseSpec={
 id:'docker-ec2-rds',tag:'Containers · Database',title:'รัน Docker บน EC2 และแยก RDS ไว้ใน Private subnet',time:'เคสต่อยอด',difficulty:'medium',modelLayout:'network',persona:'IT Manager',
 profile:'ทีมมีเว็บที่แพ็กเป็น Docker image แล้ว แต่ยังไม่พร้อมใช้ ECS หรือ Kubernetes ต้องการรันบน EC2 แบบเข้าใจง่าย',
 pains:['ตอนนี้ container และ MySQL อยู่เครื่องเดียวกัน','deploy image ใหม่ต้องหยุดเว็บ','ไม่ต้องการเปิด EC2 หรือ database ให้ Internet เข้าตรง'],
 specs:['ผู้ใช้พร้อมกัน 800 คน','Docker image 1.5 GB','MySQL 350 GB','ต้องรองรับ EC2 เสียหนึ่งเครื่อง','ทีมถนัด EC2 และ Docker Compose'],
 unknowns:['CPU/RAM ที่ container ใช้จริง','วิธีจัดการ session ระหว่าง EC2','migration window ของ MySQL','จะใช้ NAT หรือ ECR/S3 VPC endpoints สำหรับ image pull'],
 rules:{
  requiredServices:[
   {service:'alb',points:1.5,reason:'เป็น public entry และกระจาย traffic ไป EC2'},
   {service:'ec2',points:2,minCount:2,reason:'รัน Docker อย่างน้อยสองเครื่องข้าม 2 AZ'},
   {service:'ecr',points:1,reason:'เก็บและ version Docker image'},
   {service:'rds',points:1.5,reason:'แยก MySQL ออกจาก container hosts'},
   {service:'nat',points:.7,reason:'ให้ Private EC2 pull image และ update package ได้'}
  ],
  anyOf:[],forbidden:[
   {service:'eks',penalty:1.2,reason:'ทีมยังไม่พร้อมดูแล Kubernetes'},
   {service:'ecs',penalty:.7,reason:'โจทย์ระบุให้ใช้ Docker บน EC2 ใน Phase นี้'}
  ],
  requiredEdges:[
   {from:'users',to:'alb',points:.7,reason:'ผู้ใช้เข้าผ่าน public ALB'},
   {from:'alb',to:'ec2',points:1,reason:'ALB ส่ง traffic เข้า Docker hosts'},
   {from:'ec2',to:'ecr',points:.7,relation:'imagePull',reason:'EC2 เป็นฝ่าย pull Docker image จาก ECR'},{from:'ec2',to:'nat',points:.4,relation:'network',reason:'private EC2 ออกไป ECR/updates ผ่าน NAT'},{from:'nat',to:'igw',points:.3,relation:'network',reason:'NAT route ออกผ่าน IGW'},
   {from:'ec2',to:'rds',points:1,reason:'container ติดต่อ MySQL แบบ private'}
  ],
  propertyRules:[
   {service:'ec2',key:'runtime',value:'Docker',points:.6,reason:'โจทย์กำหนดให้รัน Docker บน EC2'},
   {service:'rds',key:'engine',value:'MySQL',points:.4,reason:'ตรงกับ database เดิม'}
  ],
  mustHaves:[],
  justified:['users','igw','nat','alb','ec2','ecr','rds','region','vpc','az','publicSubnet','privateSubnet','asg','sg']
 },
 modelServices:['users','igw','nat','alb','ecr','ec2','ec2','rds'],
 modelEdges:[['users','alb','HTTPS 443'],['alb','ec2','Docker web AZ a'],['alb','ec2','Docker web AZ b'],['ec2','ecr','docker pull','imagePull'],['ec2','ecr','docker pull','imagePull'],['ec2','nat','outbound','network'],['nat','igw','Internet egress','network'],['ec2','rds','MySQL 3306'],['ec2','rds','MySQL 3306']],
 hints:['ALB และ NAT อยู่ Public subnet','EC2 ที่รัน Docker และ RDS อยู่ Private subnet','NAT ใช้สำหรับขาออก ไม่ใช่ทางที่ผู้ใช้เข้าเว็บ'],
 twist:['ทีมยืนยันว่าจะยังไม่ใช้ ECS หรือ EKS ใน Phase แรก']
}
