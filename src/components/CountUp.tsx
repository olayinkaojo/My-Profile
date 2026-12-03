"use client"

import { useEffect, useRef, useState } from "react"

const DURATION = 900

/**
 * Counts a stat like "35%" or "15+" up to its value when it scrolls into view.
 *
 * The real value is what renders on the server and on first client render, so
 * crawlers, screen readers, no-JS and reduced-motion users always get it.
 * It only resets to 0 (to animate) when it starts below the fold, where the
 * user can't see the swap. Every path ends at the real value:
 *   - in view at load / reduced motion / no IntersectionObserver → never animates
 *   - animation finishes → exact value set
 *   - rAF throttled (background tab) → fallback timer forces the value
 *
 * The old version re-created the parsed match array on every render and kept
 * it in the effect deps, so each frame's setState restarted the animation and
 * it never got past ~0.
 */
export default function CountUp({ value, className }: { value: string; className?: string }) {
  const ref = useRef<HTMLSpanElement>(null)
  const [display, setDisplay] = useState(value)

  useEffect(() => {
    const el = ref.current
    const match = /^(\d+)(.*)$/.exec(value)
    if (!el || !match) return

    const target = Number(match[1])
    const suffix = match[2]
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const belowFold = el.getBoundingClientRect().top > window.innerHeight
    if (reduce || !belowFold || !("IntersectionObserver" in window)) return

    let raf = 0
    let fallback: ReturnType<typeof setTimeout> | undefined
    const finish = () => setDisplay(value)

    setDisplay(`0${suffix}`)

    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        io.disconnect()
        const t0 = performance.now()
        const step = (now: number) => {
          const p = Math.min((now - t0) / DURATION, 1)
          const eased = 1 - Math.pow(1 - p, 3)
          if (p < 1) {
            setDisplay(`${Math.round(target * eased)}${suffix}`)
            raf = requestAnimationFrame(step)
          } else {
            finish()
          }
        }
        raf = requestAnimationFrame(step)
        fallback = setTimeout(finish, DURATION + 400)
      },
      { threshold: 0.4 }
    )
    io.observe(el)

    return () => {
      io.disconnect()
      cancelAnimationFrame(raf)
      if (fallback) clearTimeout(fallback)
      finish()
    }
  }, [value])

  return (
    <span ref={ref} className={className}>
      {/* Screen readers get the final value, not every intermediate frame */}
      <span aria-hidden="true">{display}</span>
      <span className="sr-only">{value}</span>
    </span>
  )
}
