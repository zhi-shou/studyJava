import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { login } from '@/api/auth'
import { LibraryCharacters, LoginErrorFaces } from '@/components/login/LibraryCharacters'
import { ApiError } from '@/types/api'
import { useAuthStore } from '@/stores/authStore'
import { invalidateCatalogQueries, prefetchCategories, queryClient, queryKeys } from '@/lib/queryClient'
import { cardShellClass, pageShellClass } from '@/lib/theme'

type FocusField = 'username' | 'password' | null

/** 失败表情展示时长，结束后自动恢复交互 */
const ERROR_FACE_MS = 900

function EyeIcon({ open }: { open: boolean }) {
  if (open) {
    return (
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
        <path
          d="M2 12C2 12 5.5 5 12 5C18.5 5 22 12 22 12C22 12 18.5 19 12 19C5.5 19 2 12 2 12Z"
          stroke="currentColor"
          strokeWidth="1.75"
        />
        <circle cx="12" cy="12" r="3" stroke="currentColor" strokeWidth="1.75" />
      </svg>
    )
  }
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M3 3L21 21M10.58 10.58A3 3 0 0012 15a3 3 0 002.42-4.42M9.88 4.24A10.94 10.94 0 0112 5c6.5 0 10 7 10 7a18.45 18.45 0 01-4.11 5.17M6.12 6.12A18.45 18.45 0 002 12s3.5 7 10 7a10.94 10.94 0 004.12-.76"
        stroke="currentColor"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  )
}

