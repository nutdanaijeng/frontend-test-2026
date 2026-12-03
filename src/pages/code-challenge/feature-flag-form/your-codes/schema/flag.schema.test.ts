import { describe, expect, it } from 'vitest'
import { createExampleDraft, createGroup, createRule } from '../lib/defaults'
import { flagDraftSchema } from './flag.schema'
import type { FlagDraft } from './flag.schema'

function issuesOf(draft: FlagDraft) {
  const result = flagDraftSchema.safeParse(draft)
  if (result.success) return []
  return result.error.issues.map((issue) => ({
    path: issue.path.join('.'),
    message: issue.message,
  }))
}

describe('flagDraftSchema', () => {
  it('accepts the example draft', () => {
    expect(issuesOf(createExampleDraft())).toEqual([])
  })

  it('rejects an empty flag name', () => {
    const issues = issuesOf({ ...createExampleDraft(), name: '   ' })
    expect(issues).toContainEqual({
      path: 'name',
      message: 'กรุณาตั้งชื่อ Flag (ห้ามว่าง)',
    })
  })

  it('rejects flag names with spaces', () => {
    expect(
      issuesOf({ ...createExampleDraft(), name: 'my feature' })[0].path,
    ).toBe('name')
  })

  it('rejects duplicate and empty variation names, and bad values', () => {
    const draft = createExampleDraft()
    draft.variations = [
      { id: '1', name: 'on', value: 'true' },
      { id: '2', name: 'on', value: 'maybe' },
      { id: '3', name: '', value: 'false' },
    ]
    const paths = issuesOf(draft).map((i) => i.path)
    expect(paths).toContain('variations.1.name')
    expect(paths).toContain('variations.1.value')
    expect(paths).toContain('variations.2.name')
  })

  it('requires at least two variations', () => {
    const draft = createExampleDraft()
    draft.variations = [draft.variations[0]]
    draft.defaultVariationId = 'variation-on'
    expect(issuesOf(draft).map((i) => i.path)).toContain('variations')
  })

  it('rejects references to variations that do not exist', () => {
    const draft = createExampleDraft()
    // ลบ variation "off" ที่ default rule เลือกไว้
    draft.variations = [
      draft.variations[0],
      { id: 'variation-new', name: 'new', value: 'false' },
    ]
    draft.targeting[0].variationId = 'deleted-id'
    const paths = issuesOf(draft).map((i) => i.path)
    expect(paths).toEqual(
      expect.arrayContaining(['targeting.0.variationId', 'defaultVariationId']),
    )
  })

  it('keeps references when a variation is renamed', () => {
    const draft = createExampleDraft()
    draft.variations[0].name = 'enabled'
    expect(issuesOf(draft)).toEqual([])
  })

  it('validates percentage range', () => {
    const draft = createExampleDraft()
    draft.targeting[0].percentage = 120
    expect(issuesOf(draft)).toContainEqual({
      path: 'targeting.0.percentage',
      message: 'percentage ต้องไม่เกิน 100',
    })
  })

  it('validates rules at every nesting level', () => {
    const draft = createExampleDraft()
    draft.targeting[0].root = createGroup({
      children: [
        createRule({ attribute: 'role', value: 'admin' }),
        createGroup({
          children: [
            createGroup({
              children: [
                createRule({ attribute: 'age', operator: 'gt', value: 'old' }),
              ],
            }),
            createRule({ attribute: '', value: 'x' }),
          ],
        }),
        createGroup({ children: [] }),
      ],
    })
    const paths = issuesOf(draft).map((i) => i.path)
    expect(paths).toEqual(
      expect.arrayContaining([
        'targeting.0.root.children.1.children.0.children.0.value',
        'targeting.0.root.children.1.children.1.attribute',
        'targeting.0.root.children.2.children',
      ]),
    )
  })

  it('rejects groups nested deeper than the limit', () => {
    let group = createGroup()
    for (let i = 0; i < 5; i++) group = createGroup({ children: [group] })
    const draft = createExampleDraft()
    draft.targeting[0].root = group
    expect(issuesOf(draft).map((i) => i.path)).toContain('targeting.0.root')
  })
})

describe('flag name errors', () => {
  it('reports only "ห้ามว่าง" for an empty name (format check is skipped)', () => {
    const result = flagDraftSchema.safeParse({
      ...createExampleDraft(),
      name: '',
    })
    const nameIssues = result.success
      ? []
      : result.error.issues.filter((i) => i.path.join('.') === 'name')
    expect(nameIssues.map((i) => i.message)).toEqual([
      'กรุณาตั้งชื่อ Flag (ห้ามว่าง)',
    ])
  })
})
