import { ArrowDown, ArrowUp, GripVertical, Trash2 } from 'lucide-react'
import { Button } from '#/components/ui/button'
import { cn } from '#/lib/utils'
import { useNativeSortable } from '../hooks/use-native-sortable'
import type * as React from 'react'

interface SortableItemProps {
  listId: string
  index: number
  count: number
  label: string // ใช้เป็น aria-label เช่น "Targeting rule 1 › condition 2"
  onMove: (from: number, to: number) => void
  onRemove: () => void
  // ส่งปุ่มควบคุม (ลาก, ↑, ↓, ลบ) ให้ลูกเอาไปวางเองในตำแหน่งที่เหมาะ
  children: (controls: React.ReactNode) => React.ReactNode
}

export function SortableItem({
  listId,
  index,
  count,
  label,
  onMove,
  onRemove,
  children,
}: SortableItemProps) {
  const { itemProps, handleProps, isOver } = useNativeSortable({
    listId,
    index,
    onMove,
  })

  // ปุ่ม ↑/↓ มีไว้สำหรับคนใช้คีย์บอร์ดหรือจอสัมผัส ที่ลากไม่ได้
  const controls = (
    <div className="flex shrink-0 items-center gap-0.5">
      <span
        {...handleProps}
        title="ลากเพื่อเรียงลำดับ"
        aria-hidden
        className="cursor-grab rounded p-1 text-muted-foreground hover:bg-muted"
      >
        <GripVertical className="size-4" />
      </span>
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        aria-label={`Move ${label} up`}
        disabled={index === 0}
        onClick={() => onMove(index, index - 1)}
      >
        <ArrowUp />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        aria-label={`Move ${label} down`}
        disabled={index === count - 1}
        onClick={() => onMove(index, index + 1)}
      >
        <ArrowDown />
      </Button>
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        aria-label={`Remove ${label}`}
        className="text-muted-foreground hover:text-red-600"
        onClick={onRemove}
      >
        <Trash2 />
      </Button>
    </div>
  )

  return (
    <li
      {...itemProps}
      className={cn(
        'list-none rounded-lg',
        isOver && 'ring-2 ring-blue-400 ring-offset-2',
      )}
    >
      {children(controls)}
    </li>
  )
}
