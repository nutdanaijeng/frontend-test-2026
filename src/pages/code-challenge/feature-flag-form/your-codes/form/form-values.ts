import { flagDraftSchema } from '../schema/flag.schema'
import type { StandardSchemaV1 } from '@tanstack/react-form'
import type { GroupNode } from '../schema/condition.schema'
import type { FlagDraft, TargetingRuleDraft } from '../schema/flag.schema'

// ทำไมต้องมีไฟล์นี้:
// TanStack Form จะคำนวณ field path ที่เป็นไปได้ทั้งหมดจาก type ของฟอร์ม
// ถ้า type เป็น recursive (group ซ้อน group) path จะไม่มีที่สิ้นสุด
// TypeScript จะ error "TS2589: Type instantiation is excessively deep"
// เลยให้ฟอร์มมองว่า children ของ group เป็น unknown[] (ข้อมูลจริงตอนรันยังเป็น tree เหมือนเดิม)
// path ใน tree ยังพิมพ์ได้แบบมี type ผ่าน form/field-paths.ts
type FormGroup = Omit<GroupNode, 'children'> & { children: Array<unknown> }

export type FlagFormValues = Omit<FlagDraft, 'targeting'> & {
  targeting: Array<Omit<TargetingRuleDraft, 'root'> & { root: FormGroup }>
}

export const toFormValues = (draft: FlagDraft) =>
  draft as unknown as FlagFormValues

export const toDraft = (values: FlagFormValues) =>
  values as unknown as FlagDraft

export const toFormTargetingRule = (rule: TargetingRuleDraft) =>
  rule as FlagFormValues['targeting'][number]

// ทำไมไม่ส่ง flagDraftSchema ให้ฟอร์มตรงๆ:
// ตอน dev ตัว devtools ของ TanStack Form จะ JSON.stringify options ของฟอร์ม
// schema แบบ recursive อ้างถึงตัวเอง จึงเกิด "Converting circular structure to JSON"
// และ dev server หยุดทำงาน (เจอจริงตอนทดสอบ)
// object นี้ไม่มีการอ้างวนกลับ แต่การตรวจจริงยังเป็นของ Zod เหมือนเดิม
export const flagFormSchema: StandardSchemaV1<FlagFormValues> = {
  '~standard': {
    version: 1,
    vendor: 'zod',
    validate: (value) =>
      flagDraftSchema['~standard'].validate(value) as ReturnType<
        StandardSchemaV1<FlagFormValues>['~standard']['validate']
      >,
  },
}
