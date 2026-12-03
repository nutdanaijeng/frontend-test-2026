import Editor from '@monaco-editor/react'
import { ClientOnly } from '@tanstack/react-router'
import { Check, Copy } from 'lucide-react'
import { memo, useState } from 'react'
import { Button } from '#/components/ui/button'
import { Skeleton } from '#/components/ui/skeleton'
import { flattenErrorMap } from '../lib/errors'
import { toFlagConfig } from '../lib/to-output'
import { toDraft } from '../form/form-values'
import { Badge } from './primitives'
import { useFlagForm } from '../form/form-hook'

const EDITOR_HEIGHT = 560

const EDITOR_OPTIONS = {
  readOnly: true,
  domReadOnly: true,
  minimap: { enabled: false },
  scrollBeyondLastLine: false,
  fontSize: 13,
  tabSize: 2,
  wordWrap: 'on',
  automaticLayout: true,
  renderLineHighlight: 'none',
} as const

const EditorLoading = () => (
  <div className="space-y-2 p-4" style={{ height: EDITOR_HEIGHT }}>
    <Skeleton className="h-4 w-1/3" />
    <Skeleton className="h-4 w-2/3" />
    <Skeleton className="h-4 w-1/2" />
    <p className="pt-2 text-xs text-muted-foreground">Loading editor…</p>
  </div>
)

// Monaco ต้องใช้ window จึง render ฝั่ง client เท่านั้น (ClientOnly)
// ฝั่ง server จะแสดง skeleton ไปก่อน
const JsonEditor = memo(function MonacoJsonEditor({
  value,
}: {
  value: string
}) {
  return (
    <ClientOnly fallback={<EditorLoading />}>
      <Editor
        height={EDITOR_HEIGHT}
        language="json"
        theme="vs-dark"
        value={value}
        options={EDITOR_OPTIONS}
        loading={<EditorLoading />}
      />
    </ClientOnly>
  )
})

// ใช้ form.Subscribe ดึงค่าทั้งฟอร์มมาแสดง จึง re-render เฉพาะกล่องนี้
export function JsonPreview() {
  const form = useFlagForm()
  return (
    <div className="overflow-hidden rounded-xl border border-border bg-[#1e1e1e]">
      <div className="flex items-center justify-between gap-2 border-b border-white/10 px-4 py-2">
        <span className="font-mono text-xs text-slate-400">
          flag-config.json
        </span>
        <div className="flex items-center gap-2">
          <form.Subscribe
            selector={(state) =>
              flattenErrorMap(state.errorMap.onChange).length
            }
          >
            {(count) =>
              count === 0 ? (
                <Badge variant="success">Valid</Badge>
              ) : (
                <Badge variant="destructive">Invalid · {count} errors</Badge>
              )
            }
          </form.Subscribe>
          <CopyButton />
        </div>
      </div>
      <form.Subscribe selector={(state) => state.values}>
        {(values) => (
          <JsonEditor
            value={JSON.stringify(toFlagConfig(toDraft(values)), null, 2)}
          />
        )}
      </form.Subscribe>
    </div>
  )
}

// กดแล้ว submit ฟอร์มเพื่อตรวจทั้งหมด ถ้าผ่านค่อย copy JSON
function CopyButton() {
  const form = useFlagForm()
  const [status, setStatus] = useState<
    'idle' | 'copied' | 'invalid' | 'failed'
  >('idle')

  const handleClick = async () => {
    await form.handleSubmit()
    if (!form.state.isValid) {
      setStatus('invalid')
      return
    }
    try {
      await navigator.clipboard.writeText(
        JSON.stringify(toFlagConfig(toDraft(form.state.values)), null, 2),
      )
      setStatus('copied')
    } catch {
      setStatus('failed')
    }
    setTimeout(() => setStatus('idle'), 2000)
  }

  return (
    <Button
      type="button"
      size="xs"
      variant="secondary"
      onClick={handleClick}
      aria-live="polite"
    >
      {status === 'copied' ? <Check /> : <Copy />}
      {status === 'copied'
        ? 'Copied'
        : status === 'invalid'
          ? 'แก้ error ก่อน copy'
          : status === 'failed'
            ? 'Copy ไม่สำเร็จ'
            : 'Copy JSON'}
    </Button>
  )
}
