import { INK, PAPER, arc, clamp, rect } from './pen'
import type { Pen, Pt } from './pen'
import { placed } from './scenery'
import { letters } from './truck'

const TAU = Math.PI * 2

// Side view with the bow on the right. The waterline is y = 0.
export const SHIP_LENGTH = 1250
const DECK = -128
export const FUNNEL: Pt = [98, -470]

export const BOX_WIDTH = 182
export const BOX_HEIGHT = 67
/** Bottom-left corner of a container slot on deck. */
export const slot = (column: number, row: number): Pt => [
  252 + column * (BOX_WIDTH + 6),
  DECK - 4 - row * (BOX_HEIGHT + 2),
]
/** The truck's own trailer lands here. */
export const TRAILER_SLOT = slot(1, 0)

export type Livery = 'spot' | 'paper' | 'ink'
/** Containers lowered in after the trailer, in landing order. */
export const STACK: Array<{ column: number; row: number; livery: Livery }> = [
  { column: 2, row: 0, livery: 'ink' },
  { column: 0, row: 0, livery: 'paper' },
  { column: 3, row: 0, livery: 'spot' },
  { column: 1, row: 1, livery: 'paper' },
  { column: 0, row: 1, livery: 'spot' },
  { column: 2, row: 1, livery: 'paper' },
  { column: 3, row: 1, livery: 'ink' },
  { column: 1, row: 2, livery: 'ink' },
  { column: 0, row: 2, livery: 'paper' },
  { column: 2, row: 2, livery: 'spot' },
  { column: 0, row: 3, livery: 'ink' },
  { column: 1, row: 3, livery: 'spot' },
]

/** Drawn with its bottom-left corner at the origin. */
export function drawContainer(pen: Pen, livery: Livery, name = '') {
  const [w, h] = [BOX_WIDTH, BOX_HEIGHT]
  const box = rect(0, -h, w, 0)
  const dark = livery === 'ink'
  pen.shape(box, {
    fill: dark ? INK : PAPER,
    spot: livery === 'spot',
    width: 2.6,
  })
  const color = dark ? PAPER : INK
  if (name) {
    pen.spot(rect(3, -h + 15, w - 3, -18))
    letters(pen, name, 20, -h + 20, 12, 24, 6.5, 3.6)
  }
  for (let x = 9; x < w - 4; x += 9) {
    const ribs = name
      ? [
          [-h + 5, -h + 13],
          [-16, -5],
        ]
      : [[-h + 7, -7]]
    for (const [top, bottom] of ribs) {
      pen.line(
        [
          [x, top],
          [x, bottom],
        ],
        1.3,
        { color },
      )
    }
  }
  if (!dark) {
    pen.hatch(box, box, {
      gap: 4.5,
      angle: -0.8,
      width: 1.1,
      tone: (x, y) => (y + 30) / 26 + (x < 24 ? 0.5 : 0),
    })
  }
}

/** Bridge and funnel. Containers are drawn in front of it. */
export function drawBridge(pen: Pen) {
  const funnel: Array<Pt> = [
    [68, -300],
    [74, -452],
    [122, -456],
    [128, -300],
  ]
  pen.shape(funnel, { spot: true, width: 2.8 })
  pen.shape(
    [
      [73, -430],
      [74, -456],
      [122, -458],
      [124, -432],
    ],
    { fill: INK },
  )
  pen.hatch(funnel, funnel, { gap: 5, angle: 0, tone: (x) => (96 - x) / 26 })

  const tower = rect(52, -372, 206, DECK + 4)
  pen.shape(tower, { width: 3 })
  pen.hatch(tower, tower, {
    gap: 5,
    angle: -0.9,
    tone: (x, y) => (x < 84 ? 0.9 - (x - 52) / 45 : 0) + (y + 210) / 120,
  })
  for (let deck = 0; deck < 4; deck++) {
    const y = -326 + deck * 48
    pen.shape(rect(44, y - 4, 216, y + 2), { width: 1.8 })
    for (let i = 0; i < 6; i++) {
      pen.shape(rect(66 + i * 22, y + 14, 78 + i * 22, y + 29), {
        fill: INK,
        width: 1,
      })
    }
  }
  // Wheelhouse
  pen.shape(
    [
      [34, -404],
      [232, -404],
      [222, -364],
      [40, -364],
    ],
    { spot: true, width: 2.8 },
  )
  pen.fill(
    [
      [130, -397],
      [227, -397],
      [221, -379],
      [130, -379],
    ],
    INK,
  )
  for (const x of [150, 171, 192, 212]) {
    pen.line(
      [
        [x, -398],
        [x, -378],
      ],
      2,
      { color: PAPER },
    )
  }
  // Mast and radar
  pen.line(
    [
      [176, -404],
      [176, -482],
    ],
    4,
  )
  pen.line(
    [
      [158, -462],
      [194, -462],
    ],
    2.4,
  )
  pen.shape(rect(156, -444, 198, -436), { width: 1.8 })
  for (const x of [48, 226]) {
    pen.line(
      [
        [176, -480],
        [x, -405],
      ],
      1.2,
    )
  }
}

