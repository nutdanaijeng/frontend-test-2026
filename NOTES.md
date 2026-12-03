# NOTES — Feature Flag Editor

โค้ดทั้งหมดอยู่ใน `src/pages/code-challenge/feature-flag-form/your-codes/`

## ผมแบ่งไฟล์ยังไง และทำไม

```
your-codes/
  index.tsx, feature-flag-editor.tsx   หน้าหลัก (ฟอร์มซ้าย / preview ขวา)
  config/      ค่าคงที่: รายการ operator, attribute ที่ใช้บ่อย (รวม role), limit ต่างๆ
  schema/      Zod schema ทั้งหมด และ type ก็ infer มาจากตรงนี้ (z.infer)
  lib/         ฟังก์ชันธรรมดาที่ไม่มี React: สร้าง query, แปลงเป็น JSON, ตรวจ rule, ค่าเริ่มต้น
  form/        ตั้งค่า TanStack Form (createFormHook + context), type ของ path ใน tree
  hooks/       useNativeSortable (ลากเรียงลำดับ)
  components/  UI ล้วนๆ
```

- ผมอยากให้ **logic ไม่ผูกกับ UI** เช่น การสร้าง query หรือการแปลงเป็น JSON เลยแยกไว้ใน `lib/` ซึ่งเขียน test ได้ง่าย ไม่ต้อง render อะไร
- ถ้าอยากเพิ่ม operator ก็แค่เพิ่ม 1 บรรทัดใน `config/operators.ts` ถ้าอยากเพิ่ม role หรือ attribute ก็แก้ `config/attributes.ts`

## Targeting: Group / Rule / Role

- targeting rule แต่ละข้อมี `root` (group), `percentage` และ `variationId`
- **อ้างถึง variation ด้วย id ไม่ใช่ชื่อ** (`targeting[].variationId`, `defaultVariationId`) ตอนสร้าง JSON ค่อยแปลง id เป็นชื่อ เปลี่ยนชื่อ variation แล้ว targeting/default rule จึงตามไปเอง ไม่ต้องมีโค้ดไล่แก้ชื่อทุกจุด ถ้า variation ถูกลบ schema จะแจ้งว่า "variation ที่เลือกไว้ถูกลบไปแล้ว กรุณาเลือกใหม่"
- dropdown เลือก variation เก็บค่าเป็น id แต่แสดงชื่อ ถ้าตัวที่เลือกถูกลบจะขึ้น "(variation ที่ถูกลบ)" ถ้ายังไม่ได้ตั้งชื่อจะขึ้น "(variation #N ยังไม่มีชื่อ)"
- Group มี `combinator` (and/or) กับ `children` ที่เป็นได้ทั้ง rule และ group จึงซ้อนกันได้เรื่อยๆ ผมจำกัดไว้ 5 ชั้นเพื่อให้ยังอ่านรู้เรื่อง
- Rule คือ `attribute · operator · value` ส่วน **Role** ผมมองว่าเป็นเงื่อนไขชนิดหนึ่ง (`role == 'admin'`) เลยใส่ไว้เป็น attribute ที่มีรายการให้เลือก (admin, editor, viewer, beta-tester)
- attribute ที่ตั้งไว้ใน `config/attributes.ts` (พิมพ์ชื่ออื่นเองก็ได้):
  - มีรายการให้เลือก: `role`, `group` (beta, internal, early-access), `country` (TH, US, JP, SG), `plan` (free, pro, enterprise)
  - กำหนดชนิดไว้: `age` เป็นตัวเลข (ไม่ใส่ quote), `premium` เป็น boolean (เลือก true/false)
  - `targetingKey`, `email` เป็นข้อความ
- Query ใช้ไวยากรณ์ของ GO Feature Flag (`go-feature-flag/rules` ซึ่ง fork มาจาก `nikunjy/rules`) และใช้ single quote ตาม expected.json (ดูข้อจำกัดด้านล่าง)
- group ย่อยที่มีมากกว่า 1 เงื่อนไขจะใส่วงเล็บเสมอ จะได้ไม่ต้องกังวลเรื่องลำดับ and/or เช่น
  `group == 'beta' and (role == 'admin' or (age >= 18 and country in ['TH', 'JP']))`
