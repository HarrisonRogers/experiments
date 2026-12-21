import { QuoteForm } from './QuoteForm'

export function Hero() {
  return (
    <div className="mx-auto max-w-[90rem] px-5 text-ink sm:px-10">
      <header className="flex items-center justify-between py-5">
        <a href="/tall-pine" className="font-slab text-lg font-bold">
          Tall Pine Freight
        </a>
        <nav className="flex gap-4 sm:gap-6">
          <a
            href="#services"
            className="underline-offset-4 hover:underline max-sm:hidden"
          >
            Services
          </a>
          <a
            href="#lanes"
            className="underline-offset-4 hover:underline max-sm:hidden"
          >
            Lanes
          </a>
          <a href="#ocean" className="underline-offset-4 hover:underline">
            Ocean
          </a>
          <a href="#air" className="underline-offset-4 hover:underline">
            Air
          </a>
          <a href="#contact" className="underline-offset-4 hover:underline">
            Contact
          </a>
        </nav>
      </header>
      <div className="max-w-3xl pt-[2.5vh]">
        <h1 className="font-slab text-[clamp(2.25rem,min(5vw,7.4vh),4.5rem)] leading-[1.02] font-bold tracking-[-0.02em] text-balance">
          Your freight, over the mountains by morning.
        </h1>
        <p className="mt-4 mb-5 max-w-lg text-base sm:mb-7 sm:text-lg">
          Tell us where it is and where it needs to be. We&rsquo;ll send one
          price, and it won&rsquo;t change on the road.
        </p>
        <QuoteForm />
      </div>
    </div>
  )
}
