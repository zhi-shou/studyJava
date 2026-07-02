export function ShelfSkeleton() {
  return (
    <div className="px-4 py-8 sm:px-6" aria-busy="true" aria-label="加载书架">
      <div className="mb-4 flex gap-2">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-9 w-20 animate-pulse rounded-md bg-amber-900/8 motion-reduce:animate-none"
          />
        ))}
      </div>
      <div className="mx-auto max-w-6xl animate-pulse rounded-md border border-amber-900/10 bg-[#faf7f2] p-6 motion-reduce:animate-none">
        <div className="mb-4 h-6 w-32 rounded bg-amber-900/8" />
        <div className="space-y-6">
          {[1, 2].map((tier) => (
            <div key={tier}>
              <div className="flex h-[136px] items-end justify-start gap-2.5 pb-1">
                {Array.from({ length: 8 }).map((_, i) => (
                  <div key={i} className="h-[132px] w-[40px] rounded-sm bg-amber-900/10" />
                ))}
              </div>
              <div className="h-3.5 rounded-sm bg-amber-900/8" />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