- `disable: true` และ `metadata.description` จะใส่ก็ต่อเมื่อปิด flag หรือมีคำอธิบาย ค่าเริ่มต้นจึงได้ JSON ตรงกับ expected.json ทุกตัวอักษร (มี test เช็คไว้)

## Recursive schema กับปัญหาที่เจอ

1. **Zod v4** ทำ schema ที่อ้างถึงตัวเองด้วย getter (`get children() {...}`) และต้องเขียน return type กำกับให้ TypeScript ผมใช้ `discriminatedUnion('kind', ...)` แทน `union` เพราะ error จะชี้ path ลงไปถึง field ที่ผิดจริง เช่น `targeting.0.root.children.1.value`
2. **TanStack Form + type แบบ recursive** ทำให้เกิด `TS2589 Type instantiation is excessively deep` เพราะฟอร์มพยายามคำนวณ field path ทุกแบบ ซึ่งไม่มีที่สิ้นสุด (ผมลองเขียนไฟล์ทดสอบเพื่อยืนยันก่อน)
   - ทางแก้: ใน `form/form-values.ts` ให้ฟอร์มมอง `children` ของ group เป็น `unknown[]` ทำให้ path ไม่วนไม่สิ้นสุด
   - path ใน tree เขียนเป็น template literal type (`form/field-paths.ts`) เช่น `` `targeting[${number}].root.children[${number}]` `` พิมพ์ path ผิดจะ error ตอน compile (ผมเขียนไฟล์ทดสอบให้ tsc เช็คก่อนใช้จริง)
   - ข้อมูลจริงยังซ้อนกันเหมือนเดิม ใช้ `mode: 'array'`, `removeValue`, `moveValue` ได้ปกติ
   - แต่ `pushValue` ใช้ไม่ได้ เพราะ TypeScript ไม่รู้ชนิดของ item (ได้ `never`) ผมเลยใช้ `handleChange(prev => [...prev, node])` แทน
3. **dev server หยุดทำงาน**: devtools ของ TanStack Form จะ `JSON.stringify` options ของฟอร์มตอน dev แต่ schema แบบ recursive อ้างวนกลับหาตัวเอง ผมเลยห่อ schema เป็น object Standard Schema เล็กๆ ที่ข้างในยังเรียก Zod เหมือนเดิม และมี test กันไว้ไม่ให้บั๊กนี้กลับมา
4. **ส่ง form ผ่าน context**: ใช้ `createFormHook` (`form/form-hook.ts`) แล้วครอบด้วย `<form.AppForm>` component ไหนอยากใช้ form ก็เรียก `useFlagForm()` ได้เลย ไม่ต้องส่ง `form` เป็น props ต่อกันทุกชั้น และไม่ต้องใช้ `AnyFormApi`

## Validation

- ใช้ Zod schema ตัวเดียวทั้งตอนพิมพ์ (`onChange`) และตอนกด Copy JSON (`onSubmit`) TanStack Form จะกระจาย error ไปตาม field เอง
- สิ่งที่ตรวจ:
  - ชื่อ flag ห้ามว่าง และใช้ได้เฉพาะ a-z, 0-9, - และ \_ (ห้ามเว้นวรรค)
  - description ยาวได้ไม่เกิน 500 ตัวอักษร
  - ชื่อ variation ห้ามว่าง ห้ามซ้ำ และใช้ได้เฉพาะ a-z, 0-9, - และ \_
  - ค่าของ variation ต้องตรงกับชนิดที่เลือก (boolean / number / string / json) และต้องมีอย่างน้อย 2 ตัว
  - variation ที่เลือกไว้ใน targeting และ default rule ต้องยังมีอยู่
  - percentage เป็นจำนวนเต็ม 0–100 (ไม่ใส่ก็ได้)
  - group ห้ามว่าง และห้ามซ้อนเกิน 5 ชั้น
  - ใน rule:
    - attribute ห้ามว่าง และต้องขึ้นต้นด้วยตัวอักษรหรือ `_` ใช้ได้เฉพาะ a-z, 0-9, `_`, `.`, `-`
    - ค่าห้ามว่าง (ยกเว้น operator `pr` ที่ไม่ต้องมีค่า)
    - `in` ต้องมีอย่างน้อย 1 ค่า คั่นด้วย `,`
    - operator ตัวเลข (`< <= > >=`) หรือ attribute ที่เป็นตัวเลข ต้องใส่ค่าเป็นตัวเลข
    - attribute ที่เป็น boolean ต้องใส่ค่าเป็น true หรือ false
