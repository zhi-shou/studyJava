/** 管理台共用样式（暖色深色背景 + 纸感卡片） */

import { cardShellClass, warmBorder } from '@/lib/theme'

export const adminPrimaryBtn =
  'inline-flex min-h-9 items-center justify-center rounded-md bg-amber-800 px-3.5 text-sm font-medium text-amber-50 transition-colors hover:bg-amber-700 disabled:cursor-not-allowed disabled:opacity-60'

export const adminSecondaryBtn =
  'inline-flex min-h-9 items-center justify-center rounded-md border border-amber-900/15 bg-white/80 px-3.5 text-sm font-medium text-amber-950/80 transition-colors hover:bg-white hover:text-amber-950 disabled:opacity-60'

export const adminGhostBtn =
  'inline-flex min-h-8 items-center justify-center rounded px-2.5 text-xs font-medium text-amber-950/70 transition-colors hover:bg-amber-900/8 hover:text-amber-950 disabled:opacity-60'

export const adminDangerBtn =
  'inline-flex min-h-8 items-center justify-center rounded border border-red-300/80 bg-red-50/80 px-2.5 text-xs font-medium text-red-800 transition-colors hover:bg-red-100 disabled:opacity-60'

export const adminInput =
  'min-h-9 w-full rounded-md border border-amber-900/12 bg-white px-3 text-sm text-amber-950 outline-none placeholder:text-amber-950/35 focus:border-amber-600/40 focus:ring-1 focus:ring-amber-500/20'

export const adminCard =
  `overflow-hidden rounded-md border ${warmBorder} ${cardShellClass} shadow-[0_8px_30px_rgba(30,25,15,0.06)]`

export const adminTableHead =
  'border-b border-amber-900/10 bg-amber-900/[0.04] text-[11px] font-semibold uppercase tracking-wide text-amber-950/50'

export const adminTableRow =
  'border-b border-amber-900/[0.06] transition-colors last:border-0 hover:bg-amber-900/[0.035]'
