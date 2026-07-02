import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { resetPassword } from '@/api/auth'
import { ApiError } from '@/types/api'

const inputClass =
  'min-h-11 w-full rounded-[10px] border border-neutral-200 bg-white px-3.5 text-sm text-neutral-900 outline-none transition-[border-color,box-shadow] placeholder:text-neutral-400 focus:border-amber-500/80 focus:shadow-[0_0_0_3px_rgba(217,169,69,0.15)]'

export function ForgotPasswordPage() {
  const navigate = useNavigate()
  const [username, setUsername] = useState('')
  const [phoneSuffix, setPhoneSuffix] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    setErrorMessage('')
    setSuccessMessage('')

    if (phoneSuffix.length !== 4 || !/^\d{4}$/.test(phoneSuffix)) {
      setErrorMessage('请输入手机号后 4 位数字')
      return
    }
    if (newPassword.length < 6) {
      setErrorMessage('新密码长度不能少于 6 个字符')
      return
    }
    if (newPassword !== confirmPassword) {
      setErrorMessage('两次输入的新密码不一致')
      return
    }

    setLoading(true)
    try {
      const message = await resetPassword({
        username: username.trim(),
        phoneSuffix,
        newPassword,
      })
      setSuccessMessage(message)
      setTimeout(() => navigate('/login', { replace: true }), 2000)
    } catch (err) {
      setErrorMessage(err instanceof ApiError ? err.message : '重置失败，请稍后重试')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-dvh items-center justify-center bg-[#f5f0e8] px-4 py-10">
      <div className="w-full max-w-[420px] rounded-2xl border border-amber-900/10 bg-[#faf7f2]/95 p-8 shadow-[0_20px_60px_rgba(30,25,15,0.08)]">
        <header className="mb-8">
          <h1 className="text-[1.65rem] font-bold tracking-tight text-neutral-900">忘记密码</h1>
          <p className="mt-2 text-sm text-neutral-500">
            凭注册时的用户名与手机号后四位重置密码
          </p>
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
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="phoneSuffix" className="mb-1.5 block text-sm font-medium text-neutral-700">
              手机号后四位
            </label>
            <input
              id="phoneSuffix"
              inputMode="numeric"
              maxLength={4}
              value={phoneSuffix}
              onChange={(e) => setPhoneSuffix(e.target.value.replace(/\D/g, '').slice(0, 4))}
              placeholder="例如 8000"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="newPassword" className="mb-1.5 block text-sm font-medium text-neutral-700">
              新密码
            </label>
            <input
              id="newPassword"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="confirmPassword" className="mb-1.5 block text-sm font-medium text-neutral-700">
              确认新密码
            </label>
            <input
              id="confirmPassword"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              className={inputClass}
            />
          </div>

          {errorMessage && (
            <p className="text-sm text-red-700" role="alert">
              {errorMessage}
            </p>
          )}

          {successMessage && (
            <p className="text-sm text-emerald-800" role="status">
              {successMessage}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || !!successMessage}
            className="min-h-11 w-full rounded-[10px] bg-emerald-950 text-[15px] font-semibold text-amber-50 transition-colors hover:bg-emerald-900 disabled:opacity-70"
          >
            {loading ? '提交中…' : '重置密码'}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-neutral-500">
          <Link to="/login" className="font-medium text-amber-800 hover:underline">
            返回登录
          </Link>
        </p>
      </div>
    </div>
  )
}
