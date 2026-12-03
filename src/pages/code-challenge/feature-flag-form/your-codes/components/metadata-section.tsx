import { Input } from './text-input'
import { FieldError, fieldA11y } from './field-error'
import { Label, SectionCard, Switch, Textarea } from './primitives'
import { useFlagForm } from '../form/form-hook'

export function MetadataSection() {
  const form = useFlagForm()
  return (
    <SectionCard
      title="Flag Metadata"
      description="ชื่อ คำอธิบาย และสถานะของ Flag"
    >
      <div className="space-y-4">
        <form.Field name="name">
          {(field) => (
            <div className="space-y-1.5">
              <Label htmlFor={fieldA11y(field.name, []).id}>
                Flag name <span className="text-red-600">*</span>
              </Label>
              <Input
                {...fieldA11y(field.name, field.state.meta.errors)}
                value={field.state.value}
                placeholder="my-new-feature"
                autoComplete="off"
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.target.value)}
              />
              <FieldError path={field.name} errors={field.state.meta.errors} />
            </div>
          )}
        </form.Field>

        <form.Field name="description">
          {(field) => (
            <div className="space-y-1.5">
              <Label htmlFor={fieldA11y(field.name, []).id}>Description</Label>
              <Textarea
                {...fieldA11y(field.name, field.state.meta.errors)}
                value={field.state.value}
                placeholder="อธิบายว่า Flag นี้ใช้ทำอะไร"
                rows={2}
                onBlur={field.handleBlur}
                onChange={(event) => field.handleChange(event.target.value)}
              />
              <FieldError path={field.name} errors={field.state.meta.errors} />
            </div>
          )}
        </form.Field>

        <form.Field name="enabled">
          {(field) => (
            <div className="flex items-center gap-3">
              <Switch
                id={fieldA11y(field.name, []).id}
                checked={field.state.value}
                onCheckedChange={field.handleChange}
              />
              <Label htmlFor={fieldA11y(field.name, []).id}>
                {field.state.value ? 'Enabled' : 'Disabled'}
              </Label>
              <span className="text-xs text-muted-foreground">
                {field.state.value
                  ? 'Flag ทำงานตาม targeting rules'
                  : 'ปิด Flag: output จะมี "disable": true'}
              </span>
            </div>
          )}
        </form.Field>
      </div>
    </SectionCard>
  )
}
