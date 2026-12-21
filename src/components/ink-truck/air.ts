import { INK, PAPER, SPOT, arc, rect, toPath } from './pen'
import type { Pen, Pt } from './pen'
import { placed } from './scenery'
import { letters } from './truck'
import { BOX_HEIGHT, BOX_WIDTH } from './ocean'

const TAU = Math.PI * 2

// Side view with the nose on the right. The fuselage centreline is y = 0.
export const PLANE_LENGTH = 1250
/** Bottom-left corner of the container once it is inside the cargo door. */
export const DOOR: Pt = [764, 16]

export function drawPlane(pen: Pen) {
  // Far wing and tailplane
  const farWing: Array<Pt> = [
    [716, -58],
    [520, -146],
    [468, -148],
    [570, -58],
  ]
  pen.shape(farWing, { width: 2.4 })
  pen.hatch(farWing, farWing, { gap: 4.5, angle: 0.4 })

  // Fin, with a pine for the company mark
  const fin: Array<Pt> = [
    [44, -40],
    [-26, -258],
    [62, -262],
    [150, -128],
    [268, -64],
  ]
  pen.shape(fin, { spot: true, width: 3.2 })
  pen.hatch(fin, fin, {
    gap: 5,
    angle: -0.9,
    tone: (x, y) => (y + 130) / 80 + (x < 20 ? 0.45 : 0),
  })
  pen.line(
    [
      [20, -54],
      [-30, -214],
    ],
    2,
  )
  for (let tier = 0; tier < 4; tier++) {
    const y = -226 + tier * 22
    const half = 12 + tier * 6
    pen.fill(
      [
        [58, y - 16],
        [58 + half, y + 16],
        [58 - half, y + 16],
      ],
      INK,
    )
  }
  pen.fill(rect(54, -146, 62, -126), INK)

  const body: Array<Pt> = [
    [14, -34],
    [120, -56],
    [270, -72],
    [850, -72],
    [900, -94],
    [980, -106],
    [1060, -104],
    [1118, -88],
    [1172, -52],
    [1222, -12],
    [1236, 8],
    [1226, 28],
    [1186, 50],
    [1110, 68],
    [1040, 74],
    [400, 74],
    [280, 56],
    [150, 18],
    [14, -16],
  ]
  pen.fill(body, PAPER)
  const { ctx } = pen
  ctx.save()
  ctx.clip(toPath(body))
  // Yellow belly with an ink cheatline above it
  pen.fill(
    [
      [0, -30],
      [300, 28],
      [1250, 28],
      [1250, 90],
      [0, 90],
    ],
    SPOT,
  )
  pen.line(
    [
      [0, -34],
      [300, 24],
      [1250, 24],
    ],
    6,
    { taper: false },
  )
  ctx.restore()
  pen.hatch(body, body, {
    gap: 5,
    angle: -0.9,
    tone: (x, y) => (y - 22) / 40 + (x < 240 ? 0.75 - x / 320 : 0),
  })
  pen.hatch(body, body, { gap: 6, angle: 0.75, tone: (_, y) => (y - 46) / 26 })
  pen.outline(body, 3.4, true)
  // Panel seams
  for (const x of [270, 740, 968, 1080]) {
    pen.line(
      [
        [x, -68],
        [x, 70],
      ],
      1.3,
    )
  }
  letters(pen, 'TALL PINE', 296, -52, 34, 50, 15, 8)

  // Flight deck glass, upper windows, crew door
  pen.fill(
    [
      [1092, -92],
      [1116, -84],
      [1152, -58],
      [1100, -62],
    ],
    INK,
  )
  for (const [x0, y0, x1, y1] of [
    [1112, -86, 1108, -61],
    [1130, -76, 1126, -59],
  ]) {
    pen.line(
      [
        [x0, y0],
        [x1, y1],
      ],
      2.4,
      { color: PAPER },
    )
  }
  for (let i = 0; i < 5; i++) {
    pen.shape(arc(960 + i * 24, -84, 4.5, 0, TAU), {
      fill: INK,
      smooth: true,
      width: 1,
    })
  }
  pen.shape(rect(1010, -42, 1044, 16), { width: 1.8 })
  pen.line(
    [
      [1212, -18],
      [1206, 40],
    ],
    1.8,
  )
  // Open cargo door
  pen.shape(
    rect(DOOR[0] - 4, DOOR[1] - BOX_HEIGHT - 4, DOOR[0] + BOX_WIDTH + 4, 20),
    { fill: INK, width: 2.4 },
  )

  const tailplane: Array<Pt> = [
    [214, -26],
    [30, 34],
    [-34, 36],
    [70, -28],
  ]
  pen.shape(tailplane, { width: 2.8 })
  pen.hatch(tailplane, tailplane, {
    gap: 4.5,
    angle: -0.4,
    tone: (x) => (120 - x) / 90,
  })

  // Engines hang ahead of the wing, so the wing covers their pylons.
  engine(pen, 624, 104)
  engine(pen, 470, 168)
  const wing: Array<Pt> = [
    [776, 40],
    [404, 196],
    [330, 200],
    [500, 44],
  ]
  pen.shape(wing, { width: 3.4 })
  pen.hatch(wing, wing, {
    gap: 5,
    angle: -0.42,
    tone: (x, y) => 0.75 - (x - 330 - (200 - y) * 1.1) / 150,
  })
  pen.line(
    [
      [540, 48],
      [364, 192],
    ],
    1.8,
  )
  pen.shape(
    [
      [330, 200],
      [404, 196],
      [350, 158],
      [318, 150],
    ],
    { spot: true, width: 2.6 },
  )
}

