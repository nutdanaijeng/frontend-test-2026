// operator ที่ใช้ได้ใน query ของ GO Feature Flag (ไวยากรณ์ nikunjy/rules)
// อยากเพิ่ม operator ใหม่ ก็เพิ่มบรรทัดใน array นี้
export const OPERATORS = [
  { value: 'eq', label: 'equals (==)', symbol: '==' },
  { value: 'ne', label: 'not equals (!=)', symbol: '!=' },
  { value: 'lt', label: 'less than (<)', symbol: '<' },
  { value: 'le', label: 'less or equal (<=)', symbol: '<=' },
  { value: 'gt', label: 'greater than (>)', symbol: '>' },
  { value: 'ge', label: 'greater or equal (>=)', symbol: '>=' },
  { value: 'co', label: 'contains (co)', symbol: 'co' },
  { value: 'sw', label: 'starts with (sw)', symbol: 'sw' },
  { value: 'ew', label: 'ends with (ew)', symbol: 'ew' },
  { value: 'in', label: 'is one of (in)', symbol: 'in' },
  { value: 'pr', label: 'is present (pr)', symbol: 'pr' },
] as const

export type Operator = (typeof OPERATORS)[number]['value']

// z.enum ต้องการ array ที่มีอย่างน้อย 1 ตัว
export const OPERATOR_VALUES = OPERATORS.map((op) => op.value) as [
  Operator,
  ...Array<Operator>,
]

// operator ที่ค่าต้องเป็นตัวเลข
export const NUMBER_OPERATORS: ReadonlyArray<Operator> = [
  'lt',
  'le',
  'gt',
  'ge',
]

export function getOperatorSymbol(operator: Operator): string {
  return OPERATORS.find((op) => op.value === operator)?.symbol ?? operator
}
