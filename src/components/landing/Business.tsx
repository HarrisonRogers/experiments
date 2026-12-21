import { InkCanvas } from './InkCanvas'
import { Lanes } from './Lanes'
import * as art from './illustrations'
import type { CSSProperties, ReactNode } from 'react'
import { SceneGap } from '#/components/ink-truck/InkTruck'

// All copy, prices and contact details here are placeholders.
const services = [
  {
    name: 'Full truckload',
    detail:
      'The whole trailer is yours. We seal it at your dock and they open it at theirs.',
    spec: '26 pallets, up to 45,000 lb',
    draw: art.drawFullLoad,
  },
  {
    name: 'Shared loads',
    detail:
      'Pay only for the floor you use, and ride with freight going the same way.',
    spec: '1 to 12 pallets, adds a day',
    draw: art.drawSharedLoad,
  },
  {
    name: 'Refrigerated',
    detail:
      'Produce, flowers and medicine. You get the full temperature log with the invoice.',
    spec: 'Held from −20°F to 65°F',
    draw: art.drawReefer,
  },
  {
    name: 'Flatbed',
    detail:
      'Lumber, steel and machinery. We bring the straps, chains and tarps.',
    spec: '48 feet of open deck',
    draw: art.drawFlatbed,
  },
]

const stages = [
  { days: 'Days 1–2', name: 'Road', place: 'Boise to Seattle' },
  { days: 'Days 3–4', name: 'Port', place: 'Loaded in Seattle' },
  { days: 'Days 5–16', name: 'Sea', place: 'Seattle to Yokohama' },
  { days: 'Days 17–18', name: 'Port', place: 'Customs, Yokohama' },
  { days: 'Day 19', name: 'Road', place: 'To the door' },
]
const stageColumns = art.JOURNEY_COLUMNS.map((w) => `${w}fr`).join(' ')

const options = [
  {
    name: 'By sea',
    days: 19,
    price: '$4,100',
    advice: 'Right for stock you can plan a month ahead.',
    draw: art.drawShipPortrait,
    look: '',
  },
  {
    name: 'By air',
    days: 3,
    price: '$21,600',
    advice: 'Right when a stopped line or an empty shelf costs you more.',
    draw: art.drawPlanePortrait,
    look: 'max-md:border-t-2 md:border-l-2',
  },
]

const container = 'mx-auto max-w-[90rem] px-3 sm:px-10'