- error เป็นภาษาไทย บอกว่าผิดอะไรและแก้ยังไง แสดงใต้ช่องที่ผิด (มี `aria-invalid` / `aria-describedby`) และมีกล่องสรุปที่กดแล้วกระโดดไปที่ช่องนั้น
- ถ้าชื่อว่าง ผมให้ขึ้นแค่ "ห้ามว่าง" ข้อเดียว โดยข้ามการตรวจรูปแบบตอนค่าว่าง ผมเคยลองใช้ `abort: true` แต่ test จับได้ว่าทำให้การตรวจข้าม field (เช่น ชื่อซ้ำ) ไม่ทำงานไปด้วย

## ลดการ re-render

- ทุกช่องผูกกับ field ของตัวเอง พิมพ์ช่องไหนก็ re-render แค่ช่องนั้น
- ผมอ่าน source ของ TanStack แล้วเจอ 2 เรื่อง:
  - field แบบ array จะ re-render เฉพาะตอนจำนวนเปลี่ยน ตอนสลับลำดับเลยไม่อัปเดต → ผม subscribe ลำดับ id เพิ่ม
  - `useStore` เทียบค่าด้วย `===` → selector ทุกตัวคืนค่าเป็น string หรือตัวเลข ถ้าคืน array ใหม่จะ re-render ทุกครั้ง
- JSON preview ใช้ `form.Subscribe` ตาม Tip ของโจทย์
- key ของ item ใน list ใช้ `id` ไม่ใช้ index เพราะลากสลับลำดับได้

## Drag & Drop

- ใช้ HTML5 drag & drop ที่เขียนเอง (`hooks/use-native-sortable.ts`) และมีปุ่ม ↑/↓ ให้ด้วย
- ลากได้จาก handle เท่านั้น และลากได้เฉพาะภายใน list เดียวกัน
- ตอนแรกจะใช้ dnd-kit แต่พอติดตั้ง pnpm v12 ไป resolve dependency ที่เป็น `"latest"` ใหม่ทั้งหมด (`@tanstack/react-start` 1.167 → 1.170) แล้ว vitest เปิดไม่ขึ้น เลยย้อน `package.json` กลับและทำเอง

## การทดสอบ

- **unit test** (`pnpm test`) รวม 32 ข้อ อยู่ข้างไฟล์ที่ทดสอบ:
  - `lib/build-query.test.ts` (12): สร้าง query แต่ละแบบ (string/ตัวเลข/boolean, `in`, `pr`, `co`/`sw`/`ew`), group ซ้อน, วงเล็บ, ข้าม group ว่าง, escape
  - `lib/to-output.test.ts` (5): JSON ตรงกับ expected.json ทุกตัวอักษร, ไม่ใส่ percentage ถ้าว่าง, `disable`/`metadata`, แปลง id เป็นชื่อ variation, แปลงค่า variation ตามชนิด
  - `schema/flag.schema.test.ts` (11): ทุกกฎ validation รวม path ของ error ที่อยู่ลึกใน tree และการเปลี่ยนชื่อ variation
  - `form/form-values.test.ts` (4): ใช้ `FormApi` ของ TanStack จริง ดูว่า error ไปอยู่ที่ path ถูกต้อง, `describePath`, schema ต้อง `JSON.stringify` ได้ (กันบั๊ก dev server)
