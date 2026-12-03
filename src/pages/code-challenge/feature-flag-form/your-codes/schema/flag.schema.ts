import { z } from 'zod'
import {
  FLAG_NAME_PATTERN,
  MAX_GROUP_DEPTH,
  VARIATION_NAME_PATTERN,
} from '../config/limits'
import { VARIATION_TYPES, parseVariationValue } from '../lib/variation-value'
import { groupSchema } from './condition.schema'
import type { ConditionNode, GroupNode } from './condition.schema'

// ถ้าค่าว่างจะไม่ตรวจรูปแบบ ผู้ใช้จะได้เห็นแค่ error "ห้ามว่าง" ข้อเดียว
// (ไม่ใช้ abort: true เพราะจะทำให้ superRefine ด้านล่างไม่ทำงานไปด้วย)
const matchesWhenFilled = (pattern: RegExp) => (value: string) =>
  value === '' || pattern.test(value)

/** ความลึกของ group ย่อยที่ลึกที่สุด (group ที่ไม่มี group ย่อย = 0) */
function getGroupDepth(group: GroupNode): number {
  const childDepths = (group.children as Array<ConditionNode>)
    .filter((child) => child.kind === 'group')
    .map((child) => 1 + getGroupDepth(child))
  return Math.max(0, ...childDepths)
}

const variationSchema = z.object({
  id: z.string(),
  name: z
    .string()
    .trim()
    .min(1, 'กรุณาตั้งชื่อ variation เช่น on, off')
    .refine(
      matchesWhenFilled(VARIATION_NAME_PATTERN),
      'ชื่อ variation ใช้ได้เฉพาะ a-z, 0-9, - และ _ และต้องขึ้นต้นด้วยตัวอักษรหรือตัวเลข',
    ),
  // เก็บเป็นข้อความ แล้วค่อยตรวจตาม variationType ใน superRefine
  value: z.string(),
})

const targetingRuleSchema = z.object({
  id: z.string(),
  root: groupSchema,
  percentage: z
    .number({ error: 'percentage ต้องเป็นตัวเลข 0–100' })
    .int('percentage ต้องเป็นจำนวนเต็ม')
    .min(0, 'percentage ต้องไม่น้อยกว่า 0')
    .max(100, 'percentage ต้องไม่เกิน 100')
    .optional(),
  // อ้างถึง variation ด้วย id (ไม่ใช่ชื่อ) เปลี่ยนชื่อ variation แล้วจะไม่หลุด
  variationId: z
    .string()
    .min(1, 'กรุณาเลือก variation ที่จะคืนค่าเมื่อเงื่อนไขตรง'),
})

export const flagDraftSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, 'กรุณาตั้งชื่อ Flag (ห้ามว่าง)')
      .refine(
        matchesWhenFilled(FLAG_NAME_PATTERN),
        'ชื่อ Flag ใช้ได้เฉพาะ a-z, 0-9, - และ _ (ห้ามเว้นวรรค) เช่น my-new-feature',
      ),
    description: z.string().max(500, 'คำอธิบายยาวได้ไม่เกิน 500 ตัวอักษร'),
    enabled: z.boolean(),
    variationType: z.enum(VARIATION_TYPES),
    variations: z
      .array(variationSchema)
      .min(2, 'ต้องมีอย่างน้อย 2 variations (เช่น on และ off)'),
    targeting: z.array(targetingRuleSchema),
    defaultVariationId: z
      .string()
      .min(1, 'กรุณาเลือก variation สำหรับ default rule'),
  })
  // ตรวจสิ่งที่ต้องดูหลาย field พร้อมกัน
  .superRefine((draft, ctx) => {
    const names = draft.variations.map((v) => v.name.trim())

    draft.variations.forEach((variation, index) => {
      const parsed = parseVariationValue(variation.value, draft.variationType)
      if (!parsed.ok) {
        ctx.addIssue({
          code: 'custom',
          path: ['variations', index, 'value'],
          message: parsed.message,
        })
      }
      // ชื่อซ้ำ: แจ้งที่ตัวที่ 2 เป็นต้นไป
      const firstIndex = names.indexOf(names[index])
      if (names[index] !== '' && firstIndex !== index) {
        ctx.addIssue({
          code: 'custom',
          path: ['variations', index, 'name'],
          message: `ชื่อ "${names[index]}" ซ้ำกับ variation #${firstIndex + 1} กรุณาเปลี่ยนชื่อ`,
        })
      }
    })

    // variation ที่ถูกเลือกต้องยังมีอยู่ (เช่น ถูกลบไปแล้ว)
    const ids = draft.variations.map((v) => v.id)
    const isMissing = (id: string) => id !== '' && !ids.includes(id)
    const missingMessage = 'variation ที่เลือกไว้ถูกลบไปแล้ว กรุณาเลือกใหม่'

    draft.targeting.forEach((rule, index) => {
      if (isMissing(rule.variationId)) {
        ctx.addIssue({
          code: 'custom',
          path: ['targeting', index, 'variationId'],
          message: missingMessage,
        })
      }
      if (getGroupDepth(rule.root) > MAX_GROUP_DEPTH) {
        ctx.addIssue({
          code: 'custom',
          path: ['targeting', index, 'root'],
          message: `Group ซ้อนกันได้ไม่เกิน ${MAX_GROUP_DEPTH + 1} ชั้น`,
        })
      }
    })

    if (isMissing(draft.defaultVariationId)) {
      ctx.addIssue({
        code: 'custom',
        path: ['defaultVariationId'],
        message: missingMessage,
      })
    }
  })

export type VariationDraft = z.infer<typeof variationSchema>
export type TargetingRuleDraft = z.infer<typeof targetingRuleSchema>
export type FlagDraft = z.infer<typeof flagDraftSchema>
