export type Pt = [number, number]

// The whole illustration uses two inks on paper.
export const INK = '#16264a'
export const SPOT = '#ffb81c'
export const PAPER = '#f4f2eb'

type Rng = () => number

export function mulberry(seed: number): Rng {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export const lerp = (a: number, b: number, t: number) => a + (b - a) * t
export const clamp = (v: number, lo = 0, hi = 1) =>
  Math.min(hi, Math.max(lo, v))

/** Eased 0 to 1 as v passes from lo to hi. */
export const ease = (v: number, lo: number, hi: number) => {
  const t = clamp((v - lo) / (hi - lo))
  return t * t * (3 - 2 * t)
}

export function arc(
  cx: number,
  cy: number,
  rx: number,
  a0: number,
  a1: number,
  ry = rx,
): Array<Pt> {
  const n = Math.max(8, Math.ceil((Math.abs(a1 - a0) * Math.max(rx, ry)) / 7))
  return Array.from({ length: n + 1 }, (_, i) => {
    const a = lerp(a0, a1, i / n)
    return [cx + Math.cos(a) * rx, cy + Math.sin(a) * ry]
  })
}

export function rect(
  x0: number,
  y0: number,
  x1: number,
  y1: number,
): Array<Pt> {
  return [
    [x0, y0],
    [x1, y0],
    [x1, y1],
    [x0, y1],
  ]
}

type LineOptions = { wobble?: number; taper?: boolean; color?: string }
type HatchOptions = {
  angle?: number
  gap?: number
  width?: number
  /** Darkness from 0 to 1 at a point. Lighter areas drop hatch lines. */
  tone?: (x: number, y: number) => number
}
type ShapeOptions = {
  fill?: string | null
  spot?: boolean
  width?: number
  /** Draw the outline as one flowing stroke instead of one stroke per edge. */
  smooth?: boolean
}

/**
 * Draws with imperfect, pressure-sensitive strokes. `layout` randomness is the
 * same in every boil frame; `hand` randomness differs, so lines shimmer while
 * the composition stays put.
 */
export class Pen {
  layout: Rng = Math.random
  private hand: Rng = Math.random

  constructor(
    readonly ctx: CanvasRenderingContext2D,
    private readonly frame: number,
  ) {
    this.seed(1)
  }

  seed(id: number) {
    this.layout = mulberry(id * 7919)
    this.hand = mulberry(id * 104729 + this.frame * 1299709)
  }

  between(a: number, b: number) {
    return lerp(a, b, this.layout())
  }

  line(pts: Array<Pt>, width = 2, options: LineOptions = {}) {
    const { wobble = 0.8, taper = true, color = INK } = options
    const path = resample(pts, 6)
    if (path.length < 2) return
    const total = (path.length - 1) * 6
    const [p1, p2, p3] = [this.hand() * 7, this.hand() * 7, this.hand() * 7]
    const left: Array<Pt> = []
    const right: Array<Pt> = []
    path.forEach(([x, y], i) => {
      const d = i * 6
      const [ax, ay] = path[Math.max(0, i - 1)]
      const [bx, by] = path[Math.min(path.length - 1, i + 1)]
      const len = Math.hypot(bx - ax, by - ay) || 1
      const nx = -(by - ay) / len
      const ny = (bx - ax) / len
      const off =
        wobble * (Math.sin(d / 27 + p1) * 0.7 + Math.sin(d / 10 + p2) * 0.35)
      const ends = taper ? Math.min(1, 0.3 + d / 14, 0.3 + (total - d) / 14) : 1
      const half = (width / 2) * ends * (0.85 + 0.25 * Math.sin(d / 33 + p3))
      left.push([x + nx * (off + half), y + ny * (off + half)])
      right.push([x + nx * (off - half), y + ny * (off - half)])
    })
    this.ctx.fillStyle = color
    this.ctx.fill(toPath([...left, ...right.reverse()]))
  }

  fill(pts: Array<Pt>, color: string) {
    this.ctx.fillStyle = color
    this.ctx.fill(toPath(pts))
  }

  /** Flat second colour, printed slightly out of register with the linework. */
  spot(pts: Array<Pt>) {
    this.fill(
      pts.map(([x, y]) => [x + 2.5, y + 2]),
      SPOT,
    )
  }

  shape(pts: Array<Pt>, options: ShapeOptions = {}) {
    const { fill = PAPER, spot = false, width = 2.4, smooth = false } = options
    if (fill) this.fill(pts, fill)
    if (spot) this.spot(pts)
    if (width) this.outline(pts, width, smooth)
  }

  outline(pts: Array<Pt>, width = 2.4, smooth = false) {
    if (smooth) return this.line([...pts, pts[0]], width, { taper: false })
    pts.forEach((p, i) =>
      this.line([p, pts[(i + 1) % pts.length]], width, { wobble: 0.6 }),
    )
  }

  hatch(area: Array<Pt> | Path2D, box: Array<Pt>, options: HatchOptions = {}) {
    const { angle = -0.9, gap = 6, width = 1.2, tone = () => 1 } = options
    const xs = box.map((p) => p[0])
    const ys = box.map((p) => p[1])
    const cx = (Math.min(...xs) + Math.max(...xs)) / 2
    const cy = (Math.min(...ys) + Math.max(...ys)) / 2
    const reach =
      Math.hypot(
        Math.max(...xs) - Math.min(...xs),
        Math.max(...ys) - Math.min(...ys),
      ) / 2
    const [dx, dy] = [Math.cos(angle), Math.sin(angle)]
    const thresholds = [0.15, 0.7, 0.4, 0.88]
    this.ctx.save()
    this.ctx.clip(area instanceof Path2D ? area : toPath(area))
    let index = 0
    for (let o = -reach; o < reach; o += gap, index++) {
      const shift = o + (this.hand() - 0.5) * gap * 0.35
      const limit = thresholds[index % 4] + (this.hand() - 0.5) * 0.12
      let start: number | null = null
      const at = (t: number): Pt => [
        cx + dx * t - dy * shift,
        cy + dy * t + dx * shift,
      ]
      for (let t = -reach; t <= reach + 8; t += 8) {
        const on = t <= reach && tone(...at(t)) > limit
        if (on && start === null) start = t
        if (!on && start !== null) {
          if (t - start > 8) {
            this.line([at(start), at(t)], width, { wobble: 0.5 })
          }
          start = null
        }
      }
    }
    this.ctx.restore()
  }
}

export function toPath(pts: Array<Pt>) {
  const path = new Path2D()
  pts.forEach(([x, y], i) => (i ? path.lineTo(x, y) : path.moveTo(x, y)))
  path.closePath()
  return path
}

function resample(pts: Array<Pt>, step: number): Array<Pt> {
  const out: Array<Pt> = [pts[0]]
  let carry = 0
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1]
    const [bx, by] = pts[i]
    const len = Math.hypot(bx - ax, by - ay)
    let d = step - carry
    for (; d <= len; d += step) {
      out.push([lerp(ax, bx, d / len), lerp(ay, by, d / len)])
    }
    carry = len - (d - step)
  }
  out.push(pts[pts.length - 1])
  return out
}
