import { useCallback, useState } from 'react'
import { InkCanvas } from './InkCanvas'
import { MAP_VIEW, drawMap } from './illustrations'
import type { Pen } from '#/components/ink-truck/pen'

// Placeholder prices
const lanes = [
  {
    from: 'Boise',
    to: 'Portland',
    miles: 430,
    transit: 'Overnight',
    price: '$1,290',
  },
  {
    from: 'Denver',
    to: 'Salt Lake City',
    miles: 520,
    transit: 'Overnight',
    price: '$1,480',
  },
  {
    from: 'Reno',
    to: 'Sacramento',
    miles: 135,
    transit: 'Same day',
    price: '$620',
  },
  {
    from: 'Billings',
    to: 'Cheyenne',
    miles: 455,
    transit: 'Overnight',
    price: '$1,340',
  },
  {
    from: 'Spokane',
    to: 'Seattle',
    miles: 280,
    transit: 'Same day',
    price: '$910',
  },
]

/** A price list beside a map. Pointing at a lane marks its road. */
export function Lanes() {
  const [active, setActive] = useState(0)
  const draw = useCallback((pen: Pen) => drawMap(pen, lanes, active), [active])

  return (
    <div className="grid lg:grid-cols-[1.15fr_1fr]">
      <div className="flex items-center border-ink max-lg:border-b-2 lg:border-r-2">
        <InkCanvas
          {...MAP_VIEW}
          draw={draw}
          label="Map of the western United States with the five weekly lanes marked"
        />
      </div>
      <ul className="flex flex-col">
        {lanes.map(({ from, to, miles, transit, price }, i) => (
          <li key={from} className="flex grow border-ink not-last:border-b-2">
            <button
              type="button"
              aria-pressed={i === active}
              onClick={() => setActive(i)}
              onFocus={() => setActive(i)}
              onPointerEnter={() => setActive(i)}
              className={`flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-5 text-left -outline-offset-4 transition-colors focus-visible:outline-2 focus-visible:outline-ink sm:px-8 ${i === active ? 'bg-spot' : ''}`}
            >
              <span>
                <span className="block font-slab text-xl leading-tight font-bold sm:text-2xl">
                  {from} to {to}
                </span>
                <span className="mt-1 block tabular-nums">
                  {miles} miles, {transit.toLowerCase()}
                </span>
              </span>
              <span className="font-slab text-xl font-bold tabular-nums sm:text-2xl">
                {price}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  )
}
