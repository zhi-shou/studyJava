import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import {
  createCategory,
  deleteCategory,
  fetchCategories,
  updateCategory,
} from '@/api/categories'
import { AdminEmpty, AdminError, AdminLoading, AdminToast } from '@/components/admin/AdminFeedback'
import { AdminListPanel } from '@/components/admin/AdminPanel'
import { AdminPageShell } from '@/components/admin/AdminPageShell'
import { ConfirmDialog } from '@/components/ui/ConfirmDialog'
import { adminGhostBtn, adminInput, adminPrimaryBtn, adminTableHead, adminTableRow } from '@/lib/adminUi'
import { queryKeys } from '@/lib/queryClient'
import { ApiError } from '@/types/api'
import type { Category } from '@/types/api'

export function AdminCategoriesPage() {
  const queryClient = useQueryClient()
  const [toast, setToast] = useState('')
  const [error, setError] = useState('')
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null)
  const [editingId, setEditingId] = useState<number | null>(null)
  const [editName, setEditName] = useState('')
  const [editSort, setEditSort] = useState('0')
  const [newName, setNewName] = useState('')
  const [newSort, setNewSort] = useState('0')

  const { data: categories = [], isLoading, isError, refetch } = useQuery({
    queryKey: queryKeys.categories.all,
    queryFn: fetchCategories,
    staleTime: 0,
  })

  const showToast = (message: string) => {
    setToast(message)
    setTimeout(() => setToast(''), 3000)
  }

  const invalidate = () => {
    void queryClient.invalidateQueries({ queryKey: queryKeys.categories.all })
    void queryClient.invalidateQueries({ queryKey: queryKeys.books.all })
  }

  const createMutation = useMutation({
    mutationFn: createCategory,
    onSuccess: (msg) => {
      showToast(msg)
      setNewName('')
      setNewSort('0')
      setError('')
      invalidate()
    },
    onError: (err) => setError(err instanceof ApiError ? err.message : '创建失败'),
  })

  const updateMutation = useMutation({
    mutationFn: ({ id, name, sortOrder }: { id: number; name: string; sortOrder: number }) =>
      updateCategory(id, { name, sortOrder }),
    onSuccess: (msg) => {
      showToast(msg)
      setEditingId(null)
      setError('')
      invalidate()
    },
    onError: (err) => setError(err instanceof ApiError ? err.message : '更新失败'),
  })

  const deleteMutation = useMutation({
    mutationFn: deleteCategory,
    onSuccess: (msg) => {
      showToast(msg)
      setDeleteTarget(null)
      invalidate()
    },
    onError: (err) => {
      setError(err instanceof ApiError ? err.message : '删除失败')
      setDeleteTarget(null)
    },
  })

  const startEdit = (cat: Category) => {
    setEditingId(cat.id)
    setEditName(cat.name)
    setEditSort(String(cat.sortOrder))
    setError('')
  }

  const handleCreate = () => {
    if (!newName.trim()) {
      setError('分类名称不能为空')
      return
    }
    createMutation.mutate({ name: newName.trim(), sortOrder: Number(newSort) || 0 })
  }

  const handleSaveEdit = (id: number) => {
    if (!editName.trim()) {
      setError('分类名称不能为空')
      return
    }
    updateMutation.mutate({ id, name: editName.trim(), sortOrder: Number(editSort) || 0 })
  }

  return (
    <AdminPageShell title="分类管理" description="维护图书馆区分类与排序">
      {toast && <AdminToast message={toast} />}
      {error && (
        <p className="mb-4 text-sm text-red-700" role="alert">
          {error}
        </p>
      )}

      <AdminListPanel
        toolbar={
          <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center">
            <input
              value={newName}
              onChange={(e) => setNewName(e.target.value)}
              placeholder="新分类名称"
              className={`${adminInput} sm:max-w-xs`}
            />
            <input
              value={newSort}
              onChange={(e) => setNewSort(e.target.value)}
              placeholder="排序"
              className={`${adminInput} sm:w-24`}
            />
            <button
              type="button"
              onClick={handleCreate}
              disabled={createMutation.isPending}
              className={`${adminPrimaryBtn} sm:ml-auto`}
            >
              新增分类
            </button>
          </div>
        }
      >
        {isLoading && <AdminLoading embedded />}
        {isError && <AdminError embedded onRetry={() => void refetch()} />}
        {!isLoading && !isError && categories.length === 0 && (
          <AdminEmpty embedded message="暂无分类" />
        )}
        {!isLoading && !isError && categories.length > 0 && (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[480px] text-left text-sm">
              <thead className={adminTableHead}>
                <tr>
                  <th className="px-4 py-2.5">ID</th>
                  <th className="px-4 py-2.5">名称</th>
                  <th className="px-4 py-2.5">排序</th>
                  <th className="px-4 py-2.5">操作</th>
                </tr>
              </thead>
              <tbody>
                {categories.map((cat) => (
                  <tr key={cat.id} className={adminTableRow}>
                    <td className="px-4 py-2.5 tabular-nums text-amber-950/70">{cat.id}</td>
                    <td className="px-4 py-2.5">
                      {editingId === cat.id ? (
                        <input
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className={`${adminInput} !min-h-8`}
                        />
                      ) : (
                        <span className="font-medium text-amber-950">{cat.name}</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5">
                      {editingId === cat.id ? (
                        <input
                          value={editSort}
                          onChange={(e) => setEditSort(e.target.value)}
                          className={`${adminInput} !min-h-8 w-20`}
                        />
                      ) : (
                        <span className="tabular-nums text-amber-950/70">{cat.sortOrder}</span>
                      )}
                    </td>
                    <td className="px-4 py-2.5">
                      <div className="flex gap-2">
                        {editingId === cat.id ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleSaveEdit(cat.id)}
                              disabled={updateMutation.isPending}
                              className={adminPrimaryBtn + ' !min-h-8 !px-2.5 !text-xs'}
                            >
                              保存
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className={adminGhostBtn}
                            >
                              取消
                            </button>
                          </>
                        ) : (
                          <>
                            <button type="button" onClick={() => startEdit(cat)} className={adminGhostBtn}>
                              编辑
                            </button>
                            <button
                              type="button"
                              onClick={() => setDeleteTarget(cat)}
                              className={adminGhostBtn + ' text-red-700 hover:bg-red-50'}
                            >
                              删除
                            </button>
                          </>
                        )}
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
        open={deleteTarget != null}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
        title="确认删除分类"
        description={
          deleteTarget ? (
            <>
              确定删除分类「
              <span className="font-medium text-neutral-900">{deleteTarget.name}</span>
              」吗？若仍有图书使用该分类将无法删除。
            </>
          ) : null
        }
        confirmLabel="确认删除"
        danger
        loading={deleteMutation.isPending}
      />
    </AdminPageShell>
  )
}
