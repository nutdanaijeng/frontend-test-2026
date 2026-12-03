import { ATTRIBUTES } from '../config/attributes'

export const ATTRIBUTE_LIST_ID = 'ff-attribute-presets'

export function getOptionsListId(attributeKey: string): string {
  return `ff-attribute-options-${attributeKey}`
}

// รายการแนะนำสำหรับช่อง attribute และค่า (เช่น role: admin, editor, ...)
// render ครั้งเดียวทั้งหน้า แล้วทุกแถวใช้ร่วมกันผ่าน attribute list ของ <input>
export function AttributeDatalists() {
  return (
    <>
      <datalist id={ATTRIBUTE_LIST_ID}>
        {ATTRIBUTES.map((attribute) => (
          <option key={attribute.key} value={attribute.key}>
            {attribute.label} ({attribute.type})
          </option>
        ))}
      </datalist>
      {ATTRIBUTES.filter((attribute) => attribute.options).map((attribute) => (
        <datalist key={attribute.key} id={getOptionsListId(attribute.key)}>
          {attribute.options?.map((option) => (
            <option key={option} value={option} />
          ))}
        </datalist>
      ))}
    </>
  )
}
