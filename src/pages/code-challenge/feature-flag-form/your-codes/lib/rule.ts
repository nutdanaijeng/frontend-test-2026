import { getAttribute } from '../config/attributes'
import { ATTRIBUTE_PATTERN } from '../config/limits'
import { NUMBER_OPERATORS } from '../config/operators'
import type { AttributeType } from '../config/attributes'
import type { Operator } from '../config/operators'

// ฟังก์ชันเกี่ยวกับ rule 1 ข้อ (attribute · operator · value) ไม่มี React

interface RuleInput {
  attribute: string
  operator: Operator
  value: string
}

interface RuleError {
  field: 'attribute' | 'value'
  message: string
}

/** ชนิดของค่า: operator ตัวเลขบังคับเป็น number, ไม่งั้นดูจาก preset, ไม่รู้จักก็เป็น string */
export function getValueType(rule: RuleInput): AttributeType {
  if (NUMBER_OPERATORS.includes(rule.operator)) return 'number'
  return getAttribute(rule.attribute)?.type ?? 'string'
}

/** "TH, US," → ['TH', 'US'] */
export function splitList(raw: string): Array<string> {
  return raw
    .split(',')
    .map((item) => item.trim())
    .filter((item) => item !== '')
}

function checkValue(value: string, type: AttributeType): string | undefined {
  if (type === 'number' && !/^-?\d+(\.\d+)?$/.test(value))
    return `"${value}" ไม่ใช่ตัวเลข กรุณากรอกตัวเลข เช่น 18 หรือ 2.5`
  if (type === 'boolean' && value !== 'true' && value !== 'false')
    return 'ค่าต้องเป็น true หรือ false'
  return undefined
}

export function validateRule(rule: RuleInput): Array<RuleError> {
  const errors: Array<RuleError> = []
  const attribute = rule.attribute.trim()

  if (attribute === '') {
    errors.push({
      field: 'attribute',
      message: 'กรุณาระบุ attribute เช่น role, group หรือ email',
    })
  } else if (!ATTRIBUTE_PATTERN.test(attribute)) {
    errors.push({
      field: 'attribute',
      message:
        'attribute ต้องขึ้นต้นด้วยตัวอักษรหรือ _ และใช้ได้เฉพาะ a-z, 0-9, _, ., -',
    })
  }

  // pr (is present) ไม่ต้องมีค่า
  if (rule.operator === 'pr') return errors

  const type = getValueType(rule)

  if (rule.operator === 'in') {
    const items = splitList(rule.value)
    if (items.length === 0) {
      errors.push({
        field: 'value',
        message: 'กรอกอย่างน้อย 1 ค่า คั่นด้วยเครื่องหมายจุลภาค เช่น TH, US',
      })
      return errors
    }
    const firstError = items.map((item) => checkValue(item, type)).find(Boolean)
    if (firstError) errors.push({ field: 'value', message: firstError })
    return errors
  }

  const value = rule.value.trim()
  if (value === '') {
    errors.push({
      field: 'value',
      message: 'กรุณากรอกค่าที่ต้องการเปรียบเทียบ',
    })
    return errors
  }
  const error = checkValue(value, type)
  if (error) errors.push({ field: 'value', message: error })
  return errors
}

/** escape \ และ ' เพื่อให้ค่าอยู่ใน single quote ได้โดย query ไม่พัง เช่น O'Brien → O\'Brien */
export function escapeString(value: string): string {
  return value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")
}

/** string ใส่ single quote ตาม expected.json ส่วน number/boolean ไม่ต้องใส่ */
export function formatValue(raw: string, type: AttributeType): string {
  const value = raw.trim()
  if (type === 'string') return `'${escapeString(value)}'`
  return value === '' ? '?' : value
}
