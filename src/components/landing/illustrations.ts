import { INK, PAPER, SPOT, arc, rect } from '#/components/ink-truck/pen'
import * as air from '#/components/ink-truck/air'
import * as ocean from '#/components/ink-truck/ocean'
import * as truck from '#/components/ink-truck/truck'
import type { Pen, Pt } from '#/components/ink-truck/pen'

const TAU = Math.PI * 2

function at(pen: Pen, x: number, y: number, scale: number, draw: () => void) {
  pen.ctx.save()
  pen.ctx.translate(x, y)
  pen.ctx.scale(scale, Math.abs(scale))
  draw()
  pen.ctx.restore()
}

// Trailers

export const TRAILER_VIEW = { width: 720, height: 390 }

/** A trailer on the road, facing right. `load` draws above the chassis. */
function trailer(pen: Pen, load: () => void) {
  at(pen, 38, 356, 1, () => {
    pen.line(
      [
        [-34, 1],
        [676, 1],
      ],
      3,
    )
    for (const [x, length, y] of [
      [-10, 150, 9],
      [250, 210, 12],
      [520, 120, 8],
      [90, 90, 19],
      [400, 130, 21],
    ]) {
      pen.line(
        [
          [x, y],
          [x + length, y],
        ],
        1.6,
      )
    }
    truck.drawChassis(pen)
    load()
    for (const x of truck.TRAILER_WHEELS) {
      at(pen, x, -truck.WHEEL_RADIUS, 1, () => truck.drawWheel(pen))
    }
  })
}

export const drawFullLoad = (pen: Pen) =>
  trailer(pen, () => truck.drawTrailerBox(pen))

export const drawSharedLoad = (pen: Pen) =>
  trailer(pen, () => {
    // The side is cut away to show who is sharing the floor.
    const box = rect(0, -326, 642, -88)
    pen.shape(box, { width: 3.4 })
    pen.hatch(rect(8, -318, 634, -98), box, {
      gap: 9,
      angle: 0,
      width: 1.1,
      tone: (_, y) => 0.75 - (y + 326) / 190,
    })
    pen.outline(rect(9, -317, 633, -98), 1.6)
    const pallets: Array<[number, number, number, 'spot' | 'ink' | 'paper']> = [
      [26, 88, 150, 'spot'],
      [122, 88, 118, 'spot'],
      [230, 84, 172, 'ink'],
      [334, 90, 96, 'paper'],
      [432, 90, 138, 'paper'],
      [530, 88, 78, 'spot'],
    ]
    for (const [x, w, h, look] of pallets) {
      const crate = rect(x, -112 - h, x + w, -112)
      pen.shape(crate, {
        fill: look === 'ink' ? INK : PAPER,
        spot: look === 'spot',
        width: 2.4,
      })
      const color = look === 'ink' ? PAPER : INK
      const rows = Math.round(h / 38)
      for (let i = 1; i < rows; i++) {
        const y = -112 - (h * i) / rows
        pen.line(
          [
            [x + 2, y],
            [x + w - 2, y],
          ],
          1.6,
          { color },
        )
      }
      pen.line(
        [
          [x + w / 2, -110 - h],
          [x + w / 2, -114],
        ],
        1.6,
        { color },
      )
      if (look !== 'ink') {
        pen.hatch(crate, crate, {
          gap: 5.5,
          tone: (px) => 0.6 - (px - x) / (w * 0.7),
        })
      }
      pen.shape(rect(x - 3, -111, x + w + 3, -106), { width: 1.4 })
      for (const foot of [x, x + w / 2 - 5, x + w - 10]) {
        pen.shape(rect(foot, -106, foot + 10, -98), { fill: INK, width: 1 })
      }
    }
  })

