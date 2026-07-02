import { lazy, Suspense, type ReactNode } from 'react'
import { createBrowserRouter, Navigate } from 'react-router-dom'
import { ImmersiveLayout } from '@/layouts/ImmersiveLayout'
import { LoginPage } from '@/pages/LoginPage'
import { RegisterPage } from '@/pages/RegisterPage'
import { ForgotPasswordPage } from '@/pages/ForgotPasswordPage'
import { NotFoundPage } from '@/pages/NotFoundPage'
import { AdminLayout } from '@/layouts/AdminLayout'
import { MyBorrowsPage } from '@/pages/MyBorrowsPage'
import { ProfilePage } from '@/pages/ProfilePage'
import { BookDetailPage } from '@/pages/BookDetailPage'
import { LibraryHomePage } from '@/pages/LibraryHomePage'
import { AdminRoute, GuestRoute, ProtectedRoute, ReaderRoute } from '@/router/guards'

const AdminAllBorrowsPage = lazy(() =>
  import('@/pages/AdminAllBorrowsPage').then((m) => ({ default: m.AdminAllBorrowsPage })),
)
const AdminBooksPage = lazy(() =>
  import('@/pages/AdminBooksPage').then((m) => ({ default: m.AdminBooksPage })),
)
const AdminDeletedBooksPage = lazy(() =>
  import('@/pages/AdminDeletedBooksPage').then((m) => ({ default: m.AdminDeletedBooksPage })),
)
const AdminCategoriesPage = lazy(() =>
  import('@/pages/AdminCategoriesPage').then((m) => ({ default: m.AdminCategoriesPage })),
)
const AdminUsersPage = lazy(() =>
  import('@/pages/AdminUsersPage').then((m) => ({ default: m.AdminUsersPage })),
)
const AdminAuditPage = lazy(() =>
  import('@/pages/AdminAuditPage').then((m) => ({ default: m.AdminAuditPage })),
)
const AdminReviewsPage = lazy(() =>
  import('@/pages/AdminReviewsPage').then((m) => ({ default: m.AdminReviewsPage })),
)

function AdminRouteFallback() {
  return <div className="p-8 text-neutral-500">加载中…</div>
}

function LazyAdminPage({ children }: { children: ReactNode }) {
  return <Suspense fallback={<AdminRouteFallback />}>{children}</Suspense>
}

export const router = createBrowserRouter([
  {
    path: '/',
    element: <Navigate to="/books" replace />,
  },
  {
    element: <GuestRoute />,
    children: [
      {
        path: '/login',
        element: <LoginPage />,
      },
      {
        path: '/register',
        element: <RegisterPage />,
      },
      {
        path: '/forgot-password',
        element: <ForgotPasswordPage />,
      },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <ImmersiveLayout />,
        children: [
          {
            path: '/books',
            element: <LibraryHomePage />,
          },
          {
            path: '/books/:id',
            element: <BookDetailPage />,
          },
          {
            path: '/profile',
            element: <ProfilePage />,
          },
          {
            element: <ReaderRoute />,
            children: [
              {
                path: '/borrows/mine',
                element: <MyBorrowsPage />,
              },
            ],
          },
        ],
      },
      {
        element: <AdminRoute />,
        children: [
          {
            element: <AdminLayout />,
            children: [
              {
                path: '/admin/books/deleted',
                element: (
                  <LazyAdminPage>
                    <AdminDeletedBooksPage />
                  </LazyAdminPage>
                ),
              },
              {
                path: '/admin/books',
                element: (
                  <LazyAdminPage>
                    <AdminBooksPage />
                  </LazyAdminPage>
                ),
              },
              {
                path: '/admin/borrows',
                element: (
                  <LazyAdminPage>
                    <AdminAllBorrowsPage />
                  </LazyAdminPage>
                ),
              },
              {
                path: '/admin/categories',
                element: (
                  <LazyAdminPage>
                    <AdminCategoriesPage />
                  </LazyAdminPage>
                ),
              },
              {
                path: '/admin/users',
                element: (
                  <LazyAdminPage>
                    <AdminUsersPage />
                  </LazyAdminPage>
                ),
              },
              {
                path: '/admin/audit',
                element: (
                  <LazyAdminPage>
                    <AdminAuditPage />
                  </LazyAdminPage>
                ),
              },
              {
                path: '/admin/reviews',
                element: (
                  <LazyAdminPage>
                    <AdminReviewsPage />
                  </LazyAdminPage>
                ),
              },
            ],
          },
        ],
      },
    ],
  },
  {
    path: '*',
    element: <NotFoundPage />,
  },
])
