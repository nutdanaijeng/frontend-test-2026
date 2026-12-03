import * as React from 'react'
import { cn } from '#/lib/utils'

// โปรเจกต์ยังไม่มี shadcn label / textarea / switch / select / badge / card
// เลยทำตัวเล็กๆ ไว้ใช้เอง โดยใช้ class แบบเดียวกับ shadcn หน้าตาจะได้เข้ากัน

const controlClass =
  'w-full min-w-0 rounded-lg border border-input bg-transparent px-2.5 py-1 text-sm transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-red-500 aria-invalid:ring-3 aria-invalid:ring-red-500/20 dark:bg-input/30'

export function Label({ className, ...props }: React.ComponentProps<'label'>) {
  return (
    <label
      className={cn('text-sm leading-none font-medium select-none', className)}
      {...props}
    />
  )
}

export function Textarea({
  className,
  ...props
}: React.ComponentProps<'textarea'>) {
  return (
    <textarea
      className={cn(controlClass, 'min-h-16 py-2', className)}
      {...props}
    />
  )
}

export function NativeSelect({
  className,
  ...props
}: React.ComponentProps<'select'>) {
  return (
    <select className={cn(controlClass, 'h-8 pr-7', className)} {...props} />
  )
}

interface SwitchProps extends Omit<
  React.ComponentProps<'button'>,
  'onChange' | 'value'
> {
  checked: boolean
  onCheckedChange: (checked: boolean) => void
}

export function Switch({
  checked,
  onCheckedChange,
  className,
  ...props
}: SwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onCheckedChange(!checked)}
      className={cn(
        'inline-flex h-5 w-9 shrink-0 items-center rounded-full border border-transparent transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50',
        checked ? 'bg-emerald-600' : 'bg-slate-300 dark:bg-slate-600',
        className,
      )}
      {...props}
    >
      <span
        className={cn(
          'block size-4 rounded-full bg-background shadow transition-transform',
          checked ? 'translate-x-4' : 'translate-x-0.5',
        )}
      />
    </button>
  )
}

const badgeVariants = {
  default: 'bg-slate-900 text-white dark:bg-slate-100 dark:text-slate-900',
  outline: 'border-border text-foreground',
  success:
    'border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-400',
  destructive: 'border-red-500/40 bg-red-500/10 text-red-600 dark:text-red-400',
  muted: 'bg-muted text-muted-foreground',
} as const

export function Badge({
  variant = 'default',
  className,
  ...props
}: React.ComponentProps<'span'> & { variant?: keyof typeof badgeVariants }) {
  return (
    <span
      className={cn(
        'inline-flex h-5 items-center gap-1 rounded-full border border-transparent px-2 text-xs font-medium whitespace-nowrap',
        badgeVariants[variant],
        className,
      )}
      {...props}
    />
  )
}

interface SectionCardProps extends React.ComponentProps<'section'> {
  title: string
  description?: React.ReactNode
  actions?: React.ReactNode
}

export function SectionCard({
  title,
  description,
  actions,
  className,
  children,
  ...props
}: SectionCardProps) {
  const headingId = React.useId()
  return (
    <section
      aria-labelledby={headingId}
      className={cn(
        'rounded-xl border border-border bg-card p-5 shadow-sm',
        className,
      )}
      {...props}
    >
      <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1">
          <h3 id={headingId} className="text-base font-semibold">
            {title}
          </h3>
          {description && (
            <p className="text-sm text-muted-foreground">{description}</p>
          )}
        </div>
        {actions}
      </div>
      {children}
    </section>
  )
}