export const drawReefer = (pen: Pen) =>
  trailer(pen, () => {
    const box = rect(0, -326, 620, -88)
    pen.shape(box, { width: 3.4 })
    for (const y of [-312, -102]) {
      pen.line(
        [
          [2, y],
          [618, y],
        ],
        2,
      )
    }
    for (let x = 103; x < 610; x += 103) {
      pen.line(
        [
          [x, -310],
          [x, -104],
        ],
        1.4,
      )
    }
    pen.hatch(box, box, {
      gap: 6,
      tone: (x, y) => (y + 178) / 100 + (x < 60 ? 0.55 - x / 110 : 0),
    })
    // Snowflake on a yellow disc
    pen.shape(arc(258, -214, 66, 0, TAU), {
      spot: true,
      smooth: true,
      width: 2.8,
    })
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * TAU + Math.PI / 6
      const point = (r: number, turn = 0): Pt => [
        258 + Math.cos(a + turn) * r,
        -214 + Math.sin(a + turn) * r,
      ]
      pen.line([[258, -214], point(50)], 5.5)
      pen.line([point(27), point(42, 0.38)], 4)
      pen.line([point(27), point(42, -0.38)], 4)
    }
    // Cooling unit on the nose
    const unit: Array<Pt> = [
      [620, -308],
      [662, -296],
      [668, -176],
      [620, -168],
    ]
    pen.shape(unit, { spot: true, width: 3 })
    for (let y = -286; y < -236; y += 9) {
      pen.line(
        [
          [628, y],
          [658, y + 3],
        ],
        2.6,
      )
    }
    pen.shape(arc(643, -206, 15, 0, TAU), {
      fill: INK,
      smooth: true,
      width: 2,
    })
    pen.line(arc(643, -206, 9, 0.4, 4), 1.8, { color: PAPER })
  })

export const drawFlatbed = (pen: Pen) =>
  trailer(pen, () => {
    pen.shape(rect(-2, -104, 646, -86), { spot: true, width: 3 })
    pen.shape(rect(632, -196, 646, -100), { width: 2.8 })
    // Steel pipe
    for (const [row, count] of [
      [0, 5],
      [1, 4],
      [2, 3],
    ]) {
      for (let i = 0; i < count; i++) {
        const x = 52 + row * 21 + i * 42
        const y = -126 - row * 36
        pen.shape(arc(x, y, 20, 0, TAU), { smooth: true, width: 2.8 })
        pen.shape(arc(x, y, 12, 0, TAU), {
          fill: INK,
          smooth: true,
          width: 1.4,
        })
      }
    }
    // Lumber, seen from the side
    for (let row = 0; row < 5; row++) {
      const y = -108 - row * 25
      const inset = row > 2 ? 34 : 0
      const board = rect(286 + inset, y - 21, 612 - inset, y)
      pen.shape(board, { spot: row % 2 === 0, width: 2.4 })
      for (let i = 0; i < 4; i++) {
        const x = 300 + inset + i * 70 + pen.between(-8, 8)
        const grain = y - pen.between(6, 15)
        pen.line(
          [
            [x, grain],
            [x + 48, grain - 1],
          ],
          1.2,
        )
      }
    }
    for (const x of [346, 450, 552]) {
      pen.line(
        [
          [x - 7, -92],
          [x, -231],
          [x + 4, -233],
          [x + 11, -92],
        ],
        4.6,
      )
      pen.shape(rect(x - 14, -100, x + 14, -88), { fill: INK, width: 1 })
    }
    pen.line(
      [
        [28, -92],
        [88, -222],
        [180, -222],
        [250, -92],
      ],
      4.6,
    )
  })

// Map of the western states

export const MAP_VIEW = { width: 900, height: 670 }

const project = ([lon, lat]: Pt): Pt => [
  ((lon + 126) / 23) * 900,
  ((49.7 - lat) / 12.6) * 670,
]

