# NOTES — Feature Flag Editor

โค้ดทั้งหมดอยู่ใน `src/pages/code-challenge/feature-flag-form/your-codes/` ครับ ไฟล์นี้จดไว้ว่าผมตัดสินใจอะไรไปบ้าง ทำไม และติดปัญหาอะไรระหว่างทำ

## โครงสร้างไฟล์

```
your-codes/
  index.tsx, feature-flag-editor.tsx   หน้าหลัก (ฟอร์มซ้าย / preview ขวา)
  config/      operator, attribute ที่ใช้บ่อย, limit ต่างๆ
  schema/      Zod schema (type ทั้งหมด infer มาจากตรงนี้)
  lib/         ฟังก์ชันที่ไม่เกี่ยวกับ React: สร้าง query, แปลงเป็น JSON, ตรวจ rule
  form/        ตั้งค่า TanStack Form และ type ของ path ใน tree
  hooks/       useNativeSortable สำหรับลากเรียงลำดับ
  components/  UI
```

หลักที่ผมยึดคือแยก logic ออกจาก UI ให้มากที่สุด ส่วนที่เป็นหัวใจจริงๆ อย่างการสร้าง query กับการแปลงเป็น JSON อยู่ใน `lib/` หมด เลยเขียน test ได้โดยไม่ต้อง render อะไรเลย

ถ้าวันหลังอยากเพิ่ม operator ก็เพิ่มบรรทัดเดียวใน `config/operators.ts` ส่วน attribute หรือ role ใหม่ไปแก้ที่ `config/attributes.ts`

## Targeting rules

targeting rule แต่ละข้อมี group ตัวบนสุด (`root`), `percentage` และ variation ที่จะคืนค่า ตัว group มี `and`/`or` กับ `children` ที่ใส่ได้ทั้ง rule และ group ย่อย เลยซ้อนกันได้เรื่อยๆ แต่ผมจำกัดไว้ 5 ชั้น เพราะลึกกว่านั้นคนก็อ่านไม่ไหวแล้ว

เรื่อง **Role** ผมคิดอยู่พักหนึ่งว่าจะทำเป็นส่วนแยกหรือไม่ สุดท้ายมองว่ามันก็คือเงื่อนไขแบบหนึ่ง (`role == 'admin'`) เลยทำเป็น attribute ที่มีรายการให้เลือก (admin, editor, viewer, beta-tester) ใช้ปนกับเงื่อนไขอื่นได้ตามปกติ นอกจาก role ก็มี `group`, `country`, `plan` ที่มีรายการให้เลือก, `age` ที่เป็นตัวเลข และ `premium` ที่เป็น boolean ส่วนชื่ออื่นพิมพ์เองได้

query ใช้ไวยากรณ์ของ GO Feature Flag และใส่วงเล็บให้ group ย่อยที่มีมากกว่า 1 เงื่อนไขเสมอ จะได้ไม่ต้องมานั่งคิดเรื่องลำดับ and/or เช่น

```
group == 'beta' and (role == 'admin' or (age >= 18 and country in ['TH', 'JP']))
```

ตอนแรก rule อ้างถึง variation ด้วยชื่อ แล้วต้องเขียนโค้ดไล่แก้ทุกจุดเวลาเปลี่ยนชื่อ variation ซึ่งดูเปราะมาก ผมเลยเปลี่ยนไปเก็บเป็น id (`variationId`, `defaultVariationId`) แล้วค่อยแปลงเป็นชื่อตอนสร้าง JSON แบบนี้เปลี่ยนชื่อได้เลยโดยไม่ต้องตามแก้ ถ้า variation ที่เลือกไว้ถูกลบ ฟอร์มจะขึ้น error ให้เลือกใหม่

ค่าเริ่มต้นของฟอร์มได้ JSON ตรงกับ expected.json ทุกตัวอักษร (มี test เช็คไว้) `disable: true` กับ `metadata.description` จะโผล่มาก็ต่อเมื่อปิด flag หรือกรอกคำอธิบายเท่านั้น

## ปัญหาที่เจอกับ recursive form

ส่วนนี้ใช้เวลามากที่สุด

**Zod v4** ทำ schema ที่อ้างตัวเองได้ด้วย getter (`get children()`) แต่ต้องเขียน return type กำกับเอง ผมใช้ `discriminatedUnion('kind', ...)` แทน `union` เพราะ error จะชี้ลงไปถึง field ที่ผิดจริงๆ เช่น `targeting.0.root.children.1.value` ทำให้แสดง error ใต้ช่องที่ถูกต้องได้

