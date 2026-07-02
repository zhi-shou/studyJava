import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { register } from '@/api/auth'
import { ApiError } from '@/types/api'
import { useAuthStore } from '@/stores/authStore'
import { invalidateCatalogQueries, prefetchCategories, queryClient } from '@/lib/queryClient'

const inputClass =
  'min-h-11 w-full rounded-[10px] border border-neutral-200 bg-white px-3.5 text-sm text-neutral-900 outline-none transition-[border-color,box-shadow] placeholder:text-neutral-400 focus:border-amber-500/80 focus:shadow-[0_0_0_3px_rgba(217,169,69,0.15)]'

export function RegisterPage() {
  const navigate = useNavigate()
  const setAuth = useAuthStore((s) => s.setAuth)

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setErrorMessage('')

    if (username.trim().length < 3) {
      setErrorMessage('用户名长度不能少于 3 个字符')
      return
    }
    if (password.length < 6) {
      setErrorMessage('密码长度不能少于 6 个字符')
      return
    }
    if (!name.trim()) {
      setErrorMessage('请填写姓名')
      return
    }

    setLoading(true)
    try {
      const data = await register({
        username: username.trim(),
        password,
        name: name.trim(),
        phone: phone.trim() || undefined,
      })
      setAuth(data)
      invalidateCatalogQueries()
      prefetchCategories()
      void queryClient.invalidateQueries({ queryKey: ['borrows', 'mine'] })
      navigate('/books', { replace: true })
    } catch (err) {
      setErrorMessage(err instanceof ApiError ? err.message : '注册失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#f5f0e8] px-4 py-10">
      <div className="w-full max-w-[420px] rounded-2xl border border-amber-900/10 bg-[#faf7f2]/95 p-8 shadow-[0_20px_60px_rgba(30,25,15,0.08)]">
        <header className="mb-8">
          <h1 className="text-[1.65rem] font-bold tracking-tight text-neutral-900">读者注册</h1>
          <p className="mt-2 text-sm text-neutral-500">注册后即可借阅图书</p>
        </header>

        <form className="space-y-4" onSubmit={handleSubmit} noValidate>
          <div>
            <label htmlFor="username" className="mb-1.5 block text-sm font-medium text-neutral-700">
              用户名
            </label>
            <input
              id="username"
              autoComplete="username"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="至少 3 个字符"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-1.5 block text-sm font-medium text-neutral-700">
              密码
            </label>
            <input
              id="password"
              type="password"
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="至少 6 个字符"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-neutral-700">
              姓名
            </label>
            <input
              id="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="借阅时显示的姓名"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="phone" className="mb-1.5 block text-sm font-medium text-neutral-700">
              手机号（可选）
            </label>
            <input
              id="phone"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="选填"
              className={inputClass}
            />
          </div>

          {errorMessage && (
            <p className="text-sm text-red-700" role="alert">
              {errorMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="min-h-11 w-full rounded-[10px] bg-emerald-950 text-[15px] font-semibold text-amber-50 transition-colors hover:bg-emerald-900 disabled:opacity-70"
          >
            {loading ? '注册中…' : '注册并登录'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-neutral-500">
          已有账号？{' '}
          <Link to="/login" className="font-medium text-amber-800 hover:underline">
            去登录
          </Link>
        </p>
      </div>
    </div>
  )
}
