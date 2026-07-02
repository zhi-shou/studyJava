import { ShelfSearchBar } from '@/components/library/ShelfSearchBar'
import type { CatalogRow } from '@/hooks/useLibraryCatalog'
import { accentForCategory } from '@/lib/categoryTheme'
import { headerBg, warmBorder } from '@/lib/theme'

interface CategoryZoneTabsProps {
  rows: CatalogRow[]
  activeId: number
  onChange: (categoryId: number) => void
  searchQuery: string
  onSearchChange: (value: string) => void
}

export function CategoryZoneTabs({
  rows,
  activeId,
  onChange,
  searchQuery,
  onSearchChange,
}: CategoryZoneTabsProps) {
  const hasTabs = rows.length > 0

  return (
    <div
      className={`sticky top-14 z-20 border-b ${warmBorder} ${headerBg} px-4 py-2.5 backdrop-blur-md sm:px-6`}
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-2.5 lg:flex-row lg:items-center lg:gap-4">
        <ShelfSearchBar
          value={searchQuery}
          onChange={onSearchChange}
          className="w-full lg:order-2 lg:w-56 xl:w-64"
        />

        {hasTabs ? (
          <div
            className="flex min-w-0 flex-1 gap-2 overflow-x-auto lg:order-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            role="tablist"
            aria-label="馆区切换"
          >
            {rows.map(({ category, books }) => {
              const active = category.id === activeId
              const accent = accentForCategory(category.name)
              return (
                <button
                  key={category.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onChange(category.id)}
                  className={`min-h-9 shrink-0 rounded-md border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                    active
                      ? accent
                      : 'border-transparent text-neutral-600 hover:bg-amber-900/5 hover:text-neutral-900'
                  }`}
                >
                  {category.name}
                  <span className="ml-1.5 text-xs opacity-70">{books.length}</span>
                </button>
              )
            })}
          </div>
        ) : (
          <p className="text-sm text-neutral-500 lg:order-1 lg:flex-1">没有匹配的馆区</p>
        )}
      </div>
    </div>
  )
}
