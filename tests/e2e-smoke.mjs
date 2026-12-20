import { chromium } from '@playwright/test'
import assert from 'node:assert/strict'
const browser=await chromium.launch({headless:true,executablePath:'/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge'})
const page=await browser.newPage({viewport:{width:1600,height:1000}})
const errors=[];page.on('pageerror',e=>errors.push(String(e)))
await page.goto('http://127.0.0.1:5174',{waitUntil:'networkidle'})
// Tutorial lesson 1: add three services and connect the request flow.
await page.getByText('เว็บ Static ที่เร็วและไม่เปิด bucket',{exact:true}).click()
const pane=page.locator('.react-flow__pane')
async function add(name,x,y){const item=page.locator('[draggable="true"]').filter({hasText:name}).first();await item.dragTo(pane,{targetPosition:{x,y}});await page.waitForTimeout(150)}
await add('Users',100,120);await add('Amazon S3',920,120);await add('CloudFront',500,120)
async function connect(from,to){const a=page.locator('.react-flow__node').filter({hasText:from}).first().locator('.react-flow__handle-right');const b=page.locator('.react-flow__node').filter({hasText:to}).first().locator('.react-flow__handle-left');assert(await a.boundingBox());assert(await b.boundingBox());await a.dragTo(b,{force:true});await page.waitForTimeout(250)}
await connect('Users','CloudFront');await connect('CloudFront','Amazon S3')
await page.getByText('เยี่ยม! จบบทเรียนแล้ว').waitFor({timeout:5000})
await page.getByText('เพราะคนอาจข้าม CloudFront มาอ่านไฟล์ตรง ๆ').click();await page.getByRole('button',{name:'ตรวจคำตอบ'}).click();await page.getByRole('button',{name:'จบบทเรียน'}).click()
// Unlock Easy as lesson 2 would, then play case 1 through Submit and solution view.
await page.evaluate(()=>localStorage.setItem('sa-lessons',JSON.stringify(['lesson-1','lesson-2'])));await page.reload({waitUntil:'networkidle'})
await page.getByRole('button',{name:/ง่าย/}).click();await page.getByText('เว็บ Windows ล่มเพราะ bot และบิลแกว่ง',{exact:true}).click();await page.locator('.react-flow__node').first().waitFor()
for(const [name,x,y] of [['Users',80,110],['CloudFront',250,110],['AWS WAF',420,110],['Application Load Balancer',590,110],['EC2',760,110],['Amazon RDS',930,110],['ElastiCache',760,260],['Amazon S3',930,260],['AWS KMS',600,360],['Application Migration Service',800,360]]){const search=page.getByPlaceholder('ค้นหา service…');await search.fill(name);await add(name,x,y);await search.fill('')}
await page.getByRole('button',{name:'Submit ดีไซน์'}).click();await page.getByText('ผลการออกแบบ').waitFor({timeout:5000});await page.getByRole('button',{name:'ดูเฉลย'}).click();await page.getByText('ดีไซน์ของคุณ').waitFor();await page.getByText('เฉลยตัวอย่าง').waitFor()
assert.equal(errors.length,0,errors.join('\n'))
console.log('PASS: Tutorial lesson 1 and case 1 Easy completed through result/solution screens')
await browser.close()
