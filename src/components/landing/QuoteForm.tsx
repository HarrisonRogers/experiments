import { useState } from 'react'
import type { FormEvent } from 'react'

const field =
  'block w-full min-w-0 bg-transparent px-4 pt-7 pb-2.5 text-base text-ink outline-none placeholder:text-ink/60 focus:bg-spot/25'

export function QuoteForm() {
  const [sentTo, setSentTo] = useState<string | null>(null)

  // Placeholder: nothing is sent anywhere yet.
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    setSentTo(String(new FormData(event.currentTarget).get('email')))
  }

  if (sentTo) {
    return (
      <div
        role="status"
        className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 border-2 border-ink bg-paper px-5 py-4 text-ink"
      >
        <p className="min-w-0 break-words">
          <strong>Request received.</strong> Your price will go to {sentTo}.
        </p>
        <button
          type="button"
          onClick={() => setSentTo(null)}
          className="cursor-pointer underline underline-offset-4"
        >
          Quote another load
        </button>
      </div>
    )
  }

  return (
    <form
      method="post"
      onSubmit={handleSubmit}
      className="grid grid-cols-2 border-2 border-ink bg-paper md:grid-cols-[1fr_1fr_1.3fr_auto]"
    >
      <Field id="pickup" label="Pickup" placeholder="Boise, ID" />
      <Field
        id="dropoff"
        label="Drop-off"
        placeholder="Portland, OR"
        className="border-l-2"
      />
      <Field
        id="email"
        label="Email"
        type="email"
        autoComplete="email"
        placeholder="you@work.com"
        className="max-md:border-t-2 md:border-l-2"
      />
      <button
        type="submit"
        className="cursor-pointer border-l-2 border-ink bg-spot px-4 font-slab font-bold whitespace-nowrap text-ink outline-offset-4 transition-colors hover:bg-ink hover:text-paper focus-visible:outline-2 focus-visible:outline-ink max-md:border-t-2 md:px-7"
      >
        Get a price
      </button>
    </form>
  )
}

function Field({
  id,
  label,
  className = '',
  ...input
}: {
  id: string
  label: string
  className?: string
  type?: string
  autoComplete?: string
  placeholder: string
}) {
  return (
    <div className={`relative min-w-0 border-ink ${className}`}>
      <label
        htmlFor={id}
        className="pointer-events-none absolute top-2 left-4 text-sm font-semibold text-ink"
      >
        {label}
      </label>
      <input
        id={id}
        name={id}
        required
        className={`${field} scroll-mt-[60vh]`}
        {...input}
      />
    </div>
  )
}
