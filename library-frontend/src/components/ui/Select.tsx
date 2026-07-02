import { useEffect, useId, useRef, useState } from 'react'

export interface SelectOption {
  value: string
  label: string
}

interface SelectProps {
  value: string
  onChange: (value: string) => void
  options: SelectOption[]
  disabled?: boolean
  /** default：管理页；warm：弹窗表单 */
  variant?: 'default' | 'warm'
  className?: string
  placeholder?: string
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 16 16"
      fill="none"
      aria-hidden
      className={`shrink-0 text-slate-400 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
    >
      <path
        d="M4 6L8 10L12 6"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

const variantStyles = {
  default: {
    trigger:
      'min-h-10 rounded-lg border border-slate-200 bg-white px-3.5 text-sm text-slate-900 shadow-sm hover:border-slate-300 focus:border-slate-400 focus:shadow-[0_0_0_3px_rgba(148,163,184,0.2)]',
    panel: 'rounded-lg border border-slate-200 bg-white shadow-lg shadow-slate-200/60',
    option: 'text-slate-900 hover:bg-slate-50',
    optionSelected: 'bg-slate-100 font-medium text-slate-900',
    placeholder: 'text-slate-400',
  },
  warm: {
    trigger:
      'min-h-9 rounded-md border border-amber-900/12 bg-white px-3 text-sm text-amber-950 hover:border-amber-900/20 focus:border-amber-600/40 focus:ring-1 focus:ring-amber-500/20',
    panel: 'rounded-md border border-amber-900/10 bg-[#faf7f2] shadow-lg shadow-amber-900/10',
    option: 'text-neutral-900 hover:bg-amber-50/90',
    optionSelected: 'bg-amber-100/80 font-medium text-neutral-900',
    placeholder: 'text-neutral-400',
  },
} as const

export function Select({
  value,
  onChange,
  options,
  disabled = false,
  variant = 'default',
  className = '',
  placeholder = '请选择',
}: SelectProps) {
  const [open, setOpen] = useState(false)
  const rootRef = useRef<HTMLDivElement>(null)
  const listboxId = useId()
  const styles = variantStyles[variant]

  const selected = options.find((opt) => opt.value === value)
  const displayLabel = selected?.label ?? placeholder

  useEffect(() => {
    if (!open) return

    const onPointerDown = (e: MouseEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) {
        setOpen(false)
      }
    }

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false)
    }

    document.addEventListener('mousedown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('mousedown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  const handleSelect = (next: string) => {
    onChange(next)
    setOpen(false)
  }

  return (
    <div ref={rootRef} className={`relative ${className}`}>
      <button
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-controls={listboxId}
        disabled={disabled}
        onClick={() => setOpen((prev) => !prev)}
        className={`flex w-full items-center justify-between gap-2 outline-none transition-[border-color,box-shadow] disabled:cursor-not-allowed disabled:opacity-60 ${styles.trigger}`}
      >
        <span className={`truncate ${selected ? '' : styles.placeholder}`}>{displayLabel}</span>
        <ChevronIcon open={open} />
      </button>

      {open && !disabled && (
        <ul
          id={listboxId}
          role="listbox"
          className={`absolute z-50 mt-1.5 max-h-56 w-full overflow-y-auto p-1 ${styles.panel}`}
        >
          {options.length === 0 ? (
            <li className="px-3 py-2.5 text-sm text-slate-400">暂无选项</li>
          ) : (
            options.map((opt) => {
              const isSelected = opt.value === value
              return (
                <li key={opt.value} role="option" aria-selected={isSelected}>
                  <button
                    type="button"
                    onClick={() => handleSelect(opt.value)}
                    className={`flex w-full items-center rounded-md px-3 py-2.5 text-left text-sm transition-colors ${
                      isSelected ? styles.optionSelected : styles.option
                    }`}
                  >
                    {opt.label}
                  </button>
                </li>
              )
            })
          )}
        </ul>
      )}
    </div>
  )
}
