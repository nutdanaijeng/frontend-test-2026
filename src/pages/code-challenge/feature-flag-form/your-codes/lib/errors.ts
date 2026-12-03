// error ของ field มี 2 แบบ: string หรือ issue จาก Zod ที่มี .message
export function errorMessages(errors: ReadonlyArray<unknown>): Array<string> {
  const messages = errors.map((error) => {
    if (typeof error === 'string') return error
    if (error && typeof error === 'object' && 'message' in error)
      return String(error.message)
    return ''
  })
  return [...new Set(messages.filter(Boolean))]
}

/** id ของ input จาก path เช่น targeting[0].percentage → ff-targeting-0-percentage */
export function fieldDomId(path: string): string {
  return `ff-${path.replace(/[^a-zA-Z0-9]+/g, '-').replace(/-$/, '')}`
}

const TOP_LEVEL_LABELS: Record<string, string> = {
  name: 'Flag name',
  description: 'Description',
  variations: 'Variations',
  defaultVariationId: 'Default rule › variation',
}

/**
 * แปลง path ให้คนอ่านรู้เรื่อง
 * targeting[0].root.children[1].value → Targeting rule #1 › Group › Condition #2 › value
 */
export function describePath(path: string): string {
  if (TOP_LEVEL_LABELS[path]) return TOP_LEVEL_LABELS[path]
  const toNumber = (index: string) => Number(index) + 1
  return path
    .replace(
      /^targeting\[(\d+)\]/,
      (_, i: string) => `Targeting rule #${toNumber(i)}`,
    )
    .replace(
      /^variations\[(\d+)\]/,
      (_, i: string) => `Variation #${toNumber(i)}`,
    )
    .replace(/\.root/g, ' › Group')
    .replace(
      /\.children\[(\d+)\]/g,
      (_, i: string) => ` › Condition #${toNumber(i)}`,
    )
    .replace(/\.children$/, ' › conditions')
    .replace(/\.variationId$/, ' › variation')
    .replace(/\.(\w+)$/, ' › $1')
}

/** แปลง error map ของฟอร์ม { path: issues[] } เป็น list สำหรับ error summary */
export function flattenErrorMap(
  map: Record<string, ReadonlyArray<unknown>> | undefined,
): Array<{ path: string; message: string }> {
  if (!map) return []
  return Object.entries(map).flatMap(([path, errors]) =>
    errorMessages(errors).map((message) => ({ path, message })),
  )
}
