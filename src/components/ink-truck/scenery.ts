import { INK, PAPER, SPOT, arc, clamp, lerp, rect, toPath } from './pen'
import type { Pen, Pt } from './pen'

const TAU = Math.PI * 2

/** Repeats a feature across the tile seam so the layer loops cleanly. */
export function placed(
  pen: Pen,
  tile: number,
  id: number,
  x: number,
  draw: () => void,
) {
  for (const shift of [-tile, 0, tile]) {
    pen.seed(id)
    pen.ctx.save()
    pen.ctx.translate(x + shift, 0)
    draw()
    pen.ctx.restore()
  }
}

export function drawSky(pen: Pen, w: number, h: number, top: number) {
  const area = rect(0, top, w, h * 0.72)
  pen.hatch(area, area, {
    gap: 10,
    angle: 0,
    width: 1.3,
    tone: (x, y) =>
      0.95 -
      ((y - top) / (h * 0.55)) * 0.9 +
      0.3 * Math.sin(x / 170 + y / 60) +
      0.15 * Math.sin(x / 63 - y / 31),
  })
}

export function drawSun(pen: Pen) {
  pen.fill(arc(0, 0, 118, 0, TAU), SPOT)
  pen.line(arc(-3, -2, 118, 0, TAU), 2.2, { taper: false })
  const disc = arc(0, 0, 116, 0, TAU)
  pen.hatch(disc, disc, {
    gap: 8,
    angle: 0,
    width: 1.6,
    tone: (_, y) => y / 100,
  })
}

export const CLOUD_TILE = 2600
export function drawClouds(pen: Pen) {
  const spots = [
    [230, 250, 1],
    [930, 150, 0.72],
    [1530, 290, 1.15],
    [2160, 130, 0.85],
  ]
  spots.forEach(([x, base, size], i) =>
    placed(pen, CLOUD_TILE, 10 + i, x, () => {
      const puffs = Array.from({ length: 9 }, (_, k) => {
        const t = k / 8
        const r = (22 + Math.sin(t * Math.PI) * 48 + pen.between(-8, 10)) * size
        return { x: (t - 0.5) * 330 * size, y: base - r * 0.55, r }
      })
      const { ctx } = pen
      ctx.save()
      ctx.beginPath()
      ctx.rect(-400, 0, 800, base)
      ctx.clip()
      const union = new Path2D()
      for (const p of puffs)
        pen.line(arc(p.x, p.y, p.r, 0, TAU), 5, { wobble: 1.6 })
      for (const p of puffs) {
        const circle = arc(p.x, p.y, p.r, 0, TAU)
        pen.fill(circle, PAPER)
        union.addPath(toPath(circle))
      }
      pen.hatch(union, rect(-230 * size, base - 130 * size, 230 * size, base), {
        gap: 6,
        angle: -0.5,
        tone: (px, y) => (y - base + 58 * size) / (62 * size) - px / 900,
      })
      for (const p of puffs.slice(1, 8)) {
        pen.line(arc(p.x, p.y, p.r * 0.72, 3.5, 4.7), 1.4)
      }
      ctx.restore()
      pen.line(
        [
          [-190 * size, base],
          [60 * size, base + 1],
        ],
        2.6,
      )
      pen.line(
        [
          [80 * size, base],
          [185 * size, base],
        ],
        2,
      )
      pen.line(
        [
          [-90 * size, base + 9],
          [120 * size, base + 9],
        ],
        1.4,
      )
    }),
  )
}

