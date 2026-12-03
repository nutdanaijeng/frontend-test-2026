import { AttributeDatalists } from './components/attribute-datalists'
import { DefaultRuleSection } from './components/default-rule-section'
import { ErrorSummary } from './components/error-summary'
import { JsonPreview } from './components/json-preview'
import { MetadataSection } from './components/metadata-section'
import { TargetingSection } from './components/targeting-section'
import { VariationsSection } from './components/variations-section'
import { flagFormOptions, useAppForm } from './form/form-hook'

// ฟอร์มอยู่ซ้าย JSON preview อยู่ขวา
// <form.AppForm> ใส่ form ลง context ให้ทุก component ข้างในเรียก useFlagForm() ได้
export function FeatureFlagEditor() {
  const form = useAppForm(flagFormOptions)

  return (
    <form.AppForm>
      <form
        noValidate
        onSubmit={(event) => {
          event.preventDefault()
          void form.handleSubmit()
        }}
        className="grid grid-cols-1 gap-5 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]"
      >
        <AttributeDatalists />
        <div className="space-y-5">
          <MetadataSection />
          <VariationsSection />
          <TargetingSection />
          <DefaultRuleSection />
        </div>
        <aside className="space-y-4 xl:sticky xl:top-4 xl:self-start">
          <JsonPreview />
          <ErrorSummary />
        </aside>
      </form>
    </form.AppForm>
  )
}
