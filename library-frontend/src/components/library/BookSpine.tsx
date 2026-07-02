import { useState, type CSSProperties } from 'react'
import type { Book } from '@/types/api'
import { bookCoverUrl } from '@/lib/bookCover'
import { spineGradientForBook } from '@/lib/categoryTheme'
import { bookStock, isOutOfStock } from '@/lib/bookUtils'

/** 书脊朝读者时的占位宽（含 3D 倾角余量） */
export const BOOK_SPINE_FOOTPRINT_PX = 50

const BOOK_W = 38
const BOOK_H = 126
const BOOK_D = 10

function tierTilt(index: number): number {
  const tilts = [0, -1.2, 1.2, -0.8, 0.8]
  return tilts[index % tilts.length]!
}

function bookHeight(bookId: number) {
  return BOOK_H + (bookId % 5) * 2
}

export type BookSpineMode = 'reader' | 'admin'

interface BookSpineProps {
  book: Book
  mode: BookSpineMode
  categoryName: string
  tierIndex?: number
  hoverCardAlign?: 'center' | 'end'
  borrowed?: boolean
  onClick: (book: Book) => void
}

interface BookCubeProps {
  hasCover: boolean
  bookId: number
  title: string
  gradient: string
  height: number
}

/** 六面体书盒 — 书脊为正面，右侧为页厚，顶面为页眉 */
function BookCube({ hasCover, bookId, title, gradient, height }: BookCubeProps) {
  const halfW = BOOK_W / 2
  const halfD = BOOK_D / 2
  const halfH = height / 2
  const pageFaceW = BOOK_D
  const pageOffset = (BOOK_W - pageFaceW) / 2

  const faceBase: CSSProperties = {
    position: 'absolute',
    backfaceVisibility: 'hidden',
    WebkitBackfaceVisibility: 'hidden',
  }

  return (
    <div
      className="relative [transform-style:preserve-3d]"
      style={{ width: BOOK_W, height }}
    >
      {/* 书脊正面 */}
      <div
        className={`overflow-hidden rounded-l-[2px] ring-1 ring-black/30 ${
          hasCover ? 'bg-neutral-900' : `bg-linear-to-b ${gradient}`
        }`}
        style={{
          ...faceBase,
          width: BOOK_W,
          height,
          transform: `translateZ(${halfD}px)`,
        }}
      >
        {hasCover && (
          <>
            <img
              src={bookCoverUrl(bookId)}
              alt=""
              aria-hidden
              className="absolute inset-0 h-full w-full object-cover"
              loading="lazy"
            />
            <div
              className="absolute inset-0 bg-linear-to-r from-black/50 via-black/15 to-black/5"
              aria-hidden
            />
          </>
        )}
        <div
          className="pointer-events-none absolute inset-0 z-10 bg-linear-to-r from-black/40 via-transparent to-white/10"
          aria-hidden
        />
        <span
          className={`relative z-20 flex h-full w-full items-center justify-center overflow-hidden px-1.5 py-2 text-center text-[11px] leading-relaxed tracking-wide ${
            hasCover
              ? 'font-medium text-amber-50 drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)]'
              : 'text-amber-50/95'
          }`}
          style={{ writingMode: 'vertical-rl', textOrientation: 'mixed' }}
        >
          {title}
        </span>
      </div>

      {/* 封底 */}
      <div
        className="bg-[#2a231c] ring-1 ring-black/40"
        style={{
          ...faceBase,
          width: BOOK_W,
          height,
          transform: `rotateY(180deg) translateZ(${halfD}px)`,
        }}
        aria-hidden
      />

      {/* 左脊窄边 */}
      <div
        className="bg-linear-to-b from-[#5c4f3f] via-[#3a3228] to-[#221c16]"
        style={{
          ...faceBase,
          width: pageFaceW,
          height,
          left: pageOffset,
          transform: `rotateY(-90deg) translateZ(${halfW}px)`,
        }}
        aria-hidden
      />

      {/* 书页（右缘） */}
      <div
        className="overflow-hidden bg-linear-to-l from-[#ebe5da] via-[#d5cdc0] to-[#b8afa2]"
        style={{
          ...faceBase,
          width: pageFaceW,
          height: height - 4,
          top: 2,
          left: pageOffset,
          transform: `rotateY(90deg) translateZ(${halfW}px)`,
          boxShadow: 'inset -2px 0 4px rgba(0,0,0,0.12)',
        }}
        aria-hidden
      >
        <div
          className="h-full w-full opacity-60"
          style={{
            backgroundImage:
              'repeating-linear-gradient(180deg, transparent 0, transparent 2px, rgba(0,0,0,0.07) 2px, rgba(0,0,0,0.07) 3px)',
          }}
        />
      </div>

      {/* 顶面 */}
      <div
        className="bg-linear-to-r from-[#f5f0e8] via-[#e5ddd0] to-[#d0c8ba]"
        style={{
          ...faceBase,
          width: BOOK_W,
          height: BOOK_D,
          top: (height - BOOK_D) / 2,
          transform: `rotateX(90deg) translateZ(${halfH}px)`,
        }}
        aria-hidden
      />

      {/* 底面贴层板 */}
      <div
        className="bg-[#1a1510]"
        style={{
          ...faceBase,
          width: BOOK_W,
          height: BOOK_D,
          top: (height - BOOK_D) / 2,
          transform: `rotateX(-90deg) translateZ(${halfH}px)`,
        }}
        aria-hidden
      />
    </div>
  )
}

