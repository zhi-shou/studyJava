/** 暖色纸感设计令牌（逐步替换硬编码色值） */

export const pageBg = '#f5f0e8'
export const cardBg = '#faf7f2'
export const warmBorder = 'border-amber-900/10'
export const warmBorderLight = 'border-amber-900/[0.06]'
export const warmText = 'text-amber-950'
export const warmTextMuted = 'text-amber-950/55'
export const headerBg = 'bg-[#faf7f2]/95'

export const pageBgClass = `bg-[${pageBg}]`
export const cardBgClass = `bg-[${cardBg}]`

/** Tailwind 无法解析动态 arbitrary 时使用的完整 class */
export const pageShellClass = 'bg-[#f5f0e8]'
export const cardShellClass = 'bg-[#faf7f2]'

export const warmGlowStyle = {
  background:
    'radial-gradient(circle at 50% -10%, rgba(255,220,150,0.38) 0%, rgba(255,220,150,0.08) 32%, transparent 58%)',
} as const
