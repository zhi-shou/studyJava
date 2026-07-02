import { useEffect, useRef } from 'react'

export interface LibraryCharactersProps {
  isUsernameFocused?: boolean
  isPasswordFocused?: boolean
  showPassword?: boolean
  hasError?: boolean
  /** 每次登录失败递增，用于重播 shake 动画 */
  errorTick?: number
}

interface EyeHandle {
  eyeEl: HTMLElement
  pupilEl: HTMLElement
  maxDist: number
}

type EyeMode = 'track' | 'closed' | 'surprised' | 'downcast'

function calcPupil(
  el: HTMLElement,
  mouse: { x: number; y: number },
  maxDist: number,
): { x: number; y: number } {
  const rect = el.getBoundingClientRect()
  const cx = rect.left + rect.width / 2
  const cy = rect.top + rect.height / 2
  const dx = mouse.x - cx
  const dy = mouse.y - cy
  const dist = Math.min(Math.hypot(dx, dy), maxDist)
  const angle = Math.atan2(dy, dx)
  return {
    x: Math.cos(angle) * dist,
    y: Math.sin(angle) * dist,
  }
}

function fixedPupil(mode: 'surprised' | 'downcast', maxDist: number) {
  if (mode === 'surprised') return { x: 0, y: 0 }
  return { x: -maxDist * 0.35, y: maxDist * 0.55 }
}

function CharacterEye({
  size = 14,
  pupilSize = 6,
  maxDist = 5,
  mode = 'track',
  register,
}: {
  size?: number
  pupilSize?: number
  maxDist?: number
  mode?: EyeMode
  register: (handle: EyeHandle | null) => void
}) {
  const eyeRef = useRef<HTMLDivElement>(null)
  const pupilRef = useRef<HTMLDivElement>(null)
  const closed = mode === 'closed'
  const canTrack = mode === 'track'

  useEffect(() => {
    const eyeEl = eyeRef.current
    const pupilEl = pupilRef.current
    if (!eyeEl || !pupilEl || !canTrack) {
      register(null)
      return
    }
    register({ eyeEl, pupilEl, maxDist })
    return () => register(null)
  }, [maxDist, register, canTrack])

  const displaySize = mode === 'surprised' ? size * 1.2 : size
  const displayPupil = mode === 'surprised' ? pupilSize * 0.85 : pupilSize

  const staticPupil =
    mode === 'surprised'
      ? fixedPupil('surprised', maxDist)
      : mode === 'downcast'
        ? fixedPupil('downcast', maxDist)
        : null

  return (
    <div
      ref={eyeRef}
      className="relative shrink-0 overflow-hidden rounded-full bg-white transition-all duration-200 ease-out"
      style={{
        width: displaySize,
        height: closed ? Math.max(3, displaySize * 0.18) : displaySize,
        marginTop: closed ? displaySize * 0.4 : 0,
      }}
    >
      {!closed && (
        <div
          ref={pupilRef}
          className="absolute left-1/2 top-1/2 rounded-full bg-neutral-800 will-change-transform"
          style={{
            width: displayPupil,
            height: displayPupil,
            marginLeft: -displayPupil / 2,
            marginTop: -displayPupil / 2,
            transform: staticPupil
              ? `translate(${staticPupil.x}px, ${staticPupil.y}px)`
              : undefined,
          }}
        />
      )}
    </div>
  )
}

