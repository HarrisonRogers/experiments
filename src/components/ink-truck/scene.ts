import { INK, PAPER, Pen, SPOT, clamp, lerp, mulberry, ease } from './pen'
import * as air from './air'
import * as ocean from './ocean'
import * as scenery from './scenery'
import * as truck from './truck'

const BOIL_FRAMES = 3
/** Wide layers get fewer boil frames, because they use the most memory. */
const WIDE = 1500
const WIDE_BOIL_FRAMES = 2
const BOIL_FPS = 7
/** Sprites stop gaining resolution here, which bounds memory on big screens. */
const MAX_SPRITE_SCALE = 2
const HILL_HEADROOM = 60

type Sprite = {
  frames: Array<HTMLCanvasElement>
  drawNext: () => void
  x: number
  y: number
  w: number
  h: number
}

export type SceneState = {
  /** Distance driven, in scene units. Wheels, scenery and smoke follow it. */
  distance: number
  /** Current speed in scene units per second. Can be negative. */
  speed: number
  /** Scroll position through the section, from 0 to 1. */
  progress: number
  /** The change from road to sea: 0 is all truck, 1 is all ship. */
  voyage: number
  /** The change from sea to sky: 0 is all ship, 1 is all plane. */
  flight: number
  /** Seconds, for the line boil. Hold at 0 for a still drawing. */
  time: number
}

