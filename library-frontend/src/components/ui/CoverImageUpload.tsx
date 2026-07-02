import { useEffect, useRef, useState } from 'react'
import { ALLOWED_COVER_TYPES, bookCoverUrl, validateCoverFile } from '@/lib/bookCover'

interface CoverImageUploadProps {
  value: File | null
  onChange: (file: File | null) => void
  /** 编辑时展示已有封面 */
  existingBookId?: number | null
  hasExistingCover?: boolean
  disabled?: boolean
}

function ImageIcon({ className }: { className?: string }) {
  return (
    <svg
      className={className}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden
    >
      <rect x="4" y="5" width="16" height="14" rx="2" />
      <circle cx="9" cy="10" r="1.5" fill="currentColor" stroke="none" />
      <path d="M4 16l4.5-4.5 3 3L14 12l6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}

export function CoverImageUpload({
  value,
  onChange,
  existingBookId,
  hasExistingCover = false,
  disabled = false,
}: CoverImageUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [previewUrl, setPreviewUrl] = useState<string | null>(null)
  const [error, setError] = useState('')
  const [dragOver, setDragOver] = useState(false)

  useEffect(() => {
    if (!value) {
      setPreviewUrl(null)
      return
    }
    const url = URL.createObjectURL(value)
    setPreviewUrl(url)
    return () => URL.revokeObjectURL(url)
  }, [value])

  const handleSelect = (file: File | null) => {
    if (!file) {
      onChange(null)
      setError('')
      return
    }
    const validationError = validateCoverFile(file)
    if (validationError) {
      setError(validationError)
      onChange(null)
      return
    }
    setError('')
    onChange(file)
  }

  const showExisting = !previewUrl && hasExistingCover && existingBookId != null
  const previewSrc = previewUrl ?? (showExisting ? bookCoverUrl(existingBookId!) : null)
  const hasPreview = previewSrc != null
  const isNewSelection = previewUrl != null

  const openPicker = () => {
    if (!disabled) inputRef.current?.click()
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault()
    setDragOver(false)
    if (disabled) return
    handleSelect(e.dataTransfer.files?.[0] ?? null)
  }

  const handleClear = () => {
    onChange(null)
    setError('')
    if (inputRef.current) inputRef.current.value = ''
  }

  return (
    <div className="overflow-hidden rounded-xl border border-amber-900/10 bg-linear-to-br from-white/90 to-amber-50/40 p-4 shadow-sm">
      <input
        ref={inputRef}
        type="file"
        accept={ALLOWED_COVER_TYPES.join(',')}
        disabled={disabled}
        className="hidden"
        onChange={(e) => handleSelect(e.target.files?.[0] ?? null)}
      />

      <div className="flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        {/* 封面预览：标准 3:4 比例 + 书脊阴影 */}
        <div className="relative shrink-0">
          <div
            className="absolute -bottom-1 left-2 right-2 h-3 rounded-full bg-amber-950/10 blur-md"
            aria-hidden
          />
          <button
            type="button"
            disabled={disabled}
            onClick={openPicker}
            onDragOver={(e) => {
              e.preventDefault()
              if (!disabled) setDragOver(true)
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            className={`group relative block overflow-hidden rounded-lg shadow-md ring-1 transition-all ${
              dragOver
                ? 'ring-2 ring-amber-500/70 ring-offset-2 ring-offset-[#f5f0e8]'
                : 'ring-amber-900/15 hover:ring-amber-500/40'
            } ${disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
            aria-label={hasPreview ? '更换封面图片' : '上传封面图片'}
          >
            <div className="relative h-44 w-[7.5rem] bg-neutral-100">
              {hasPreview ? (
                <>
                  <img
                    src={previewSrc}
                    alt="封面预览"
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-y-0 left-0 w-1.5 bg-linear-to-r from-black/25 to-transparent" aria-hidden />
                  <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-black/45 opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">
                    <ImageIcon className="h-6 w-6 text-white/90" />
                    <span className="text-xs font-medium text-white">更换封面</span>
                  </div>
                </>
              ) : (
                <div
                  className={`flex h-full w-full flex-col items-center justify-center gap-2 border-2 border-dashed px-3 transition-colors ${
                    dragOver
                      ? 'border-amber-500/60 bg-amber-100/60'
                      : 'border-amber-300/50 bg-amber-50/80 group-hover:border-amber-400/60 group-hover:bg-amber-100/50'
                  }`}
                >
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-200/50 text-amber-800/70">
                    <ImageIcon className="h-5 w-5" />
                  </div>
                  <span className="text-center text-xs font-medium leading-snug text-amber-900/70">
                    点击或拖拽上传
                  </span>
                </div>
              )}
            </div>
          </button>
        </div>

        <div className="min-w-0 flex-1 space-y-3 text-center sm:pt-1 sm:text-left">
          <div>
            <p className="text-sm font-medium text-neutral-800">封面图片</p>
            <p className="mt-1 text-xs leading-relaxed text-neutral-500">
              支持 JPG、PNG、WebP、GIF，大小不超过 1MB。
              {showExisting && !isNewSelection && (
                <span className="mt-1 block text-amber-800/70">当前显示已保存的封面</span>
              )}
              {isNewSelection && (
                <span className="mt-1 block text-emerald-700">已选择新封面，保存后生效</span>
              )}
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-2 sm:justify-start">
            <button
              type="button"
              disabled={disabled}
              onClick={openPicker}
              className="min-h-9 rounded-lg border border-amber-900/15 bg-white px-3.5 text-sm font-medium text-neutral-700 shadow-sm hover:bg-amber-50/80 disabled:opacity-60"
            >
              {hasPreview ? '重新选择' : '选择图片'}
            </button>
            {(isNewSelection || (value && !showExisting)) && (
              <button
                type="button"
                disabled={disabled}
                onClick={handleClear}
                className="min-h-9 rounded-lg px-3.5 text-sm font-medium text-neutral-500 hover:bg-amber-900/5 disabled:opacity-60"
              >
                取消选择
              </button>
            )}
          </div>
        </div>
      </div>

      {error && (
        <p className="mt-3 rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
