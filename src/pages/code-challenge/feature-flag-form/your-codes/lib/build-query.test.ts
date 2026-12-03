import { describe, expect, it } from 'vitest'
import { buildGroupQuery, buildRuleQuery } from './build-query'
import { createGroup, createRule } from './defaults'
import { validateRule } from './rule'

describe('buildRuleQuery', () => {
  it('formats string equality with single quotes', () => {
    expect(
      buildRuleQuery(
        createRule({ attribute: 'group', operator: 'eq', value: 'beta' }),
      ),
    ).toBe("group == 'beta'")
  })

  it('leaves numbers and booleans unquoted', () => {
    expect(
      buildRuleQuery(
        createRule({ attribute: 'age', operator: 'ge', value: '18' }),
      ),
    ).toBe('age >= 18')
    expect(
      buildRuleQuery(
        createRule({ attribute: 'premium', operator: 'eq', value: 'true' }),
      ),
    ).toBe('premium == true')
  })

  it('treats custom attributes with numeric operators as numbers', () => {
    expect(
      buildRuleQuery(
        createRule({ attribute: 'score', operator: 'gt', value: '7.5' }),
      ),
    ).toBe('score > 7.5')
  })

  it('formats list and present operators', () => {
    expect(
      buildRuleQuery(
        createRule({ attribute: 'country', operator: 'in', value: 'TH, US,' }),
      ),
    ).toBe("country in ['TH', 'US']")
    expect(
      buildRuleQuery(
        createRule({ attribute: 'email', operator: 'pr', value: '' }),
      ),
    ).toBe('email pr')
  })

  it('uses word operators for string matching', () => {
    expect(
      buildRuleQuery(
        createRule({ attribute: 'email', operator: 'ew', value: '@40.co.th' }),
      ),
    ).toBe("email ew '@40.co.th'")
  })

  it('escapes single quotes and backslashes in string values', () => {
    expect(
      buildRuleQuery(
        createRule({ attribute: 'name', operator: 'eq', value: "O'Brien" }),
      ),
    ).toBe("name == 'O\\'Brien'")
    expect(
      buildRuleQuery(
        createRule({ attribute: 'path', operator: 'sw', value: 'C:\\x' }),
      ),
    ).toBe("path sw 'C:\\\\x'")
    expect(
      buildRuleQuery(
        createRule({ attribute: 'team', operator: 'in', value: "a'b, c" }),
      ),
    ).toBe("team in ['a\\'b', 'c']")
  })

  it('accepts values that contain a single quote', () => {
    expect(
      validateRule({ attribute: 'name', operator: 'eq', value: "O'Brien" }),
    ).toEqual([])
  })

  it('still renders incomplete rules for the live preview', () => {
    expect(buildRuleQuery(createRule())).toBe("? == ''")
  })
})

describe('buildGroupQuery', () => {
  const role = (value: string) =>
    createRule({ attribute: 'role', operator: 'eq', value })

  it('joins children with the group combinator', () => {
    const group = createGroup({
      combinator: 'or',
      children: [role('admin'), role('editor')],
    })
    expect(buildGroupQuery(group)).toBe("role == 'admin' or role == 'editor'")
  })

  it('wraps nested groups in parentheses (3 levels)', () => {
    const level3 = createGroup({
      combinator: 'and',
      children: [
        createRule({ attribute: 'plan', operator: 'eq', value: 'pro' }),
        createRule({ attribute: 'age', operator: 'ge', value: '18' }),
      ],
    })
    const level2 = createGroup({
      combinator: 'or',
      children: [role('admin'), level3],
    })
    const root = createGroup({
      combinator: 'and',
      children: [
        createRule({ attribute: 'country', operator: 'in', value: 'TH' }),
        level2,
      ],
    })
    expect(buildGroupQuery(root)).toBe(
      "country in ['TH'] and (role == 'admin' or (plan == 'pro' and age >= 18))",
    )
  })

  it('does not wrap a nested group that has a single condition', () => {
    const root = createGroup({
      children: [createGroup({ children: [role('admin')] })],
    })
    expect(buildGroupQuery(root)).toBe("role == 'admin'")
  })

  it('skips empty groups', () => {
    const root = createGroup({
      children: [role('admin'), createGroup({ children: [] })],
    })
    expect(buildGroupQuery(root)).toBe("role == 'admin'")
  })
})