export const PEAK_TILE = 2200
export const PEAK_HEIGHT = 380
export function drawPeaks(pen: Pen) {
  const base = PEAK_HEIGHT
  const peaks = [
    [120, 215, 300],
    [640, 300, 370],
    [1130, 205, 300],
    [1580, 335, 400],
    [2010, 240, 290],
    [390, 150, 250],
    [890, 170, 270],
    [1370, 145, 240],
    [1830, 160, 250],
  ]
  peaks.forEach(([x, height, half], i) =>
    placed(pen, PEAK_TILE, 40 + i, x, () => {
      const slope = (dir: number): Array<Pt> =>
        Array.from({ length: 12 }, (_, k): Pt => {
          const t = k / 11
          const rough = k && k < 11 ? pen.between(-9, 9) : 0
          return [
            dir * half * t ** 1.15,
            base - height * (1 - t) ** 1.1 + rough,
          ]
        })
      const left = slope(-1)
      const right = slope(1)
      const spine = Array.from({ length: 9 }, (_, k): Pt => [
        k ? pen.between(-16, 20) + k * 5 : 0,
        base - height * (1 - k / 8),
      ])
      pen.fill([...[...left].reverse(), ...right], PAPER)
      const shade = [...spine, ...[...left].reverse()]
      pen.hatch(shade, shade, {
        gap: 6,
        angle: 1.15,
        width: 1.3,
        tone: (_, y) => 1.05 - (y - base + height) / (height * 1.05),
      })
      for (let k = 1; k < 7; k++) {
        const [sx, sy] = spine[k]
        const len = pen.between(18, 52)
        pen.line(
          [
            [sx + 6, sy + 4],
            [sx + 6 + len * 0.6, sy + len],
          ],
          1.4,
        )
      }
      pen.line(left, 2.4)
      pen.line(right, 2.4)
      pen.line(spine.slice(0, 7), 1.7)
    }),
  )
}

export const HILL_TILE = 2400
export const HILL_HEIGHT = 230
const hillY = (x: number) => {
  const a = (x / HILL_TILE) * TAU
  return (
    98 -
    26 * Math.sin(a * 2 + 0.6) -
    16 * Math.sin(a * 3 + 2) -
    5 * Math.sin(a * 7)
  )
}
export function drawHills(pen: Pen) {
  const ridge = (drop: number, from = -20, to = HILL_TILE + 20): Array<Pt> => {
    const n = Math.ceil((to - from) / 20)
    return Array.from({ length: n + 1 }, (_, i): Pt => {
      const x = lerp(from, to, i / n)
      return [x, hillY(x) + drop]
    })
  }
  // Pines stand behind the crest.
  for (let i = 0; i < 46; i++) {
    pen.seed(300 + i)
    const x = pen.between(0, HILL_TILE)
    // Leave a clearing for the farm.
    if (x > 1380 && x < 1720) continue
    placed(pen, HILL_TILE, 300 + i, x, () =>
      pine(pen, hillY(x) + 8, pen.between(38, 82)),
    )
  }
  placed(pen, HILL_TILE, 380, 1550, () => farm(pen, hillY(1550) + 12))

  const land = ridge(0)
  pen.fill([...land, [HILL_TILE + 20, HILL_HEIGHT], [-20, HILL_HEIGHT]], SPOT)
  pen.seed(390)
  pen.line(land, 2.6, { taper: false })
  // Ploughed contours broken into short strokes
  for (let i = 0; i < 190; i++) {
    pen.seed(400 + i)
    const x = pen.between(0, HILL_TILE)
    const row = Math.floor(pen.between(0, 11))
    const len = pen.between(40, 150)
    placed(pen, HILL_TILE, 400 + i, 0, () =>
      pen.line(ridge(9 + row * (6 + row * 0.7), x, x + len), 1.4),
    )
  }
}

function pine(pen: Pen, base: number, height: number) {
  const tiers = 5
  const outline: Array<Pt> = [[0, base - height]]
  const mirror: Array<Pt> = []
  for (let k = 1; k <= tiers; k++) {
    const y = base - height + (height * 0.88 * k) / tiers
    const half = (height * 0.27 * k) / tiers + 2
    outline.push([half, y + pen.between(-2, 3)], [half * 0.55, y - 2])
    mirror.unshift([-half * 0.55, y - 2], [-half, y + pen.between(-2, 3)])
  }
  const shape = [...outline, ...mirror]
  pen.line(
    [
      [0, base - 10],
      [0, base + 4],
    ],
    4,
  )
  pen.shape(shape, { width: 1.8 })
  pen.hatch(shape, shape, {
    gap: 3.4,
    angle: -0.6,
    width: 1.5,
    tone: (x) => 0.72 - x / 14,
  })
}

