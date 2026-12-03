import { useState } from 'react'
import type * as React from 'react'

// ลากเพื่อเรียงลำดับด้วย HTML5 drag & drop (ไม่ใช้ library)
// - เริ่มลากได้จากปุ่ม handle เท่านั้น จะได้ไม่ไปกวนการเลือกข้อความใน input
// - แต่ละ list มี listId ของตัวเอง ถ้าลากข้าม list (เช่น ข้าม group) จะไม่รับ
// - ปล่อยบน item ไหน ก็ย้ายไปอยู่ตำแหน่งของ item นั้น

// เก็บ item ที่กำลังลากไว้นอก React เพราะตอน dragover เบราว์เซอร์ไม่ให้อ่าน dataTransfer
let dragging: { listId: string; index: number } | null = null

interface Options {
  listId: string
  index: number
  onMove: (from: number, to: number) => void
}

export function useNativeSortable({ listId, index, onMove }: Options) {
  const [draggable, setDraggable] = useState(false)
  const [isOver, setIsOver] = useState(false)

  const isSameList = () => dragging?.listId === listId

  const handleProps = {
    onPointerDown: () => setDraggable(true),
    onPointerUp: () => setDraggable(false),
  }

  const itemProps = {
    draggable,
    onDragStart: (event: React.DragEvent) => {
      event.stopPropagation() // กันไม่ให้ list ของ group แม่เริ่มลากไปด้วย
      dragging = { listId, index }
      event.dataTransfer.effectAllowed = 'move'
      event.dataTransfer.setData('text/plain', '') // Firefox ต้องมี data ถึงจะลากได้
    },
    onDragEnd: () => {
      dragging = null
      setDraggable(false)
      setIsOver(false)
    },
    onDragOver: (event: React.DragEvent) => {
      if (!isSameList()) return
      event.preventDefault() // ต้อง preventDefault ถึงจะ drop ได้
      event.stopPropagation()
      setIsOver(true)
    },
    onDragLeave: () => setIsOver(false),
    onDrop: (event: React.DragEvent) => {
      if (!dragging || !isSameList()) return
      event.preventDefault()
      event.stopPropagation()
      const from = dragging.index
      dragging = null
      setIsOver(false)
      if (from !== index) onMove(from, index)
    },
  }

  return { itemProps, handleProps, isOver }
}
