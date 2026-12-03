import { Plus, Trash2 } from 'lucide-react'
import { Button } from '#/components/ui/button'
import { Input } from './text-input'
import { createVariation } from '../lib/defaults'
import { fieldDomId } from '../lib/errors'
import {
  VARIATION_TYPES,
  defaultVariationValue,
  parseVariationValue,
} from '../lib/variation-value'
import { FieldError, fieldA11y } from './field-error'
import { Label, NativeSelect, SectionCard, Textarea } from './primitives'
import { useFlagForm } from '../form/form-hook'
import type { VariationType } from '../lib/variation-value'

export function VariationsSection() {
  const form = useFlagForm()
  return (
    <SectionCard
      title="Variations"
      description="ค่าที่ Flag สามารถคืนได้ เช่น on = true, off = false"
      actions={
        <form.Field name="variationType">
          {(field) => (
            <div className="flex items-center gap-2">
              <Label htmlFor={fieldA11y(field.name, []).id}>Type</Label>
              <NativeSelect
                id={fieldA11y(field.name, []).id}
                className="w-28"
                value={field.state.value}
                onChange={(event) => {
                  const type = event.target.value as VariationType
                  // ค่าเดิมที่ใช้กับชนิดใหม่ไม่ได้ ให้เปลี่ยนเป็นค่าเริ่มต้นของชนิดนั้น
                  const variations = form.state.values.variations.map(
                    (variation, index) =>
                      parseVariationValue(variation.value, type).ok
                        ? variation
                        : {
                            ...variation,
                            value: defaultVariationValue(type, index),
                          },
                  )
                  form.setFieldValue('variations', variations)
                  field.handleChange(type)
                }}
              >
                {VARIATION_TYPES.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </NativeSelect>
            </div>
          )}
        </form.Field>
      }
    >
      <form.Field name="variations" mode="array">
        {(field) => (
          <div id={fieldDomId(field.name)} className="space-y-3">
            <ul className="space-y-2">
              {field.state.value.map((variation, index) => (
                <VariationRow
                  key={variation.id}
                  index={index}
                  onRemove={() => field.removeValue(index)}
                />
              ))}
            </ul>
            <FieldError path={field.name} errors={field.state.meta.errors} />
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                field.pushValue(
                  createVariation(
                    form.state.values.variationType,
                    field.state.value.length,
                  ),
                )
              }
            >
              <Plus /> Add variation
            </Button>
          </div>
        )}
      </form.Field>
    </SectionCard>
  )
}

interface VariationRowProps {
  index: number
  onRemove: () => void
}

// targeting / default rule อ้างถึง variation ด้วย id
// จึงเปลี่ยนชื่อได้เลย ไม่ต้องไปแก้จุดที่เลือกไว้
function VariationRow({ index, onRemove }: VariationRowProps) {
  const form = useFlagForm()

  return (
    <li className="grid grid-cols-[minmax(0,10rem)_minmax(0,1fr)_auto] items-start gap-2">
      <form.Field name={`variations[${index}].name`}>
        {(field) => (
          <div>
            <Input
              {...fieldA11y(field.name, field.state.meta.errors)}
              aria-label={`Variation ${index + 1} name`}
              placeholder="name"
              autoComplete="off"
              value={field.state.value}
              onBlur={field.handleBlur}
              onChange={(event) => field.handleChange(event.target.value)}
            />
            <FieldError path={field.name} errors={field.state.meta.errors} />
          </div>
        )}
      </form.Field>

      <form.Subscribe selector={(state) => state.values.variationType}>
        {(type) => (
          <form.Field name={`variations[${index}].value`}>
            {(field) => {
              const common = {
                ...fieldA11y(field.name, field.state.meta.errors),
                'aria-label': `Variation ${index + 1} value`,
                onBlur: field.handleBlur,
              }
              return (
                <div>
                  {type === 'boolean' ? (
                    <NativeSelect
                      {...common}
                      value={field.state.value}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                    >
                      <option value="true">true</option>
                      <option value="false">false</option>
                    </NativeSelect>
                  ) : type === 'json' ? (
                    <Textarea
                      {...common}
                      rows={2}
                      className="font-mono text-xs"
                      value={field.state.value}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                    />
                  ) : (
                    <Input
                      {...common}
                      inputMode={type === 'number' ? 'decimal' : undefined}
                      placeholder={type === 'number' ? '0' : 'value'}
                      value={field.state.value}
                      onChange={(event) =>
                        field.handleChange(event.target.value)
                      }
                    />
                  )}
                  <FieldError
                    path={field.name}
                    errors={field.state.meta.errors}
                  />
                </div>
              )
            }}
          </form.Field>
        )}
      </form.Subscribe>

      <Button
        type="button"
        variant="ghost"
        size="icon-sm"
        aria-label={`Remove variation ${index + 1}`}
        className="text-muted-foreground hover:text-red-600"
        onClick={onRemove}
      >
        <Trash2 />
      </Button>
    </li>
  )
}