const COAST: Array<Pt> = [
  [-122.8, 49],
  [-122.5, 48.2],
  [-122.4, 47.3],
  [-122.9, 47.2],
  [-122.8, 48.1],
  [-124.7, 48.4],
  [-124.1, 46.9],
  [-124, 46.2],
  [-124.1, 44.6],
  [-124.5, 42.8],
  [-124.2, 42],
  [-124.1, 40.8],
  [-124.4, 40.4],
  [-123.8, 39.3],
  [-123, 38.3],
  [-122.5, 37.7],
  [-122.3, 36.8],
]

const BORDERS: Array<Array<Pt>> = [
  [
    [-122.8, 49],
    [-102.6, 49],
  ],
  [
    [-124, 46.2],
    [-123.2, 46.2],
    [-122.8, 45.7],
    [-121.2, 45.65],
    [-119.3, 45.93],
    [-116.9, 46],
  ],
  [
    [-117.04, 49],
    [-117.04, 46.4],
    [-116.9, 46],
    [-116.5, 45.5],
    [-117.2, 44.4],
    [-117.03, 43.8],
    [-117.03, 42],
  ],
  [
    [-124.2, 42],
    [-111.05, 42],
  ],
  [
    [-120, 42],
    [-120, 39],
    [-117, 36.8],
  ],
  [
    [-114.04, 42],
    [-114.04, 36.8],
  ],
  [
    [-116.05, 49],
    [-116.05, 48],
    [-114.7, 46.7],
    [-114.3, 45.5],
    [-113.5, 45.1],
    [-113, 44.5],
    [-111.05, 44.5],
  ],
  [
    [-111.05, 45],
    [-111.05, 41],
    [-102.6, 41],
  ],
  [
    [-111.05, 45],
    [-104.05, 45],
  ],
  [
    [-104.05, 49],
    [-104.05, 41],
  ],
  [
    [-109.05, 41],
    [-109.05, 36.8],
  ],
]

const CITIES: Record<string, { at: Pt; label: 'left' | 'right' | 'below' }> = {
  Boise: { at: [-116.2, 43.6], label: 'right' },
  Portland: { at: [-122.7, 45.5], label: 'below' },
  Denver: { at: [-105, 39.7], label: 'below' },
  'Salt Lake City': { at: [-111.9, 40.76], label: 'below' },
  Reno: { at: [-119.8, 39.5], label: 'right' },
  Sacramento: { at: [-121.5, 38.6], label: 'below' },
  Billings: { at: [-108.5, 45.8], label: 'left' },
  Cheyenne: { at: [-104.8, 41.1], label: 'left' },
  Spokane: { at: [-117.4, 47.66], label: 'right' },
  Seattle: { at: [-122.3, 47.6], label: 'below' },
}

const RANGES: Array<Pt> = [
  [-121.7, 48.6],
  [-121.2, 46.7],
  [-121.8, 44.4],
  [-121.9, 43.4],
  [-122.3, 41.3],
  [-119.3, 38],
  [-115.3, 45.2],
  [-114.6, 44.3],
  [-114.2, 47.6],
  [-112.9, 48.2],
  [-112.6, 46.2],
  [-110.4, 44.1],
  [-109.6, 43.1],
  [-107.2, 44.3],
  [-110.6, 40.3],
  [-107.5, 39.6],
  [-106.6, 38.6],
  [-107.6, 37.7],
  [-117.2, 39.3],
  [-115.5, 40.4],
]