function farm(pen: Pen, base: number) {
  const silo = rect(62, base - 92, 94, base)
  pen.shape([...arc(78, base - 92, 16, Math.PI, TAU), [94, base], [62, base]], {
    width: 2,
  })
  pen.hatch(silo, silo, { gap: 4, angle: 0, tone: (x) => (84 - x) / 16 })
  const barn: Array<Pt> = [
    [-62, base],
    [-62, base - 46],
    [-46, base - 70],
    [0, base - 88],
    [46, base - 70],
    [56, base - 46],
    [56, base],
  ]
  pen.shape(barn, { spot: true, width: 2.4 })
  for (let x = -52; x < 54; x += 9)
    pen.line(
      [
        [x, base - 46],
        [x, base],
      ],
      1.2,
    )
  pen.line(
    [
      [-62, base - 46],
      [56, base - 46],
    ],
    2,
  )
  pen.shape(rect(-20, base - 38, 16, base), { fill: INK })
  pen.line(
    [
      [-18, base - 36],
      [14, base - 2],
    ],
    2,
    { color: PAPER },
  )
  pen.line(
    [
      [14, base - 36],
      [-18, base - 2],
    ],
    2,
    { color: PAPER },
  )
  pen.shape(rect(-9, base - 72, 6, base - 57), { fill: INK, width: 1 })
}

export const POLE_TILE = 2600
export const POLE_HEIGHT = 420
export function drawPoles(pen: Pen) {
  const base = POLE_HEIGHT
  const span = 650
  const top = base - 372
  for (let i = 0; i < POLE_TILE / span; i++) {
    placed(pen, POLE_TILE, 700 + i, i * span + 200, () => {
      for (const [dx, dy] of [
        [-42, 12],
        [42, 12],
        [-30, 46],
        [30, 46],
      ]) {
        pen.line(
          Array.from({ length: 27 }, (_, k): Pt => {
            const t = k / 26
            return [dx + t * span, top + dy + 4 * 42 * t * (1 - t)]
          }),
          1.3,
          { taper: false, wobble: 0.5 },
        )
      }
    })
  }
  for (let i = 0; i < POLE_TILE / span; i++) {
    placed(pen, POLE_TILE, 720 + i, i * span + 200, () => {
      const pole: Array<Pt> = [
        [-5, top],
        [5, top],
        [7, base],
        [-7, base],
      ]
      pen.shape(pole, { width: 2.2 })
      pen.hatch(pole, pole, {
        gap: 5,
        angle: 0.5,
        width: 1.5,
        tone: (x) => 0.6 - x / 9,
      })
      for (const [y, half] of [
        [top + 18, 50],
        [top + 52, 38],
      ]) {
        pen.shape(rect(-half, y, half, y + 8), { width: 2 })
        for (const x of [-half + 8, half - 8]) {
          pen.shape(rect(x - 3, y - 9, x + 3, y), { fill: INK, width: 1 })
        }
      }
    })
  }
  placed(pen, POLE_TILE, 740, 1180, () => {
    // Bend-ahead sign
    pen.shape(rect(-4, base - 190, 4, base), { width: 2 })
    const y = base - 215
    pen.shape(
      [
        [0, y - 60],
        [60, y],
        [0, y + 60],
        [-60, y],
      ],
      { spot: true, width: 3.2 },
    )
    pen.outline(
      [
        [0, y - 50],
        [50, y],
        [0, y + 50],
        [-50, y],
      ],
      1.5,
    )
    pen.line(
      [
        [-8, y + 28],
        [-8, y + 6],
        [10, y - 8],
        [10, y - 20],
      ],
      7,
      { taper: false },
    )
    pen.fill(
      [
        [10, y - 36],
        [23, y - 15],
        [-3, y - 15],
      ],
      INK,
    )
  })
}

