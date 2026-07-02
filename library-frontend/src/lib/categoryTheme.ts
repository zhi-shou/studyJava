/** 分类标签 / Tab 强调色（浅色背景） */
export const CATEGORY_ACCENT: Record<string, string> = {
  文学: 'border-amber-600/25 text-amber-900 bg-amber-100/90',
  科技: 'border-blue-600/25 text-blue-900 bg-blue-100/90',
  历史: 'border-emerald-600/25 text-emerald-900 bg-emerald-100/90',
  未分类: 'border-neutral-400/30 text-neutral-700 bg-neutral-100/90',
}

const CATEGORY_SPINE_VARIANTS: Record<string, readonly string[]> = {
  文学: [
    'from-amber-700 via-amber-900 to-amber-950',
    'from-orange-800 via-amber-900 to-orange-950',
    'from-yellow-900 via-amber-950 to-amber-900',
    'from-amber-800 via-orange-950 to-red-950',
    'from-orange-900 via-amber-800 to-amber-950',
    'from-amber-900 via-yellow-950 to-orange-950',
  ],
  科技: [
    'from-blue-700 via-blue-900 to-blue-950',
    'from-sky-800 via-blue-900 to-indigo-950',
    'from-indigo-800 via-blue-950 to-slate-950',
    'from-cyan-900 via-blue-900 to-blue-950',
    'from-blue-800 via-indigo-950 to-violet-950',
    'from-slate-700 via-blue-900 to-blue-950',
  ],
  历史: [
    'from-emerald-800 via-emerald-900 to-emerald-950',
    'from-teal-800 via-emerald-950 to-green-950',
    'from-green-800 via-emerald-900 to-teal-950',
    'from-emerald-900 via-teal-950 to-cyan-950',
    'from-lime-900 via-emerald-900 to-green-950',
    'from-teal-900 via-emerald-800 to-emerald-950',
  ],
  未分类: [
    'from-slate-600 via-slate-700 to-slate-800',
    'from-slate-700 via-slate-800 to-zinc-900',
    'from-zinc-600 via-slate-700 to-slate-900',
    'from-neutral-700 via-slate-800 to-slate-950',
  ],
}

const DEFAULT_VARIANTS = CATEGORY_SPINE_VARIANTS['未分类']!

export function spineGradientForBook(
  categoryName: string | null | undefined,
  bookId: number,
): string {
  const name =
    categoryName && CATEGORY_SPINE_VARIANTS[categoryName] ? categoryName : '未分类'
  const variants = CATEGORY_SPINE_VARIANTS[name] ?? DEFAULT_VARIANTS
  return variants[Math.abs(bookId) % variants.length]!
}

export function accentForCategory(categoryName: string): string {
  return CATEGORY_ACCENT[categoryName] ?? CATEGORY_ACCENT['未分类']!
}
