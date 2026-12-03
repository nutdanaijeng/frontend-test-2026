import Header from '#/components/features/header'
import { FeatureFlagEditor } from './feature-flag-editor'

function YourCode() {
  return (
    <section>
      <Header
        title="Feature Flag Editor"
        subTitle="สร้าง Feature Flag พร้อม targeting rules แบบซ้อนกันได้ และดู JSON output แบบ real-time"
      />
      <FeatureFlagEditor />
    </section>
  )
}

export default YourCode