/** Builds every sprite for one viewport size and returns a renderer. */
export function createScene(canvas: HTMLCanvasElement, vw: number, vh: number) {
  const ctx = canvas.getContext('2d')
  if (!ctx) return null
  const dpr = Math.min(window.devicePixelRatio || 1, 2)
  canvas.width = Math.round(vw * dpr)
  canvas.height = Math.round(vh * dpr)

  // Scene units: 1150 tall on landscape screens, which leaves the top half of
  // the picture free for a headline. Narrow screens get a taller scene so the
  // whole truck still fits.
  const unit = Math.min(vh / 1150, vw / 1060)
  const W = vw / unit
  const H = vh / unit
  const k = unit * dpr
  const spriteScale = Math.min(k, MAX_SPRITE_SCALE)
  const tall = H > W
  const far = tall ? clamp(H / 900, 1, 1.5) : 1.05
  const ground = tall ? H - 225 - (H - 900) * 0.16 : H - 205
  const vergeY = ground + 122
  const vergeHeight = H - vergeY + scenery.VERGE_TOP

  const pending: Array<() => void> = []
  const sprite = (
    x: number,
    y: number,
    w: number,
    h: number,
    draw: (pen: Pen) => void,
    lazy = false,
  ): Sprite => {
    const total = w > WIDE ? WIDE_BOIL_FRAMES : BOIL_FRAMES
    const drawNext = () => {
      if (result.frames.length >= total) return
      const surface = document.createElement('canvas')
      surface.width = Math.ceil(w * spriteScale)
      surface.height = Math.ceil(h * spriteScale)
      const target = surface.getContext('2d')
      if (!target) return
      target.scale(surface.width / w, surface.height / h)
      target.translate(-x, -y)
      draw(new Pen(target, result.frames.length))
      result.frames.push(surface)
    }
    const result: Sprite = { frames: [], drawNext, x, y, w, h }
    // Only what the first paint needs is drawn now. The rest is queued.
    if (!lazy) drawNext()
    for (let f = result.frames.length; f < total; f++) {
      pending.push(drawNext)
    }
    return result
  }

  const sky = sprite(0, 0, W, H * 0.75, (p) =>
    scenery.drawSky(p, W, H, 76 / unit),
  )
  const sun = sprite(-125, -125, 250, 250, scenery.drawSun)
  const clouds = sprite(0, 0, scenery.CLOUD_TILE, 320, scenery.drawClouds)
  const peaks = sprite(
    0,
    0,
    scenery.PEAK_TILE,
    scenery.PEAK_HEIGHT,
    scenery.drawPeaks,
  )
  // Headroom above the crest for the barn, silo and tallest pines
  const hills = sprite(
    0,
    -HILL_HEADROOM,
    scenery.HILL_TILE,
    scenery.HILL_HEIGHT + HILL_HEADROOM,
    scenery.drawHills,
  )
  const poles = sprite(
    0,
    0,
    scenery.POLE_TILE,
    scenery.POLE_HEIGHT,
    scenery.drawPoles,
  )
  const road = sprite(
    0,
    0,
    scenery.ROAD_TILE,
    scenery.ROAD_HEIGHT,
    scenery.drawRoad,
  )
  const verge = sprite(0, 0, scenery.VERGE_TILE, vergeHeight, (p) =>
    scenery.drawVerge(p, vergeHeight),
  )
  const chassis = sprite(-12, -95, 665, 95, truck.drawChassis)
  const box = sprite(-12, -335, 665, 255, truck.drawTrailerBox)
  const tractor = sprite(490, -350, 495, 350, truck.drawTractor)
  const wheel = sprite(-40, -40, 80, 80, truck.drawWheel)
  const shadow = sprite(-70, -14, 1060, 40, truck.drawShadow)
  const puff = sprite(-40, -36, 80, 72, scenery.drawPuff)

  // Ocean sprites are drawn in the background while the truck is on screen.
  const horizon = ground - 95
  const waterline = ground + (tall ? 90 : 74)
  const shipScale = Math.min(1.15, (W * 0.94) / ocean.SHIP_LENGTH)
  const shipX = (W - ocean.SHIP_LENGTH * shipScale) / 2
  const seaRow = (
    y: number,
    bottom: number,
    look: { id: number; waves: number; swell: number; dark: boolean },
  ) => {
    const height = bottom - y + ocean.SEA_CREST
    return {
      y: y - ocean.SEA_CREST,
      sprite: sprite(
        0,
        0,
        ocean.SEA_TILE,
        height,
        (p) => ocean.drawSea(p, { ...look, height }),
        true,
      ),
    }
  }
  const farSea = seaRow(horizon, waterline + 60, {
    id: 2000,
    waves: 42,
    swell: 5,
    dark: false,
  })
  const midSea = seaRow(horizon + 66, waterline + 70, {
    id: 3000,
    waves: 21,
    swell: 15,
    dark: false,
  })
  const nearSea = seaRow(waterline, H + 60, {
    id: 4000,
    waves: 14,
    swell: 22,
    dark: true,
  })
  const frontSea = seaRow(waterline + (H - waterline) * 0.45, H + 60, {
    id: 5000,
    waves: 9,
    swell: 32,
    dark: true,
  })
  const bridge = sprite(20, -492, 225, 380, ocean.drawBridge, true)
  const hull = sprite(-5, -285, 1260, 355, ocean.drawHull, true)
  const container = (livery: ocean.Livery, name?: string) =>
    sprite(
      -6,
      -ocean.BOX_HEIGHT - 6,
      ocean.BOX_WIDTH + 12,
      ocean.BOX_HEIGHT + 12,
      (p) => ocean.drawContainer(p, livery, name),
      true,
    )
  const containers = {
    spot: container('spot'),
    paper: container('paper'),
    ink: container('ink'),
  }
  const ownContainer = container('paper', 'TALL PINE')
  const foam = sprite(-125, -50, 250, 90, ocean.drawFoam, true)
  const gull = sprite(-34, -24, 68, 32, ocean.drawGull, true)

  const planeScale = Math.min(1.15, (W * 0.94) / (air.PLANE_LENGTH + 60))
  const planeX = (W - air.PLANE_LENGTH * planeScale) / 2 + 20
  const planeY = H * (tall ? 0.5 : 0.46)
  const plane = sprite(-70, -285, 1320, 515, air.drawPlane, true)
  const door = sprite(
    -10,
    -ocean.BOX_HEIGHT - 10,
    ocean.BOX_WIDTH + 20,
    ocean.BOX_HEIGHT + 20,
    air.drawDoor,
    true,
  )
  const cloudBank = (
    top: number,
    look: { id: number; size: number; spot: boolean },
  ) => {
    const y = top - air.BANK_CREST
    const height = H - y + 20
    return {
      y,
      sprite: sprite(
        0,
        0,
        air.BANK_TILE,
        height,
        (p) => air.drawBank(p, { ...look, height }),
        true,
      ),
    }
  }
  const farBank = cloudBank(H - (tall ? 620 : 300), {
    id: 7000,
    size: 92,
    spot: false,
  })
  const nearBank = cloudBank(H - (tall ? 330 : 125), {
    id: 8000,
    size: 128,
    spot: true,
  })

  const random = mulberry(99)
  const streaks = Array.from({ length: 16 }, () => ({
    x: random(),
    y: random(),
    length: lerp(90, 260, random()),
    pace: lerp(1.3, 2.2, random()),
  }))

  // Rubs out the sky behind the headline. It fills back in as you scroll.
  const eraser = tall
    ? ctx.createLinearGradient(0, H * 0.4, 0, H * 0.5)
    : ctx.createLinearGradient(W * 0.52, 0, W * 0.74, 0)
  eraser.addColorStop(0, PAPER)
  eraser.addColorStop(1, `${PAPER}00`)
  const clearHeadline = (amount: number) => {
    if (amount <= 0) return
    ctx.globalAlpha = Math.min(amount, 1)
    ctx.fillStyle = eraser
    ctx.fillRect(0, 0, W, ground)
    ctx.globalAlpha = 1
  }

  function render({
    distance,
    speed,
    progress,
    voyage,
    flight,
    time,
  }: SceneState) {
    if (!ctx) return
    const step = Math.floor(time * BOIL_FPS)
    const frameOf = (s: Sprite, offset = 0) => {
      if (!s.frames.length) s.drawNext()
      return s.frames[(step + offset) % s.frames.length]
    }

    const stamp = (s: Sprite, offset = 0) =>
      ctx.drawImage(frameOf(s, offset), s.x, s.y, s.w, s.h)

    // Tiles land on whole device pixels so no seams show between repeats.
    const tiled = (
      s: Sprite,
      y: number,
      parallax: number,
      scale = 1,
      offset = 0,
    ) => {
      if (y >= H) return
      const width = Math.round(s.w * scale * k)
      const height = Math.round(s.h * scale * k)
      const travel = (((distance * parallax * k) % width) + width) % width
      ctx.setTransform(1, 0, 0, 1, 0, 0)
      for (let x = -Math.round(travel); x < canvas.width; x += width) {
        ctx.drawImage(frameOf(s, offset), x, Math.round(y * k), width, height)
      }
      ctx.setTransform(k, 0, 0, k, 0, 0)
    }

    ctx.setTransform(k, 0, 0, k, 0, 0)
    ctx.fillStyle = PAPER
    ctx.fillRect(0, 0, W, H)

    // The view climbs away from the sea as the flight begins.
    const climb = ease(flight, 0.06, 0.6)
    const fall = climb * H * 1.05

    // The sun sets as the page scrolls.
    const sunrise = tall ? ground - 430 : H * 0.24
    ctx.save()
    ctx.translate(
      W * (tall ? 0.73 : 0.85),
      lerp(sunrise, ground - 185 * far, progress),
    )
    ctx.scale(far * lerp(1, 1.3, progress), far * lerp(1, 1.3, progress))
    stamp(sun)
    ctx.restore()
    stamp(sky, 1)
    tiled(clouds, H * 0.05 + (H - 900) * 0.18 + climb * H * 0.3, 0.035, far, 2)
    clearHeadline(1.6 - progress * 3.2)

    // The voyage overlaps four moves: the sea floods in, the land and the cab
    // go under, the hull surfaces, and the cargo is lowered on board.
    const flood = ease(voyage, 0, 0.42)
    const sink = ease(voyage, 0.1, 0.5)
    const scuttle = ease(voyage, 0.3, 0.58)
    const surface = ease(voyage, 0.36, 0.66)
    const lift = ease(voyage, 0.26, 0.68)

    // The summits stay above water as islands.
    const peakHeight = scenery.PEAK_HEIGHT * far
    tiled(
      peaks,
      ground - 105 - peakHeight + sink * peakHeight * 0.68 + fall,
      0.09,
      far,
    )
    if (sink < 1) {
      const drop = sink * 440
      tiled(hills, ground - 190 - HILL_HEADROOM + drop * 0.7, 0.26, 1, 1)
      tiled(poles, ground - scenery.POLE_HEIGHT + 8 + drop, 0.72, 1, 2)
      tiled(road, ground - scenery.ROAD_TOP + drop * 0.3, 1)
    }

    // Nearer rows rise first, so the water always covers what is behind it.
    const sea = (
      row: typeof farSea,
      parallax: number,
      start: number,
      sway: number,
    ) => {
      const rise = ease(flood, start, start + 0.6)
      const swell = Math.sin(distance / 130 + sway) * sway
      tiled(
        row.sprite,
        row.y + (1 - rise) * (H - row.y + 40) + swell + fall,
        parallax,
        1,
        Math.round(sway),
      )
    }
    if (flood > 0) {
      sea(farSea, 0.2, 0.4, 0)
      // Low sun glinting on the water
      const glint = ease(flood, 0.85, 1)
      ctx.fillStyle = SPOT
      for (let i = 0; glint > 0 && i < 7; i++) {
        const half =
          (120 - i * 9) * glint * (0.75 + 0.25 * Math.sin(step + i * 2))
        const x = W * (tall ? 0.73 : 0.85) + Math.sin(i * 5 + step) * 7
        const y = horizon + 10 + i * 9 + fall
        ctx.beginPath()
        ctx.ellipse(x, y, half, 2.6, 0, 0, Math.PI * 2)
        ctx.fill()
      }
      sea(midSea, 0.45, 0.28, 3)
    }

    const rush = clamp((Math.abs(speed) - 260) / 1600)
    // Speed lines appear only while scrolling fast.
    if (rush > 0.02 && (voyage < 0.3 || flight > 0.7)) {
      ctx.fillStyle = INK
      for (const s of streaks) {
        const span = W + 700
        const raw = s.x * span - distance * s.pace
        const x = (((raw % span) + span) % span) - 350
        const y = lerp(ground - 330, ground + 60, s.y)
        const half = 1.7 * rush
        const length = s.length * (0.5 + rush)
        ctx.beginPath()
        ctx.moveTo(x, y)
        ctx.lineTo(x + length * 0.3, y - half)
        ctx.lineTo(x + length, y)
        ctx.lineTo(x + length * 0.3, y + half)
        ctx.fill()
      }
    }

    const truckX = lerp(W * 0.035, W - truck.TRUCK_LENGTH - W * 0.03, progress)
    const truckY = ground + 76
    const tilt = clamp(speed / 2600, -1, 1)

    // Ship and cargo sit behind the truck until the truck has gone under.
    const pitch = Math.sin(distance / 210) * 0.006
    const aboard = (draw: () => void) => {
      ctx.save()
      ctx.translate(
        shipX,
        waterline +
          (1 - surface) * 640 +
          Math.sin(distance / 150) * 5 +
          fall * 1.1,
      )
      ctx.scale(shipScale, shipScale)
      ctx.translate(ocean.SHIP_LENGTH / 2, 0)
      ctx.rotate(pitch)
      ctx.translate(-ocean.SHIP_LENGTH / 2, 0)
      draw()
      ctx.restore()
    }

    // Once it has sunk the truck stays gone, even when the sea falls away.
    if (scuttle < 1) {
      ctx.save()
      ctx.translate(truckX, truckY + scuttle * 420)
      ctx.rotate(scuttle * 0.05)
      if (flood < 0.6) stamp(shadow)

      // Exhaust trails behind and grows, then breaks up.
      for (let i = 0; i < 7; i++) {
        const age = (((distance / 1100 + i / 7) % 1) + 1) % 1
        const size =
          Math.min(0.25 + age * 1.1, (1 - age) * 3.4) *
          (1 - ease(voyage, 0.1, 0.3))
        if (size <= 0.02) continue
        ctx.save()
        ctx.translate(
          truck.EXHAUST[0] - age * (330 + rush * 260),
          truck.EXHAUST[1] - 10 - Math.sqrt(age) * (105 - rush * 45),
        )
        ctx.rotate(age * 2 + i)
        ctx.scale(size, size)
        stamp(puff, i)
        ctx.restore()
      }

      const bounce = (phase: number) =>
        Math.sin(distance / 47 + phase) * 1.1 +
        Math.sin(distance / 19 + phase * 2) * (0.4 + rush * 0.9)
      const body = (s: Sprite, pivot: number, phase: number, lean: number) => {
        ctx.save()
        ctx.translate(pivot, bounce(phase))
        ctx.rotate(lean + Math.sin(distance / 83 + phase) * 0.0016)
        ctx.translate(-pivot, 0)
        stamp(s, phase)
        ctx.restore()
      }
      body(tractor, 700, 1, -tilt * 0.012)
      body(chassis, 590, 0, -tilt * 0.005)
      if (lift === 0) body(box, 590, 0, -tilt * 0.005)

      ;[...truck.TRAILER_WHEELS, ...truck.TRACTOR_WHEELS].forEach((x, i) => {
        ctx.save()
        ctx.translate(
          x,
          -truck.WHEEL_RADIUS + Math.sin(distance / 23 + i * 2) * 0.6,
        )
        ctx.rotate(distance / truck.WHEEL_RADIUS + i)
        stamp(wheel)
        ctx.restore()
      })
      ctx.restore()
    }

    const atSea = climb < 1
    if (surface > 0 && atSea) {
      aboard(() => {
        stamp(bridge)
        for (let i = 0; i < 7; i++) {
          const age = (((distance / 1300 + i / 7) % 1) + 1) % 1
          const size =
            Math.min(0.3 + age * 1.3, (1 - age) * 3.4) * ease(voyage, 0.7, 0.85)
          if (size <= 0.02) continue
          ctx.save()
          ctx.translate(
            ocean.FUNNEL[0] - age * 330,
            ocean.FUNNEL[1] - Math.sqrt(age) * 90,
          )
          ctx.rotate(age * 2 + i)
          ctx.scale(size, size)
          stamp(puff, i)
          ctx.restore()
        }
        ocean.STACK.forEach(({ column, row, livery }, i) => {
          const start = 0.62 + (i / ocean.STACK.length) * 0.26
          const landed = ease(voyage, start, start + 0.12)
          if (landed === 0) return
          const [x, y] = ocean.slot(column, row)
          ctx.save()
          ctx.translate(x, y - (1 - landed) * 1100)
          stamp(containers[livery], i)
          ctx.restore()
        })
      })
    }
    if (lift > 0 && flight === 0) {
      // The trailer flies from the truck to its slot, shrinking to container
      // size as its drawing is swapped for one made at that scale.
      const [slotX, slotY] = ocean.TRAILER_SLOT
      const { width, height, bottom } = truck.TRAILER_BOX
      const endWidth = ocean.BOX_WIDTH * shipScale
      const boxWidth = lerp(width, endWidth, lift)
      const shipY = waterline + Math.sin(distance / 150) * 5
      const seat = (slotX - ocean.SHIP_LENGTH / 2) * shipScale
      const x = lerp(truckX, shipX + slotX * shipScale, lift)
      const y =
        lerp(truckY + bottom, shipY + slotY * shipScale + seat * pitch, lift) -
        Math.sin(lift * Math.PI) * 170
      ctx.save()
      ctx.translate(x, y)
      ctx.rotate(pitch * lift - Math.sin(lift * Math.PI) * 0.05)
      ctx.save()
      ctx.scale(boxWidth / width, boxWidth / width)
      ctx.translate(0, -bottom)
      if (lift < 1) stamp(box)
      ctx.restore()
      ctx.globalAlpha = ease(lift, 0.7, 0.92)
      ctx.scale(
        boxWidth / ocean.BOX_WIDTH,
        (boxWidth * (height / width)) / ocean.BOX_HEIGHT,
      )
      stamp(ownContainer)
      ctx.restore()
    }
    if (surface > 0 && atSea) aboard(() => stamp(hull))

    if (sink < 1) {
      tiled(verge, vergeY - scenery.VERGE_TOP + sink * 260, 1.3, 1, 1)
    }

    if (flood > 0 && atSea) {
      const splash = (x: number, y: number, size: number, offset: number) => {
        if (size <= 0.02) return
        ctx.save()
        ctx.translate(x, y + fall)
        ctx.scale(size, size)
        stamp(foam, offset)
        ctx.restore()
      }
      // White water where the truck goes under and where the hull breaks out
      const churn = Math.sin(ease(voyage, 0.3, 0.68) * Math.PI)
      for (let i = 0; i < 6; i++) {
        const surge = 0.8 + 0.35 * Math.sin(distance / 40 + i * 2)
        splash(truckX + 60 + i * 165, waterline + 8, churn * surge * 1.25, i)
      }
      const wake = ease(voyage, 0.6, 0.75) * shipScale
      const surge = 1 + 0.12 * Math.sin(distance / 45)
      splash(shipX + 1165 * shipScale, waterline + 12, wake * surge, 0)
      splash(shipX + 24 * shipScale, waterline + 14, wake * 0.75, 1)

      sea(nearSea, 1.1, 0.14, 4)
      sea(frontSea, 1.6, 0, 7)

      const flock = ease(voyage, 0.7, 0.95) * (1 - ease(flight, 0, 0.35))
      for (let i = 0; flock > 0 && i < 4; i++) {
        ctx.save()
        ctx.translate(
          W * (0.5 + i * 0.09) +
            Math.sin(time * 0.5 + i) * 26 +
            (1 - flock) * W,
          H * (0.2 + (i % 2) * 0.07) + Math.sin(time * 0.9 + i * 2) * 12,
        )
        // A slow wingbeat
        ctx.scale(
          1 - i * 0.13,
          (1 - i * 0.13) * (0.8 + 0.4 * Math.sin(time * 4 + i)),
        )
        stamp(gull, i)
        ctx.restore()
      }
    }

    if (flight > 0) {
      const arrive = ease(flight, 0.18, 0.62)
      const cover = ease(flight, 0.26, 0.7)
      const shut = ease(flight, 0.68, 0.84)
      const bob = Math.sin(distance / 260) * 9
      const attitude = -0.035 * arrive + Math.sin(distance / 340) * 0.006

      const bank = (row: typeof farBank, parallax: number, offset: number) =>
        tiled(
          row.sprite,
          row.y + (1 - cover) * (H - row.y),
          parallax,
          1,
          offset,
        )
      if (cover > 0) bank(farBank, 0.22, 0)

      const inFlight = (offsetX: number, draw: () => void) => {
        ctx.save()
        ctx.translate(planeX + offsetX, planeY + bob)
        ctx.scale(planeScale, planeScale)
        ctx.translate(air.PLANE_LENGTH / 2, 0)
        ctx.rotate(attitude)
        ctx.translate(-air.PLANE_LENGTH / 2, 0)
        draw()
        ctx.restore()
      }
      if (arrive > 0) {
        inFlight(-(1 - arrive) * (W + 500), () => {
          stamp(plane)
          // Slipstream off the wingtip and tail
          ctx.fillStyle = INK
          for (const [x, y, length] of [
            [318, 160, 420],
            [-30, -250, 260],
            [-34, 36, 340],
          ]) {
            const reach = length * (0.9 + 0.1 * Math.sin(step * 2 + y)) * arrive
            ctx.beginPath()
            ctx.moveTo(x - 14, y - 1.4)
            ctx.lineTo(x - 14 - reach, y + reach * 0.03)
            ctx.lineTo(x - 14, y + 1.4)
            ctx.fill()
          }
        })
      }

      // The same container rises off the deck and waits for the cargo door.
      const load = ease(flight, 0, 0.5)
      const [slotX, slotY] = ocean.TRAILER_SLOT
      const deckX = shipX + slotX * shipScale
      const deckY =
        waterline +
        Math.sin(distance / 150) * 5 +
        slotY * shipScale +
        (slotX - ocean.SHIP_LENGTH / 2) * shipScale * pitch
      const reachX = (air.DOOR[0] - air.PLANE_LENGTH / 2) * planeScale
      const reachY = air.DOOR[1] * planeScale
      const doorX =
        planeX +
        (air.PLANE_LENGTH / 2) * planeScale +
        reachX * Math.cos(attitude) -
        reachY * Math.sin(attitude)
      const doorY =
        planeY + bob + reachX * Math.sin(attitude) + reachY * Math.cos(attitude)
      const boxScale = lerp(shipScale, planeScale, load)
      ctx.save()
      ctx.translate(lerp(deckX, doorX, load), lerp(deckY, doorY, load))
      ctx.rotate(lerp(pitch, attitude, load) - Math.sin(load * Math.PI) * 0.06)
      ctx.scale(boxScale, boxScale)
      if (shut < 1) stamp(ownContainer)
      if (shut > 0) {
        ctx.beginPath()
        ctx.rect(
          -10,
          -ocean.BOX_HEIGHT - 10,
          300,
          (ocean.BOX_HEIGHT + 20) * shut,
        )
        ctx.clip()
        stamp(door)
      }
      ctx.restore()

      if (cover > 0) bank(nearBank, 1.4, 1)
    }
  }

  return {
    render,
    /** Scene units per CSS pixel. */
    unitsPerPixel: 1 / unit,
    /** Draws one deferred boil frame, if any remain. */
    prepareNext: () => pending.shift()?.(),
  }
}
