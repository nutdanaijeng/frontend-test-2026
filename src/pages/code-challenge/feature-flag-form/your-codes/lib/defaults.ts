import { defaultVariationValue } from './variation-value'
import type { GroupNode, RuleNode } from '../schema/condition.schema'
import type {
  FlagDraft,
  TargetingRuleDraft,
  VariationDraft,
} from '../schema/flag.schema'
import type { VariationType } from './variation-value'

// ทุก item ใน array มี id เพื่อใช้เป็น React key (ไม่ใช้ index เพราะลากสลับลำดับได้)
function createId(): string {
  return crypto.randomUUID()
}

export function createRule(partial: Partial<RuleNode> = {}): RuleNode {
  return {
    id: createId(),
    kind: 'rule',
    attribute: '',
    operator: 'eq',
    value: '',
    ...partial,
  }
}

export function createGroup(partial: Partial<GroupNode> = {}): GroupNode {
  return {
    id: createId(),
    kind: 'group',
    combinator: 'and',
    children: [createRule()],
    ...partial,
  }
}

export function createTargetingRule(variationId: string): TargetingRuleDraft {
  return {
    id: createId(),
    root: createGroup(),
    percentage: undefined,
    variationId,
  }
}

export function createVariation(
  type: VariationType,
  index: number,
): VariationDraft {
  return { id: createId(), name: '', value: defaultVariationValue(type, index) }
}

// ค่าเริ่มต้นของฟอร์ม = ตัวอย่างใน expected.json
// ใช้ id คงที่ เพื่อให้ฝั่ง server กับ client ได้ค่าเดียวกัน
export function createExampleDraft(): FlagDraft {
  return {
    name: 'my-new-feature',
    description: '',
    enabled: true,
    variationType: 'boolean',
    variations: [
      { id: 'variation-on', name: 'on', value: 'true' },
      { id: 'variation-off', name: 'off', value: 'false' },
    ],
    targeting: [
      {
        id: 'targeting-1',
        root: {
          id: 'group-1',
          kind: 'group',
          combinator: 'and',
          children: [
            {
              id: 'rule-1',
              kind: 'rule',
              attribute: 'group',
              operator: 'eq',
              value: 'beta',
            },
          ],
        },
        percentage: 50,
        variationId: 'variation-on',
      },
    ],
    defaultVariationId: 'variation-off',
  }
}