export function drawMap(
  pen: Pen,
  routes: Array<{ from: string; to: string }>,
  active: number,
) {
  const { ctx } = pen
  const coast = COAST.map(project)
  const land: Array<Pt> = [...coast, [910, 690], [910, project([0, 49])[1]]]

  const sea = rect(0, 0, 330, 670)
  pen.hatch(sea, sea, {
    gap: 9,
    angle: 0,
    width: 1.4,
    tone: (x, y) => 0.75 + 0.3 * Math.sin(y / 40 + x / 90) - x / 900,
  })
  pen.fill(land, PAPER)
  pen.fill(
    [
      [0, 0],
      ...([[900, 0], project([-102.6, 49]), coast[0]] as Array<Pt>),
      [0, project([0, 49])[1]],
    ],
    PAPER,
  )
  for (const border of BORDERS) pen.line(border.map(project), 1.6)
  pen.line(coast, 3.6)

  for (const range of RANGES) {
    const [x, y] = project(range)
    for (const [dx, dy, size] of [
      [-15, 5, 15],
      [11, 8, 12],
      [0, 0, 21],
    ]) {
      const peak: Array<Pt> = [
        [x + dx - size * 0.75, y + dy + size * 0.5],
        [x + dx, y + dy - size * 0.7],
        [x + dx + size * 0.75, y + dy + size * 0.5],
      ]
      pen.fill(peak, PAPER)
      pen.line(peak, 1.9)
      const shade: Array<Pt> = [
        peak[0],
        peak[1],
        [x + dx - size * 0.1, y + dy + size * 0.5],
      ]
      pen.hatch(shade, shade, { gap: 3.4, angle: 1.1 })
    }
  }

  routes.forEach(({ from, to }, i) => {
    const [ax, ay] = project(CITIES[from].at)
    const [bx, by] = project(CITIES[to].at)
    // Roads bow a little to one side.
    const [mx, my] = [(ax + bx) / 2 + (by - ay) * 0.14, (ay + by) / 2 - 16]
    const road = Array.from({ length: 21 }, (_, k): Pt => {
      const t = k / 20
      const u = 1 - t
      return [
        u * u * ax + 2 * u * t * mx + t * t * bx,
        u * u * ay + 2 * u * t * my + t * t * by,
      ]
    })
    if (i === active) {
      // An even width reads as a marked road rather than a brush stroke.
      ctx.lineCap = 'round'
      for (const [color, thickness] of [
        [INK, 17],
        [SPOT, 10],
      ] as const) {
        ctx.beginPath()
        road.forEach(([x, y]) => ctx.lineTo(x, y))
        ctx.strokeStyle = color
        ctx.lineWidth = thickness
        ctx.stroke()
      }
    } else {
      pen.line(road, 8, { taper: false, color: PAPER })
      pen.line(road, 4, { taper: false })
    }
  })

  ctx.font = "700 21px Rockwell, 'Rockwell Nova', 'Roboto Slab', serif"
  ctx.textBaseline = 'middle'
  ctx.lineJoin = 'round'
  for (const [name, { at: place, label }] of Object.entries(CITIES)) {
    const [x, y] = project(place)
    const on = [routes[active].from, routes[active].to].includes(name)
    pen.shape(arc(x, y, on ? 10 : 7, 0, TAU), {
      fill: on ? SPOT : INK,
      smooth: true,
      width: 3,
    })
    ctx.textAlign =
      label === 'below' ? 'center' : label === 'left' ? 'right' : 'left'
    const [dx, dy] =
      label === 'below' ? [0, 26] : label === 'left' ? [-18, 1] : [18, 1]
    ctx.strokeStyle = PAPER
    ctx.lineWidth = 7
    ctx.strokeText(name, x + dx, y + dy)
    ctx.fillStyle = INK
    ctx.fillText(name, x + dx, y + dy)
  }
}

// Boise to Yokohama, in five stages

export const JOURNEY_VIEW = { width: 1240, height: 236 }
/** Width of each stage, shared with the columns under the drawing. */
export const JOURNEY_COLUMNS = [200, 200, 440, 200, 200]

function ship(pen: Pen) {
  ocean.drawBridge(pen)
  const boxes = [{ column: 1, row: 0, livery: 'spot' as const }, ...ocean.STACK]
  for (const { column, row, livery } of boxes) {
    const [x, y] = ocean.slot(column, row)
    at(pen, x, y, 1, () => ocean.drawContainer(pen, livery))
  }
  ocean.drawHull(pen)
}

