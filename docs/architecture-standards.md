# Architecture rules used by the game

กติกานี้ใช้เป็น source of truth สำหรับโจทย์ การให้คะแนน และเฉลยตัวอย่าง เพื่อไม่ให้เกมสอนว่า service ทุกตัวต้องอยู่ Private subnet หรือทุกเส้นคือ HTTP request

## Public และ Private placement

- `Public subnet` หมายถึง subnet ที่ route table มีทางไป Internet Gateway การอยู่ใน public subnet อย่างเดียวไม่ได้ทำให้ resource รับ Internet ได้ ต้องมี public IPv4/IPv6 และ Security Group/NACL ที่อนุญาตด้วย
- EC2 อยู่ Public subnet ได้เมื่อโจทย์ตั้งใจให้รับ Internet โดยตรง เช่น single-server ระยะแรก, bastion หรือ network appliance ตัวอย่าง RDS ของ AWS เองมี EC2 ใน Public subnet และ DB ใน Private subnet ([AWS RDS dual-stack tutorial](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/CHAP_Tutorials.CreateVPCDualStack.html))
- Production web แบบ HA ใช้ internet-facing ALB ครอบคลุมอย่างน้อยสอง Public subnets แล้วส่ง request ด้วย private IP ไปยัง EC2/ECS ใน Private subnets ([AWS load balancer subnets and routing](https://docs.aws.amazon.com/prescriptive-guidance/latest/load-balancer-stickiness/subnets-routing.html))
- NAT Gateway อยู่ Public subnet และใช้กับการเชื่อมต่อขาออกจาก Private subnet ไม่ใช่ public entry ของผู้ใช้ ([AWS VPC example with private subnets and NAT](https://docs.aws.amazon.com/vpc/latest/userguide/vpc-example-private-subnets-nat.html))
- RDS ปกติอยู่ Private DB subnets และ DB subnet group ต้องมี subnet ในอย่างน้อยสอง AZ แม้จะยังใช้ Single-AZ ([RDS VPC scenarios](https://docs.aws.amazon.com/AmazonRDS/latest/UserGuide/USER_VPC.Scenarios.html))

## NAT และ AWS service endpoints

- Private EC2 สามารถออกไป pull image หรือ update package ผ่าน NAT Gateway
- ECR image pull ใช้ ECR API/registry และ S3 ที่เก็บ image layer ทิศ dependency จึงเป็น `EC2/ECS → ECR` ไม่ใช่ ECR เป็นผู้เรียก EC2
- NAT ไม่ใช่คำตอบเดียว สามารถใช้ ECR interface endpoints และ S3 gateway endpoint เพื่อให้ traffic อยู่ใน AWS network ([Amazon ECR VPC endpoints](https://docs.aws.amazon.com/AmazonECR/latest/userguide/vpc-endpoints.html))

## ความหมายของเส้น

| Relation | รูปแบบ | ตัวอย่าง |
|---|---|---|
| `request` | เส้นทึบ + ลูกศร | ALB → EC2, EC2 → RDS |
| `dns` | เส้นประสีฟ้า ไม่มีลูกศร request | Users → Route 53, Route 53 alias → ALB |
| `association` | จุดประสีม่วง ไม่มีลูกศร request | WAF protects CloudFront, KMS encrypts RDS |
| `network` | เส้นประสีส้ม | EC2 → NAT → IGW, VPN attachment |
| `imagePull` | เส้นทึบสีม่วง | EC2/ECS → ECR |
| `replication` / `backup` | เส้นประสีเทา | DRS replication, RDS backup copy |
| `management` | เส้นประสีฟ้า | workload → CloudWatch logs |

Route 53 ตอบ DNS query และคืน alias target ไม่ได้ proxy HTTPS request ([Route 53 alias records](https://docs.aws.amazon.com/Route53/latest/DeveloperGuide/resource-record-sets-choosing-alias-non-alias.html)). AWS WAF เป็น Web ACL ที่ associate กับ CloudFront, ALB หรือ API Gateway ไม่ใช่ network hop แยกตัว ([AWS WAF resource association](https://docs.aws.amazon.com/waf/latest/developerguide/web-acl-associating-aws-resource.html)).

## การให้คะแนน

- Placement เป็นกติกาของแต่ละเคส ไม่ใช่ global rule
- เคส single public EC2 ยอมรับ `EC2 public + RDS private`
- เคส internet-facing ALB บังคับ `ALB/NAT public + app/DB private`
- การกระจาย compute สอง AZ ตรวจเฉพาะเคสที่ระบุ `minCount: 2`
- Operational baseline เช่น IAM, CloudTrail หรือ Backup ไม่ถูกบังคับให้วางในทุก HLD ถ้าไม่ได้ตอบ pain point ของเคสนั้น
- Edge alternative ระบุ source/target ที่ถูกต้องอย่างชัดเจน ไม่มีการเดาว่า service ใน `allowVia` เป็น source, target หรือ hop

Content was rephrased for compliance with licensing restrictions.
