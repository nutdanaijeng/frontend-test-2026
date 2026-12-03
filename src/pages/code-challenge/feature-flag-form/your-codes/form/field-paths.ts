// path ของ field ใน tree ของเงื่อนไข เขียนเป็น template literal type
// TypeScript จะเช็คให้ว่า path ขึ้นต้นถูก เช่น targeting[0].root.children[1]
// (พิมพ์ผิดเป็น targetting[0]... จะ error ตอน compile)

/** group บนสุดของ targeting rule เช่น targeting[0].root */
export type RootGroupPath = `targeting[${number}].root`

/** เงื่อนไขหรือ group ย่อยที่อยู่ข้างใน เช่น targeting[0].root.children[1].children[0] */
export type ChildPath =
  | `${RootGroupPath}.children[${number}]`
  | `${RootGroupPath}.children[${number}].${string}`

export type GroupPath = RootGroupPath | ChildPath
