import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useEffect, useState, type FormEvent } from 'react'
import { changePassword, fetchCurrentUser, fetchMyBorrowStats, updateProfile } from '@/api/auth'
import { AdminToast } from '@/components/admin/AdminFeedback'
import { AdminPageShell } from '@/components/admin/AdminPageShell'
import { adminInput, adminPrimaryBtn } from '@/lib/adminUi'
import { useAuthStore } from '@/stores/authStore'
import { ApiError } from '@/types/api'

export function ProfilePage() {
  const queryClient = useQueryClient()
  const setDisplayName = useAuthStore((s) => s.setDisplayName)

  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [oldPassword, setOldPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [toast, setToast] = useState('')
  const [profileError, setProfileError] = useState('')
  const [passwordError, setPasswordError] = useState('')

  const profileQuery = useQuery({
    queryKey: ['auth', 'me'],
    queryFn: fetchCurrentUser,
  })

  const statsQuery = useQuery({
    queryKey: ['auth', 'me', 'stats'],
    queryFn: fetchMyBorrowStats,
    enabled: profileQuery.data?.role === 'READER' && profileQuery.data.readerId != null,
  })

  const profile = profileQuery.data
  const canEditProfile = profile?.role === 'READER' && profile.readerId != null

  useEffect(() => {
    if (!profile) return
    setName(profile.name ?? profile.displayName ?? '')
    setPhone(profile.phone ?? '')
  }, [profile])

  const profileMutation = useMutation({
    mutationFn: updateProfile,
    onSuccess: (updated) => {
      setToast('资料已保存')
      setProfileError('')
      setDisplayName(updated.displayName)
      void queryClient.setQueryData(['auth', 'me'], updated)
      setTimeout(() => setToast(''), 3000)
    },
    onError: (err) => {
      setProfileError(err instanceof ApiError ? err.message : '保存失败')
    },
  })

  const passwordMutation = useMutation({
    mutationFn: changePassword,
    onSuccess: (message) => {
      setToast(message)
      setOldPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPasswordError('')
      setTimeout(() => setToast(''), 3000)
    },
    onError: (err) => {
      setPasswordError(err instanceof ApiError ? err.message : '修改失败')
    },
  })

  const handleProfileSubmit = (e: FormEvent) => {
    e.preventDefault()
    setProfileError('')
    if (!name.trim()) {
      setProfileError('姓名不能为空')
      return
    }
    profileMutation.mutate({
      name: name.trim(),
      phone: phone.trim() || undefined,
    })
  }

  const handlePasswordSubmit = (e: FormEvent) => {
    e.preventDefault()
    setPasswordError('')
    if (newPassword.length < 6) {
      setPasswordError('新密码长度不能少于 6 个字符')
      return
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('两次输入的新密码不一致')
      return
    }
    passwordMutation.mutate({ oldPassword, newPassword })
  }

  return (
    <div className="relative mx-auto w-full max-w-2xl px-4 py-6 sm:px-6 sm:py-8">
      <AdminPageShell title="个人中心" description="查看账号信息并修改资料">
        {toast && <AdminToast message={toast} />}

        {profileQuery.isLoading && (
          <p className="text-sm text-neutral-500" aria-busy="true">
            加载中…
          </p>
        )}

        {profileQuery.isError && (
          <p className="text-sm text-red-700">加载失败，请刷新重试</p>
        )}

        {profile && (
          <div className="space-y-6">
            <div className="rounded-md border border-amber-900/10 bg-[#faf7f2] p-5">
              <dl className="grid gap-3 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-neutral-500">显示名</dt>
                  <dd className="mt-0.5 font-medium text-neutral-900">{profile.displayName}</dd>
                </div>
                <div>
                  <dt className="text-neutral-500">用户名</dt>
                  <dd className="mt-0.5 font-medium text-neutral-900">{profile.username}</dd>
                </div>
                <div>
                  <dt className="text-neutral-500">角色</dt>
                  <dd className="mt-0.5 font-medium text-neutral-900">
                    {profile.role === 'ADMIN' ? '管理员' : '读者'}
                  </dd>
                </div>
              </dl>
            </div>

            {canEditProfile && statsQuery.data && (
              <div className="rounded-md border border-amber-900/10 bg-[#faf7f2] p-5">
                <h2 className="text-base font-semibold text-neutral-900">借阅统计</h2>
                <dl className="mt-3 grid gap-3 text-sm sm:grid-cols-3">
                  <div className="rounded-md bg-white/60 px-4 py-3">
                    <dt className="text-neutral-500">累计借阅</dt>
                    <dd className="mt-1 text-2xl font-semibold tabular-nums text-amber-900">
                      {statsQuery.data.totalBorrows}
                    </dd>
                  </div>
                  <div className="rounded-md bg-white/60 px-4 py-3">
                    <dt className="text-neutral-500">当前在借</dt>
                    <dd className="mt-1 text-2xl font-semibold tabular-nums text-amber-900">
                      {statsQuery.data.activeBorrows}
                    </dd>
                  </div>
                  <div className="rounded-md bg-white/60 px-4 py-3 sm:col-span-1">
                    <dt className="text-neutral-500">最常借分类</dt>
                    <dd className="mt-1 font-medium text-amber-900">
                      {statsQuery.data.favoriteCategoryName ? (
                        <>
                          {statsQuery.data.favoriteCategoryName}
                          <span className="ml-1 text-sm font-normal text-neutral-500">
                            ({statsQuery.data.favoriteCategoryBorrowCount} 次)
                          </span>
                        </>
                      ) : (
                        '—'
                      )}
                    </dd>
                  </div>
                </dl>
              </div>
            )}

            {canEditProfile && (
              <form
                onSubmit={handleProfileSubmit}
                className="space-y-4 rounded-md border border-amber-900/10 bg-[#faf7f2] p-5"
              >
                <h2 className="text-base font-semibold text-neutral-900">编辑资料</h2>
                <p className="text-xs text-neutral-500">
                  手机号用于忘记密码时验证（后四位）
                </p>

                <div>
                  <label htmlFor="name" className="mb-1.5 block text-sm text-neutral-600">
                    姓名
                  </label>
                  <input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className={adminInput}
                  />
                </div>

                <div>
                  <label htmlFor="phone" className="mb-1.5 block text-sm text-neutral-600">
                    手机号
                  </label>
                  <input
                    id="phone"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="选填，建议填写以便找回密码"
                    className={adminInput}
                  />
                </div>

                {profileError && (
                  <p className="text-sm text-red-700" role="alert">
                    {profileError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={profileMutation.isPending}
                  className={adminPrimaryBtn}
                >
                  {profileMutation.isPending ? '保存中…' : '保存资料'}
                </button>
              </form>
            )}

            <form
              onSubmit={handlePasswordSubmit}
              className="space-y-4 rounded-md border border-amber-900/10 bg-[#faf7f2] p-5"
            >
              <h2 className="text-base font-semibold text-neutral-900">修改密码</h2>

              <div>
                <label htmlFor="oldPassword" className="mb-1.5 block text-sm text-neutral-600">
                  原密码
                </label>
                <input
                  id="oldPassword"
                  type="password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  className={adminInput}
                  autoComplete="current-password"
                />
              </div>

              <div>
                <label htmlFor="newPassword" className="mb-1.5 block text-sm text-neutral-600">
                  新密码
                </label>
                <input
                  id="newPassword"
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className={adminInput}
                  autoComplete="new-password"
                />
              </div>

              <div>
                <label htmlFor="confirmPassword" className="mb-1.5 block text-sm text-neutral-600">
                  确认新密码
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  className={adminInput}
                  autoComplete="new-password"
                />
              </div>

              {passwordError && (
                <p className="text-sm text-red-700" role="alert">
                  {passwordError}
                </p>
              )}

              <button
                type="submit"
                disabled={passwordMutation.isPending}
                className={adminPrimaryBtn}
              >
                {passwordMutation.isPending ? '保存中…' : '保存新密码'}
              </button>
            </form>
          </div>
        )}
      </AdminPageShell>
    </div>
  )
}