function CharacterMouth({
  variant,
  className = '',
}: {
  variant: 'none' | 'o' | 'frown' | 'flat' | 'wavy'
  className?: string
}) {
  if (variant === 'none') return null

  if (variant === 'o') {
    return (
      <div
        className={`absolute left-1/2 top-[38px] h-2.5 w-2.5 -translate-x-1/2 rounded-full border-2 border-neutral-700 bg-transparent ${className}`}
      />
    )
  }

  if (variant === 'frown') {
    return (
      <div
        className={`absolute left-1/2 top-[40px] h-1.5 w-4 -translate-x-1/2 rounded-full bg-neutral-700 ${className}`}
        style={{ transform: 'translateX(-50%) rotate(8deg)' }}
      />
    )
  }

  if (variant === 'flat') {
    return (
      <div
        className={`absolute left-1/2 top-[40px] h-0.5 w-5 -translate-x-1/2 bg-neutral-800 ${className}`}
      />
    )
  }

  return (
    <svg
      className={`absolute left-1/2 top-[38px] -translate-x-1/2 ${className}`}
      width="18"
      height="8"
      viewBox="0 0 18 8"
      aria-hidden
    >
      <path
        d="M1 4 Q4.5 7 9 4 T17 4"
        fill="none"
        stroke="#404040"
        strokeWidth="1.75"
        strokeLinecap="round"
      />
    </svg>
  )
}

const FACE_MOTION =
  'transition-transform duration-300 ease-out origin-[center_85%]'

/** 移动端登录失败时的迷你表情条 */
export function LoginErrorFaces({ className = '' }: { className?: string }) {
  return (
    <div
      className={`flex items-end justify-center gap-5 ${className}`}
      aria-hidden
    >
      <div className="relative h-10 w-10 rounded-full bg-[#f5d0b5]">
        <div className="absolute left-1.5 top-3.5 flex gap-1">
          <div className="h-2.5 w-2.5 rounded-full bg-white ring-1 ring-neutral-800/10" />
          <div className="h-2.5 w-2.5 rounded-full bg-white ring-1 ring-neutral-800/10" />
        </div>
        <div className="absolute bottom-2 left-1/2 h-1.5 w-1.5 -translate-x-1/2 rounded-full border border-neutral-700" />
      </div>
      <div className="relative h-11 w-11 rounded-full bg-[#f0c9a8]">
        <div className="absolute left-2 top-4 flex gap-1">
          <div className="h-2 w-2 rounded-full bg-white" />
          <div className="h-2 w-2 rounded-full bg-white" />
        </div>
        <div className="absolute bottom-2.5 left-1/2 h-0.5 w-3 -translate-x-1/2 rotate-6 bg-neutral-700" />
      </div>
      <div className="relative h-12 w-12 rounded-full bg-[#ebc4a8]">
        <div className="absolute left-1/2 top-0 h-3 w-8 -translate-x-1/2 rounded-full bg-neutral-400" />
        <div className="absolute left-2 top-4 flex gap-0.5">
          <div className="h-2.5 w-2.5 rounded-full border border-neutral-800" />
          <div className="h-2.5 w-2.5 rounded-full border border-neutral-800" />
        </div>
        <div className="absolute bottom-2 left-1/2 h-0.5 w-4 -translate-x-1/2 bg-neutral-800" />
      </div>
    </div>
  )
}

