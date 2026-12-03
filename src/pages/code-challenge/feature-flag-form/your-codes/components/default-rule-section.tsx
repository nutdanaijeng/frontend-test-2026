import { FieldError, fieldA11y } from './field-error'
import { Label, SectionCard } from './primitives'
import { VariationSelect } from './variation-select'
import { useFlagForm } from '../form/form-hook'

export function DefaultRuleSection() {
  const form = useFlagForm()
  return (
    <SectionCard
      title="Default Rule"
      description="variation ที่ใช้เมื่อไม่มี targeting rule ใดตรงเงื่อนไข"
    >
      <form.Field name="defaultVariationId">
        {(field) => (
          <div className="max-w-xs space-y-1.5">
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
    </SectionCard>
  )
}