function smallTruck(pen: Pen, x: number, y: number) {
  at(pen, x, y, 1, () => {
    pen.shape(rect(0, -12, 142, -7), { fill: INK, width: 1 })
    pen.shape(rect(0, -56, 98, -12), { width: 2.4 })
    pen.spot(rect(1, -45, 96, -26))
    for (let i = 8; i < 96; i += 9) {
      pen.line(
        [
          [i, -54],
          [i, -14],
        ],
        1.1,
      )
    }
    pen.shape(
      [
        [104, -8],
        [104, -52],
        [122, -52],
        [130, -33],
        [147, -29],
        [148, -8],
      ],
      { spot: true, width: 2.4 },
    )
    pen.fill(
      [
        [112, -46],
        [120, -46],
        [126, -33],
        [112, -33],
      ],
      INK,
    )
    for (const wheel of [16, 34, 84, 134]) {
      pen.shape(arc(wheel, -8, 8.5, 0, TAU), { fill: INK, smooth: true })
      pen.fill(arc(wheel, -8, 3.2, 0, TAU), PAPER)
    }
  })
}

/** Quayside gantry with its boom over the water on the right. */
function crane(pen: Pen) {
  for (const x of [0, 52]) {
    pen.shape(rect(x, -120, x + 8, 0), { width: 2.2 })
  }
  pen.line(
    [
      [6, -58],
      [54, -4],
    ],
    2,
  )
  pen.line(
    [
      [54, -58],
      [6, -4],
    ],
    2,
  )
  pen.shape(rect(-4, -64, 64, -56), { width: 2 })
  pen.shape(rect(-34, -130, 158, -118), { spot: true, width: 2.4 })
  pen.line(
    [
      [30, -130],
      [38, -176],
      [152, -130],
    ],
    2.2,
  )
  pen.line(
    [
      [38, -176],
      [-30, -130],
    ],
    2.2,
  )
  pen.shape(rect(-30, -146, -4, -130), { fill: INK, width: 1 })
  for (const x of [92, 124]) {
    pen.line(
      [
        [108, -118],
        [x, -86],
      ],
      1.5,
    )
  }
  pen.shape(rect(84, -86, 132, -66), { spot: true, width: 2.2 })
  for (let x = 91; x < 131; x += 7) {
    pen.line(
      [
        [x, -84],
        [x, -68],
      ],
      1.1,
    )
  }
}

export function drawJourney(pen: Pen) {
  const { width, height } = JOURNEY_VIEW
  const quay = 184
  // Hatched sky stops short of the drawing's edges.
  const sky = rect(20, 8, width - 20, 118)
  pen.hatch(sky, sky, {
    gap: 9,
    angle: 0,
    width: 1.1,
    tone: (x, y) => 0.62 + 0.3 * Math.sin(x / 110 + y / 30) - y / 190,
  })
  pen.fill(arc(780, 84, 46, 0, TAU), SPOT)
  pen.line(arc(779, 83, 46, 0, TAU), 2)

  at(pen, 620 - 187, quay + 8, 0.3, () => ship(pen))

  const crest = (x: number) => quay + 6 + 7 * Math.abs(Math.sin(x / 13.4))
  const waves = Array.from({ length: 161 }, (_, i): Pt => {
    const x = 386 + (i / 160) * 468
    return [x, crest(x)]
  })
  pen.fill([...waves, [854, height], [386, height]], INK)
  for (let i = 0; i < 26; i++) {
    const x = pen.between(400, 780)
    const y = pen.between(quay + 20, height - 6)
    pen.line(
      [
        [x, y],
        [x + 24, y - 2],
        [x + pen.between(40, 62), y],
      ],
      1.7,
      { color: PAPER },
    )
  }

  for (const [from, to] of [
    [0, 396],
    [844, width],
  ]) {
    pen.shape(rect(from, quay, to, height + 6), { spot: true, width: 2.8 })
    for (let x = from + 14; x < to - 40; x += 46) {
      const y = quay + 14 + ((x * 7) % 30)
      pen.line(
        [
          [x, y],
          [x + 28, y],
        ],
        1.5,
      )
    }
  }

  smallTruck(pen, 24, quay)
  const stack = (x: number, livery: ocean.Livery, row = 0) =>
    at(pen, x, quay - row * 26, 0.38, () => ocean.drawContainer(pen, livery))
  stack(212, 'ink')
  stack(216, 'paper', 1)
  at(pen, 306, quay, 1, () => crane(pen))
  stack(958, 'paper')
  stack(954, 'spot', 1)
  at(pen, 934, quay, -1, () => crane(pen))

  // The customer's warehouse
  pen.shape(
    [
      [1178, quay],
      [1178, quay - 74],
      [1208, quay - 92],
      [1238, quay - 74],
      [1238, quay],
    ],
    { width: 2.6 },
  )
  pen.shape(rect(1190, quay - 52, 1226, quay), { fill: INK, width: 1.5 })
  for (let y = quay - 44; y < quay; y += 9) {
    pen.line(
      [
        [1192, y],
        [1224, y],
      ],
      1.3,
      { color: PAPER },
    )
  }
  smallTruck(pen, 1022, quay)
}

