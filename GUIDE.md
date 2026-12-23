# ARCANA · Tarot Guide
คู่มือ 78 ใบภาษาไทยสำหรับมือถือ — เว็บสถิติกับ PWA ไม่ต้องใช้ backend หรือ login

## เปิดใช้และเผยแพร่
1. สร้าง repo Public ชื่อ `tarot-guide` ที่ https://github.com/new ในบัญชี DOLDARUMA
2. แตก ZIP แล้วอัปโหลด **ไฟล์ภายในโฟลเดอร์** (`index.html`, `manifest.webmanifest`, `sw.js`, ไอคอน PNG และ README) ไปยัง root ของ branch `main` แล้ว commit
3. เปิด Settings → Pages → Build and deployment → Deploy from a branch → main / (root) → Save
4. เมื่อ GitHub แสดง URL ให้เปิดและแชร์ (โดยทั่วไปคือ https://doldaruma.github.io/tarot-guide/)
5. Android Chrome: เมนู ⋮ → ติดตั้งแอป/เพิ่มลงในหน้าจอหลัก; iOS Safari: แชร์ → เพิ่มไปยังหน้าจอโฮม

เปิด `index.html` ในเบราว์เซอร์ได้โดยตรงก่อน deploy (โหมดติดตั้ง PWA และ service worker ต้องอยู่บน HTTPS) ข้อมูลไพ่ ความหมาย และโค้ดรวมในไฟล์เดียว ภาพ RWS โหลดจาก Wikimedia Commons ครั้งแรก ต้องมีอินเทอร์เน็ต; PWA จะพยายาม cache ภาพที่เปิดหลัง service worker ทำงานแล้ว ข้อมูลส่วนตัวและบันทึกเก็บด้วย localStorage ในเครื่อง ไม่มีระบบ sync

## แหล่งภาพ
Pamela Colman Smith, Rider–Waite–Smith (1909), Wikimedia Commons TaionWC category: https://commons.wikimedia.org/wiki/Category:Rider-Waite-Smith_tarot_deck_(TaionWC) — ภาพจากสำรับดั้งเดิม ตรวจสอบเงื่อนไขจากหน้าไฟล์แต่ละใบก่อนใช้ซ้ำ

## ขอบเขต
ข้อความไทยเป็นคำอธิบายเพื่อฝึกตีความ ไม่ใช่การพยากรณ์ที่ยืนยันได้ ธาตุของ Major เป็นแนวเทียบเพื่อการเรียนรู้และอาจต่างกันตามสำนัก หมวดหัวข้อเป็นตัวอย่างไพ่เด่น ไม่ใช่การแบ่งไพ่แบบตายตัว