export function BookSpine({
  book,
  mode,
  categoryName,
  tierIndex = 0,
  hoverCardAlign = 'center',
  borrowed = false,
  onClick,
}: BookSpineProps) {
  const [hovered, setHovered] = useState(false)
  const gradient = spineGradientForBook(categoryName || book.categoryName, book.id)
  const tilt = tierTilt(tierIndex)
  const height = bookHeight(book.id)
  const isReader = mode === 'reader'
  const noStock = isOutOfStock(book)
  const stock = bookStock(book)
  const hasCover = book.hasCover === true
  const interactive = !(isReader && (borrowed || noStock))
  const lifted = interactive && hovered

  const sceneRotateY = lifted ? -12 : -28
  const sceneRotateX = lifted ? 1 : 3
  const sceneLift = lifted ? -8 : 0
  const sceneTilt = lifted ? 0 : tilt

  const ariaLabel = isReader
    ? borrowed
      ? `《${book.title}》已在借阅中`
      : noStock
        ? `《${book.title}》暂无库存`
        : `借阅《${book.title}》`
    : `管理《${book.title}》`

  return (
    <div
      className="group/spine relative shrink-0"
      style={{
        width: BOOK_SPINE_FOOTPRINT_PX,
        height: height + 4,
        perspective: 820,
        perspectiveOrigin: '50% 100%',
      }}
    >
      <button
        type="button"
        onClick={() => onClick(book)}
        aria-label={ariaLabel}
        onMouseEnter={() => interactive && setHovered(true)}
        onMouseLeave={() => setHovered(false)}
        onFocus={() => interactive && setHovered(true)}
        onBlur={() => setHovered(false)}
        className={`relative mx-auto block h-full w-full ${
          interactive ? 'cursor-pointer' : 'cursor-default opacity-50'
        }`}
      >
        {/* 层板投影（2D，不参与 3D） */}
        <div
          className="pointer-events-none absolute bottom-0 left-1/2 z-0 -translate-x-1/2 rounded-[100%] bg-black/50 blur-[5px] transition-all duration-300 motion-reduce:transition-none"
          style={{
            width: lifted ? '90%' : '78%',
            height: 6,
            opacity: lifted ? 0.75 : 0.55,
          }}
          aria-hidden
        />

        {/* 3D 场景：transform 只在这一层，避免被 button 压扁 */}
        <div
          className="absolute bottom-0 left-1/2 [transform-style:preserve-3d] motion-reduce:transform-none"
          style={{
            marginLeft: -BOOK_W / 2,
            transformOrigin: '50% 100%',
            transform: `translateY(${sceneLift}px) rotateZ(${sceneTilt}deg) rotateX(${sceneRotateX}deg) rotateY(${sceneRotateY}deg)`,
            transition: 'transform 0.35s ease-out',
          }}
        >
          <BookCube
            hasCover={hasCover}
            bookId={book.id}
            title={book.title}
            gradient={gradient}
            height={height}
          />
        </div>

        {isReader && borrowed && (
          <span
            className="absolute right-0 top-0 z-20 h-5 w-1.5 rounded-sm bg-amber-400/90 shadow-sm"
            title="已借出"
            aria-hidden
          />
        )}
        {isReader && !borrowed && noStock && (
          <span className="absolute right-0 top-0 z-20 rounded bg-red-900/90 px-1 py-0.5 text-[8px] font-medium text-red-200">
            无
          </span>
        )}
      </button>

      <div
        className={`pointer-events-none absolute bottom-full z-50 mb-2 hidden opacity-0 transition-opacity duration-200 group-hover/spine:opacity-100 lg:block ${
          hoverCardAlign === 'end' ? 'right-0' : 'left-1/2 -translate-x-1/2'
        }`}
        aria-hidden
      >
        <div className="w-44 overflow-hidden rounded-lg border border-amber-500/25 bg-[#f5f0e8] shadow-xl shadow-black/40">
          {hasCover && (
            <div className="aspect-[3/4] w-full bg-neutral-200">
              <img
                src={bookCoverUrl(book.id)}
                alt=""
                className="h-full w-full object-cover"
                loading="lazy"
              />
            </div>
          )}
          <div className="px-3 py-2.5">
            <p className="line-clamp-2 text-sm font-semibold leading-snug text-neutral-900">
              {book.title}
            </p>
            <p className="mt-1 truncate text-xs text-neutral-600">{book.author}</p>
            <p className="mt-1 text-[10px] text-neutral-500">
              库存 {stock}
              {noStock ? ' · 暂无' : ''}
            </p>
            {book.categoryName && (
              <p className="mt-0.5 text-[10px] text-amber-800/70">{book.categoryName}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
