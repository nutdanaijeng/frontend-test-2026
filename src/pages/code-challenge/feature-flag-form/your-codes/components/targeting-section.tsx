import { useStore } from '@tanstack/react-form'
import { Plus } from 'lucide-react'
import { Button } from '#/components/ui/button'
import { buildGroupQuery } from '../lib/build-query'
import { createTargetingRule } from '../lib/defaults'
import { fieldDomId } from '../lib/errors'
import { toDraft, toFormTargetingRule } from '../form/form-values'
import { ConditionGroup } from './condition-group'
import { FieldError, fieldA11y } from './field-error'
import { Badge, Label, SectionCard } from './primitives'
import { SortableItem } from './sortable-item'
import { VariationSelect } from './variation-select'
import { Input } from './text-input'
import { useFlagForm } from '../form/form-hook'
import type * as React from 'react'

export function TargetingSection() {
  const form = useFlagForm()
  // subscribe ลำดับ id ด้วย เพื่อให้ตอนสลับลำดับแสดงผลด้วย (เหตุผลเดียวกับใน ConditionGroup)
  const ids = useStore(form.store, (state) =>
    state.values.targeting.map((rule) => rule.id).join('|'),
  )
  const order = ids ? ids.split('|') : []

  return (
    <SectionCard
      title="Targeting Rules"
      description="ตรวจทีละ rule จากบนลงล่าง rule แรกที่เงื่อนไขตรงจะถูกใช้ ลากหรือกด ↑/↓ เพื่อเรียงลำดับ"
    >
      <form.Field name="targeting" mode="array">
        {(field) => (
          <div className="space-y-4">
            {order.length === 0 && (
              <p className="rounded-lg border border-dashed border-border p-4 text-center text-sm text-muted-foreground">
                ยังไม่มี targeting rule ผู้ใช้ทุกคนจะได้ default rule
              </p>
            )}
            <ul className="space-y-4">
              {order.map((id, index) => (
                <SortableItem
                  key={id}
                  listId="targeting"
                  index={index}
                  count={order.length}
                  label={`Targeting rule ${index + 1}`}
                  onMove={(from, to) => field.moveValue(from, to)}
                  onRemove={() => field.removeValue(index)}
                >
                  {(controls) => (
                    <TargetingRuleCard index={index} controls={controls} />
                  )}
                </SortableItem>
              ))}
            </ul>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() =>
                field.pushValue(
                  toFormTargetingRule(
                    createTargetingRule(
                      form.state.values.variations.at(0)?.id ?? '',
                    ),
                  ),
                )
              }
            >
              <Plus /> Add targeting rule
            </Button>
          </div>
        )}
      </form.Field>
    </SectionCard>
  )
}

interface TargetingRuleCardProps {
  index: number
  controls: React.ReactNode
}

function TargetingRuleCard({ index, controls }: TargetingRuleCardProps) {
  const form = useFlagForm()
  const base = `targeting[${index}]` as const

  return (
    <div className="space-y-3 rounded-xl border border-border bg-card p-3 shadow-xs">
      <div className="flex flex-wrap items-center gap-2">
        {controls}
        <span className="text-sm font-semibold">Rule #{index + 1}</span>
      </div>

      <ConditionGroup
        path={`${base}.root`}
        depth={0}
        label={`Targeting rule ${index + 1}`}
      />

      <QueryPreview index={index} />

      <div className="grid gap-3 sm:grid-cols-2">
        <form.Field name={`${base}.percentage`}>
          {(field) => (
            <div className="space-y-1.5">
              <Label htmlFor={fieldA11y(field.name, []).id}>
                Percentage{' '}
                <span className="text-xs text-muted-foreground">
                  (0–100, ไม่บังคับ)
                </span>
              </Label>
              <Input
                {...fieldA11y(field.name, field.state.meta.errors)}
                type="number"
                min={0}
                max={100}
                step={1}
                placeholder="เช่น 50"
                value={field.state.value ?? ''}
                onBlur={field.handleBlur}
                onChange={(event) =>
                  field.handleChange(
                    event.target.value === ''
                      ? undefined
                      : event.target.valueAsNumber,
                  )
                }
              />
              <FieldError path={field.name} errors={field.state.meta.errors} />
            </div>
          )}
        </form.Field>

        <form.Field name={`${base}.variationId`}>
          {(field) => (
            <div className="space-y-1.5">
              <Label htmlFor={fieldA11y(field.name, []).id}>
                Serve variation
              </Label>
              <VariationSelect
                {...fieldA11y(field.name, field.state.meta.errors)}
                value={field.state.value}
                onBlur={field.handleBlur}
                onValueChange={field.handleChange}
              />
              <FieldError path={field.name} errors={field.state.meta.errors} />
            </div>
          )}
        </form.Field>
      </div>

      <form.Subscribe
        selector={(state) => state.errorMap.onChange?.[`${base}.root`]}
      >
        {(errors) => <FieldError path={`${base}.root`} errors={errors ?? []} />}
      </form.Subscribe>
    </div>
  )
}

// แสดง query ของ rule นี้ re-render เฉพาะตอนข้อความ query เปลี่ยน
function QueryPreview({ index }: { index: number }) {
  const form = useFlagForm()
  const query = useStore(form.store, (state) => {
    const rule = toDraft(state.values).targeting.at(index)
    return rule ? buildGroupQuery(rule.root) : ''
  })
  return (
    <div className="flex items-start gap-2 rounded-lg bg-muted/60 px-3 py-2">
      <Badge variant="outline" className="mt-0.5">
        query
      </Badge>
      <code
        id={fieldDomId(`targeting[${index}].query`)}
        className="font-mono text-xs break-all"
      >
        {query || '—'}
      </code>
    </div>
  )
}
