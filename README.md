# My Bookshelf

แอปชั้นหนังสือส่วนตัว ใช้งานฟรี ไม่ต้องสมัครสมาชิก และทำงานแบบ Offline 100%
สร้างด้วย Expo SDK 58, React Native 0.88, TypeScript (strict) และ Expo Router

## เริ่มใช้งาน

```bash
npm install
npx expo start          # สแกน QR ด้วย Expo Go (SDK 58)
```

| คำสั่ง | ใช้ทำอะไร |
|---|---|
| `npm run typecheck` | ตรวจ TypeScript (`tsc --noEmit`) |
| `npm run lint` | ESLint (`expo lint`, ห้ามใช้ `any`) |
| `npm test` | ทดสอบฐานข้อมูล, CRUD, สถิติ, backup/restore และการจัดวางสันหนังสือ ด้วย SQLite ของ Node |

แพ็กเกจทุกตัวมีอยู่ใน Expo Go SDK 58 จึงไม่ต้องทำ development build

## ฟีเจอร์

- **ชั้นหนังสือไม้เสมือนจริง**: แสดงสันหนังสือจากภาพถ่ายจริงและคงสัดส่วนภาพไว้ ความหนาคำนวณจากจำนวนหน้า มีเงาและความลึก หนังสือขึ้นแถวใหม่เองเมื่อชั้นเต็ม แตะเพื่อเปิดรายละเอียด กดค้างเพื่อแก้ไข ย้ายชั้น เลื่อนซ้ายขวา หรือลบ ถ้ายังไม่มีภาพสันจะแสดงช่องที่บอกให้เพิ่มภาพ
- **เพิ่ม/แก้ไขหนังสือ**: กรอกข้อมูลครบตามสเปก ถ่ายภาพด้วยกล้องที่มีกรอบนำสำหรับสันหรือปก หรือเลือกจากคลังภาพก็ได้
- **Spine Editor**: มีกรอบครอปที่ลากย้ายและลากมุมปรับขนาดได้ ซูมด้วยการ pinch หรือปุ่ม หมุนทีละ 90° ปรับความสว่างและคอนทราสต์ (Skia) และดูตัวอย่างก่อนบันทึก ภาพถูกย่อให้ด้านยาวไม่เกิน 1600px แล้วบันทึกเป็น JPEG ไว้ใน Documents ของแอป ฐานข้อมูลเก็บเพียง path แบบ relative
- **รายละเอียดหนังสือ**: แสดงภาพปกและภาพสัน ข้อมูลครบ เปลี่ยนสถานะ ให้คะแนน 1–5 ดาว ดูความคืบหน้า มีบันทึกส่วนตัว (เพิ่ม/แก้/ลบได้) และประวัติการอ่าน
- **คลังหนังสือ**: ค้นหา เรียงตามชื่อ ผู้แต่ง หรือวันที่ กรองตามสถานะ และจัดการชั้นได้ (เพิ่ม เปลี่ยนชื่อ เลือกสีไม้ จัดลำดับ ลบ) เมื่อลบชั้น หนังสือบนชั้นนั้นจะถูกย้ายไปชั้นอื่นให้อัตโนมัติ
- **กำลังอ่าน / บันทึกการอ่าน**: บันทึกหน้าเริ่มต้น หน้าที่อ่านถึง และเวลาที่ใช้ มีตัวเลือกให้ตั้งเป็นอ่านจบแล้ว
- **สถิติ**: จำนวนเล่มทั้งหมด อ่านจบ กำลังอ่าน หน้าที่อ่าน เป้าหมายรายปี กราฟจำนวนหน้ารายเดือน และประวัติการอ่าน
- **ตั้งค่า**: เปลี่ยนภาษา (ไทย / English, ค่าเริ่มต้นตามภาษาเครื่อง และจำไว้ในเครื่อง), ตั้งเป้าหมายการอ่าน ส่งออกและกู้คืนข้อมูล (ไฟล์ JSON ไฟล์เดียวที่รวมภาพไว้ด้วย ผู้ใช้เลือกเองผ่าน share sheet ว่าจะเก็บไว้ที่ไหน) และหน้าข้อมูลความเป็นส่วนตัว