// Sea and air, side by side

export const VESSEL_VIEW = { width: 1380, height: 640 }

export function drawShipPortrait(pen: Pen) {
  at(pen, 60, 556, 1, () => ship(pen))
  const waves = (y: number) =>
    Array.from({ length: 171 }, (_, i): Pt => {
      const x = (i / 170) * 1380
      return [x, y + 17 * Math.abs(Math.sin(x / 38 + y))]
    })
  pen.fill([...waves(552), [1380, 640], [0, 640]], INK)
  pen.line(waves(588), 4, { color: PAPER })
}

export function drawPlanePortrait(pen: Pen) {
  at(pen, 84, 348, 1, () => {
    pen.ctx.rotate(-0.04)
    air.drawPlane(pen)
    at(pen, air.DOOR[0], air.DOOR[1], 1, () =>
      ocean.drawContainer(pen, 'paper', 'TALL PINE'),
    )
  })
}

// Thumbnail for the experiments page

export const THUMBNAIL_VIEW = { width: 220, height: 140 }

export function drawThumbnail(pen: Pen) {
  const road = 108
  pen.fill(rect(0, 0, 220, 140), PAPER)
  const sky = rect(0, 8, 220, 60)
  pen.hatch(sky, sky, {
    gap: 8,
    angle: 0,
    width: 1.1,
    tone: (x, y) => 0.8 - y / 90 + 0.2 * Math.sin(x / 30 + y),
  })
  pen.fill(arc(168, 42, 22, 0, TAU), SPOT)
  pen.line(arc(167, 41, 22, 0, TAU), 1.8)
  for (const [x, peak, half] of [
    [58, 26, 56],
    [132, 46, 44],
    [206, 40, 48],
  ]) {
    const slope: Array<Pt> = [
      [x - half, road],
      [x, peak],
      [x + half, road],
    ]
    pen.fill(slope, PAPER)
    const shade: Array<Pt> = [slope[0], slope[1], [x - 4, road]]
    pen.hatch(shade, shade, { gap: 5, angle: 1.15, width: 1.1 })
    pen.line(slope, 2)
  }
  pen.fill(rect(0, road, 220, 140), SPOT)
  pen.line(
    [
      [-4, road],
      [224, road],
    ],
    2.6,
    { taper: false },
  )
  for (const [x, y] of [
    [14, 120],
    [74, 129],
    [120, 118],
    [176, 127],
  ]) {
    pen.line(
      [
        [x, y],
        [x + 28, y],
      ],
      1.6,
    )
  }
  smallTruck(pen, 34, road)
}
