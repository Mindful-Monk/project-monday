'use client'

import { useEffect, useRef } from 'react'

interface Dot {
    x: number
    y: number
    baseOpacity: number   // each dot's target brightness
    phase: number         // where it is in its twinkle cycle
    speed: number         // how fast it twinkles
}

export default function DotGridBackground() {
    const canvasRef = useRef<HTMLCanvasElement>(null)

    useEffect(() => {
        const canvas = canvasRef.current
        if (!canvas) return
        const ctx = canvas.getContext('2d')
        if (!ctx) return

        const prefersReducedMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)'
        ).matches

        const SPACING = 24       // sparser grid for performance
        const DOT_SIZE = 3.0    // larger dots to stay visible at sparser spacing
        const dpr = window.devicePixelRatio || 1

        let dots: Dot[] = []
        let animationId: number
        let frameCount = 0

        const initDots = () => {
            const w = window.innerWidth
            const h = window.innerHeight
            const offsetX = (w % SPACING) / 2
            const offsetY = (h % SPACING) / 2

            dots = []
            for (let x = offsetX; x < w; x += SPACING) {
                for (let y = offsetY; y < h; y += SPACING) {
                    dots.push({
                        x,
                        y,
                        // Most dots dim, a few brighter — uneven distribution
                        baseOpacity: Math.random() ** 2 * 0.1 + 0.05,
                        phase: Math.random() * Math.PI * 2,
                        speed: 0.005 + Math.random() * 0.09,
                    })
                }
            }
        }

        const resize = () => {
            canvas.width = window.innerWidth * dpr
            canvas.height = window.innerHeight * dpr
            canvas.style.width = `${window.innerWidth}px`
            canvas.style.height = `${window.innerHeight}px`
            ctx.setTransform(1, 0, 0, 1, 0, 0)
            ctx.scale(dpr, dpr)
            initDots()
        }

        const draw = () => {
            animationId = requestAnimationFrame(draw)
            // Skip every other frame → effectively 30fps
            frameCount++
            if (frameCount % 2 !== 0) return

            const w = window.innerWidth
            const h = window.innerHeight
            ctx.clearRect(0, 0, w, h)

            for (const d of dots) {
                // Twinkle: sine wave modulates each dot's opacity independently
                const twinkle = prefersReducedMotion
                    ? 1
                    : (Math.sin(d.phase) + 1) / 2 // 0..1
                const alpha = d.baseOpacity * twinkle

                if (alpha > 0.02) {
                    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`
                    ctx.fillRect(d.x, d.y, DOT_SIZE, DOT_SIZE)
                }

                if (!prefersReducedMotion) d.phase += d.speed
            }
        }

        resize()
        draw()
        window.addEventListener('resize', resize)

        return () => {
            cancelAnimationFrame(animationId)
            window.removeEventListener('resize', resize)
        }
    }, [])

    return (
        <canvas
            ref={canvasRef}
            aria-hidden="true"
            className="pointer-events-none  fixed inset-0 size-full"
            style={{ zIndex: 0 }}
        />
    )
}