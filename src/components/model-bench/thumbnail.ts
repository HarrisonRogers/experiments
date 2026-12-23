import { PAPER, SPOT, arc, rect } from '#/components/ink-truck/pen'
import type { Pen, Pt } from '#/components/ink-truck/pen'

/** A lander above its pad. Drawn for THUMBNAIL_VIEW, 220 by 140. */
export function drawLander(pen: Pen) {
  pen.fill(rect(0, 0, 220, 140), PAPER)
  for (let i = 0; i < 16; i++) {
    const x = pen.between(8, 212)
    const y = pen.between(8, 70)
    pen.fill(arc(x, y, pen.between(0.8, 1.6), 0, Math.PI * 2), '#16264a')
  }

  const ground: Array<Pt> = [
    [-4, 92],
    [22, 78],
    [44, 104],
    [66, 98],
    [84, 122],
    [140, 122],
    [158, 96],
    [178, 108],
    [200, 82],
    [224, 94],
  ]
  const soil: Array<Pt> = [...ground, [224, 144], [-4, 144]]
  pen.hatch(soil, soil, { gap: 5, angle: 1.15, width: 1.1 })
  pen.line(ground, 2.4, { taper: false })
  pen.fill(rect(86, 119, 138, 125), SPOT)
  pen.outline(rect(86, 119, 138, 125), 1.6)

  const flame: Array<Pt> = [
    [106, 72],
    [112, 98],
    [118, 72],
  ]
  pen.shape(flame, { fill: SPOT, width: 1.6 })
  for (const side of [-1, 1]) {
    const leg: Array<Pt> = [
      [112 + side * 13, 62],
      [112 + side * 25, 82],
    ]
    pen.line(leg, 2.4)
    pen.line(
      [
        [112 + side * 20, 82],
        [112 + side * 30, 82],
      ],
      2.4,
    )
  }
  pen.shape(rect(94, 52, 130, 68), { spot: true, width: 2 })
  pen.shape(arc(112, 40, 15, 0, Math.PI * 2), { smooth: true, width: 2.2 })
  pen.shape(arc(112, 39, 6, 0, Math.PI * 2), {
    fill: SPOT,
    smooth: true,
    width: 1.6,
  })
}