**TanStack Form** พอเจอ type แบบ recursive แล้ว TypeScript ขึ้น `TS2589 Type instantiation is excessively deep` เพราะมันพยายามไล่หา field path ทุกแบบที่เป็นไปได้ ซึ่งไม่มีวันจบ ผมแก้โดยให้ฟอร์มมอง `children` ของ group เป็น `unknown[]` (อยู่ใน `form/form-values.ts`) ส่วน path ใน tree ผมเขียนเป็น template literal type ไว้ใน `form/field-paths.ts` เช่น `` `targeting[${number}].root.children[${number}]` `` อย่างน้อยพิมพ์ path ผิดก็ยัง error ตอน compile ข้อเสียคือ `pushValue` ใช้ไม่ได้เพราะ TypeScript ไม่รู้ว่า item เป็นชนิดอะไร เลยต้องใช้ `handleChange(prev => [...prev, node])` แทน

**dev server พัง** อันนี้เจอตอนเปิดหน้าครั้งแรก devtools ของ TanStack Form จะ `JSON.stringify` options ของฟอร์ม แต่ schema แบบ recursive อ้างวนกลับหาตัวเอง เลยขึ้น "Converting circular structure to JSON" ผมแก้ด้วยการห่อ schema เป็น Standard Schema object เล็กๆ ที่ข้างในยังเรียก Zod เหมือนเดิม และเขียน test กันไว้ด้วย

ช่วงแรกผมส่ง `form` เป็น props ต่อกันลงไปทุกชั้น ซึ่งยิ่งซ้อนยิ่งรก ตอนหลังเลยเปลี่ยนไปใช้ `createFormHook` (`form/form-hook.ts`) ครอบด้วย `<form.AppForm>` แล้ว component ไหนอยากได้ form ก็เรียก `useFlagForm()` เอา

## Validation

ใช้ Zod schema ตัวเดียวทั้งตอนพิมพ์ (`onChange`) และตอนกด Copy JSON (`onSubmit`) แล้วให้ TanStack Form กระจาย error ไปตาม field เอง ที่ตรวจหลักๆ คือ

- ชื่อ flag ห้ามว่างและห้ามเว้นวรรค ใช้ได้แค่ a-z, 0-9, `-`, `_`
- variation ต้องมีอย่างน้อย 2 ตัว ชื่อห้ามว่างห้ามซ้ำ และค่าต้องตรงกับชนิดที่เลือก (boolean / number / string / json)
- variation ที่เลือกไว้ต้องยังมีอยู่
- percentage เป็นจำนวนเต็ม 0–100 (ไม่ใส่ก็ได้)
- group ห้ามว่างและห้ามซ้อนเกิน 5 ชั้น
- ใน rule: attribute ต้องมีและอยู่ในรูปแบบที่ถูก, ค่าห้ามว่าง (ยกเว้น `pr`), `in` ต้องมีอย่างน้อย 1 ค่า, ถ้าเป็นตัวเลขหรือ boolean ค่าต้องตรงชนิด
- description ยาวไม่เกิน 500 ตัวอักษร

error เขียนเป็นภาษาไทย พยายามบอกทั้งว่าผิดอะไรและต้องแก้ยังไง แสดงใต้ช่องที่ผิด และมีกล่องสรุปที่กดแล้วเลื่อนไปที่ช่องนั้นได้

มีเรื่องเล็กๆ ที่เจอคือ ถ้าชื่อว่าง Zod จะขึ้น error สองข้อพร้อมกัน (ห้ามว่าง + รูปแบบผิด) ดูแล้วงง ผมลองใช้ `abort: true` แต่ test จับได้ว่ามันทำให้การตรวจข้าม field อย่างชื่อซ้ำไม่ทำงานไปด้วย สุดท้ายเลยแค่ข้ามการตรวจรูปแบบตอนค่าว่างแทน

## Re-render

แต่ละช่องผูกกับ field ของตัวเอง พิมพ์ช่องไหนก็ render ใหม่แค่ช่องนั้น ระหว่างทำผมไปเปิด source ของ TanStack ดูแล้วเจอสองเรื่องที่ต้องระวัง

1. field แบบ array จะ render ใหม่เฉพาะตอนจำนวน item เปลี่ยน ตอนลากสลับลำดับจำนวนเท่าเดิม หน้าจอเลยไม่อัปเดต ผมเลย subscribe ลำดับ id เพิ่ม
2. `useStore` เทียบค่าด้วย `===` ถ้า selector คืน array ใหม่ทุกครั้งก็จะ render ทุกครั้ง เลยให้ selector คืนค่าเป็น string แทน