function engine(pen: Pen, x: number, y: number) {
  const shell: Array<Pt> = [
    [x, y - 16],
    [x + 40, y - 26],
    [x + 122, y - 25],
    [x + 130, y],
    [x + 122, y + 25],
    [x + 40, y + 26],
    [x, y + 14],
  ]
  pen.shape(
    [
      [x - 24, y - 7],
      [x + 6, y - 12],
      [x + 6, y + 11],
      [x - 24, y + 6],
    ],
    { fill: INK },
  )
  pen.shape(shell, { spot: true, width: 2.8 })
  pen.hatch(shell, shell, { gap: 4, angle: 0, tone: (_, py) => (py - y) / 20 })
  pen.shape(
    [
      [x + 108, y - 26],
      [x + 122, y - 25],
      [x + 130, y],
      [x + 122, y + 25],
      [x + 108, y + 26],
    ],
    { width: 2.2 },
  )
}

/** Slides over the container. Drawn with its bottom-left at the origin. */
export function drawDoor(pen: Pen) {
  const door = rect(-4, -BOX_HEIGHT - 4, BOX_WIDTH + 4, 4)
  pen.shape(door, { width: 2.6 })
  pen.outline(rect(4, -BOX_HEIGHT + 4, BOX_WIDTH - 4, -4), 1.3)
  pen.shape(rect(BOX_WIDTH / 2 - 10, -15, BOX_WIDTH / 2 + 10, -9), {
    fill: INK,
    width: 1,
  })
}

export const BANK_TILE = 2000
export const BANK_CREST = 150

/** A floor of cloud: overlapping billows that share one outline per row. */
export function drawBank(
  pen: Pen,
  options: { id: number; height: number; size: number; spot: boolean },
) {
  const { id, height, size, spot } = options
  const fill = spot ? SPOT : PAPER
  const rowGap = size * 1.05
  const rows = Math.ceil((height - BANK_CREST) / rowGap)
  for (let row = 0; row < rows; row++) {
    const base = BANK_CREST + 40 + row * rowGap
    // Big slow mounds, so the top edge rolls instead of repeating.
    const mound = (x: number) => {
      const a = (x / BANK_TILE) * TAU
      const shape =
        Math.sin(a * 3 + row * 2.1 + id) * 0.6 + Math.sin(a * 7 + row) * 0.4
      return shape * size * 0.55
    }
    const count = Math.round(BANK_TILE / (size * 0.62))
    const billows = Array.from({ length: count }, (_, i) => {
      const seed = id + row * 200 + i
      pen.seed(seed)
      const x = ((i + pen.between(-0.35, 0.35)) / count) * BANK_TILE
      return {
        seed,
        x,
        y: base - mound(x) + pen.between(-10, 10),
        r: size * pen.between(0.36, 0.74),
      }
    })
    const each = (draw: (billow: (typeof billows)[number]) => void) => {
      for (const billow of billows) {
        placed(pen, BANK_TILE, billow.seed, billow.x, () => draw(billow))
      }
    }
    each(({ y, r }) => pen.line(arc(0, y, r, 0, TAU), 5.6, { wobble: 1.4 }))
    each(({ y, r }) => {
      pen.fill(arc(0, y, r, 0, TAU), fill)
      pen.fill(rect(-size, y, size, height), fill)
    })
    each(({ y, r }) => {
      // A few curls inside, and shade only on some of the lower left sides
      const start = pen.between(3.3, 3.9)
      pen.line(
        arc(5, y + 5, r * 0.72, start, start + pen.between(0.7, 1.4)),
        1.7,
      )
      if (pen.layout() < 0.45) {
        const puff = arc(0, y, r * 0.94, 0, TAU)
        pen.hatch(puff, puff, {
          gap: 7,
          angle: -0.5,
          width: 1.3,
          tone: (px, py) => 0.5 - (px - (py - y) * 0.7) / r - (py - y) / r / 2,
        })
      }
    })
  }
}
