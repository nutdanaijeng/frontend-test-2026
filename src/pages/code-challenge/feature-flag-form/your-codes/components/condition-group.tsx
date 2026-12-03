import { useField, useStore } from '@tanstack/react-form'
import { FolderPlus, Plus } from 'lucide-react'
import { Button } from '#/components/ui/button'
import { cn } from '#/lib/utils'
import { MAX_GROUP_DEPTH } from '../config/limits'
import { useFlagForm } from '../form/form-hook'
import { createGroup, createRule } from '../lib/defaults'
import { fieldDomId } from '../lib/errors'
import { ConditionRule } from './condition-rule'
import { FieldError } from './field-error'
import { Badge } from './primitives'
import { SortableItem } from './sortable-item'
import type * as React from 'react'
import type { ChildPath, GroupPath } from '../form/field-paths'
import type { ConditionNode } from '../schema/condition.schema'

// สีขอบซ้ายตามชั้น จะได้แยกออกว่า group ไหนซ้อนอยู่ชั้นไหน
const DEPTH_COLORS = [
  'border-l-blue-500 bg-blue-500/[0.03]',
  'border-l-violet-500 bg-violet-500/[0.04]',
  'border-l-amber-500 bg-amber-500/[0.05]',
  'border-l-emerald-500 bg-emerald-500/[0.05]',
  'border-l-rose-500 bg-rose-500/[0.05]',
]

interface ConditionGroupProps {
  path: GroupPath // เช่น targeting[0].root หรือ targeting[0].root.children[2]
  depth: number
  label: string
  controls?: React.ReactNode
}

// group ของเงื่อนไข ถ้าลูกเป็น group ก็เรียก component ตัวเองซ้ำ (recursive)
export function ConditionGroup({
  path,
  depth,
  label,
  controls,
}: ConditionGroupProps) {
  const form = useFlagForm()
  const childrenPath = `${path}.children` as const
  const children = useField({ form, name: childrenPath, mode: 'array' })
  const combinator = useField({ form, name: `${path}.combinator` })
  const combinatorValue = combinator.state.value as 'and' | 'or'

  // field แบบ array จะ re-render เฉพาะตอนจำนวนเปลี่ยน
  // ตอนลากสลับลำดับ จำนวนไม่เปลี่ยน เลยต้อง subscribe ลำดับ id เพิ่ม
  // (คืนเป็น string เพราะ useStore เทียบค่าด้วย === ถ้าคืน array ใหม่จะ re-render ทุกครั้ง)
  // ใส่ ?? [] เพราะตอนลบ group ตัว store อัปเดตก่อน React จะ unmount component นี้
  // ช่วงสั้นๆ นั้นค่าจะเป็น undefined
  const idList = useStore(children.store, (state) =>
    ((state.value ?? []) as Array<ConditionNode>)
      .map((node) => node.id)
      .join(','),
  )
  const ids = idList === '' ? [] : idList.split(',')
  const nodes = (children.state.value ?? []) as Array<ConditionNode>
  const canAddGroup = depth < MAX_GROUP_DEPTH

  // ใช้ pushValue ไม่ได้ เพราะ path ใน tree TypeScript ไม่รู้ว่า item เป็นชนิดไหน
  // (children มี type เป็น unknown[] ดู form/form-values.ts) เลยต่อ array เอง
  const addChild = (node: ConditionNode) =>
    children.handleChange((prev: unknown) => [
      ...((prev ?? []) as Array<ConditionNode>),
      node,
    ])

  return (
    <div
      id={fieldDomId(path)}
      role="group"
      aria-label={label}
      className={cn(
        'space-y-2 rounded-lg border border-l-4 border-border p-3',
        DEPTH_COLORS[depth % DEPTH_COLORS.length],
      )}
    >
      <div className="flex flex-wrap items-center gap-2">
        {controls}
        <Badge variant="muted">
          {depth === 0 ? 'IF' : `Group · level ${depth + 1}`}
        </Badge>
        <CombinatorToggle
          label={label}
          value={combinatorValue}
          onChange={(value) => combinator.handleChange(value)}
        />
      </div>

      <ul id={fieldDomId(childrenPath)} className="space-y-2">
        {ids.map((id, index) => {
          const childPath: ChildPath = `${childrenPath}[${index}]`
          const childLabel = `${label} › condition ${index + 1}`
          return (
            <SortableItem
              key={id}
              listId={childrenPath}
              index={index}
              count={ids.length}
              label={childLabel}
              onMove={(from, to) => children.moveValue(from, to)}
              onRemove={() => children.removeValue(index)}
            >
              {(itemControls) => (
                <div className="flex gap-2">
                  {/* คำว่า AND/OR หน้าเงื่อนไขตัวที่ 2 เป็นต้นไป */}
                  <span className="w-9 shrink-0 pt-2 text-right text-[11px] font-semibold text-muted-foreground uppercase">
                    {index === 0 ? '' : combinatorValue}
                  </span>
                  <div className="min-w-0 flex-1">
                    {nodes[index].kind === 'group' ? (
                      <ConditionGroup
                        path={childPath}
                        depth={depth + 1}
                        label={childLabel}
                        controls={itemControls}
                      />
                    ) : (
                      <ConditionRule
                        path={childPath}
                        label={childLabel}
                        controls={itemControls}
                      />
                    )}
                  </div>
                </div>
              )}
            </SortableItem>
          )
        })}
      </ul>

      <FieldError path={childrenPath} errors={children.state.meta.errors} />

      <div className="flex flex-wrap gap-2 pl-11">
        <Button
          type="button"
          variant="outline"
          size="xs"
          onClick={() => addChild(createRule())}
        >
          <Plus /> Condition
        </Button>
        <Button
          type="button"
          variant="outline"
          size="xs"
          disabled={!canAddGroup}
          title={
            canAddGroup
              ? undefined
              : `ซ้อน Group ได้สูงสุด ${MAX_GROUP_DEPTH + 1} ชั้น`
          }
          onClick={() => addChild(createGroup())}
        >
          <FolderPlus /> Group
        </Button>
      </div>
    </div>
  )
}

interface CombinatorToggleProps {
  label: string
  value: 'and' | 'or'
  onChange: (value: 'and' | 'or') => void
}

function CombinatorToggle({ label, value, onChange }: CombinatorToggleProps) {
  return (
    <>
      <div
        role="radiogroup"
        aria-label={`${label} combinator`}
        className="inline-flex rounded-lg border border-border bg-background p-0.5"
      >
        {(['and', 'or'] as const).map((option) => (
          <button
            key={option}
            type="button"
            role="radio"
            aria-checked={value === option}
            onClick={() => onChange(option)}
            className={cn(
              'rounded-md px-2.5 py-0.5 text-xs font-semibold uppercase',
              value === option
                ? 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900'
                : 'text-muted-foreground hover:bg-muted',
            )}
          >
            {option}
          </button>
        ))}
      </div>
      <span className="text-xs text-muted-foreground">
        {value === 'and'
          ? 'ทุกเงื่อนไขต้องเป็นจริง'
          : 'เงื่อนไขใดเงื่อนไขหนึ่งเป็นจริง'}
      </span>
    </>
  )
}
