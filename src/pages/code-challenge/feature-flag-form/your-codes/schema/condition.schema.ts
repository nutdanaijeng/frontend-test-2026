import { z } from 'zod'
import { OPERATOR_VALUES } from '../config/operators'
import { validateRule } from '../lib/rule'

const ruleSchema = z
  .object({
    id: z.string(),
    kind: z.literal('rule'),
    attribute: z.string(),
    operator: z.enum(OPERATOR_VALUES, { error: 'กรุณาเลือก operator' }),
    // ถ้า operator เป็น in จะเก็บเป็นข้อความคั่นด้วย , เช่น "TH, US"
    value: z.string(),
  })
  .superRefine((rule, ctx) => {
    for (const error of validateRule(rule)) {
      ctx.addIssue({
        code: 'custom',
        path: [error.field],
        message: error.message,
      })
    }
  })

// group อ้างถึงตัวเองใน children (recursive)
// Zod v4 ทำแบบนี้ด้วย getter และต้องเขียน return type ให้ TypeScript
// ใช้ discriminatedUnion แทน union เพื่อให้ error ชี้ path ลงไปถึง field จริง
export const groupSchema = z.object({
  id: z.string(),
  kind: z.literal('group'),
  combinator: z.enum(['and', 'or']),
  get children(): z.ZodArray<
    z.ZodDiscriminatedUnion<[typeof ruleSchema, typeof groupSchema]>
  > {
    return z
      .array(z.discriminatedUnion('kind', [ruleSchema, groupSchema]))
      .min(1, 'Group นี้ยังว่าง กรุณาเพิ่มเงื่อนไขหรือลบ Group ทิ้ง')
  },
})

export type RuleNode = z.infer<typeof ruleSchema>
export type GroupNode = z.infer<typeof groupSchema>
export type ConditionNode = RuleNode | GroupNode
