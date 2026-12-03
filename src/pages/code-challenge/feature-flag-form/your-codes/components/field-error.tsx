import { CircleAlert } from 'lucide-react'
import { errorMessages, fieldDomId } from '../lib/errors'

// props ที่ผูก input กับข้อความ error ให้ screen reader อ่านได้
export function fieldA11y(path: string, errors: ReadonlyArray<unknown>) {
  const invalid = errorMessages(errors).length > 0
  return {
    id: fieldDomId(path),
    'aria-invalid': invalid || undefined,
    'aria-describedby': invalid ? `${fieldDomId(path)}-error` : undefined,
  }
}

interface FieldErrorProps {
  path: string
  errors: ReadonlyArray<unknown>
}

// ข้อความ error ใต้ field
export function FieldError({ path, errors }: FieldErrorProps) {
  const messages = errorMessages(errors)
  if (messages.length === 0) return null
  return (
    <div
      id={`${fieldDomId(path)}-error`}
      role="alert"
      className="mt-1 space-y-0.5"
    >
      {messages.map((message) => (
        <p
          key={message}
          className="flex items-start gap-1 text-xs text-red-600 dark:text-red-400"
        >
          <CircleAlert className="mt-px size-3 shrink-0" aria-hidden />
          {message}
        </p>
      ))}
    </div>
  )
}
