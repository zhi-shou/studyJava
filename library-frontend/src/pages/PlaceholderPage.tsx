import { useLocation } from 'react-router-dom'

interface PlaceholderPageProps {
  title: string
  description?: string
}

export function PlaceholderPage({ title, description }: PlaceholderPageProps) {
  const location = useLocation()

  return (
    <div className="min-h-[calc(100dvh-4rem)] rounded-2xl border border-dashed border-slate-300 bg-white p-6 md:p-8">
      <p className="text-sm font-medium uppercase tracking-wide text-slate-500">占位页</p>
      <h1 className="mt-2 text-xl font-bold text-slate-900 md:text-2xl">{title}</h1>
      <p className="mt-3 text-sm text-slate-600">
        {description ?? '业务 UI 将在下一阶段按 Figma / API 实现。'}
      </p>
      <p className="mt-6 break-all rounded-lg bg-slate-50 px-3 py-2 font-mono text-xs text-slate-700">
        {location.pathname}
      </p>
    </div>
  )
}
