import { useCallback, useRef, useState, type ReactNode } from 'react'

interface LibrarySpotlightProps {
  children: ReactNode
  className?: string
}

export function LibrarySpotlight({ children, className = '' }: LibrarySpotlightProps) {
  const areaRef = useRef<HTMLDivElement>(null)
  const [spot, setSpot] = useState({ x: 50, y: 40 })

  const handleMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const el = areaRef.current
    if (!el) return
    const rect = el.getBoundingClientRect()
    setSpot({
      x: ((e.clientX - rect.left) / rect.width) * 100,
      y: ((e.clientY - rect.top) / rect.height) * 100,
    })
  }, [])

  return (
    <div
      ref={areaRef}
      className={`relative ${className}`}
      onMouseMove={handleMove}
    >
      <div
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        aria-hidden
        style={{
          background: `radial-gradient(circle at ${spot.x}% ${spot.y}%, rgba(255,220,150,0.42) 0%, rgba(255,220,150,0.1) 28%, transparent 58%)`,
        }}
      />
      <div className="relative">{children}</div>
    </div>
  )
}
