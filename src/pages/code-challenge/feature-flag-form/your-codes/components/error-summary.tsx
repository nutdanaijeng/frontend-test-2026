import { CircleAlert, CircleCheck } from 'lucide-react'
import { describePath, fieldDomId, flattenErrorMap } from '../lib/errors'
import { useFlagForm } from '../form/form-hook'

// สรุป error ทั้งหมดจาก Zod กดแล้วกระโดดไปที่ field นั้น
export function ErrorSummary() {
  const form = useFlagForm()
  return (
    <form.Subscribe selector={(state) => state.errorMap.onChange}>
      {(errorMap) => {
        const errors = flattenErrorMap(errorMap)
        if (errors.length === 0) {
          return (
            <div
              role="status"
              className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-700 dark:text-emerald-400"
            >
              <CircleCheck className="size-4" aria-hidden />
              ข้อมูลถูกต้องครบถ้วน
            </div>
          )
        }
        return (
          <div
            role="alert"
            className="rounded-xl border border-red-500/40 bg-red-500/5 px-4 py-3 text-sm"
          >
            <p className="mb-2 flex items-center gap-2 font-semibold text-red-600 dark:text-red-400">
              <CircleAlert className="size-4" aria-hidden />
              พบข้อผิดพลาด {errors.length} รายการ
            </p>
            <ul className="space-y-1">
              {errors.map((error) => (
                <li key={`${error.path}:${error.message}`}>
                  <a
                    href={`#${fieldDomId(error.path)}`}
                    className="font-medium underline-offset-2 hover:underline"
                  >
                    {describePath(error.path)}
                  </a>
                  <span className="text-muted-foreground">
                    {' '}
                    — {error.message}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )
      }}
    </form.Subscribe>
  )
}
