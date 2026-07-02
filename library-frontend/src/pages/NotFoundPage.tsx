import { Link } from 'react-router-dom'
import { adminPrimaryBtn } from '@/lib/adminUi'

export function NotFoundPage() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[#f5f0e8] px-4 py-16 text-center">
      <p className="text-6xl font-bold tabular-nums text-amber-900/20">404</p>
      <h1 className="mt-4 text-xl font-semibold text-neutral-900">页面不存在</h1>
      <p className="mt-2 max-w-sm text-sm text-neutral-500">
        你访问的地址可能已失效，或输入有误。
      </p>
      <Link to="/books" className={`${adminPrimaryBtn} mt-8 min-w-[8rem]`}>
        返回书架
      </Link>
    </div>
  )
}
