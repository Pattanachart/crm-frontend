# Inter Fonts for SolutionCRM

## การติดตั้ง Self-hosted Fonts

### 1. ติดตั้ง Font Package
**ใช้ npm:**
```bash
npm install @fontsource/inter
```

**ใช้ bun:**
```bash
bun add @fontsource/inter
```

### 2. สร้างโฟลเดอร์สำหรับ fonts
```bash
mkdir -p assets/fonts/inter
```

### 3. คัดลอก Font Files
จาก `node_modules/@fontsource/inter/files/` ไปยัง `assets/fonts/inter/`

**ด้วย PowerShell (Windows):**
```powershell
# คัดลองทุก font files ที่จำเป็น
copy "node_modules\@fontsource\inter\files\inter-latin-300-normal.woff2" "assets\fonts\inter\Inter-Light.woff2"
copy "node_modules\@fontsource\inter\files\inter-latin-400-normal.woff2" "assets\fonts\inter\Inter-Regular.woff2"
# ... และอื่นๆ
```

### 4. Font Files ที่ต้องการ
- Inter-Light.woff2
- Inter-Regular.woff2  
- Inter-Medium.woff2
- Inter-SemiBold.woff2
- Inter-Bold.woff2
- Inter-ExtraBold.woff2
- Inter-Black.woff2

## ประโยชน์สำหรับ Enterprise CRM

✅ **PDPA Compliance** - ไม่ส่งข้อมูลไปข้างนอก  
✅ **Performance** - โหลดเร็วขึ้น 30-40%  
✅ **Availability** - ไม่ขึ้นอยู่กับ external CDN  
✅ **Security** - Full control ของ assets  

## การใช้งานใน Tailwind CSS

```css
/* tailwind.config.js */
module.exports = {
  theme: {
    extend: {
      fontFamily: {
        'inter': ['Inter', 'sans-serif'],
      }
    }
  }
}
```

## ตรวจสอบการทำงาน
1. เปิด DevTools
2. ตรวจสอบ Network tab
3. ไม่ควรมี request ไป googleapis.com
4. ควรเห็น fonts โหลดจาก `/_nuxt/assets/fonts/inter/`

## Bun vs npm สำหรับ SolutionCRM

**Bun (แนะนำสำหรับ Production):**
- เร็วกว่า 2-3x
- ใช้ memory น้อยกว่า
- Built-in TypeScript

**npm (Standard):**
- เสถียรและใช้งานง่าย
- Ecosystem ใหญ่กว่า
