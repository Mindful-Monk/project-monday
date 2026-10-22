import { useEffect, useRef } from 'react'

const PLACEHOLDERS = [
  "I survived 30 days in the jungle",
  "7 money habits that changed my life",
  "The dark truth about Amazon",
  "Why nobody beats this Minecraft strategy",
  "I tested every viral diet for 60 days",
  "What happens if you train like Ronaldo",
  "I built a startup with $0 and here's what happened",
]

const TYPE_SPEED = 45      // ms per character typed
const DELETE_SPEED = 22    // ms per character deleted
const PAUSE_AFTER_TYPE = 2000  // ms to hold full text
const PAUSE_AFTER_DELETE = 400 // ms between phrases
const IDLE_CHECK = 500     // ms between checks while the placeholder is hidden

/**
 * Animated typewriter placeholder.
 *
 * Writes the `placeholder` attribute directly to the DOM through a ref instead of
 * React state, so the animation never triggers a React re-render. Attach the
 * returned ref to the target input/textarea and do NOT pass a `placeholder` prop
 * while `enabled` is true (React would otherwise overwrite it).
 */
export function useTypewriterPlaceholder<T extends HTMLInputElement | HTMLTextAreaElement = HTMLTextAreaElement>(
  enabled = true,
) {
  const ref = useRef<T | null>(null)

  useEffect(() => {
    if (!enabled) return

    // Respect reduced-motion: show a static placeholder, no animation loop.
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      ref.current?.setAttribute('placeholder', PLACEHOLDERS[0])
      return
    }

    let phraseIndex = 0
    let charIndex = 0
    let isDeleting = false
    let timer: ReturnType<typeof setTimeout>
    let cancelled = false

    const tick = () => {
      if (cancelled) return
      const el = ref.current

      // Placeholder isn't visible (no element, user has typed, or tab hidden) —
      // skip the work and check again later.
      if (!el || el.value || document.hidden) {
        timer = setTimeout(tick, IDLE_CHECK)
        return
      }

      const current = PLACEHOLDERS[phraseIndex]
      let delay: number

      if (!isDeleting) {
        charIndex++
        delay = charIndex === current.length ? PAUSE_AFTER_TYPE : TYPE_SPEED
        if (charIndex === current.length) isDeleting = true
      } else {
        charIndex--
        delay = DELETE_SPEED
        if (charIndex === 0) {
          isDeleting = false
          phraseIndex = (phraseIndex + 1) % PLACEHOLDERS.length
          delay = PAUSE_AFTER_DELETE
        }
      }

      // Never set an empty string — keep a space so the textarea height is stable.
      el.setAttribute('placeholder', current.slice(0, charIndex) || ' ')
      timer = setTimeout(tick, delay)
    }

    timer = setTimeout(tick, TYPE_SPEED)
    return () => {
      cancelled = true
      clearTimeout(timer)
    }
  }, [enabled])

  return ref
}
