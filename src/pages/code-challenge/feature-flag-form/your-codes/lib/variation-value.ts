// ค่า variation กรอกเป็นข้อความเสมอ แล้วค่อยแปลงตามชนิดที่เลือก

export const VARIATION_TYPES = ['boolean', 'string', 'number', 'json'] as const
export type VariationType = (typeof VARIATION_TYPES)[number]

type ParseResult = { ok: true; value: unknown } | { ok: false; message: string }

export function parseVariationValue(
  raw: string,
  type: VariationType,
): ParseResult {
  if (type === 'boolean') {
    if (raw === 'true') return { ok: true, value: true }
    if (raw === 'false') return { ok: true, value: false }
    return { ok: false, message: 'ค่าต้องเป็น true หรือ false' }
  }
  if (type === 'number') {
    const value = Number(raw.trim())
    if (raw.trim() === '' || !Number.isFinite(value))
      return { ok: false, message: 'กรุณากรอกตัวเลข เช่น 10 หรือ 0.5' }
    return { ok: true, value }
  }
  if (type === 'json') {
    try {
      return { ok: true, value: JSON.parse(raw) as unknown }
    } catch {
      return {
        ok: false,
        message: 'JSON ไม่ถูกต้อง ตัวอย่างที่ถูก: {"color": "red"}',
      }
    }
  }
  return { ok: true, value: raw }
}

/** ค่าเริ่มต้นของ variation ใหม่ (boolean สลับ true/false) */
export function defaultVariationValue(
  type: VariationType,
  index: number,
): string {
  if (type === 'boolean') return index % 2 === 0 ? 'true' : 'false'
  if (type === 'number') return '0'
  if (type === 'json') return '{}'
  return ''
}