export const ROAD_TILE = 1560
export const ROAD_HEIGHT = 200
/** y = 50 in this layer is the back edge of the tarmac; the rail rises above. */
export const ROAD_TOP = 50
export function drawRoad(pen: Pen) {
  const full = (y: number): Array<Pt> => [
    [-10, y],
    [ROAD_TILE + 10, y],
  ]
  pen.fill(rect(-10, 34, ROAD_TILE + 10, ROAD_HEIGHT), PAPER)
  pen.fill(rect(-10, 34, ROAD_TILE + 10, ROAD_TOP - 2), SPOT)
  // Guard rail
  for (let i = 0; i < 12; i++) {
    placed(pen, ROAD_TILE, 800 + i, i * 130 + 60, () =>
      pen.shape(rect(-5, 6, 5, ROAD_TOP - 4), { fill: INK, width: 1.5 }),
    )
  }
  pen.seed(820)
  pen.fill(rect(-10, 4, ROAD_TILE + 10, 27), PAPER)
  for (const [y, w] of [
    [4, 2.6],
    [11, 1.2],
    [19, 2.2],
    [27, 2.6],
  ]) {
    pen.line(full(y), w, { taper: false })
  }
  pen.line(full(ROAD_TOP), 3.2, { taper: false })
  pen.line(full(ROAD_TOP + 9), 1.6, { taper: false })
  // Tarmac texture
  for (let i = 0; i < 230; i++) {
    pen.seed(830 + i)
    const x = pen.between(0, ROAD_TILE)
    const y = ROAD_TOP + 14 + pen.layout() ** 1.3 * 126
    const len = pen.between(14, 120)
    placed(pen, ROAD_TILE, 830 + i, x, () =>
      pen.line(
        [
          [0, y],
          [len, y],
        ],
        1.4,
      ),
    )
  }
  for (let i = 0; i < 6; i++) {
    placed(pen, ROAD_TILE, 1100 + i, i * 260 + 40, () =>
      pen.shape(
        [
          [8, 148],
          [138, 148],
          [130, 160],
          [-4, 160],
        ],
        { spot: true, width: 2 },
      ),
    )
  }
}

export const VERGE_TILE = 1900
/** The first 60 units leave headroom for grass that overlaps the road. */
export const VERGE_TOP = 60
export function drawVerge(pen: Pen, height: number) {
  const edge = (x: number) =>
    VERGE_TOP + 4 * Math.sin((x / VERGE_TILE) * TAU * 5)
  const line = Array.from({ length: 97 }, (_, i): Pt => {
    const x = (i / 96) * VERGE_TILE
    return [x, edge(x)]
  })
  pen.fill([...line, [VERGE_TILE, height], [0, height]], SPOT)
  pen.seed(1200)
  pen.line(line, 3.4, { taper: false })
  const count = Math.round(130 * clamp((height - VERGE_TOP) / 90, 1, 3))
  const tufts = Array.from({ length: count }, (_, i) => {
    pen.seed(1300 + i)
    const x = pen.between(0, VERGE_TILE)
    return { id: 1300 + i, x, y: lerp(edge(x) + 4, height + 14, pen.layout()) }
  }).sort((a, b) => a.y - b.y)
  for (const { id, x, y } of tufts) {
    placed(pen, VERGE_TILE, id, x, () => {
      const blades = Math.round(pen.between(4, 9))
      const size =
        pen.between(12, 30) * lerp(0.8, 1.4, clamp((y - VERGE_TOP) / 120))
      for (let b = 0; b < blades; b++) {
        const lean = pen.between(-0.8, 0.5) * size
        const tall = size * pen.between(0.6, 1.1)
        const root = pen.between(-9, 9)
        pen.line(
          [
            [root, y],
            [root + lean * 0.3, y - tall * 0.6],
            [root + lean, y - tall],
          ],
          2.1,
        )
      }
    })
  }
}

export function drawPuff(pen: Pen) {
  const lobes = Array.from({ length: 6 }, (_, i) => {
    const a = (i / 6) * TAU
    return arc(Math.cos(a) * 17, Math.sin(a) * 13, pen.between(13, 18), 0, TAU)
  })
  for (const lobe of lobes) pen.line(lobe, 5, { wobble: 1.2 })
  for (const lobe of lobes) pen.fill(lobe, PAPER)
  pen.line(arc(-4, 2, 17, 0.4, 2.6), 1.8)
  pen.line(arc(6, -2, 9, 3.4, 6), 1.6)
}
