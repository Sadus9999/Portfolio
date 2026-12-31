"use client"

import { createContext, useCallback, useEffect, useRef, useState } from "react"
import type { ReactNode } from "react"
import { INTRO_SESSION_COOKIE, INTRO_SESSION_VALUE } from "./intro-session"
import { guideFirstSwipes } from "./firstSwipe"
import { useHomeReveal } from "./useHomeReveal"

type IntroPhase = "checking" | "revealing" | "ready"

export const FinishIntro = createContext<(played: boolean) => void>(() => {})

export const HomeIntroContext = createContext<{
  playback: "hold" | "intro" | "page"
  onProgress: (value: number) => void
  onReady: () => void
  onIntroComplete: () => void
} | null>(null)

export function hasSeenIntro() {
  try {
    if (document.cookie.split(";").some(cookie => cookie.trim() === `${INTRO_SESSION_COOKIE}=${INTRO_SESSION_VALUE}`)) return true
  } catch {
    // Storage can still work when a browser blocks cookie access.
  }
  try {
    return sessionStorage.getItem(INTRO_SESSION_COOKIE) === INTRO_SESSION_VALUE
  } catch {
    return false
  }
}

export function rememberIntro() {
  try {
    const secure = window.location.protocol === "https:" ? "; Secure" : ""
    document.cookie = `${INTRO_SESSION_COOKIE}=${INTRO_SESSION_VALUE}; Path=/; SameSite=Lax${secure}`
    if (document.cookie.split(";").some(cookie => cookie.trim() === `${INTRO_SESSION_COOKIE}=${INTRO_SESSION_VALUE}`)) return
  } catch {
    // Session storage also supports browsers that block first-party cookies.
  }
  try {
    sessionStorage.setItem(INTRO_SESSION_COOKIE, INTRO_SESSION_VALUE)
  } catch {
    // Storage restrictions must not block the first visit.
  }
}

export default function HomeExperience({ introEnabled, children }: { introEnabled: boolean; children: ReactNode }) {
  const [phase, setPhase] = useState<IntroPhase>(introEnabled ? "checking" : "ready")
  const content = useRef<HTMLDivElement>(null)
  const finish = useCallback((played: boolean) => {
    setPhase(played ? "revealing" : "ready")
  }, [])
  useEffect(() => guideFirstSwipes(content.current!), [])
  useHomeReveal(content, phase !== "checking")

  useEffect(() => {
    if (phase !== "revealing") return
    const timer = window.setTimeout(() => setPhase("ready"), 1750)
    return () => window.clearTimeout(timer)
  }, [phase])

  return (
    <FinishIntro.Provider value={finish}>
      <div className="home-experience" data-intro-phase={phase}>
        {introEnabled && <noscript><style>{".home-experience .home-content{visibility:visible!important}"}</style></noscript>}
        <div ref={content} className="home-content">{children}</div>
      </div>
    </FinishIntro.Provider>
  )
}
