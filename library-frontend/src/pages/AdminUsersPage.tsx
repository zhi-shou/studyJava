import { useMutation, useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import {
  createAdminUser,
  DEFAULT_USER_PAGE_SIZE,
  fetchUsersPage,
  resetAdminUserPassword,
  updateAdminUser,
} from '@/api/users'
import { AdminEmpty, AdminError, AdminLoading, AdminToast } from '@/components/admin/AdminFeedback'
import { AdminListPanel } from '@/components/admin/AdminPanel'
import { AdminPageShell } from '@/components/admin/AdminPageShell'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { Pagination } from '@/components/ui/Pagination'
import { adminInput, adminPrimaryBtn, adminTableHead, adminTableRow } from '@/lib/adminUi'
import { ApiError } from '@/types/api'
import type { AdminUser } from '@/types/api'

export function AdminUsersPage() {
  const [page, setPage] = useState(1)
  const [toast, setToast] = useState('')
  const [error, setError] = useState('')
  const [showCreate, setShowCreate] = useState(false)
  const [resetTarget, setResetTarget] = useState<AdminUser | null>(null)
  const [newPassword, setNewPassword] = useState('')

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')

  const { data, isLoading, isError, refetch, isFetching } = useQuery({
    queryKey: ['admin', 'users', page],
    queryFn: () => fetchUsersPage({ page, size: DEFAULT_USER_PAGE_SIZE }),
    staleTime: 0,
  })

  const users = data?.list ?? []
  const total = data?.total ?? 0
  const totalPages = data?.totalPages ?? 0

  const showToast = (message: string) => {
    setToast(message)
    setTimeout(() => setToast(''), 3000)
  }

  const createMutation = useMutation({
    mutationFn: createAdminUser,
    onSuccess: (msg) => {
      showToast(msg)
      setShowCreate(false)
      setUsername('')
      setPassword('')
      setName('')
      setPhone('')
      setError('')
      void refetch()
    },
    onError: (err) => setError(err instanceof ApiError ? err.message : '创建失败'),
  })

  const resetMutation = useMutation({
    mutationFn: ({ id, newPassword: pwd }: { id: number; newPassword: string }) =>
      resetAdminUserPassword(id, { newPassword: pwd }),
    onSuccess: (msg) => {
      showToast(msg)
      setResetTarget(null)
      setNewPassword('')
    },
    onError: (err) => {
      showToast(err instanceof ApiError ? err.message : '重置失败')
      setResetTarget(null)
    },
  })

  const toggleEnabledMutation = useMutation({
    mutationFn: ({ id, enabled }: { id: number; enabled: boolean }) =>
      updateAdminUser(id, { enabled }),
    onSuccess: (msg) => {
      showToast(msg)
      void refetch()
    },
    onError: (err) => {
      showToast(err instanceof ApiError ? err.message : '操作失败')
    },
  })

  const handleCreate = () => {
    if (username.trim().length < 3 || password.length < 6 || !name.trim()) {
      setError('请填写完整的用户名（≥3）、密码（≥6）和姓名')
      return
    }
    createMutation.mutate({
      username: username.trim(),
      password,
      name: name.trim(),
      phone: phone.trim() || undefined,
    })
  }

  return (
    <AdminPageShell
      title="用户管理"
      description={`共 ${total} 个账号 · 创建读者账号与重置密码`}
      actions={
        <button type="button" onClick={() => setShowCreate(true)} className={adminPrimaryBtn}>
          新建读者
        </button>
      }
    >
      {toast && <AdminToast message={toast} />}

      <AdminListPanel
        footer={
          !isLoading && !isError && users.length > 0 ? (
            <Pagination
              variant="admin"
              page={page}
              totalPages={totalPages}
              total={total}
              disabled={isFetching}
              onPageChange={setPage}
            />
          ) : undefined
        }
      >
        {isLoading && <AdminLoading embedded />}
        {isError && <AdminError embedded onRetry={() => void refetch()} />}
        {!isLoading && !isError && users.length === 0 && (
          <AdminEmpty embedded message="暂无用户" />
        )}
        {!isLoading && !isError && users.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className={adminTableHead}>
                <tr>
                  <th className="px-4 py-2.5">ID</th>
                  <th className="px-4 py-2.5">用户名</th>
                  <th className="px-4 py-2.5">显示名</th>
                  <th className="px-4 py-2.5">角色</th>
                  <th className="px-4 py-2.5">状态</th>
                  <th className="px-4 py-2.5">手机号</th>
                  <th className="px-4 py-2.5">操作</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} className={adminTableRow}>
                    <td className="px-4 py-2.5 tabular-nums text-amber-950/70">{user.id}</td>
                    <td className="px-4 py-2.5 text-amber-950">{user.username}</td>
                    <td className="px-4 py-2.5 text-amber-950/70">{user.displayName}</td>
                    <td className="px-4 py-2.5 text-amber-950/70">
                      {user.role === 'ADMIN' ? '管理员' : '读者'}
                    </td>
                    <td className="px-4 py-2.5">
                      <span
                        className={`inline-flex rounded px-2 py-0.5 text-xs font-medium ${
                          user.enabled
                            ? 'bg-emerald-500/10 text-emerald-800'
                            : 'bg-red-500/10 text-red-700'
                        }`}
                      >
                        {user.enabled ? '正常' : '已禁用'}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-amber-950/55">{user.phone ?? '—'}</td>
                    <td className="px-4 py-2.5">
                      <div className="flex flex-wrap gap-2">
                        {user.role === 'READER' && (
                          <button
                            type="button"
                            disabled={toggleEnabledMutation.isPending}
                            onClick={() =>
                              toggleEnabledMutation.mutate({
                                id: user.id,
                                enabled: !user.enabled,
                              })
                            }
                            className={adminPrimaryBtn + ' !min-h-8 !px-2.5 !text-xs'}
                          >
                            {user.enabled ? '禁用' : '启用'}
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setResetTarget(user)
                            setNewPassword('')
                          }}
                          className={adminPrimaryBtn + ' !min-h-8 !px-2.5 !text-xs'}
                        >
                          重置密码
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </AdminListPanel>

      <ConfirmDialog
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onConfirm={handleCreate}
        title="新建读者账号"
        description={
          <div className="space-y-3 pt-1">
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              placeholder="用户名"
              className={adminInput}
            />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="密码"
              className={adminInput}
            />
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="姓名"
              className={adminInput}
            />
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="手机号（可选）"
              className={adminInput}
            />
            {error && <p className="text-sm text-red-700">{error}</p>}
          </div>
        }
        confirmLabel="创建"
        loading={createMutation.isPending}
      />

      <ConfirmDialog
        open={resetTarget != null}
        onClose={() => setResetTarget(null)}
        onConfirm={() => {
          if (!resetTarget || newPassword.length < 6) {
            showToast('新密码长度不能少于 6 个字符')
            return
          }
          resetMutation.mutate({ id: resetTarget.id, newPassword })
        }}
        title="重置密码"
        description={
          resetTarget ? (
            <div className="space-y-3 pt-1">
              <p>
                为用户{' '}
                <span className="font-medium text-neutral-900">{resetTarget.username}</span>{' '}
                设置新密码：
              </p>
              <input
                type="text"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="新密码（至少 6 位）"
                className={adminInput}
                autoComplete="off"
              />
            </div>
          ) : null
        }
        confirmLabel="确认重置"
        loading={resetMutation.isPending}
      />
    </AdminPageShell>
  )
}
