import { useEffect, useRef } from 'react'
import type { ReactNode } from 'react'
import { createScene } from './scene'
import { clamp } from './pen'

/** Scene units per second while the page is still. */
const CRUISE_SPEED = 170
/** How far the truck drives per scene unit scrolled. */
const SCROLL_GEAR = 1.5
/** Screens of scrolling for the truck to cross and the sun to set. */
const CROSSING = 1.6
/** The black overlay fades in between these scroll positions, in screens. */
const FADE_START = 0.3
const FADE_END = 0.85
const FADE_OPACITY = 0.74

type Change = 'voyage' | 'flight'

/**
 * Empty scroll in the content where the dark lifts to show the scene change:
 * `voyage` turns the truck into a ship, `flight` turns the ship into a plane.
 */
export function SceneGap({ change }: { change: Change }) {
  return <div data-change={change} aria-hidden="true" className="h-[290vh]" />
}

type InkTruckProps = {
  /** Sits over the drawing at the top and scrolls away. */
  hero: ReactNode
  /** Scrolls over the drawing once it has faded to black. */
  children: ReactNode
}

/**
 * A pinned, full-viewport ink drawing of a freight truck. Scrolling drives the
 * truck, then darkens the scene into a backdrop for the page content. Each
 * `SceneGap` in the content lifts the dark and changes the vehicle.
 */
export function InkTruck({ hero, children }: InkTruckProps) {
  const sectionRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const overlayRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const section = sectionRef.current
    const canvas = canvasRef.current
    const overlay = overlayRef.current
    if (!section || !canvas || !overlay) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    let scene: ReturnType<typeof createScene> = null
    let raf = 0
    let resizeTimer = 0
    let last = performance.now()
    let time = 0
    let cruised = 0
    let speed = CRUISE_SPEED

    const scrolled = () => -section.getBoundingClientRect().top
    let scroll = scrolled()

    const gapFor = (change: Change) => {
      const gap = section.querySelector(`[data-change=${change}]`)
      /** Screens from the top of the view to each end of the gap. */
      const edges = () => {
        if (!gap) return { top: Infinity, bottom: Infinity }
        const { top, bottom } = gap.getBoundingClientRect()
        const height = canvas.clientHeight
        return { top: top / height, bottom: bottom / height }
      }
      return {
        /** How far the dark has lifted, from 0 to 1. */
        lifted: () => {
          const { top, bottom } = edges()
          return Math.min(
            clamp((0.45 - top) / 0.4),
            clamp((bottom - 0.9) / 0.4),
          )
        },
        /** Starts as the dark lifts and ends just before it returns. */
        progress: () => {
          const { top, bottom } = edges()
          if (top === Infinity) return 0
          return clamp((0.15 - top) / (bottom - top - 1.25))
        },
      }
    }
    const voyageGap = gapFor('voyage')
    const flightGap = gapFor('flight')
    let voyage = voyageGap.progress()
    let flight = flightGap.progress()

    const build = () => {
      scene = createScene(canvas, canvas.clientWidth, canvas.clientHeight)
    }

    // Follows the real scroll position, not the eased one, so the backdrop is
    // always dark by the time light text arrives.
    const fade = () => {
      const screens = scrolled() / canvas.clientHeight
      const lifted = Math.max(voyageGap.lifted(), flightGap.lifted())
      const amount =
        clamp((screens - FADE_START) / (FADE_END - FADE_START)) * (1 - lifted)
      overlay.style.opacity = String(amount * FADE_OPACITY)
    }

    const tick = (now: number) => {
      raf = requestAnimationFrame(tick)
      if (!scene) return
      const dt = Math.min((now - last) / 1000, 0.05)
      last = now
      const still = reducedMotion.matches

      // Ease towards the real scroll position so wheel notches feel weighty.
      const previous = scroll
      scroll += (scrolled() - scroll) * (still ? 1 : 1 - Math.exp(-dt * 7))
      if (!still) {
        time += dt
        cruised += CRUISE_SPEED * dt
      }

      // With reduced motion the scene cuts from one vehicle to the next.
      const follow = (current: number, goal: number) => {
        if (still) return Math.round(goal)
        const next = current + (goal - current) * (1 - Math.exp(-dt * 7))
        return Math.abs(goal - next) < 0.0005 ? goal : next
      }
      voyage = follow(voyage, voyageGap.progress())
      flight = follow(flight, flightGap.progress())

      const gear = scene.unitsPerPixel * SCROLL_GEAR
      const target = still
        ? 0
        : CRUISE_SPEED + (dt ? ((scroll - previous) * gear) / dt : 0)
      speed += (target - speed) * (1 - Math.exp(-dt * 9))

      scene.render({
        distance: cruised + scroll * gear,
        speed,
        progress: clamp(scroll / (canvas.clientHeight * CROSSING)),
        voyage,
        flight,
        time,
      })
      scene.prepareNext()
    }

    const observer = new ResizeObserver(() => {
      fade()
      window.clearTimeout(resizeTimer)
      resizeTimer = window.setTimeout(build, scene ? 150 : 0)
    })
    observer.observe(canvas)
    window.addEventListener('scroll', fade, { passive: true })
    raf = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(raf)
      window.clearTimeout(resizeTimer)
      window.removeEventListener('scroll', fade)
      observer.disconnect()
    }
  }, [])

  return (
    <div ref={sectionRef} className="relative">
      <div className="sticky top-0 h-screen overflow-hidden bg-paper">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label="Pen-and-ink drawing of a yellow Tall Pine freight truck driving along a road past hills and mountains. Further down the page, the sea floods in and its trailer becomes a container on a cargo ship, then flies off in a cargo plane"
          className="block h-full w-full"
        />
        <div
          ref={overlayRef}
          className="pointer-events-none absolute inset-0 bg-black opacity-0"
        />
      </div>
      <div className="absolute inset-x-0 top-0 h-screen">{hero}</div>
      {/* The gap is open road: scrolling with only the drawing on screen. */}
      <div className="relative pt-[60vh]">{children}</div>
    </div>
  )
}