export function LoginPage() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const setAuth = useAuthStore((s) => s.setAuth)

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [focusField, setFocusField] = useState<FocusField>(null)
  const [loading, setLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [showErrorFace, setShowErrorFace] = useState(false)
  const [errorTick, setErrorTick] = useState(0)
  const [spotlight, setSpotlight] = useState({ x: 50, y: 40 })

  const formRef = useRef<HTMLDivElement>(null)
  const usernameRef = useRef<HTMLInputElement>(null)
  const passwordRef = useRef<HTMLInputElement>(null)
  const errorTimerRef = useRef<ReturnType<typeof setTimeout>>(undefined)

  const triggerLoginError = useCallback((message: string) => {
    setErrorMessage(message)
    setErrorTick((t) => t + 1)
    setShowErrorFace(true)
    clearTimeout(errorTimerRef.current)
    errorTimerRef.current = setTimeout(() => {
      setShowErrorFace(false)
      setErrorMessage('')
    }, ERROR_FACE_MS)
  }, [])

  useEffect(() => () => clearTimeout(errorTimerRef.current), [])

  const isPasswordFocused = focusField === 'password'
  const isUsernameFocused = focusField === 'username'
  const isDimmed = isPasswordFocused && !showPassword

  const updateSpotlightFromRect = useCallback((rect: DOMRect) => {
    const panel = formRef.current
    if (!panel) return
    const panelRect = panel.getBoundingClientRect()
    const x = ((rect.left + rect.width / 2 - panelRect.left) / panelRect.width) * 100
    const y = ((rect.top + rect.height / 2 - panelRect.top) / panelRect.height) * 100
    setSpotlight({ x, y })
  }, [])

  const handlePanelMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (focusField) return
    const panel = formRef.current
    if (!panel) return
    const rect = panel.getBoundingClientRect()
    setSpotlight({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    })
  }

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault()
    clearTimeout(errorTimerRef.current)
    setShowErrorFace(false)
    setErrorMessage('')

    if (username.trim().length < 3) {
      triggerLoginError('账号长度不能少于 3 个字符')
      return
    }
    if (password.length < 6) {
      triggerLoginError('密码长度不能少于 6 个字符')
      return
    }

    setLoading(true)
    try {
      const data = await login({ username: username.trim(), password })
      setAuth(data)
      invalidateCatalogQueries()
      prefetchCategories()
      void queryClient.invalidateQueries({ queryKey: ['borrows', 'mine'] })
      void queryClient.invalidateQueries({ queryKey: queryKeys.borrows.all })
      const redirect = searchParams.get('redirect')
      navigate(redirect ? decodeURIComponent(redirect) : '/books', { replace: true })
    } catch (err) {
      triggerLoginError(
        err instanceof ApiError ? err.message : '登录失败，请稍后重试',
      )
    } finally {
      setLoading(false)
    }
  }

  const fillDemo = (user: 'admin' | 'zhaoyun') => {
    setUsername(user)
    setPassword('123456')
    clearTimeout(errorTimerRef.current)
    setShowErrorFace(false)
    setErrorMessage('')
    usernameRef.current?.focus()
  }

  const dismissError = () => {
    clearTimeout(errorTimerRef.current)
    setShowErrorFace(false)
    setErrorMessage('')
  }

  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      {/* 左侧：夜间图书馆场景 */}
      <div
        className={`relative hidden overflow-hidden bg-[linear-gradient(145deg,#0f172a_0%,#1e3a8a_50%,#1e40af_100%] transition-[filter] duration-500 lg:flex lg:flex-col ${
          isDimmed ? 'brightness-[0.72]' : 'brightness-100'
        }`}
      >
        <LibraryCharacters
          isUsernameFocused={isUsernameFocused}
          isPasswordFocused={isPasswordFocused}
          showPassword={showPassword}
          hasError={showErrorFace}
          errorTick={errorTick}
        />
      </div>

      {/* 右侧：台灯下表单 */}
      <div
        ref={formRef}
        className={`relative flex min-h-dvh items-center justify-center overflow-hidden px-4 py-10 transition-[background-color] duration-500 sm:px-8 ${
          isDimmed ? 'bg-[#ebe6dc]' : pageShellClass
        }`}
        onMouseMove={handlePanelMouseMove}
      >
        {/* 台灯光圈 */}
        <div
          className="pointer-events-none absolute inset-0 transition-opacity duration-500"
          style={{
            opacity: isDimmed ? 0.35 : 0.85,
            background: `radial-gradient(circle at ${spotlight.x}% ${spotlight.y}%, rgba(255,220,150,0.45) 0%, rgba(255,220,150,0.12) 28%, transparent 58%)`,
          }}
        />

        {/* 台灯装饰（桌面端） */}
        <div
          className="pointer-events-none absolute right-[12%] top-[10%] hidden lg:block"
          aria-hidden
        >
          <div className="mx-auto h-[70px] w-1.5 rounded-full bg-amber-700/50" />
          <div className="h-9 w-16 rounded-full bg-amber-100/90 shadow-[0_0_30px_rgba(255,220,150,0.5)]" />
          <div className="mx-auto mt-1 h-4 w-12 rounded-full bg-amber-800/60" />
        </div>

        <div className="relative z-10 w-full max-w-[420px]">
          {/* 移动端品牌 */}
          <div className="mb-10 flex items-center justify-center gap-2 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-900/10">
              <span className="text-sm font-bold text-emerald-900">L</span>
            </div>
            <span className="text-lg font-bold text-neutral-900">Library · 夜间开馆</span>
          </div>

          <div className={`rounded-2xl border border-amber-900/10 ${cardShellClass}/95 p-8 shadow-[0_20px_60px_rgba(30,25,15,0.08)] backdrop-blur-sm`}>
            {showErrorFace && errorMessage && (
              <p className="sr-only" role="alert">
                {errorMessage}
              </p>
            )}

            {showErrorFace && (
              <LoginErrorFaces className="mb-6 lg:hidden" />
            )}
            <header className="mb-8">
              <h1 className="text-[1.65rem] font-bold leading-tight tracking-tight text-neutral-900">
                夜间借阅登记
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-neutral-500">
                在台灯下登录，三位馆员为你服务
              </p>
            </header>

            <form className="space-y-5" onSubmit={handleSubmit} noValidate>
              <div>
                <label
                  htmlFor="username"
                  className="mb-1.5 block text-[13px] font-medium text-neutral-700"
                >
                  账号
                </label>
                <input
                  ref={usernameRef}
                  id="username"
                  name="username"
                  type="text"
                  autoComplete="username"
                  placeholder="输入读者账号"
                  value={username}
                  onChange={(e) => {
                    setUsername(e.target.value)
                    dismissError()
                  }}
                  aria-invalid={showErrorFace}
                  onFocus={(e) => {
                    setFocusField('username')
                    updateSpotlightFromRect(e.currentTarget.getBoundingClientRect())
                  }}
                  onBlur={() => setFocusField((f) => (f === 'username' ? null : f))}
                  className={`min-h-11 w-full rounded-[10px] border bg-white px-3.5 text-sm text-neutral-900 outline-none transition-[border-color,box-shadow] placeholder:text-neutral-400 ${
                    focusField === 'username'
                      ? 'border-amber-500/80 shadow-[0_0_0_3px_rgba(217,169,69,0.15)]'
                      : 'border-neutral-200 hover:border-neutral-300'
                  }`}
                />
              </div>

              <div>
                <label
                  htmlFor="password"
                  className="mb-1.5 block text-[13px] font-medium text-neutral-700"
                >
                  密码
                </label>
                <div className="relative">
                  <input
                    ref={passwordRef}
                    id="password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="输入密码"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value)
                      dismissError()
                    }}
                    aria-invalid={showErrorFace}
                    onFocus={(e) => {
                      setFocusField('password')
                      updateSpotlightFromRect(e.currentTarget.getBoundingClientRect())
                    }}
                    onBlur={() => setFocusField((f) => (f === 'password' ? null : f))}
                    className={`min-h-11 w-full rounded-[10px] border bg-white py-2 pl-3.5 pr-11 text-sm text-neutral-900 outline-none transition-[border-color,box-shadow,background-color] placeholder:text-neutral-400 ${
                      focusField === 'password'
                        ? isDimmed
                          ? 'border-neutral-300 bg-neutral-50 shadow-none'
                          : 'border-amber-500/80 shadow-[0_0_0_3px_rgba(217,169,69,0.15)]'
                        : 'border-neutral-200 hover:border-neutral-300'
                    }`}
                  />
                  <button
                    type="button"
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-neutral-700"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? '隐藏密码' : '显示密码'}
                  >
                    <EyeIcon open={showPassword} />
                  </button>
                </div>
              </div>

              <p className="text-right">
                <Link to="/forgot-password" className="text-xs font-medium text-amber-800 hover:underline">
                  忘记密码？
                </Link>
              </p>

              <button
                type="submit"
                disabled={loading}
                className="min-h-11 w-full rounded-[10px] bg-emerald-950 text-[15px] font-semibold tracking-wide text-amber-50 transition-colors hover:bg-emerald-900 disabled:cursor-not-allowed disabled:opacity-70"
              >
                {loading ? '登录中…' : '登 录'}
              </button>
            </form>

            <div className="my-6 flex items-center gap-4">
              <div className="h-px flex-1 bg-neutral-200" />
              <span className="text-xs text-neutral-400">演示账号</span>
              <div className="h-px flex-1 bg-neutral-200" />
            </div>

            <div className="flex flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={() => fillDemo('admin')}
                className="min-h-11 flex-1 rounded-[10px] border border-neutral-200 bg-white text-sm text-neutral-700 transition-colors hover:border-emerald-900/25 hover:bg-emerald-50/50 hover:text-emerald-950"
              >
                管理员 admin
              </button>
              <button
                type="button"
                onClick={() => fillDemo('zhaoyun')}
                className="min-h-11 flex-1 rounded-[10px] border border-neutral-200 bg-white text-sm text-neutral-700 transition-colors hover:border-emerald-900/25 hover:bg-emerald-50/50 hover:text-emerald-950"
              >
                读者 zhaoyun
              </button>
            </div>

            <p className="mt-6 text-center text-sm text-neutral-500">
              还没有账号？{' '}
              <Link to="/register" className="font-medium text-amber-800 hover:underline">
                注册读者账号
              </Link>
            </p>

            <p className="mt-3 text-center text-xs text-neutral-400">
              演示密码均为 123456
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
