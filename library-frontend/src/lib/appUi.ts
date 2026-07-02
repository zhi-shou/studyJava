/** 黑色主题 UI 令牌 */

export const appPrimaryBtn =
  'inline-flex min-h-9 items-center justify-center rounded-md bg-amber-600 px-4 text-sm font-medium text-white shadow-sm transition-colors hover:bg-amber-500 disabled:cursor-not-allowed disabled:opacity-50'

export const appSecondaryBtn =
  'inline-flex min-h-9 items-center justify-center rounded-md border border-zinc-700 bg-zinc-900 px-4 text-sm font-medium text-zinc-100 shadow-sm transition-colors hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-50'

export const appGhostBtn =
  'inline-flex min-h-8 items-center justify-center rounded-md px-3 text-sm font-medium text-zinc-400 transition-colors hover:bg-zinc-900 hover:text-zinc-100 disabled:opacity-50'

export const appDangerBtn =
  'inline-flex min-h-8 items-center justify-center rounded-md border border-red-900/50 bg-red-950/40 px-3 text-sm font-medium text-red-400 transition-colors hover:bg-red-950/70 disabled:opacity-50'

export const appInput =
  'flex min-h-9 w-full rounded-md border border-zinc-700 bg-zinc-950 px-3 py-1 text-sm text-zinc-100 shadow-sm outline-none transition-colors placeholder:text-zinc-500 focus-visible:border-zinc-500 focus-visible:ring-2 focus-visible:ring-zinc-700 disabled:cursor-not-allowed disabled:opacity-50'

export const appCard =
  'overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 text-zinc-50 shadow-sm'

export const appMuted = 'text-sm text-zinc-400'

export const appTableHead =
  'border-b border-zinc-800 bg-zinc-950 text-left text-xs font-medium uppercase tracking-wide text-zinc-500'

export const appTableRow =
  'border-b border-zinc-800/80 transition-colors last:border-0 hover:bg-zinc-900/60'

export const appSidebarLink = (active: boolean) =>
  [
    'flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium transition-colors',
    active
      ? 'bg-zinc-800 text-zinc-50'
      : 'text-zinc-400 hover:bg-zinc-900 hover:text-zinc-100',
  ].join(' ')
