import { INK, PAPER, SPOT, arc, rect } from './pen'
import type { Pen, Pt } from './pen'

// Side view facing right. The ground is y = 0 and up is negative.
export const TRUCK_LENGTH = 975
export const WHEEL_RADIUS = 37
export const TRAILER_WHEELS = [82, 162]
export const TRACTOR_WHEELS = [540, 620, 893]
export const EXHAUST: Pt = [657, -338]

/** Everything under the trailer box: rails, landing gear, mud flap, skirt. */
export function drawChassis(pen: Pen) {
  pen.shape(rect(20, -90, 625, -70), { fill: INK })
  pen.shape(rect(40, -72, 215, -50), { fill: INK })
  pen.shape(rect(418, -72, 432, -22), { width: 2 })
  pen.line(
    [
      [425, -70],
      [372, -72],
    ],
    3,
  )
  pen.shape(rect(410, -24, 440, -17), { fill: INK })
  pen.shape(rect(22, -70, 30, -18), { fill: INK })
  // Side skirt
  const skirt: Array<Pt> = [
    [232, -72],
    [402, -72],
    [392, -34],
    [246, -34],
  ]
  pen.shape(skirt)
  pen.hatch(skirt, skirt, { gap: 5, angle: -0.8 })
}

export const TRAILER_BOX = { width: 642, height: 238, bottom: -88 }
/** Separate from its chassis so it can be lifted off. */
export function drawTrailerBox(pen: Pen) {
  const box = rect(0, -326, 642, -88)
  pen.shape(box, { width: 3.4 })
  pen.spot(rect(3, -270, 639, -172))
  // Corrugation
  for (let x = 20; x < 636; x += 20) {
    pen.line(
      [
        [x, -314],
        [x, -274],
      ],
      1.2,
    )
    pen.line(
      [
        [x, -168],
        [x, -104],
      ],
      1.2,
    )
  }
  pen.line(
    [
      [2, -314],
      [640, -314],
    ],
    1.8,
  )
  pen.line(
    [
      [2, -102],
      [640, -102],
    ],
    2.2,
  )
  pen.line(
    [
      [2, -271],
      [640, -271],
    ],
    1.8,
  )
  pen.line(
    [
      [2, -171],
      [640, -171],
    ],
    1.8,
  )
  // Shade gathers along the bottom and the rear.
  pen.hatch(box, box, {
    gap: 5.5,
    angle: -0.85,
    tone: (x, y) =>
      (y > -171 ? (y + 185) / 105 : 0) + (x < 70 ? 0.6 - x / 120 : 0),
  })
  pen.hatch(rect(0, -132, 642, -102), rect(0, -132, 642, -102), {
    gap: 6,
    angle: 0.75,
  })
  letters(pen, 'TALL PINE', 60, -251, 44, 60, 22)
  for (let x = 14; x < 640; x += 104) {
    pen.shape(rect(x, -99, x + 12, -92), { spot: true, width: 1.4 })
  }
  for (const y of [-300, -230, -150, -112]) {
    pen.shape(rect(-5, y, 5, y + 10), { fill: INK, width: 1 })
  }
}

