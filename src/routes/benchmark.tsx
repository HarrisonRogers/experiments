import { useEffect, useRef, useState } from 'react'
import { createFileRoute } from '@tanstack/react-router'
import prompt from '../../bench/prompt.txt?raw'
import { describeModel } from '#/components/model-bench/model'

export const Route = createFileRoute('/benchmark')({
  head: () => ({ meta: [{ title: 'Model benchmark' }] }),
  component: Benchmark,
})

// The limit given in bench/prompt.txt.
const MAX_KB = 15

// Any file added to bench/results shows up here, newest first.
const results = Object.entries(
  import.meta.glob<string>('/bench/results/*.html', {
    query: '?raw',
    import: 'default',
  }),
)
  .map(([path, load]) => {
    const name = path.slice(path.lastIndexOf('/') + 1, -'.html'.length)
    const [, date, model] = name.match(/^(?:(\d{4}-\d\d-\d\d)_)?(.+)$/) ?? []
    return { path, load, date, model }
  })
  .sort((a, b) => String(b.date).localeCompare(String(a.date)))

type Result = (typeof results)[number]

function Benchmark() {
  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-12">
      <h1 className="text-2xl font-semibold">Model benchmark</h1>
      <p className="mt-2 max-w-prose text-neutral-600">
        Every model gets the same short prompt and one attempt at a lunar lander
        that plays itself until you take over. Click a game, then use the arrow
        keys to fly.
      </p>
      <details className="mt-4 max-w-prose">
        <summary className="cursor-pointer underline underline-offset-4">
          Read the prompt
        </summary>
        <pre className="mt-3 border border-neutral-300 p-4 text-sm whitespace-pre-wrap">
          {prompt}
        </pre>
      </details>
      {results.length === 0 && <p className="mt-10">No results yet.</p>}
      <ul className="mt-10 grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
        {results.map((result) => (
          <li key={result.path}>
            <Game {...result} />
          </li>
        ))}
      </ul>
    </main>
  )
}

function Game({ load, model, date }: Result) {
  const frame = useRef<HTMLIFrameElement>(null)
  const source = useRef<HTMLDialogElement>(null)
  const [html, setHtml] = useState<string>()
  const [copied, setCopied] = useState(false)
  const { name, effort, icon } = describeModel(model)

  useEffect(() => {
    let current = true
    load().then((text) => current && setHtml(text))
    return () => {
      current = false
    }
  }, [load])

  // bench/run.ts notes the time taken on the first line.
  const [note, seconds] = html?.match(/^<!-- (\d+) seconds -->\n/) ?? ['']
  const code = html?.slice(note.length)
  const kb = code && new Blob([code]).size / 1000
  const button =
    'shrink-0 cursor-pointer underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-black'

  return (
    <>
      {/* Model-written code, so it runs with no access to this site. */}
      <iframe
        ref={frame}
        title={`Lunar lander by ${name}`}
        srcDoc={html}
        sandbox="allow-scripts"
        allow="fullscreen"
        className="aspect-4/3 w-full border border-neutral-300"
      />
      <div className="mt-2 flex items-center justify-between gap-4">
        <h2 className="flex items-center gap-2 font-medium">
          {/* Our own SVG files, so safe to inline. They take the text colour. */}
          {icon && (
            <span
              aria-hidden
              className="flex text-lg"
              dangerouslySetInnerHTML={{ __html: icon }}
            />
          )}
          {name}
        </h2>
        <div className="flex gap-4">
          <button
            type="button"
            onClick={() => source.current?.showModal()}
            className={button}
          >
            View source
          </button>
          <button
            type="button"
            onClick={() => {
              frame.current?.requestFullscreen()
              frame.current?.focus()
            }}
            className={button}
          >
            Full screen
          </button>
        </div>
      </div>
      <p className="min-h-6 text-neutral-600 tabular-nums">
        {[
          date,
          effort && `${effort} effort`,
          seconds && `${seconds}s`,
          kb && `${kb.toFixed(1)} KB${kb > MAX_KB ? ' (over the limit)' : ''}`,
        ]
          .filter(Boolean)
          .join(', ')}
      </p>
      <dialog
        ref={source}
        aria-label={`Source code by ${name}`}
        onClose={() => setCopied(false)}
        className="m-auto max-h-[85dvh] w-[min(56rem,92vw)] flex-col border border-neutral-300 backdrop:bg-black/50 open:flex"
      >
        <div className="flex items-center justify-between gap-4 border-b border-neutral-300 p-4">
          <h3 className="font-medium">{name}</h3>
          <div className="flex gap-4">
            <button
              type="button"
              onClick={() =>
                code &&
                navigator.clipboard.writeText(code).then(() => setCopied(true))
              }
              className={button}
            >
              {copied ? 'Copied' : 'Copy'}
            </button>
            <button
              type="button"
              onClick={() => source.current?.close()}
              className={button}
            >
              Close
            </button>
          </div>
        </div>
        <pre className="overflow-auto p-4 text-xs">{code}</pre>
      </dialog>
    </>
  )
}
