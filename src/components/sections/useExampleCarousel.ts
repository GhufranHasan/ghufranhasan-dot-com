import { useEffect, useRef, useState } from 'react'

export default function useExampleCarousel(count: number, delay: number) {
  const root = useRef<HTMLDivElement>(null)
  const [index, setIndex] = useState(0)
  const [paused, setPaused] = useState(true)
  const [reducedMotion, setReducedMotion] = useState(false)
  const [hovered, setHovered] = useState(false)
  const playing = !paused && !reducedMotion

  useEffect(() => {
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    const update = () => {
      setReducedMotion(preference.matches)
      if (preference.matches) setPaused(true)
    }
    update()
    preference.addEventListener('change', update)
    return () => preference.removeEventListener('change', update)
  }, [])

  useEffect(() => {
    if (!playing || hovered || !root.current) return
    let visible = false
    let interval: number | undefined
    const update = () => {
      window.clearInterval(interval)
      if (visible && !document.hidden) {
        interval = window.setInterval(() => setIndex((i) => (i + 1) % count), delay)
      }
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
      update()
    })
    observer.observe(root.current)
    document.addEventListener('visibilitychange', update)
    return () => {
      window.clearInterval(interval)
      observer.disconnect()
      document.removeEventListener('visibilitychange', update)
    }
  }, [count, delay, playing, hovered])

  function select(next: number) {
    setPaused(true)
    setIndex((next + count) % count)
  }

  function toggle() {
    setHovered(false)
    setPaused(!paused)
  }

  return { root, index, playing, reducedMotion, select, toggle, setHovered, setPaused }
}
