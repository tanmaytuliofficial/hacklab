"use client"

import { useEffect, useRef, useState } from "react"

export interface MetroHeroProps {
  videoSrc?: string
  title?: string
  scrollHint?: string
  tagline?: string
  signature?: { name: string; url: string } | false
  className?: string
  style?: React.CSSProperties
  onProgress?: (progress: number) => void
  onComplete?: (completed: boolean) => void
}

const DEFAULT_VIDEO = "/hero-metro.mp4"
const DEFAULT_SIGNATURE = { name: "hacklab.community", url: "#join" }
const SANS = "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif"

const COL_BG = "#05070d"
const COL_TEXT = "#f2f4f8"

function clamp(v: number, min: number, max: number) {
  return Math.min(max, Math.max(min, v))
}

export default function MetroHero({
  videoSrc = DEFAULT_VIDEO,
  title = "HACKLAB COMMUNITY",
  scrollHint = "SCROLL TO EXPLORE",
  tagline = "Building the Next Generation of Student Builders.",
  signature = DEFAULT_SIGNATURE,
  className,
  style,
  onProgress,
  onComplete,
}: MetroHeroProps) {
  const sectionRef = useRef<HTMLDivElement>(null)
  const videoRef = useRef<HTMLVideoElement>(null)
  const titleRef = useRef<HTMLDivElement>(null)
  const hintRef = useRef<HTMLDivElement>(null)
  const taglineRef = useRef<HTMLDivElement>(null)
  const progressBarRef = useRef<HTMLDivElement>(null)
  const [ready, setReady] = useState(false)
  const [heroCompleted, setHeroCompleted] = useState(false)
  const [scrollProgress, setScrollProgress] = useState(0)

  const onProgressRef = useRef(onProgress)
  onProgressRef.current = onProgress
  const onCompleteRef = useRef(onComplete)
  onCompleteRef.current = onComplete

  // Smooth scroll to main content
  const handleScrollToContent = () => {
    setHeroCompleted(true)
    onCompleteRef.current?.(true)
    window.scrollTo({ top: window.innerHeight, behavior: "smooth" })
  }

  // Replay opening animation
  const handleReplay = (e: React.MouseEvent) => {
    e.stopPropagation()
    const video = videoRef.current
    if (!video) return
    video.currentTime = 0
    video.play().catch(() => {})
    setHeroCompleted(false)
    onCompleteRef.current?.(false)
  }

  useEffect(() => {
    const video = videoRef.current
    if (!video) return

    let rafId = 0
    let duration = 0
    let lastCompleted = false

    const onLoadedData = () => {
      duration = video.duration || 4
      setReady(true)
      video.play().catch(() => {})
    }
    video.addEventListener("loadeddata", onLoadedData)

    // Handle smooth progress update synchronized with native 60fps video playback
    const updateProgress = () => {
      const curTime = video.currentTime
      const d = video.duration || duration || 4
      const progress = clamp(curTime / d, 0, 1)

      onProgressRef.current?.(progress)

      // Animate typography and HUD elements at native frame rate
      if (titleRef.current) {
        const t = 1 - clamp(progress / 0.4, 0, 1)
        titleRef.current.style.opacity = String(t)
        titleRef.current.style.transform = `translate3d(0, ${(1 - t) * -24}px, 0) scale(${0.96 + t * 0.04})`
      }

      if (taglineRef.current) {
        // Tagline smoothly reveals as doors open completely (0.65 to 0.95)
        const t = clamp((progress - 0.65) / 0.3, 0, 1)
        taglineRef.current.style.opacity = String(t)
        taglineRef.current.style.transform = `translate3d(0, ${(1 - t) * 18}px, 0) scale(${0.97 + t * 0.03})`
      }

      if (progressBarRef.current) {
        progressBarRef.current.style.transform = `scaleX(${progress})`
      }

      if (videoRef.current) {
        const scale = 1 + progress * 0.04
        videoRef.current.style.transform = `translate3d(0, 0, 0) scale(${scale})`
      }

      const isComp = progress >= 0.95 || video.ended
      if (isComp !== lastCompleted) {
        lastCompleted = isComp
        setHeroCompleted(isComp)
        onCompleteRef.current?.(isComp)
      }

      if (!video.ended && !video.paused) {
        rafId = requestAnimationFrame(updateProgress)
      }
    }

    const onPlay = () => {
      rafId = requestAnimationFrame(updateProgress)
    }

    const onEnded = () => {
      setHeroCompleted(true)
      onCompleteRef.current?.(true)
      if (taglineRef.current) taglineRef.current.style.opacity = "1"
      if (titleRef.current) titleRef.current.style.opacity = "0"
      if (progressBarRef.current) progressBarRef.current.style.transform = "scaleX(1)"
    }

    video.addEventListener("play", onPlay)
    video.addEventListener("timeupdate", updateProgress)
    video.addEventListener("ended", onEnded)

    // Autoplay initiation
    video.play().catch(() => {
      // If browser prevents unmuted/muted autoplay, kick on first interaction
      const onFirstTouch = () => {
        video.play().catch(() => {})
        window.removeEventListener("touchstart", onFirstTouch)
        window.removeEventListener("wheel", onFirstTouch)
        window.removeEventListener("click", onFirstTouch)
      }
      window.addEventListener("touchstart", onFirstTouch, { once: true })
      window.addEventListener("wheel", onFirstTouch, { once: true })
      window.addEventListener("click", onFirstTouch, { once: true })
    })

    // Native scroll parallax without locking or lag
    const onScroll = () => {
      const scrollY = window.scrollY
      const vh = window.innerHeight || 800
      const ratio = clamp(scrollY / (vh * 0.8), 0, 1)
      setScrollProgress(ratio)

      if (scrollY > 50) {
        setHeroCompleted(true)
        onCompleteRef.current?.(true)
      }

      // If user scrolls while video is starting, smoothly advance to open doors
      if (scrollY > 20 && video.currentTime < (video.duration || 4) * 0.6) {
        video.currentTime = (video.duration || 4) * 0.85
      }
    }

    window.addEventListener("scroll", onScroll, { passive: true })

    return () => {
      video.removeEventListener("loadeddata", onLoadedData)
      video.removeEventListener("play", onPlay)
      video.removeEventListener("timeupdate", updateProgress)
      video.removeEventListener("ended", onEnded)
      window.removeEventListener("scroll", onScroll)
      cancelAnimationFrame(rafId)
    }
  }, [])

  return (
    <div
      ref={sectionRef}
      className={className}
      style={{
        position: "relative",
        height: "100dvh",
        width: "100%",
        overflow: "hidden",
        background: COL_BG,
        transform: `translate3d(0, ${scrollProgress * 80}px, 0) scale(${1 - scrollProgress * 0.05})`,
        opacity: 1 - scrollProgress * 0.9,
        willChange: "transform, opacity",
        ...style,
      }}
    >
      <video
        ref={videoRef}
        src={videoSrc}
        muted
        playsInline
        preload="auto"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
          opacity: ready ? 1 : 0,
          transformOrigin: "center center",
          willChange: "transform",
          transform: "translate3d(0, 0, 0)",
          backfaceVisibility: "hidden",
          transition: "opacity 0.4s ease",
          pointerEvents: "none",
        }}
      />

      {/* Cyber gradient vignettes */}
      <div
        style={{
          position: "absolute",
          inset: 0,
          background: "linear-gradient(180deg, rgba(5,7,13,0.45) 0%, rgba(5,7,13,0) 30%, rgba(5,7,13,0.2) 70%, rgba(5,7,13,0.7) 100%)",
          pointerEvents: "none",
        }}
      />

      {/* Initial Headline: HACKLAB COMMUNITY */}
      <div
        ref={titleRef}
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "0 6%",
          textAlign: "center",
          pointerEvents: "none",
          willChange: "transform, opacity",
        }}
      >
        <span
          style={{
            fontFamily: SANS,
            fontWeight: 800,
            fontSize: "clamp(32px, 7.5vw, 96px)",
            lineHeight: 1,
            letterSpacing: "-0.03em",
            color: COL_TEXT,
            textShadow: "0 4px 30px rgba(0,0,0,0.7)",
            display: "inline-block",
          }}
        >
          {title}
        </span>
      </div>

      {/* Tagline: Building the Next Generation of Student Builders. */}
      {tagline && (
        <div
          ref={taglineRef}
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "0 8%",
            textAlign: "center",
            opacity: 0,
            pointerEvents: "none",
            willChange: "transform, opacity",
          }}
        >
          <span
            style={{
              fontFamily: SANS,
              fontWeight: 700,
              fontSize: "clamp(22px, 4vw, 48px)",
              lineHeight: 1.2,
              letterSpacing: "-0.02em",
              color: COL_TEXT,
              textShadow: "0 4px 30px rgba(0,0,0,0.8)",
              maxWidth: "900px",
            }}
          >
            {tagline}
          </span>
        </div>
      )}

      {/* Bottom CTA / Hint */}
      <div
        ref={hintRef}
        onClick={handleScrollToContent}
        style={{
          position: "absolute",
          left: "50%",
          bottom: "clamp(25px, 6vh, 48px)",
          transform: "translateX(-50%)",
          display: "flex",
          alignItems: "center",
          gap: 10,
          color: heroCompleted ? "#ffffff" : "rgba(240,244,248,0.85)",
          fontFamily: SANS,
          fontSize: "12px",
          fontWeight: 600,
          letterSpacing: "0.2em",
          cursor: "pointer",
          padding: "8px 20px",
          borderRadius: "9999px",
          background: heroCompleted ? "rgba(255, 255, 255, 0.12)" : "rgba(5, 7, 13, 0.6)",
          border: heroCompleted ? "1px solid rgba(255, 255, 255, 0.35)" : "1px solid rgba(255, 255, 255, 0.14)",
          backdropFilter: "blur(12px)",
          transition: "all 0.3s ease",
          zIndex: 10,
        }}
      >
        <span>{heroCompleted ? "EXPLORE HACKLAB" : scrollHint}</span>
        <svg
          width="14"
          height="14"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="animate-bounce"
        >
          <polyline points="6 9 12 15 18 9"></polyline>
        </svg>
      </div>

      {/* Bottom left control: Replay */}
      {heroCompleted && (
        <button
          onClick={handleReplay}
          style={{
            position: "absolute",
            bottom: "clamp(25px, 6vh, 48px)",
            left: "clamp(16px, 3vw, 32px)",
            padding: "8px 16px",
            borderRadius: "9999px",
            background: "rgba(10, 10, 14, 0.72)",
            border: "1px solid rgba(255, 255, 255, 0.2)",
            color: "rgba(255, 255, 255, 0.8)",
            fontFamily: SANS,
            fontSize: "11px",
            fontWeight: 600,
            letterSpacing: "0.08em",
            cursor: "pointer",
            backdropFilter: "blur(12px)",
            zIndex: 10,
            transition: "all 0.2s ease",
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.color = "#ffffff"
            e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.5)"
            e.currentTarget.style.transform = "scale(1.04)"
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.color = "rgba(255, 255, 255, 0.8)"
            e.currentTarget.style.borderColor = "rgba(255, 255, 255, 0.2)"
            e.currentTarget.style.transform = "scale(1)"
          }}
        >
          Replay Intro ↺
        </button>
      )}

      {/* Thin subtle progress line */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          bottom: 0,
          height: 2,
          background: "rgba(255,255,255,0.1)",
        }}
      >
        <div
          ref={progressBarRef}
          style={{
            height: "100%",
            width: "100%",
            background: "linear-gradient(90deg, rgba(255,255,255,0.45), rgba(255,255,255,0.95))",
            transform: "scaleX(0)",
            transformOrigin: "left center",
          }}
        />
      </div>

      {signature && (
        <span
          style={{
            position: "absolute",
            right: "clamp(12px, 2.5vw, 24px)",
            bottom: "clamp(10px, 2vw, 18px)",
            fontFamily: SANS,
            fontWeight: 500,
            fontSize: "clamp(11px, 1.4vw, 13px)",
            letterSpacing: "0.01em",
            color: "rgba(220,224,232,0.6)",
            zIndex: 2,
          }}
        >
          <a
            href={signature.url}
            style={{
              color: "rgba(220,224,232,0.6)",
              textDecoration: "none",
              transition: "color 0.2s ease",
            }}
            onMouseEnter={(e: React.MouseEvent<HTMLAnchorElement>) => {
              e.currentTarget.style.color = "#ffffff"
            }}
            onMouseLeave={(e: React.MouseEvent<HTMLAnchorElement>) => {
              e.currentTarget.style.color = "rgba(220,224,232,0.6)"
            }}
          >
            {signature.name}
          </a>
        </span>
      )}
    </div>
  )
}