export function Business() {
  return (
    <div>
      <section className={`${container} pt-[30vh] pb-28 sm:pb-40`}>
        <Statement>
          The driver who loads it is the{' '}
          <span className="text-spot">driver who delivers it.</span>
        </Statement>
      </section>

      <Sheet
        id="services"
        compact
        title="What we haul"
        intro="Four kinds of trailer, all ours, all driven by people on our payroll."
      >
        <ul className="grid gap-0.5 bg-ink md:grid-cols-2">
          {services.map(({ name, detail, spec, draw }) => (
            <li key={name} className="flex flex-col bg-paper">
              <InkCanvas {...art.TRAILER_VIEW} draw={draw} />
              <div className="grow px-5 pt-1 pb-5 sm:px-6">
                <h3 className="font-slab text-2xl font-bold">{name}</h3>
                <p className="mt-1 max-w-md leading-relaxed">{detail}</p>
              </div>
              <p className="border-t-2 border-ink px-5 py-2.5 font-semibold sm:px-6">
                {spec}
              </p>
            </li>
          ))}
        </ul>
      </Sheet>

      <Sheet
        id="lanes"
        title="Lanes we run every week"
        intro="Starting prices for a full trailer, fuel included. If yours isn’t here, ask. We probably pass it."
      >
        <Lanes />
      </Sheet>

      <section className={`${container} pb-[50vh]`}>
        <Statement>
          And when the road runs out,{' '}
          <span className="text-spot">we keep going.</span>
        </Statement>
      </section>

      <SceneGap change="voyage" />

      <Sheet
        id="ocean"
        title="Boise to Yokohama in 19 days"
        intro="The box we load in your yard is the box that crosses the Pacific. Nobody unpacks it on the way."
      >
        <InkCanvas {...art.JOURNEY_VIEW} draw={art.drawJourney} />
        <ol
          className="grid border-t-2 border-ink md:grid-cols-(--stages)"
          style={{ '--stages': stageColumns } as CSSProperties}
        >
          {stages.map(({ days, name, place }) => (
            <li
              key={days}
              className="border-ink px-5 py-4 not-last:border-b-2 max-md:flex max-md:items-baseline max-md:justify-between max-md:gap-4 md:py-6 md:not-last:border-r-2 md:not-last:border-b-0"
            >
              <div className="max-md:flex max-md:items-baseline max-md:gap-3">
                <h3 className="font-slab text-xl font-bold sm:text-2xl">
                  {name}
                </h3>
                <p className="md:mt-1">{place}</p>
              </div>
              <p className="font-semibold whitespace-nowrap tabular-nums md:mt-3">
                {days}
              </p>
            </li>
          ))}
        </ol>
      </Sheet>

      <section className={`${container} pb-[50vh]`}>
        <Statement>
          And when it can&rsquo;t wait for the tide,{' '}
          <span className="text-spot">we fly.</span>
        </Statement>
      </section>

      <SceneGap change="flight" />

      <Sheet
        id="air"
        title="Sea or air?"
        intro="The same twelve pallets, Boise to Yokohama, priced both ways."
      >
        <div className="grid md:grid-cols-2">
          {options.map(({ name, days, price, advice, draw, look }) => (
            <div key={name} className={`border-ink ${look}`}>
              <InkCanvas {...art.VESSEL_VIEW} draw={draw} />
              <div className="border-t-2 border-ink px-5 py-7 sm:px-8 sm:py-9">
                <h3 className="text-lg font-semibold">{name}</h3>
                <p className="mt-4 flex flex-wrap items-baseline justify-between gap-x-6 font-slab font-bold tabular-nums">
                  <span className="text-5xl tracking-[-0.02em] lg:text-7xl">
                    {days} days
                  </span>
                  <span className="text-2xl lg:text-3xl">{price}</span>
                </p>
                <p className="mt-4 text-lg leading-relaxed">{advice}</p>
              </div>
            </div>
          ))}
        </div>
      </Sheet>

      <footer id="contact" className="border-t-2 border-ink bg-spot text-ink">
        <div className="mx-auto grid max-w-[90rem] gap-12 px-5 py-16 sm:px-10 sm:py-24 lg:grid-cols-2 lg:items-end">
          <div>
            <h2 className="font-slab text-4xl leading-[1.05] font-bold tracking-[-0.02em] text-balance sm:text-6xl">
              Tell us what you&rsquo;re moving.
            </h2>
            <a
              href="#pickup"
              className="mt-8 inline-block bg-ink px-7 py-4 font-slab text-lg font-bold whitespace-nowrap text-paper outline-offset-4 transition-colors hover:bg-black focus-visible:outline-2 focus-visible:outline-ink"
            >
              Get a price
            </a>
          </div>
          <address className="border-t-2 border-ink text-lg not-italic">
            <a
              href="tel:+12085550142"
              className="block border-b-2 border-ink py-4 font-slab text-3xl font-bold tabular-nums hover:underline sm:text-4xl"
            >
              208-555-0142
            </a>
            <a
              href="mailto:dispatch@tallpine.example"
              className="block border-b-2 border-ink py-4 hover:underline"
            >
              dispatch@tallpine.example
            </a>
            <p className="py-4">Dispatch answers day and night.</p>
          </address>
        </div>
      </footer>
    </div>
  )
}

/** Large type that sits straight on the darkened scene. */
function Statement({ children }: { children: ReactNode }) {
  return (
    <h2 className="max-w-6xl px-2 font-slab text-[clamp(2.5rem,7vw,6rem)] leading-[1.02] font-bold tracking-[-0.025em] text-balance text-paper sm:px-0">
      {children}
    </h2>
  )
}

/** A ruled sheet of paper, built like the quote form at the top of the page. */
function Sheet({
  id,
  title,
  intro,
  compact = false,
  children,
}: {
  id: string
  title: string
  intro: string
  /** A narrower sheet, for content that would otherwise fill two screens. */
  compact?: boolean
  children: ReactNode
}) {
  return (
    <section
      id={id}
      className={`${container} scroll-mt-6 pb-28 text-ink sm:scroll-mt-10 sm:pb-40`}
    >
      <div
        className={`border-2 border-ink bg-paper ${compact ? 'mx-auto max-w-[60rem]' : ''}`}
      >
        <header
          className={`grid gap-x-10 gap-y-3 border-b-2 border-ink px-5 lg:items-end ${compact ? 'py-6 sm:px-6 lg:grid-cols-2' : 'py-7 sm:px-8 sm:py-10 lg:grid-cols-[1.15fr_1fr]'}`}
        >
          <h2
            className={`font-slab text-4xl leading-[1.05] font-bold tracking-[-0.02em] text-balance sm:text-5xl ${compact ? '' : 'lg:text-6xl'}`}
          >
            {title}
          </h2>
          <p className={`max-w-lg leading-relaxed ${compact ? '' : 'text-lg'}`}>
            {intro}
          </p>
        </header>
        {children}
      </div>
    </section>
  )
}
