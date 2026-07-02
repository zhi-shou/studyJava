export interface ApiResponse<T> {
  code: number
  message: string
  data: T
}

export interface LoginResponse {
  userId: number
  username: string
  role: 'ADMIN' | 'READER'
  readerId: number | null
  displayName?: string
  token: string
  refreshToken: string
}

export interface RefreshTokenRequest {
  refreshToken: string
}

export interface RefreshTokenResponse {
  token: string
  refreshToken: string
}

export interface Book {
  id: number
  title: string
  author: string
  isbn?: string | null
  publisher?: string | null
  categoryId: number | null
  categoryName: string | null
  hasCover?: boolean
  stock?: number
  /** 未归还借阅笔数（GET /book/{id} 详情接口） */
  activeBorrowCount?: number
}

export interface DeletedBook {
  id: number
  title: string
  author: string
  categoryId: number | null
  hasCover?: boolean
  stock: number
  deletedAt: string
}

export interface Category {
  id: number
  name: string
  sortOrder: number
}

export interface BorrowRecord {
  id: number
  bookId: number
  title: string
  name: string
  borrowDate: string
  returnDate: string | null
  borrowDays?: number
  hasCover?: boolean
}

export class ApiError extends Error {
  readonly code: number

  constructor(code: number, message: string) {
    super(message)
    this.name = 'ApiError'
    this.code = code
  }
}

export interface LoginRequest {
  username: string
  password: string
}

export interface RegisterRequest {
  username: string
  password: string
  name: string
  phone?: string
}

export interface UserProfile {
  userId: number
  username: string
  displayName: string
  role: 'ADMIN' | 'READER'
  readerId: number | null
  name?: string | null
  phone?: string | null
}

export interface ReaderBorrowStats {
  totalBorrows: number
  activeBorrows: number
  favoriteCategoryName?: string | null
  favoriteCategoryBorrowCount: number
}

export interface ChangePasswordRequest {
  oldPassword: string
  newPassword: string
}

export interface UpdateProfileRequest {
  name: string
  phone?: string
}

export interface ForgotPasswordRequest {
  username: string
  phoneSuffix: string
  newPassword: string
}

export interface AdminUser {
  id: number
  username: string
  role: 'ADMIN' | 'READER'
  readerId: number | null
  name?: string | null
  phone?: string | null
  displayName: string
  enabled: boolean
}

export interface AdminUpdateUserRequest {
  enabled: boolean
}

export interface AdminCreateUserRequest {
  username: string
  password: string
  name: string
  phone?: string
}

export interface AdminResetPasswordRequest {
  newPassword: string
}

export interface UserPageParams {
  page?: number
  size?: number
}

export interface BorrowCreateRequest {
  bookId: number
  borrowDays: number
}

export interface BorrowReturnRequest {
  borrowId: number
}

export interface BookCreateRequest {
  id: number
  title: string
  author: string
  isbn?: string
  publisher?: string
  categoryId?: number | null
  stock?: number
}

export interface BookUpdateRequest {
  title: string
  author: string
  isbn?: string
  publisher?: string
  categoryId?: number | null
  stock?: number
}

export interface PageResult<T> {
  list: T[]
  total: number
  page: number
  size: number
  totalPages: number
}

export interface BookPageParams {
  page?: number
  size?: number
  categoryId?: number
  keyword?: string
  lowStock?: boolean
  stockMax?: number
}

export interface DeletedBookPageParams {
  page?: number
  size?: number
  keyword?: string
}

export type BorrowStatusFilter = 'all' | 'active' | 'returned' | 'due_soon' | 'overdue'

export type BorrowSortFilter = 'latest' | 'dueAsc'

export interface BorrowPageParams {
  page?: number
  size?: number
  status?: BorrowStatusFilter
  keyword?: string
  sort?: BorrowSortFilter
}

export interface BorrowReturnBatchRequest {
  borrowIds: number[]
}

export interface BorrowPageResult extends PageResult<BorrowRecord> {
  activeTotal: number
}

export interface CategoryCreateRequest {
  name: string
  sortOrder: number
}

export interface CategoryUpdateRequest {
  name: string
  sortOrder: number
}
