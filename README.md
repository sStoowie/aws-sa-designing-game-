# AWS SA Design Lab

เกมเว็บภาษาไทยสำหรับฝึกออกแบบ AWS architecture ตั้งแต่มือใหม่ถึงโจทย์หน้างานจริงแบบ hybrid ทำงานใน browser ทั้งหมด ไม่มี timer, backend, login หรือ runtime API

## รันในเครื่อง

```bash
npm install
npm run dev
```

เปิด URL ที่ Vite แสดง (ปกติ `http://localhost:5173`) ใช้ `npm test` เพื่อรัน scoring tests และ `npm run build` เพื่อสร้าง production build

## เนื้อหา

- Tutorial 3 บท: static website, single web server, high availability
- เคสลูกค้า 21 เคส แบ่งระดับตามความซับซ้อนของโจทย์จริง ครอบคลุมเว็บพื้นฐาน, Docker บน EC2, database, first call, on-prem, hybrid, migration, networking, containers, analytics, security, DR, IoT, PDPA และ serverless
- React Flow canvas, nested AWS groups, properties, undo/redo, autosave, JSON import/export และ PNG export
- deterministic scoring พร้อม severity, feedback, CIDR checks และเฉลยเทียบสองฝั่ง
- กติกา placement และเส้นเชื่อมอิงเอกสาร AWS ใน `docs/architecture-standards.md`
- dark mode และ history เก็บใน `localStorage`

## AWS Architecture Icons

ไอคอนมาจาก official **AWS Architecture Icons Asset Package** ที่พบใน:

`Icon-package_07312026.5846e92413caa21490223536cc97f1269e44fa92/`

โปรเจกต์คัดลอก SVG ขนาด 64px ของ service, group SVG และ resource/general SVG ที่ใช้ ไปไว้ใน `public/aws-icons/` โดยไม่แก้สีหรือสัดส่วน ไฟล์ package ต้นฉบับยังอยู่ที่เดิมและถูกเพิ่มใน `.gitignore`

AWS Architecture Icons © Amazon Web Services, Inc. ใช้ตาม [AWS Architecture Icons terms](https://aws.amazon.com/architecture/icons/). AWS และชื่อบริการ AWS เป็นเครื่องหมายการค้าของ Amazon.com, Inc. หรือบริษัทในเครือ

`scripts/build-icon-map.ts` scan ชื่อไฟล์ใน `public/aws-icons/` แล้วสร้าง `src/data/iconMap.ts` ทุกครั้งก่อน `dev` และ `build` จึงไม่ผูกกับ path ของ asset release ใด release หนึ่ง บริการที่หาไอคอนไม่พบจะแสดง badge ตัวย่อแทน

## เพิ่มเคส

1. สร้าง `src/cases/<id>.ts` และ export ค่า `CaseSpec`
2. กำหนด brief, hints, model diagram และ typed rules: `requiredServices`, `anyOf`, `forbidden`, `requiredEdges`, `propertyRules`, `mustHaves`, `justified`
3. import และเพิ่มเคสใน `src/cases/index.ts`
4. เพิ่ม unit test หากเพิ่ม rule behavior ใหม่

Scoring engine อยู่ใน `src/scoring/` และไม่อ่าน browser state จึง test ได้แบบ pure function

## เพิ่ม service ใน Palette

1. เพิ่ม `ServiceDef` ใน `src/data/services.ts` พร้อมชื่อ หมวด ตัวย่อ และ tooltip ภาษาไทย
2. เพิ่ม alias ที่อิงชื่อ service ใน `scripts/build-icon-map.ts`
3. รัน `npm run icons` แล้วตรวจ `missingIcons` ใน `src/data/iconMap.ts`
4. เพิ่ม properties editor ใน `PropertiesPanel.tsx` เฉพาะเมื่อเคสต้องตรวจค่านั้น

## Mode weighting

| Mode | จุดเริ่ม | Hint | Placement | Properties | เวลา | penalty |
|---|---|---:|---|---|---:|---:|
| Tutorial | ว่าง + coach | ฟรี | ไม่คิด | ไม่คิด | ไม่มี | ไม่มี |
| Easy | เคสพื้นฐาน + skeleton เมื่อจำเป็น | ฟรี | คิด | ตามโจทย์ | ไม่มี | ×1 |
| Medium | เคส scale/serverless/container | ฟรี | คิด | ตามโจทย์ | ไม่มี | ×1 |
| Hard | เคส migration/hybrid/DR | ฟรี | คิด | ตามโจทย์ | ไม่มี | ×1 |
| Extreme | เคสองค์กรซับซ้อนและข้อมูลไม่ครบ | ฟรี | คิด | ตามโจทย์ | ไม่มี | ×1 |

คะแนน requirement คำนวณเป็นสัดส่วน 0–10 แล้วหัก penalty จาก forbidden, service ที่ไม่ผูกกับ pain point, placement, CIDR และ Hint คะแนนถูก clamp ที่ 0–10 และปัดหนึ่งตำแหน่ง