- **e2e ด้วย headless Chrome** (สคริปต์ไม่ได้อยู่ใน repo) ผ่าน 11 ขั้น ไม่มี console error:
  - JSON เริ่มต้นตรงกับ expected.json
  - ซ้อน group 3 ชั้น, ลากสลับลำดับ, ปุ่ม ↑/↓, ลบ group
  - error ของชื่อ flag ขึ้นใต้ช่อง ในกล่องสรุป และที่ badge
  - เพิ่ม/ลบ variation, error ตอน variation ที่เลือกถูกลบ, เปลี่ยนชื่อแล้ว JSON ตามไปเอง
  - เพิ่ม/ลบ targeting rule, ปิด flag + ใส่ description, percentage 120
  - อีกชุดหนึ่ง: ลบ item ตัวแรกของ variation, condition และ targeting rule แล้วช่องที่เหลือยังแสดงค่าถูกตัว
- prettier, eslint และ `tsc` ผ่านใน `your-codes`
- `pnpm lint` และ `pnpm format` ทั้ง repo ยังไม่ผ่าน แต่เป็นไฟล์เดิมนอก `your-codes` (`src/lib/utils.ts` และ 12 ไฟล์ config/อื่นๆ) ผมไม่ได้แก้เพราะอยู่นอกขอบเขต

## ข้อจำกัด / สิ่งที่ยังไม่ได้ทำ

- **single quote ใน query ตั้งใจทำตาม expected.json แต่ GO Feature Flag ของจริงน่าจะไม่รับ**
  - GO Feature Flag ใช้ fork ของตัวเอง `go-feature-flag/rules` (ดู `replace` ใน `go.mod` ของ repo นั้น) ผมเปิด grammar `parser/JsonQuery.g4` ดูแล้ว string มีแบบเดียวคือ `'"' (ESC | ~ ["\\])* '"'` คือรับแค่ double quote
  - ผมยังไม่ได้ลองรัน parser จริง จึงยังไม่รู้ว่าถ้าเจอ `'` จะ error หรือแค่ถือว่าไม่ตรงเงื่อนไข
  - ถ้าจะใช้กับ GO Feature Flag จริง ต้องแก้แค่ `formatValue` ใน `lib/rule.ts` ให้ใช้ `"` และให้ `escapeString` escape `"` แทน `'` แต่ JSON จะไม่ตรงกับ expected.json
  - ค่าที่มี `'` หรือ `\` ใช้ได้ `escapeString` จะใส่ `\` นำหน้าให้ เช่น `O'Brien` → `name == 'O\'Brien'` query ใน preview จึงไม่ถูกตัดกลางคำ
  - แต่ escape แบบ `\'` ใช้ได้แค่ใน JSON ที่เราสร้างเท่านั้น grammar ของ GO Feature Flag รับ escape แค่ `\" \\ \/ \b \f \n \r \t` กับ unicode ไม่มี `\'` จึงไม่ได้ทำให้ใช้กับ GO Feature Flag ได้
- `percentage` เป็นตัวเลขเดียวตาม expected.json ซึ่งของจริงของ GO Feature Flag เป็น map `{ variation: percent }` และยังไม่มี progressive rollout
- ลากข้าม group ไม่ได้ บนจอสัมผัสต้องใช้ปุ่ม ↑/↓
- ไม่ได้ตรวจว่า operator เหมาะกับชนิดของ attribute หรือไม่ (เช่น `age co 1`) ตรวจแค่ว่า operator ตัวเลขต้องมีค่าเป็นตัวเลข
- Monaco โหลดจาก CDN (เป็นค่าเริ่มต้นของ `@monaco-editor/react`) ถ้าไม่มีเน็ตจะเห็นแค่ skeleton
- ยังไม่มี component test: `@testing-library/react` ใช้กับ config ของ vitest ใน repo นี้ไม่ได้ (โหลด React สองชุด) ถ้าจะแก้ต้องแก้ config ซึ่งอยู่นอกขอบเขตที่ทำได้ ผมเลยทดสอบ UI ด้วย headless Chrome แทน (สคริปต์ไม่ได้อยู่ใน repo)
- shadcn label/textarea/switch/select/badge ไม่มีในโปรเจกต์ ผมเลยทำตัวเล็กๆ ไว้ใน `components/primitives.tsx`
- theme ของโปรเจกต์กำหนดสีบางตัว (`--primary`, `--destructive`) ไว้แค่ใน dark mode จุดที่ต้องบอกสถานะ (error, toggle, switch) ผมเลยใช้สีของ Tailwind โดยตรง
