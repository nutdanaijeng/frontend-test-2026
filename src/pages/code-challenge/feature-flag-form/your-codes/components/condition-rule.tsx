import { useField } from '@tanstack/react-form'
import { getAttribute } from '../config/attributes'
import { OPERATORS } from '../config/operators'
import { useFlagForm } from '../form/form-hook'
import { getValueType } from '../lib/rule'
import { ATTRIBUTE_LIST_ID, getOptionsListId } from './attribute-datalists'
import { FieldError, fieldA11y } from './field-error'
import { NativeSelect } from './primitives'
import { Input } from './text-input'
import type * as React from 'react'
import type { ChildPath } from '../form/field-paths'
import type { Operator } from '../config/operators'

interface ConditionRuleProps {
  path: ChildPath // เช่น targeting[0].root.children[1]
  label: string
  controls: React.ReactNode
}

// เงื่อนไข 1 แถว: attribute · operator · value
// แต่ละช่องผูกกับ field ของตัวเอง พิมพ์ช่องไหนก็ re-render แค่ช่องนั้น
export function ConditionRule({ path, label, controls }: ConditionRuleProps) {
  const form = useFlagForm()
  const attribute = useField({ form, name: `${path}.attribute` })
  const operator = useField({ form, name: `${path}.operator` })

  const attributeValue = attribute.state.value as string
  const operatorValue = operator.state.value as Operator

  return (
    <div className="flex flex-wrap items-start gap-2 rounded-lg border border-border bg-background p-2">
      {controls}

      <div className="min-w-32 flex-1">
        <Input
          {...fieldA11y(attribute.name, attribute.state.meta.errors)}
          aria-label={`${label} attribute`}
          list={ATTRIBUTE_LIST_ID}
          placeholder="attribute เช่น role"
          autoComplete="off"
          value={attributeValue}
          onBlur={attribute.handleBlur}
          onChange={(event) => attribute.handleChange(event.target.value)}
        />
        <FieldError
          path={attribute.name}
          errors={attribute.state.meta.errors}
        />
      </div>

      <NativeSelect
        aria-label={`${label} operator`}
        className="w-44"
        value={operatorValue}
        onChange={(event) => operator.handleChange(event.target.value)}
      >
        {OPERATORS.map((op) => (
          <option key={op.value} value={op.value}>
            {op.label}
          </option>
        ))}
      </NativeSelect>

      {/* is present (pr) ไม่ต้องกรอกค่า */}
      {operatorValue !== 'pr' && (
        <RuleValueInput
          path={path}
          label={label}
          attribute={attributeValue}
          operator={operatorValue}
        />
      )}
    </div>
  )
}

interface RuleValueInputProps {
  path: ChildPath // path ของ rule
  label: string
  attribute: string
  operator: Operator
}

function RuleValueInput({
  path,
  label,
  attribute,
  operator,
}: RuleValueInputProps) {
  const form = useFlagForm()
  const field = useField({ form, name: `${path}.value` })
  const value = field.state.value as string
  const type = getValueType({ attribute, operator, value })
  const preset = getAttribute(attribute)
  const a11y = {
    ...fieldA11y(field.name, field.state.meta.errors),
    'aria-label': `${label} value`,
  }

  let placeholder = 'value'
  if (operator === 'in') placeholder = 'ค่า1, ค่า2'
  else if (type === 'number') placeholder = 'ตัวเลข'

  return (
    <div className="min-w-32 flex-1">
      {type === 'boolean' && operator !== 'in' ? (
        <NativeSelect
          {...a11y}
          value={value}
          onBlur={field.handleBlur}
          onChange={(event) => field.handleChange(event.target.value)}
        >
          <option value="" disabled>
            เลือกค่า…
          </option>
          <option value="true">true</option>
          <option value="false">false</option>
        </NativeSelect>
      ) : (
        <Input
          {...a11y}
          // ถ้า attribute มีค่าแนะนำ (เช่น role) ให้ขึ้นรายการให้เลือก
          list={
            preset?.options && operator !== 'in'
              ? getOptionsListId(preset.key)
              : undefined
          }
          placeholder={placeholder}
          autoComplete="off"
          value={value}
          onBlur={field.handleBlur}
          onChange={(event) => field.handleChange(event.target.value)}
        />
      )}
      <FieldError path={field.name} errors={field.state.meta.errors} />
    </div>
  )
}
