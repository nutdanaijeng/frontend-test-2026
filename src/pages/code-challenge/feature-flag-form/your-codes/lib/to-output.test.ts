import { describe, expect, it } from 'vitest'
import { createExampleDraft } from './defaults'
import { toFlagConfig } from './to-output'

describe('toFlagConfig', () => {
  it('reproduces expected.json from the example draft', () => {
    const output = toFlagConfig(createExampleDraft())
    // ลำดับ key มีผลกับสิ่งที่แสดงใน preview จึงเทียบเป็น JSON string
    expect(JSON.stringify(output)).toBe(
      JSON.stringify({
        flags: {
          'my-new-feature': {
            variations: { on: true, off: false },
            targeting: [
              { query: "group == 'beta'", percentage: 50, variation: 'on' },
            ],
            defaultRule: { variation: 'off' },
          },
        },
      }),
    )
  })

  it('omits percentage when not set', () => {
    const draft = createExampleDraft()
    draft.targeting[0].percentage = undefined
    expect(toFlagConfig(draft).flags['my-new-feature'].targeting[0]).toEqual({
      query: "group == 'beta'",
      variation: 'on',
    })
  })

  it('adds disable and metadata only when needed', () => {
    const draft = {
      ...createExampleDraft(),
      enabled: false,
      description: '  New checkout  ',
    }
    const flag = toFlagConfig(draft).flags['my-new-feature']
    expect(flag.disable).toBe(true)
    expect(flag.metadata).toEqual({ description: 'New checkout' })
  })

  it('writes variation names (not ids) and follows renames', () => {
    const draft = createExampleDraft()
    draft.variations[0].name = 'enabled'
    const flag = toFlagConfig(draft).flags['my-new-feature']
    expect(flag.targeting[0].variation).toBe('enabled')
    expect(flag.defaultRule.variation).toBe('off')
  })

  it('parses variation values by type', () => {
    const draft = {
      ...createExampleDraft(),
      variationType: 'json' as const,
      variations: [
        { id: 'a', name: 'blue', value: '{"color":"blue"}' },
        { id: 'b', name: 'broken', value: '{oops' },
      ],
    }
    expect(toFlagConfig(draft).flags['my-new-feature'].variations).toEqual({
      blue: { color: 'blue' },
      broken: '{oops', // ค่าที่ผิดยังแสดงเป็นข้อความดิบใน preview
    })
  })
})
