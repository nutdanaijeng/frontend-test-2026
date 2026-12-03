import { getOperatorSymbol } from '../config/operators'
import { formatValue, getValueType, splitList } from './rule'
import type {
  ConditionNode,
  GroupNode,
  RuleNode,
} from '../schema/condition.schema'

// แปลง tree ของ group/rule เป็น query string ของ GO Feature Flag
// เช่น group == 'beta' and (role == 'admin' or role == 'editor')
// ฟังก์ชันนี้ไม่ throw ถ้าข้อมูลยังกรอกไม่ครบ เพื่อให้ preview อัปเดตได้ตลอดเวลาที่พิมพ์

export function buildRuleQuery(rule: RuleNode): string {
  const attribute = rule.attribute.trim() || '?'
  const symbol = getOperatorSymbol(rule.operator)
  const type = getValueType(rule)

  if (rule.operator === 'pr') return `${attribute} ${symbol}`
  if (rule.operator === 'in') {
    const items = splitList(rule.value).map((item) => formatValue(item, type))
    return `${attribute} ${symbol} [${items.join(', ')}]`
  }
  return `${attribute} ${symbol} ${formatValue(rule.value, type)}`
}

// คืน query ของลูกแต่ละตัวใน group (ข้าม group ว่าง)
function getGroupParts(group: GroupNode): Array<string> {
  const parts: Array<string> = []

  for (const child of group.children as Array<ConditionNode>) {
    if (child.kind === 'rule') {
      parts.push(buildRuleQuery(child))
      continue
    }
    const childParts = getGroupParts(child)
    if (childParts.length === 0) continue
    const childQuery = childParts.join(` ${child.combinator} `)
    // group ย่อยที่มีมากกว่า 1 เงื่อนไขต้องใส่วงเล็บ จะได้ไม่ต้องพึ่งลำดับ and/or
    parts.push(childParts.length > 1 ? `(${childQuery})` : childQuery)
  }

  return parts
}

export function buildGroupQuery(group: GroupNode): string {
  return getGroupParts(group).join(` ${group.combinator} `)
}