export function drawHull(pen: Pen) {
  const sheer: Array<Pt> = [
    [8, -138],
    [1008, DECK],
    [1034, -172],
    [1240, -194],
  ]
  const bow = Array.from({ length: 11 }, (_, i): Pt => {
    const t = i / 10
    return [1240 - 88 * Math.sin((t * Math.PI) / 2), -194 + t * 254]
  })
  const hull = [...sheer, ...bow, [44, 60] as Pt, [26, -20] as Pt]

  // Rails and forecastle gear stand behind the plating.
  for (let x = 1048; x < 1236; x += 20) {
    const y = -172 - ((x - 1034) / 206) * 22
    pen.line(
      [
        [x, y + 4],
        [x, y - 20],
      ],
      1.8,
    )
  }
  pen.line(
    [
      [1044, -193],
      [1236, -214],
    ],
    2,
  )
  pen.line(
    [
      [1120, -180],
      [1120, -262],
    ],
    4,
  )
  pen.shape(rect(1112, -270, 1128, -258), { fill: INK, width: 1 })
  pen.line(
    [
      [1120, -256],
      [1016, -132],
    ],
    1.3,
  )

  pen.shape(hull, { spot: true, width: 3.6 })
  // Boot stripe at the waterline
  pen.ctx.save()
  const clip = new Path2D()
  hull.forEach(([x, y], i) => (i ? clip.lineTo(x, y) : clip.moveTo(x, y)))
  pen.ctx.clip(clip)
  pen.fill(rect(0, -30, SHIP_LENGTH, 60), INK)
  pen.fill(rect(0, -40, SHIP_LENGTH, -32), PAPER)
  pen.ctx.restore()
  pen.line(
    [
      [22, -40],
      [1190, -40],
    ],
    2,
  )
  pen.line(
    [
      [14, -112],
      [1010, -106],
      [1036, -148],
      [1232, -168],
    ],
    2,
  )
  pen.hatch(hull, hull, {
    gap: 6,
    angle: -0.9,
    tone: (x, y) => clamp((y + 104) / 64) + (x < 110 ? 0.8 - x / 130 : 0),
  })
  pen.hatch(hull, hull, {
    gap: 7,
    angle: 0.75,
    tone: (x, y) => (y + 68) / 36 + (x < 60 ? 0.4 : 0),
  })
  // Plate seams
  for (let x = 130; x < 1010; x += 146) {
    pen.line(
      [
        [x, -108],
        [x, -44],
      ],
      1.2,
    )
  }
  // Clear the hatching behind the name.
  pen.fill(rect(612, -100, 984, -48), '#ffb81c')
  letters(pen, 'TALL PINE', 626, -95, 30, 40, 13, 7)
  // Hawsehole and anchor
  pen.shape(arc(1158, -132, 9, 0, TAU), { fill: INK, smooth: true })
  pen.line(
    [
      [1158, -130],
      [1158, -90],
    ],
    4,
  )
  pen.line(arc(1158, -108, 19, 0.3, Math.PI - 0.3), 4)
  for (let i = 0; i < 5; i++) {
    pen.shape(arc(60 + i * 20, -92, 4.5, 0, TAU), {
      fill: INK,
      smooth: true,
      width: 1,
    })
  }
}

/** Curling white water, centred on the origin. */
export function drawFoam(pen: Pen) {
  const lobes = Array.from({ length: 9 }, (_, i) => {
    const t = i / 8
    const r = 13 + Math.sin(t * Math.PI) * 17 + pen.between(-3, 4)
    return arc((t - 0.5) * 170, -r * 0.45, r, 0, TAU)
  })
  for (const lobe of lobes) pen.line(lobe, 5, { wobble: 1.2 })
  for (const lobe of lobes) pen.fill(lobe, PAPER)
  for (let i = 0; i < 6; i++) {
    const x = pen.between(-66, 66)
    pen.line(arc(x, pen.between(-20, 4), pen.between(8, 15), 3.3, 5.6), 1.8)
  }
}

export function drawGull(pen: Pen) {
  pen.line(
    [
      [-26, -8],
      [-15, -14],
      [-5, -8],
      [0, 0],
      [6, -9],
      [17, -15],
      [28, -7],
    ],
    3.6,
  )
}

export const SEA_TILE = 1680
/** Headroom above the crests, so peaks and foam are not cut off. */
export const SEA_CREST = 40

/** One row of waves. Far rows are hatched paper and near rows are solid ink. */
export function drawSea(
  pen: Pen,
  options: {
    id: number
    height: number
    waves: number
    swell: number
    dark: boolean
  },
) {
  const { id, height, waves, swell, dark } = options
  const crest = (x: number) => {
    const a = (x / SEA_TILE) * Math.PI * waves
    return (
      SEA_CREST -
      swell / 2 +
      swell * Math.abs(Math.sin(a)) +
      swell * 0.3 * Math.sin((x / SEA_TILE) * TAU * 3 + id)
    )
  }
  const follow = (from: number, to: number, drop: number): Array<Pt> => {
    const n = Math.max(2, Math.ceil((to - from) / 8))
    return Array.from({ length: n + 1 }, (_, i): Pt => {
      const x = from + ((to - from) * i) / n
      return [x, crest(x) + drop]
    })
  }
  const top = follow(-10, SEA_TILE + 10, 0)
  pen.fill([...top, [SEA_TILE + 10, height], [-10, height]], dark ? INK : PAPER)
  pen.seed(id)
  const color = dark ? PAPER : INK
  pen.line(top, dark ? 4 : 2.6, { taper: false, color })

  // Strokes follow the swell near the surface and flatten out with depth.
  const depth = height - SEA_CREST
  const count = Math.round((dark ? 0.62 : 1.5) * depth)
  for (let i = 0; i < count; i++) {
    pen.seed(id + 1 + i)
    const t = pen.layout()
    const drop = 7 + t * depth
    const x = pen.between(0, SEA_TILE)
    const length = pen.between(30, dark ? 110 : 170)
    placed(pen, SEA_TILE, id + 1 + i, 0, () => {
      const flat = clamp(t * 1.6)
      const stroke = follow(x, x + length, drop).map(([px, py]): Pt => [
        px,
        py + (SEA_CREST + drop - py) * flat,
      ])
      pen.line(stroke, dark ? 1.8 : 1.4, { color })
    })
  }
}
