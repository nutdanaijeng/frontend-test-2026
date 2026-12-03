import { buildGroupQuery } from './build-query'
import { parseVariationValue } from './variation-value'
import type { FlagDraft } from '../schema/flag.schema'

interface TargetingOutput {
  query: string
  percentage?: number
  variation: string
}

interface FlagOutput {
  variations: Record<string, unknown>
  targeting: Array<TargetingOutput>
  defaultRule: { variation: string }
  disable?: true
  metadata?: { description: string }
}

// แปลงค่าในฟอร์มเป็น JSON ตาม expected.json
// ถ้าค่ายังผิดอยู่ก็ยังแสดงค่าดิบไปก่อน เพื่อให้ preview เปลี่ยนทันทีทุกครั้งที่พิมพ์
export function toFlagConfig(draft: FlagDraft) {
  const variations: Record<string, unknown> = {}
  for (const variation of draft.variations) {
    const parsed = parseVariationValue(variation.value, draft.variationType)
    variations[variation.name.trim()] = parsed.ok
      ? parsed.value
      : variation.value
  }

  // ในฟอร์มเก็บเป็น id แต่ใน JSON ต้องเป็นชื่อ variation
  // (ถ้าหาไม่เจอ เช่น ถูกลบไปแล้ว จะได้ '' และ schema จะแจ้ง error ไว้แล้ว)
  const nameOf = (id: string) =>
    draft.variations.find((v) => v.id === id)?.name.trim() ?? ''

  // ใส่ key ตามลำดับเดียวกับ expected.json: query, percentage, variation
  const targeting = draft.targeting.map((rule): TargetingOutput => {
    const query = buildGroupQuery(rule.root)
    const variation = nameOf(rule.variationId)
    if (rule.percentage === undefined) return { query, variation }
    return { query, percentage: rule.percentage, variation }
  })

  const flag: FlagOutput = {
    variations,
    targeting,
    defaultRule: { variation: nameOf(draft.defaultVariationId) },
  }
  // ใส่ 2 ค่านี้เฉพาะตอนจำเป็น ค่าเริ่มต้นจึงตรงกับ expected.json
  if (!draft.enabled) flag.disable = true
  if (draft.description.trim() !== '')
    flag.metadata = { description: draft.description.trim() }

  return { flags: { [draft.name.trim()]: flag } }
}
