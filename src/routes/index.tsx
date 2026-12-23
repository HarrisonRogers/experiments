import { Link, createFileRoute, linkOptions } from '@tanstack/react-router'
import { InkCanvas } from '#/components/landing/InkCanvas'
import {
  THUMBNAIL_VIEW,
  drawThumbnail,
} from '#/components/landing/illustrations'
import { drawLander } from '#/components/model-bench/thumbnail'

export const Route = createFileRoute('/')({ component: Home })

// Add an entry here for each new experiment. The image can be any element, such
// as an <img> with a file from the public folder.
const experiments = [
  {
    name: 'Model benchmark',
    description: 'The same tiny game, built by each new AI model',
    link: linkOptions({ to: '/benchmark' }),
    image: <InkCanvas {...THUMBNAIL_VIEW} draw={drawLander} />,
  },
  {
    name: 'Tall Pine',
    description: 'An ink-drawn truck that turns into a ship, then a plane',
    link: linkOptions({ to: '/tall-pine' }),
    image: <InkCanvas {...THUMBNAIL_VIEW} draw={drawThumbnail} />,
  },
]

const socials = [
  { name: 'X', href: 'https://x.com/hrogerzzz' },
  { name: 'GitHub', href: 'https://github.com/HarrisonRogers' },
]

function Home() {
  return (
    <>
      <main className="flex grow items-center justify-center px-5 pt-16 pb-4">
        <div className="w-full max-w-xl">
          <h1 className="text-2xl font-semibold">Experiments</h1>
          <ul className="mt-5 divide-y divide-neutral-300 border border-neutral-300">
            {experiments.map(({ name, description, link, image }) => (
              <li key={link.to}>
                <Link
                  {...link}
                  className="flex items-center gap-4 p-3 transition-colors hover:bg-neutral-100 focus-visible:outline-2 focus-visible:outline-black"
                >
                  <span className="w-28 shrink-0 overflow-hidden sm:w-40">
                    {image}
                  </span>
                  <span>
                    <span className="block font-medium">{name}</span>
                    <span className="mt-0.5 block text-neutral-600">
                      {description}
                    </span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </main>
      <footer className="px-5 pb-6">
        <ul className="flex justify-center gap-5">
          {socials.map(({ name, href }) => (
            <li key={name}>
              <a
                href={href}
                className="text-neutral-600 underline underline-offset-4 transition-colors hover:text-black focus-visible:outline-2 focus-visible:outline-black"
              >
                {name}
              </a>
            </li>
          ))}
        </ul>
      </footer>
    </>
  )
}