export function drawTractor(pen: Pen) {
  // Frame rails, fifth wheel, and hoses to the trailer
  pen.shape(rect(500, -70, 955, -46), { fill: INK })
  pen.shape(
    [
      [545, -88],
      [628, -88],
      [640, -70],
      [530, -70],
    ],
    { fill: INK },
  )
  for (const [sag, y] of [
    [34, -170],
    [48, -160],
    [26, -182],
  ]) {
    pen.line(
      Array.from({ length: 13 }, (_, i): Pt => {
        const t = i / 12
        return [636 + t * 42, y + Math.sin(t * Math.PI) * sag]
      }),
      2.4,
    )
  }

  // Exhaust stack
  const stack: Array<Pt> = [
    [650, -78],
    [650, -318],
    [642, -334],
    [655, -338],
    [665, -318],
    [665, -78],
  ]
  pen.shape(stack)
  pen.hatch(rect(650, -320, 657, -78), stack, { gap: 4, angle: 0 })
  pen.shape(rect(646, -262, 669, -130), { width: 2 })
  for (let y = -254; y < -134; y += 10)
    pen.line(
      [
        [649, y],
        [666, y],
      ],
      2.4,
    )

  // Sleeper, cab and long nose as one silhouette
  const roof: Array<Pt> = [
    [674, -68],
    [674, -296],
    [690, -318],
    [738, -316],
    [772, -288],
    [794, -258],
  ]
  const nose: Array<Pt> = [
    [832, -182],
    [900, -176],
    [938, -166],
    [954, -150],
    [958, -64],
  ]
  const body = [...roof, ...nose]
  pen.shape(body, { spot: true, width: 3.4 })
  pen.hatch(body, body, {
    gap: 5,
    angle: -0.9,
    tone: (x, y) =>
      Math.max((y + 150) / 85, x < 712 ? 0.95 - (x - 674) / 45 : 0),
  })
  pen.hatch(body, body, {
    gap: 6,
    angle: 0.7,
    tone: (_, y) => (y + 108) / 45,
  })
  // White pinstripe
  const stripe: Array<Pt> = [
    [676, -154],
    [836, -154],
    [952, -138],
    [952, -126],
    [834, -142],
    [676, -142],
  ]
  pen.shape(stripe, { width: 1.5 })

  // Roof fairing seam, sleeper seam, doors
  pen.line(
    [
      [675, -272],
      [782, -272],
    ],
    2,
  )
  pen.line(
    [
      [744, -270],
      [744, -70],
    ],
    2.4,
  )
  pen.line(
    [
      [750, -256],
      [750, -84],
      [822, -84],
      [832, -120],
      [832, -180],
    ],
    1.8,
  )
  pen.shape(rect(758, -174, 778, -167), { fill: INK, width: 1 })
  const bunk = [...arc(709, -222, 17, 0, Math.PI * 2, 21)]
  pen.shape(bunk, { fill: INK, smooth: true })
  pen.line(
    [
      [700, -214],
      [712, -236],
    ],
    2.6,
    { color: PAPER },
  )
  pen.line(
    [
      [708, -210],
      [719, -230],
    ],
    1.6,
    { color: PAPER },
  )

  // Side glass with the driver inside
  const glass: Array<Pt> = [
    [757, -246],
    [793, -246],
    [824, -186],
    [757, -186],
  ]
  pen.shape(glass)
  pen.hatch(glass, glass, {
    gap: 5,
    angle: -0.95,
    width: 1.1,
    tone: (x) => (815 - x) / 45,
  })
  pen.fill(
    [
      [766, -186],
      [769, -202],
      [780, -207],
      [793, -202],
      [799, -186],
    ],
    INK,
  )
  pen.shape(arc(784, -215, 9.5, 0, Math.PI * 2), { width: 2, smooth: true })
  pen.fill(
    [
      [773, -217],
      [775, -227],
      [789, -228],
      [794, -220],
      [803, -218],
      [802, -215],
    ],
    INK,
  )
  pen.line(
    [
      [796, -196],
      [810, -198],
    ],
    4,
  )
  pen.line(
    [
      [807, -206],
      [814, -190],
    ],
    2.4,
  )
  pen.outline(glass, 2.8)
  // Windscreen edge and visor
  pen.line(
    [
      [798, -254],
      [833, -184],
    ],
    5,
  )
  pen.shape(
    [
      [776, -270],
      [790, -273],
      [822, -248],
      [817, -242],
    ],
    { fill: INK },
  )

  // Mirror and horn
  pen.line(
    [
      [812, -232],
      [838, -236],
    ],
    2.6,
  )
  pen.line(
    [
      [822, -192],
      [838, -196],
    ],
    2.6,
  )
  pen.shape(rect(831, -240, 844, -194), { width: 2.4 })
  pen.hatch(rect(831, -240, 844, -194), rect(831, -240, 844, -194), { gap: 4 })
  pen.shape(
    [
      [704, -322],
      [742, -326],
      [748, -331],
      [748, -316],
      [742, -320],
      [704, -318],
    ],
    { width: 1.8 },
  )

  // Hood vents and fender
  for (let i = 0; i < 5; i++) {
    pen.line(
      [
        [846 + i * 9, -168 + i],
        [842 + i * 9, -150 + i],
      ],
      2.6,
    )
  }
  const fender: Array<Pt> = [
    [832, -48],
    ...arc(893, -46, 57, Math.PI * 1.03, Math.PI * 1.97, 62),
    [958, -48],
    [946, -46],
    ...arc(893, -40, 45, Math.PI * 1.97, Math.PI * 1.03, 46),
    [840, -46],
  ]
  pen.fill(
    [[848, -44], ...arc(893, -40, 45, Math.PI, Math.PI * 2, 46), [938, -44]],
    INK,
  )
  pen.shape(fender, { spot: true, smooth: true, width: 2.8 })
  pen.hatch(fender, fender, { gap: 5, tone: (x) => (900 - x) / 60 })

  // Headlight, grille, bumper
  pen.shape(rect(952, -152, 964, -62), { width: 2.4 })
  for (let y = -146; y < -64; y += 6)
    pen.line(
      [
        [953, y],
        [963, y],
      ],
      2,
    )
  pen.shape(arc(942, -114, 11, 0, Math.PI * 2, 12), {
    smooth: true,
    width: 2.6,
  })
  pen.line(arc(942, -114, 6, 2, 4.4), 1.6)
  const bumper: Array<Pt> = [
    [930, -58],
    [968, -60],
    [974, -50],
    [971, -24],
    [936, -24],
  ]
  pen.shape(bumper, { width: 3 })
  pen.hatch(bumper, bumper, { gap: 4, angle: 0, tone: (_, y) => (y + 52) / 22 })

  // Chrome tank, battery box and steps
  const tank = rect(690, -78, 786, -32)
  pen.shape(tank, { width: 2.8 })
  pen.hatch(tank, tank, {
    gap: 3.6,
    angle: 0,
    tone: (_, y) => (y > -48 ? 0.95 : y < -68 ? 0.7 : 0.1),
  })
  for (const x of [712, 762])
    pen.shape(rect(x, -80, x + 7, -30), { width: 1.8 })
  pen.shape(rect(792, -74, 830, -30), { width: 2.4 })
  for (const y of [-60, -44])
    pen.shape(rect(796, y, 826, y + 6), { fill: INK, width: 1 })
}

