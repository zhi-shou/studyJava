import type { BookSpineMode } from '@/components/library/BookSpine'

interface FrontDeskProps {
  mode: BookSpineMode
  onClick: () => void
  /** PC 廊道内嵌；移动端固定底部 */
  placement?: 'inline' | 'fixed'
}

function DeskLampIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 48 48" fill="none" aria-hidden>
      <ellipse cx="24" cy="40" rx="14" ry="3" fill="rgba(251,191,36,0.15)" />
      <path
        d="M24 8c-6 0-10 4-10 10v2c0 2 1 4 3 5l2 12h10l2-12c2-1 3-3 3-5v-2c0-6-4-10-10-10z"
        fill="url(#lampBody)"
        stroke="rgba(251,191,36,0.35)"
        strokeWidth="0.75"
      />
      <path d="M18 20h12l-1 8H19l-1-8z" fill="rgba(251,191,36,0.25)" />
      <ellipse cx="24" cy="18" rx="5" ry="6" fill="url(#flame)" opacity="0.95" />
      <ellipse cx="24" cy="20" rx="2.5" ry="4" fill="#fef3c7" opacity="0.9" />
      <defs>
        <linearGradient id="lampBody" x1="14" y1="8" x2="34" y2="38" gradientUnits="userSpaceOnUse">
          <stop stopColor="#5c4a32" />
          <stop offset="1" stopColor="#3d3228" />
        </linearGradient>
        <radialGradient
          id="flame"
          cx="0"
          cy="0"
          r="1"
          gradientUnits="userSpaceOnUse"
          gradientTransform="translate(24 18) scale(6 8)"
        >
          <stop stopColor="#fde68a" />
          <stop offset="0.5" stopColor="#f59e0b" />
          <stop offset="1" stopColor="#d97706" stopOpacity="0.2" />
        </radialGradient>
      </defs>
    </svg>
  )
}

function DeskButton({
  isAdmin,
  label,
  onClick,
}: {
  isAdmin: boolean
  label: string
  onClick: () => void
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="group/desk relative w-full max-w-[220px] outline-none"
      aria-label={isAdmin ? '打开管理台' : '打开借阅台'}
    >
      <div
        className="absolute -inset-3 rounded-[1.75rem] bg-amber-400/0 opacity-0 blur-xl transition-opacity duration-500 group-hover/desk:opacity-100 group-focus-visible/desk:opacity-100 motion-reduce:transition-none"
        aria-hidden
      />

      <div
        className={`relative overflow-hidden rounded-md border px-5 py-5 shadow-[0_8px_30px_rgba(30,25,15,0.08)] transition-all duration-300 group-hover/desk:-translate-y-0.5 group-hover/desk:border-amber-600/25 group-hover/desk:shadow-[0_12px_36px_rgba(30,25,15,0.1)] group-focus-visible/desk:ring-2 group-focus-visible/desk:ring-amber-500/25 motion-reduce:transition-none motion-reduce:group-hover/desk:translate-y-0 ${
          isAdmin
            ? 'border-amber-900/12 bg-white'
            : 'border-amber-900/10 bg-[#faf7f2]'
        }`}
      >
        <div
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_50%_0%,rgba(255,220,150,0.35),transparent_55%)]"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-amber-300/40 to-transparent"
          aria-hidden
        />

        <div className="relative flex flex-col items-center gap-3">
          <div className="relative">
            <div
              className="absolute inset-0 scale-150 rounded-full bg-amber-300/25 blur-md motion-reduce:blur-none"
              aria-hidden
            />
            <DeskLampIcon className="relative h-11 w-11 drop-shadow-[0_2px_6px_rgba(217,169,69,0.25)]" />
          </div>

          <div className="space-y-1 text-center">
            <p className="text-sm font-semibold leading-snug tracking-wide text-neutral-900">
              {label}
            </p>
            <p className="text-[11px] text-neutral-500">点击打开</p>
          </div>
        </div>
      </div>
    </button>
  )
}

export function FrontDesk({ mode, onClick, placement = 'fixed' }: FrontDeskProps) {
  const isAdmin = mode === 'admin'
  const label = isAdmin ? '管理台 · 检索图书' : '借阅台 · 搜索借书'
  const hint = isAdmin ? '检索、编辑或下架图书' : '搜索书名，或点击左侧书脊借阅'

  if (placement === 'inline') {
    return (
      <div className="relative flex h-full min-h-[28rem] flex-col items-center justify-center px-5 py-10">
        <div
          className="pointer-events-none absolute inset-y-8 left-1/2 w-24 -translate-x-1/2 bg-[radial-gradient(ellipse_at_center,rgba(255,220,150,0.25),transparent_70%)]"
          aria-hidden
        />

        <p className="relative mb-10 text-[11px] font-medium tracking-[0.42em] text-amber-800/50">
          廊道
        </p>

        <DeskButton isAdmin={isAdmin} label={label} onClick={onClick} />

        <p className="relative mt-10 max-w-[11rem] text-center text-xs leading-relaxed text-neutral-500">
          {hint}
        </p>

        <div
          className="pointer-events-none absolute inset-x-6 bottom-8 h-px bg-linear-to-r from-transparent via-amber-900/10 to-transparent"
          aria-hidden
        />
      </div>
    )
  }

  return (
    <div
      className="pointer-events-none fixed inset-x-0 bottom-0 z-20 flex justify-center lg:hidden"
      style={{ paddingBottom: 'max(1rem, var(--safe-bottom))' }}
    >
      <div className="pointer-events-auto px-4 pb-1">
        <DeskButton isAdmin={isAdmin} label={label} onClick={onClick} />
      </div>
    </div>
  )
}
