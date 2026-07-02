interface ShelfSearchBarProps {
  value: string
  onChange: (value: string) => void
  className?: string
}

export function ShelfSearchBar({ value, onChange, className = '' }: ShelfSearchBarProps) {
  return (
    <div className={`relative shrink-0 ${className}`}>
      <svg
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-amber-950/35"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden
      >
        <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.75" />
        <path d="M20 20L16.5 16.5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
      </svg>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder="搜索书名、作者、ISBN…"
        aria-label="搜索图书"
        className="min-h-9 w-full rounded-md border border-amber-900/12 bg-white py-2 pl-9 pr-8 text-sm text-amber-950 outline-none placeholder:text-amber-950/35 focus:border-amber-600/40 focus:ring-1 focus:ring-amber-500/20"
      />
      {value.length > 0 && (
        <button
          type="button"
          aria-label="清空搜索"
          onClick={() => onChange('')}
          className="absolute right-2 top-1/2 flex h-5 w-5 -translate-y-1/2 items-center justify-center rounded text-amber-950/45 hover:bg-amber-900/8 hover:text-amber-950"
        >
          ×
        </button>
      )}
    </div>
  )
}
