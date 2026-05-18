import { useState, useEffect } from 'react'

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

export function useTypewriterPlaceholder(): string {
  const [placeholder, setPlaceholder] = useState('')
  const [phraseIndex, setPhraseIndex] = useState(0)
  const [charIndex, setCharIndex] = useState(0)
  const [isDeleting, setIsDeleting] = useState(false)
  const [isPaused, setIsPaused] = useState(false)

  useEffect(() => {
    const current = PLACEHOLDERS[phraseIndex]

    if (isPaused) {
      const timer = setTimeout(() => {
        setIsPaused(false)
        setIsDeleting(true)
      }, PAUSE_AFTER_TYPE)
      return () => clearTimeout(timer)
    }

    if (!isDeleting && charIndex < current.length) {
      // Typing forward
      const timer = setTimeout(() => {
        setPlaceholder(current.slice(0, charIndex + 1))
        setCharIndex((c) => c + 1)
      }, TYPE_SPEED)
      return () => clearTimeout(timer)
    }

    if (!isDeleting && charIndex === current.length) {
      // Finished typing — pause before deleting
      setIsPaused(true)
      return
    }

    if (isDeleting && charIndex > 0) {
      // Deleting backward
      const timer = setTimeout(() => {
        setPlaceholder(current.slice(0, charIndex - 1))
        setCharIndex((c) => c - 1)
      }, DELETE_SPEED)
      return () => clearTimeout(timer)
    }

    if (isDeleting && charIndex === 0) {
      // Done deleting — move to next phrase
      const timer = setTimeout(() => {
        setIsDeleting(false)
        setPhraseIndex((i) => (i + 1) % PLACEHOLDERS.length)
      }, PAUSE_AFTER_DELETE)
      return () => clearTimeout(timer)
    }
  }, [charIndex, isDeleting, isPaused, phraseIndex])

  return placeholder
}