JSON preview ใช้ `form.Subscribe` ตาม tip ในโจทย์ และ key ของ item ใน list ใช้ id ไม่ใช้ index เพราะลากสลับลำดับได้

## Drag & Drop

เขียน HTML5 drag & drop เอง (`hooks/use-native-sortable.ts`) และมีปุ่ม ↑/↓ ให้ด้วย ลากได้จาก handle เท่านั้นและลากได้เฉพาะใน list เดียวกัน

จริงๆ ตั้งใจจะใช้ dnd-kit แต่ตอนติดตั้ง pnpm ไป resolve dependency ที่ตั้งไว้เป็น `"latest"` ใหม่หมด (`@tanstack/react-start` ขยับจาก 1.167 เป็น 1.170) แล้ว vitest รันไม่ขึ้นเลย ผมเลยย้อน `package.json` กลับแล้วเขียนเอง

## การทดสอบ

unit test ทั้งหมด 32 ข้อ (`pnpm test`) วางไว้ข้างไฟล์ที่ทดสอบ ครอบคลุมการสร้าง query, การแปลงเป็น JSON (รวมเทียบกับ expected.json), กฎ validation ทุกข้อรวมถึง error ที่อยู่ลึกใน tree และมีอันหนึ่งที่ใช้ `FormApi` ของ TanStack จริงๆ เพื่อดูว่า error ไปลงที่ path ถูกต้อง

ส่วน UI ผมเขียน component test ไม่ได้ เพราะ `@testing-library/react` กับ config vitest ของ repo นี้โหลด React มาสองชุด ถ้าจะแก้ต้องไปแก้ config ซึ่งผมไม่อยากแตะ เลยทดสอบผ่าน headless Chrome ด้วยสคริปต์ที่เขียนไว้ใช้เอง (ไม่ได้ใส่ไว้ใน repo) ไล่ทดสอบตั้งแต่ซ้อน group, ลากสลับ, เพิ่ม/ลบ variation กับ rule, ลบ item ตัวแรก, จนถึง error ต่างๆ

prettier, eslint และ `tsc` ผ่านหมด ส่วน `pnpm lint` กับ `pnpm format` ของทั้ง repo ยังไม่ผ่าน แต่เป็นไฟล์เดิมที่อยู่นอก `your-codes` ผมเลยไม่ได้ไปแก้

## ข้อจำกัด / สิ่งที่ยังไม่ได้ทำ

- **single quote ใน query** ผมทำตาม expected.json แต่ไปเปิด grammar ของ GO Feature Flag ดู (`go-feature-flag/rules` ไฟล์ `parser/JsonQuery.g4`) แล้วพบว่า string รับแค่ double quote ถ้าเอาไปใช้กับของจริงน่าจะต้องเปลี่ยน ซึ่งแก้แค่ `formatValue` ใน `lib/rule.ts` จุดเดียว แต่ JSON จะไม่ตรงกับ expected.json ผมยังไม่ได้ลองรัน parser จริงเลยไม่แน่ใจว่าถ้าเจอ `'` จะ error หรือแค่ไม่ match ค่าที่มี `'` ตอนนี้จะถูก escape เป็น `\'` ให้ query ใน preview ไม่พัง แต่ grammar ของ GO Feature Flag ก็ไม่รู้จัก `\'` อยู่ดี
- `percentage` เป็นตัวเลขเดียวตาม expected.json ของจริงใน GO Feature Flag เป็น map `{ variation: percent }` และยังไม่มี progressive rollout
- ลากข้าม group ไม่ได้ และบนจอสัมผัสต้องใช้ปุ่ม ↑/↓ แทน
- ยังไม่ได้ตรวจว่า operator เหมาะกับชนิดของ attribute ไหม (เช่น `age co 1` ก็ผ่าน)
- Monaco โหลดจาก CDN ถ้าไม่มีเน็ตจะเห็นแค่ skeleton
- โปรเจกต์ไม่มี shadcn label/textarea/switch/select/badge ผมเลยทำตัวเล็กๆ ไว้เองใน `components/primitives.tsx`
- theme ของโปรเจกต์กำหนด `--primary` กับ `--destructive` ไว้แค่ใน dark mode ตรงที่ต้องบอกสถานะ (error, toggle, switch) เลยใช้สีของ Tailwind ตรงๆ