export function LibraryCharacters({
  isUsernameFocused = false,
  isPasswordFocused = false,
  showPassword = false,
  hasError = false,
  errorTick = 0,
}: LibraryCharactersProps) {
  const containerRef = useRef<HTMLDivElement>(null)
  const mouseRef = useRef({ x: 0, y: 0 })
  const eyesRef = useRef<(EyeHandle | undefined)[]>([])
  const hidingRef = useRef(false)
  const errorRef = useRef(false)

  const isHiding = isPasswordFocused && !showPassword && !hasError
  const isPeeking = isUsernameFocused && !isHiding && !hasError
  hidingRef.current = isHiding
  errorRef.current = hasError

  const eyeMode = (role: 'student' | 'librarian' | 'professor'): EyeMode => {
    if (isHiding) return 'closed'
    if (hasError) {
      if (role === 'student') return 'surprised'
      return 'downcast'
    }
    return 'track'
  }

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      mouseRef.current = { x: e.clientX, y: e.clientY }
    }
    window.addEventListener('mousemove', onMove, { passive: true })
    return () => window.removeEventListener('mousemove', onMove)
  }, [])

  useEffect(() => {
    let raf = 0
    const tick = () => {
      if (!hidingRef.current && !errorRef.current) {
        for (const handle of eyesRef.current) {
          if (!handle?.pupilEl?.isConnected) continue
          const { eyeEl, pupilEl, maxDist } = handle
          const { x, y } = calcPupil(eyeEl, mouseRef.current, maxDist)
          pupilEl.style.transform = `translate(${x}px, ${y}px)`
        }
      }
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [])

  const registerFns = useRef<((handle: EyeHandle | null) => void)[]>([])
  if (registerFns.current.length === 0) {
    for (let i = 0; i < 6; i++) {
      const idx = i
      registerFns.current[idx] = (handle) => {
        eyesRef.current[idx] = handle ?? undefined
      }
    }
  }

  const studentFace = hasError
    ? '-translate-y-1 scale-105'
    : isHiding
      ? '-translate-x-3 -rotate-[22deg]'
      : isPeeking
        ? 'translate-x-4 -translate-y-2 rotate-[10deg]'
        : ''

  const librarianFace = hasError
    ? '-rotate-[6deg]'
    : isHiding
      ? '-translate-x-4 -rotate-[18deg]'
      : isPeeking
        ? 'translate-x-3 -translate-y-1.5 rotate-[8deg]'
        : ''

  const professorFace = hasError
    ? '-rotate-[8deg] -translate-y-0.5'
    : isHiding
      ? 'translate-x-3 rotate-[20deg]'
      : isPeeking
        ? 'translate-x-5 -translate-y-3 rotate-[12deg]'
        : ''

  return (
    <div ref={containerRef} className="relative flex h-full w-full flex-col">
      <div className="absolute left-10 top-10 z-10 h-[220px] w-[320px] overflow-hidden rounded-xl border border-slate-600/40 bg-slate-900/80">
        <div className="absolute -right-4 -top-4 h-44 w-44 rounded-full bg-slate-300/30 blur-3xl" />
        <div className="absolute right-10 top-12 h-14 w-14 rounded-full bg-slate-100 shadow-[0_0_40px_rgba(226,232,240,0.35)]" />
      </div>

      <div className="relative z-20 mt-auto flex flex-1 flex-col justify-end px-8 pb-16">
        <div className="relative mx-auto h-[340px] w-full max-w-[620px]">
          <div className="absolute bottom-0 left-1/2 h-[88px] w-[92%] -translate-x-1/2 rounded-md bg-[#5c4030] shadow-[0_12px_40px_rgba(0,0,0,0.45)]" />

          {/* 学生：惊讶 */}
          <div
            key={hasError ? `student-shake-${errorTick}` : 'student-idle'}
            className={`absolute bottom-[72px] left-[8%] z-10 ${FACE_MOTION} ${
              isPeeking && !hasError ? 'translate-x-2' : ''
            } ${hasError ? 'animate-[shake_0.45s_ease-in-out]' : ''}`}
          >
            <div className="relative h-[220px] w-[120px]">
              <div className="absolute left-5 top-[52px] h-[90px] w-[72px] rounded-2xl bg-blue-500" />
              <div className="absolute left-0 top-[68px] h-11 w-[34px] rounded-lg bg-amber-500" />
              <div className="absolute right-0 top-[110px] h-9 w-7 rounded-sm bg-emerald-600" />
              <div
                className={`absolute left-8 top-0 ${FACE_MOTION} ${studentFace}`}
              >
                <div className="relative h-14 w-14 rounded-full bg-[#f5d0b5]">
                  <div className="absolute left-2 top-3.5 flex gap-2">
                    <CharacterEye
                      mode={eyeMode('student')}
                      maxDist={4}
                      register={registerFns.current[0]!}
                    />
                    <CharacterEye
                      mode={eyeMode('student')}
                      maxDist={4}
                      register={registerFns.current[1]!}
                    />
                  </div>
                  {hasError && <CharacterMouth variant="o" />}
                </div>
              </div>
            </div>
          </div>

          {/* 馆员：为难 */}
          <div
            className={`absolute bottom-[72px] left-[34%] z-20 ${FACE_MOTION} ${
              isPeeking && !hasError ? 'translate-x-1.5' : ''
            }`}
          >
            <div className="relative h-[240px] w-[130px]">
              <div className="absolute left-5 top-[54px] h-24 w-[78px] rounded-2xl bg-emerald-900" />
              <div className="absolute left-12 top-[78px] h-3.5 w-9 rounded-sm bg-white/90" />
              <div className="absolute -left-2 bottom-0 h-14 w-[70px] rounded-lg bg-amber-900/80">
                <div className="absolute bottom-1 left-2 h-3 w-3 rounded-full bg-neutral-800" />
                <div className="absolute bottom-1 right-2 h-3 w-3 rounded-full bg-neutral-800" />
              </div>
              <div
                className={`absolute left-7 top-0 ${FACE_MOTION} ${librarianFace}`}
              >
                <div className="relative h-[58px] w-[58px] rounded-full bg-[#f0c9a8]">
                  <div className="absolute left-2 top-[17px] flex gap-2">
                    <CharacterEye
                      mode={eyeMode('librarian')}
                      maxDist={4}
                      register={registerFns.current[2]!}
                    />
                    <CharacterEye
                      mode={eyeMode('librarian')}
                      maxDist={4}
                      register={registerFns.current[3]!}
                    />
                  </div>
                  {hasError && (
                    <CharacterMouth variant="frown" className="top-[44px]" />
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* 教授：摇头否定 */}
          <div
            key={hasError ? `prof-shake-${errorTick}` : 'prof-idle'}
            className={`absolute bottom-[72px] right-[8%] z-30 ${FACE_MOTION} ${
              isPeeking && !hasError ? 'translate-x-1' : ''
            } ${hasError ? 'animate-[shake_0.55s_ease-in-out]' : ''}`}
          >
            <div className="relative h-[260px] w-[130px]">
              <div className="absolute left-5 top-[58px] h-[104px] w-[84px] rounded-xl bg-neutral-600" />
              <div className="absolute right-0 top-[120px] h-12 w-9 rounded bg-red-900/90" />
              <div
                className={`absolute left-7 top-0 ${FACE_MOTION} ${professorFace}`}
              >
                <div className="relative h-[62px] w-[62px]">
                  <div
                    className={`absolute left-1/2 top-0 h-7 w-[52px] -translate-x-1/2 rounded-full bg-neutral-400 transition-transform duration-300 ${
                      hasError ? '-translate-y-1.5' : '-translate-y-1'
                    }`}
                  />
                  <div className="absolute inset-0 rounded-full bg-[#ebc4a8]" />
                  <div className="absolute left-2 top-6 flex gap-1.5">
                    <div className="relative">
                      <CharacterEye
                        mode={eyeMode('professor')}
                        size={14}
                        pupilSize={5}
                        maxDist={3.5}
                        register={registerFns.current[4]!}
                      />
                      {!isHiding && (
                        <div
                          className={`pointer-events-none absolute inset-0 rounded-full border-2 border-neutral-800 transition-transform duration-300 ${
                            hasError ? '-translate-y-0.5' : ''
                          }`}
                        />
                      )}
                    </div>
                    <div className="relative">
                      <CharacterEye
                        mode={eyeMode('professor')}
                        size={14}
                        pupilSize={5}
                        maxDist={3.5}
                        register={registerFns.current[5]!}
                      />
                      {!isHiding && (
                        <div
                          className={`pointer-events-none absolute inset-0 rounded-full border-2 border-neutral-800 transition-transform duration-300 ${
                            hasError ? '-translate-y-0.5' : ''
                          }`}
                        />
                      )}
                    </div>
                  </div>
                  {hasError && (
                    <CharacterMouth variant="flat" className="top-[44px]" />
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-size-[40px_40px]" />
      <div className="pointer-events-none absolute right-[10%] top-[15%] h-[300px] w-[300px] rounded-full bg-blue-500/20 blur-[80px]" />
      <div className="pointer-events-none absolute bottom-[10%] left-[5%] h-[400px] w-[400px] rounded-full bg-blue-900/30 blur-[100px]" />
    </div>
  )
}
