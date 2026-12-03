import { Input as BaseInput } from '#/components/ui/input'
import { cn } from '#/lib/utils'
import type * as React from 'react'

// ใช้ Input ของ shadcn แต่เพิ่มขอบสีแดงตอนค่าผิด
// เพราะ theme ของโปรเจกต์กำหนดสี --destructive ไว้แค่ใน dark mode
// ใน light mode ขอบ error เลยไม่มีสี
export function Input({ className, ...props }: React.ComponentProps<'input'>) {
  return (
    <BaseInput
      className={cn(
        'aria-invalid:border-red-500 aria-invalid:ring-red-500/20',
        className,
      )}
      {...props}
    />
  )
}
