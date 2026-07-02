import { useEffect, useState, type RefObject } from 'react'

/** 与 BookSpine 3D 占位一致 */
export const BOOK_WIDTH_PX = 50
export const BOOK_GAP_PX = 8
const TILT_BUFFER_PX = 16

export function booksPerRowForWidth(width: number): number {
  if (width <= 0) return 3
  const inner = Math.max(0, width - TILT_BUFFER_PX)
  const count = Math.floor((inner + BOOK_GAP_PX) / (BOOK_WIDTH_PX + BOOK_GAP_PX))
  return Math.max(3, count)
}

export function useBooksPerShelfRow(containerRef: RefObject<HTMLElement | null>) {
  const [count, setCount] = useState(6)

  useEffect(() => {
    const el = containerRef.current
    if (!el) return

    const measure = () => {
      setCount(booksPerRowForWidth(el.clientWidth))
    }

    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [containerRef])

  return count
}

export function chunkBooks<T>(items: T[], perRow: number): T[][] {
  if (perRow <= 0) return [items]
  const chunks: T[][] = []
  for (let i = 0; i < items.length; i += perRow) {
    chunks.push(items.slice(i, i + perRow))
  }
  return chunks.length > 0 ? chunks : [[]]
}
