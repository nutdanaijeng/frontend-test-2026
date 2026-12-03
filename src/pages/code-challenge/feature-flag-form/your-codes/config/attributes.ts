export type AttributeType = 'string' | 'number' | 'boolean'

interface AttributePreset {
  key: string
  label: string
  type: AttributeType
  options?: Array<string>
}

// attribute ที่ใช้บ่อย ผู้ใช้ยังพิมพ์ attribute อื่นเองได้
// role อยู่ตรงนี้ เพราะในโจทย์ Role คือเงื่อนไขชนิดหนึ่ง เช่น role == 'admin'
export const ATTRIBUTES: Array<AttributePreset> = [
  { key: 'targetingKey', label: 'Targeting key (user id)', type: 'string' },
  {
    key: 'role',
    label: 'Role',
    type: 'string',
    options: ['admin', 'editor', 'viewer', 'beta-tester'],
  },
  {
    key: 'group',
    label: 'Group',
    type: 'string',
    options: ['beta', 'internal', 'early-access'],
  },
  { key: 'email', label: 'Email', type: 'string' },
  {
    key: 'country',
    label: 'Country',
    type: 'string',
    options: ['TH', 'US', 'JP', 'SG'],
  },
  {
    key: 'plan',
    label: 'Plan',
    type: 'string',
    options: ['free', 'pro', 'enterprise'],
  },
  { key: 'age', label: 'Age', type: 'number' },
  { key: 'premium', label: 'Premium user', type: 'boolean' },
]

export function getAttribute(key: string): AttributePreset | undefined {
  return ATTRIBUTES.find((attribute) => attribute.key === key.trim())
}
