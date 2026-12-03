import { useStore } from '@tanstack/react-form'
import { useFlagForm } from '../form/form-hook'
import { NativeSelect } from './primitives'
import type * as React from 'react'

// ตัวคั่นที่ไม่มีทางอยู่ในชื่อ variation
const ITEM_SEPARATOR = '\u0001'
const ID_SEPARATOR = '\u0002'

interface VariationSelectProps extends Omit<
  React.ComponentProps<'select'>,
  'value' | 'onChange'
> {
  value: string // id ของ variation
  onValueChange: (value: string) => void
}

// dropdown เลือก variation: ค่าที่เก็บคือ id ส่วนที่แสดงคือชื่อ
export function VariationSelect({
  value,
  onValueChange,
  ...props
}: VariationSelectProps) {
  const form = useFlagForm()
  // คืนเป็น string ที่ต่อกัน จะได้ re-render เฉพาะตอน id/ชื่อ variation เปลี่ยน
  // ไม่ใช่ทุกครั้งที่พิมพ์ช่องอื่น
  const joined = useStore(form.store, (state) =>
    state.values.variations
      .map((v) => `${v.id}${ID_SEPARATOR}${v.name.trim()}`)
      .join(ITEM_SEPARATOR),
  )
  const options = joined.split(ITEM_SEPARATOR).map((item) => {
    const [id, name] = item.split(ID_SEPARATOR)
    return { id, name }
  })
  const missing = value !== '' && !options.some((o) => o.id === value)

  return (
    <NativeSelect
      value={value}
      onChange={(event) => onValueChange(event.target.value)}
      {...props}
    >
      <option value="" disabled>
        เลือก variation…
      </option>
      {missing && <option value={value}>(variation ที่ถูกลบ)</option>}
      {options.map((option, index) => (
        <option key={option.id} value={option.id}>
          {option.name || `(variation #${index + 1} ยังไม่มีชื่อ)`}
        </option>
      ))}
    </NativeSelect>
  )
}
