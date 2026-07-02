interface AdminSegmentedProps<T extends string> {
  value: T
  options: { value: T; label: string }[]
  onChange: (value: T) => void
}

export function AdminSegmented<T extends string>({
  value,
  options,
  onChange,
}: AdminSegmentedProps<T>) {
  return (
    <div className="inline-flex rounded-md bg-amber-900/8 p-0.5 ring-1 ring-amber-900/10">
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          onClick={() => onChange(opt.value)}
          className={`min-h-8 rounded px-3 text-sm font-medium transition-colors ${
            value === opt.value
              ? 'bg-white text-amber-950 shadow-sm'
              : 'text-amber-950/55 hover:text-amber-950/80'
          }`}
        >
          {opt.label}
        </button>
      ))}
    </div>
  )
}