/** Drawn around the origin so it can be spun. */
export function drawWheel(pen: Pen) {
  const full = Math.PI * 2
  const R = WHEEL_RADIUS
  pen.shape(arc(0, 0, R, 0, full), { fill: INK, smooth: true, width: 2 })
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * full
    pen.line(
      [
        [Math.cos(a) * (R - 5), Math.sin(a) * (R - 5)],
        [Math.cos(a + 0.06) * (R + 1), Math.sin(a + 0.06) * (R + 1)],
      ],
      1.4,
      { color: PAPER, wobble: 0 },
    )
  }
  pen.line(arc(0, 0, R - 9, 0.3, 1.9), 1.3, { color: PAPER })
  pen.line(arc(0, 0, R - 9, 3.4, 5.2), 1.3, { color: PAPER })
  pen.shape(arc(0, 0, 22, 0, full), { smooth: true, width: 1.5 })
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * full
    pen.fill(arc(Math.cos(a) * 15.5, Math.sin(a) * 15.5, 3.5, 0, full), INK)
  }
  pen.shape(arc(0, 0, 9, 0, full), { fill: SPOT, smooth: true, width: 1.8 })
  pen.fill(arc(2, -1, 3, 0, full), INK)
}

export function drawShadow(pen: Pen) {
  const pool: Array<Pt> = [
    [-34, -6],
    [955, -6],
    [975, 6],
    [930, 20],
    [-10, 20],
    [-62, 8],
  ]
  pen.fill(
    [
      [10, -9],
      [945, -9],
      [930, 3],
      [0, 3],
    ],
    INK,
  )
  pen.hatch(pool, pool, { gap: 3.4, angle: 0.02, width: 2 })
}

const GLYPHS: Record<string, Array<Array<Pt>>> = {
  A: [
    [
      [0, 1],
      [0.5, 0],
      [1, 1],
    ],
    [
      [0.2, 0.66],
      [0.8, 0.66],
    ],
  ],
  L: [
    [
      [0, 0],
      [0, 1],
      [1, 1],
    ],
  ],
  E: [
    [
      [1, 0],
      [0, 0],
      [0, 1],
      [1, 1],
    ],
    [
      [0, 0.5],
      [0.8, 0.5],
    ],
  ],
  X: [
    [
      [0, 0],
      [1, 1],
    ],
    [
      [1, 0],
      [0, 1],
    ],
  ],
  P: [
    [
      [0, 1],
      [0, 0],
      [0.8, 0],
      [1, 0.14],
      [1, 0.42],
      [0.8, 0.56],
      [0, 0.56],
    ],
  ],
  R: [
    [
      [0, 1],
      [0, 0],
      [0.8, 0],
      [1, 0.14],
      [1, 0.4],
      [0.8, 0.54],
      [0, 0.54],
    ],
    [
      [0.5, 0.54],
      [1, 1],
    ],
  ],
  I: [
    [
      [0, 0],
      [0, 1],
    ],
  ],
  M: [
    [
      [0, 1],
      [0, 0],
      [0.5, 0.6],
      [1, 0],
      [1, 1],
    ],
  ],
  N: [
    [
      [0, 1],
      [0, 0],
      [1, 1],
      [1, 0],
    ],
  ],
  T: [
    [
      [0, 0],
      [1, 0],
    ],
    [
      [0.5, 0],
      [0.5, 1],
    ],
  ],
  S: [
    [
      [1, 0.1],
      [0.8, 0],
      [0.2, 0],
      [0, 0.14],
      [0, 0.36],
      [0.2, 0.48],
      [0.8, 0.52],
      [1, 0.64],
      [1, 0.86],
      [0.8, 1],
      [0.2, 1],
      [0, 0.9],
    ],
  ],
}

export function letters(
  pen: Pen,
  text: string,
  x: number,
  y: number,
  w: number,
  h: number,
  gap: number,
  width = 9,
) {
  for (const char of text) {
    for (const stroke of GLYPHS[char] ?? []) {
      const pts = stroke.map(([u, v]): Pt => [x + u * w, y + v * h])
      pen.line(pts, width, { wobble: 0.7, taper: false })
    }
    x += (char === 'I' ? 0 : w) + gap
  }
}
