import {
  createFormHook,
  createFormHookContexts,
  formOptions,
} from '@tanstack/react-form'
import { createExampleDraft } from '../lib/defaults'
import { flagFormSchema, toFormValues } from './form-values'

// ส่ง form ผ่าน React context แทนการส่งเป็น props ทุกชั้น
// component ไหนอยากใช้ form ก็เรียก useFlagForm() ได้เลย (ต้องอยู่ใน <form.AppForm>)
const { fieldContext, formContext } = createFormHookContexts()

// ใช้ schema ตัวเดียวกันทั้งตอนพิมพ์ (onChange) และตอนกด submit
// ค่าเริ่มต้นใช้ id คงที่ จึงสร้างครั้งเดียวไว้ตรงนี้ได้
export const flagFormOptions = formOptions({
  defaultValues: toFormValues(createExampleDraft()),
  validators: { onChange: flagFormSchema, onSubmit: flagFormSchema },
})

export const { useAppForm, useTypedAppFormContext } = createFormHook({
  fieldContext,
  formContext,
  fieldComponents: {},
  formComponents: {},
})

/** ดึง form จาก context พร้อม type ของค่าในฟอร์ม */
export const useFlagForm = () => useTypedAppFormContext(flagFormOptions)