## ความเป็นส่วนตัว

ไม่มี backend, ไม่มี API ภายนอก, ไม่มี analytics หรือ tracking และไม่มี cloud sync
ในซอร์สโค้ดไม่มีการเรียก `fetch` หรือ URL ใด ๆ แอปขอสิทธิ์กล้องเฉพาะตอนเปิดหน้ากล้อง ส่วนคลังภาพใช้ system picker ที่ไม่ต้องขอสิทธิ์ และปิดสิทธิ์ไมโครโฟนไว้

## โครงสร้าง

```
app/                      หน้าจอ (Expo Router)
  (tabs)/                 index (ชั้นหนังสือ), library, reading, statistics, settings
  add-book.tsx            Modal เพิ่มหนังสือ
  book/[id].tsx           รายละเอียด
  book/edit/[id].tsx      แก้ไข
  camera.tsx              กล้องพร้อมกรอบนำ
  image-editor.tsx        Crop / Rotate / Zoom / Brightness / Contrast / Preview
  log-reading.tsx         บันทึกการอ่าน
  shelves.tsx             จัดการชั้น
components/
  bookshelf/              Bookshelf, ShelfRow, BookSpine, WoodPlank, BookActionSheet, spineLayout
  books/                  BookForm, BookCover, BookImagePicker, SpineEditor, AdjustPreview, BookListItem, NoteList
  common/                 ปุ่ม, ช่องกรอก, Empty/Loading/Error state, BottomSheet, Slider, StarRating …
database/
  migrations.ts           schema + PRAGMA user_version
  repositories/           book, image, shelf, session, note, settings, statistics
services/                 bookService, shelfService, readingService, imageService,
                          imageAdjustService (Skia), spineDetection (จุดต่อ AI ในอนาคต),
                          backupData + backupService
hooks/  stores/  types/  constants/  theme/
tests/                    node:test + node:sqlite
```

## ฐานข้อมูล

ตาราง `books`, `book_images`, `shelves`, `book_shelves`, `reading_sessions`, `book_notes`, `app_settings`
ทุกตารางลูกมี Foreign Key แบบ `ON DELETE CASCADE` และเปิด `PRAGMA foreign_keys = ON` ไว้ มี index สำหรับ title, author, status, created_at และทุก FK
เพิ่ม `category`, `finished_at` และ `width/height` ของภาพจากสเปก เพราะฟอร์มและการคงสัดส่วนภาพต้องใช้

## Automatic Spine Detection (อนาคต)

`services/spineDetection.ts` มี interface `SpineDetector` ตอนนี้ใช้ heuristic ที่เสนอกรอบครอปเริ่มต้นให้
ถ้าจะใส่โมเดลแบบ on-device ในอนาคต ให้เขียนคลาสที่ implement interface นี้ แล้วเรียก `setSpineDetector()` ได้เลยโดยไม่ต้องแก้ UI

## ภาษา

พจนานุกรมอยู่ที่ `i18n/th.ts` และ `i18n/en.ts` ภาษาอังกฤษถูกกำหนด type ให้ต้องมี key ครบตามภาษาไทย ถ้าแปลขาดจะ compile ไม่ผ่าน
ใน component ให้ใช้ `const { t } = useI18n()` ส่วนใน service ให้ใช้ `translate()`
ถ้าจะเพิ่มภาษาใหม่ ให้เพิ่มไฟล์พจนานุกรม แล้วเพิ่มรหัสภาษาใน `LANGUAGES` และ `LANGUAGE_NAMES`

## Web app for iPhone (Vercel)

The same app also runs in the browser, so it can be installed on an iPhone without the App Store.

- Build: `npx expo export -p web` (output in `dist/`). `vercel.json` already sets this up, including the headers expo-sqlite needs.
- On the web, the database lives in the browser's private storage (OPFS) and photos in IndexedDB, on the device only. Use **Settings → Export backup** now and then: deleting the home-screen app or clearing Safari data erases them.
- Platform-specific code sits in `*.web.ts(x)` files next to the native ones (image editing with `<canvas>` instead of Skia, photo storage, backup, alerts).
- Install on iPhone: open the site in Safari → Share → **Add to Home Screen**. It then opens full screen like an app.
