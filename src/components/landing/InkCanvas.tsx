import { useEffect, useRef } from 'react'
import { Pen } from '#/components/ink-truck/pen'

const FRAMES = 3
const FRAME_MS = 150

type InkCanvasProps = {
  /** Size of the drawing in its own units. It scales to the element's width. */
  width: number
  height: number
  /** Keep this stable between renders, or the drawing is redone. */
  draw: (pen: Pen) => void
  /** Leave out when nearby text already says what the drawing shows. */
  label?: string
  className?: string
}

/** A small ink drawing with the same hand-drawn shimmer as the main scene. */
export function InkCanvas({
  width,
  height,
  draw,
  label,
  className = '',
}: InkCanvasProps) {
  const ref = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = ref.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let frames: Array<HTMLCanvasElement> = []
    let step = 0
    let timer = 0
    let near = false
    let drawnWidth = 0

    const show = () => {
      if (!frames.length) return
      ctx.clearRect(0, 0, canvas.width, canvas.height)
      ctx.drawImage(frames[step % frames.length], 0, 0)
      step++
    }

    const redraw = () => {
      if (!near || !canvas.clientWidth) return
      if (canvas.clientWidth === drawnWidth) return
      drawnWidth = canvas.clientWidth
      const scale =
        (drawnWidth / width) * Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(width * scale)
      canvas.height = Math.round(height * scale)
      frames = Array.from({ length: still ? 1 : FRAMES }, (_, frame) => {
        const surface = document.createElement('canvas')
        surface.width = canvas.width
        surface.height = canvas.height
        const target = surface.getContext('2d')
        if (target) {
          target.scale(scale, scale)
          draw(new Pen(target, frame))
        }
        return surface
      })
      show()
    }

    // Draws when close to the screen, and shimmers only while near it.
    const visibility = new IntersectionObserver(
      ([entry]) => {
        near = entry.isIntersecting
        window.clearInterval(timer)
        if (!near) return
        redraw()
        if (!still) timer = window.setInterval(show, FRAME_MS)
      },
      { rootMargin: '50%' },
    )
    const size = new ResizeObserver(redraw)
    visibility.observe(canvas)
    size.observe(canvas)
    return () => {
      window.clearInterval(timer)
      visibility.disconnect()
      size.disconnect()
    }
  }, [width, height, draw])

  return (
    <canvas
      ref={ref}
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
      className={`block w-full ${className}`}
      style={{ aspectRatio: `${width} / ${height}` }}
    />
  )
}
