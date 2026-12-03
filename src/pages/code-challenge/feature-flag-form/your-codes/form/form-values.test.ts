import { FormApi } from '@tanstack/react-form'
import { describe, expect, it } from 'vitest'
import { createExampleDraft } from '../lib/defaults'
import { describePath, flattenErrorMap } from '../lib/errors'
import { flagFormSchema, toFormValues } from './form-values'

/**
 * ทดสอบกับ TanStack Form เวอร์ชันที่ติดตั้งจริง:
 * error จาก Zod ต้องไปอยู่ใน error map ตาม path ของ TanStack
 * รวมถึง path ลึกๆ ใน tree แบบ recursive
 */
describe('flagFormSchema with TanStack Form', () => {
  it('maps nested Zod issues to field paths', () => {
    const draft = createExampleDraft()
    draft.targeting[0].root.children[0] = {
      id: 'r',
      kind: 'rule',
      attribute: '',
      operator: 'eq',
      value: 'beta',
    }
    const form = new FormApi({
      defaultValues: toFormValues(draft),
      validators: { onChange: flagFormSchema },
    })
    form.mount()
    form.setFieldValue('name', '')

    const errors = flattenErrorMap(form.state.errorMap.onChange)
    const paths = errors.map((e) => e.path)
    expect(paths).toContain('name')
    expect(paths).toContain('targeting[0].root.children[0].attribute')
    expect(form.state.isValid).toBe(false)
  })

  it('is valid for the example draft', () => {
    const form = new FormApi({
      defaultValues: toFormValues(createExampleDraft()),
      validators: { onChange: flagFormSchema },
    })
    form.mount()
    form.setFieldValue('description', 'hello')
    expect(form.state.errorMap.onChange).toBeUndefined()
  })
})

describe('describePath', () => {
  it('turns form paths into readable locations', () => {
    expect(
      describePath('targeting[0].root.children[1].children[0].value'),
    ).toBe('Targeting rule #1 › Group › Condition #2 › Condition #1 › value')
    expect(describePath('variations[2].name')).toBe('Variation #3 › name')
    expect(describePath('targeting[1].variationId')).toBe(
      'Targeting rule #2 › variation',
    )
    expect(describePath('defaultVariationId')).toBe('Default rule › variation')
  })
})

describe('flagFormSchema serialization', () => {
  // กันบั๊กเดิม: devtools ของ TanStack จะ JSON.stringify options ตอน dev
  // ถ้าส่ง Zod schema แบบ recursive ไปตรงๆ dev server จะหยุดทำงาน
  it('can be JSON-serialized (no circular references)', () => {
    expect(() => JSON.stringify({ validators: flagFormSchema })).not.toThrow()
  })
})
