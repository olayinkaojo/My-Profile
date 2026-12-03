"use client"

import { useSyncExternalStore } from "react"

/**
 * Live Africa/Lagos clock.
 *
 * useSyncExternalStore renders the server snapshot ("--:--:--") during
 * hydration, then re-renders with the client time. Server and client HTML
 * match by construction, so there's no hydration mismatch. One shared
 * ticker is aligned to the second boundary so the display never lags.
 */
const fmt = new Intl.DateTimeFormat("en-GB", {
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
  timeZone: "Africa/Lagos",
})

let current = ""
const listeners = new Set<() => void>()
let timer: ReturnType<typeof setTimeout> | undefined

function tick() {
  current = fmt.format(new Date())
  listeners.forEach((l) => l())
  timer = setTimeout(tick, 1000 - (Date.now() % 1000))
}

function subscribe(listener: () => void) {
  listeners.add(listener)
  if (listeners.size === 1) tick()
  return () => {
    listeners.delete(listener)
    if (listeners.size === 0 && timer) {
      clearTimeout(timer)
      timer = undefined
    }
  }
}

const getSnapshot = () => current || fmt.format(new Date())
const getServerSnapshot = () => "--:--:--"

export default function LagosClock() {
  const time = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot)
  return (
    <span className="meta">
      <time className="tnum text-fg-2">{time}</time> WAT (UTC+1)
    </span>
  )
}
