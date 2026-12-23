// Runs the benchmark prompt on one model and saves its reply for /benchmark.
//
//   pnpm bench claude-opus-5-6      Claude Code
//   pnpm bench gpt-6.3-astra        Codex
//   pnpm bench provider/model       OpenCode
//
// A second word sets the reasoning effort, which is high if left out.
//
// For any other model, paste prompt.txt into it and save the reply as
// results/YYYY-MM-DD_model-name.html.
import { spawnSync } from 'node:child_process'
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

const [model, effort = 'high'] = process.argv.slice(2)
if (!model) {
  console.error('Usage: pnpm bench <model> [effort]')
  process.exit(1)
}

function command(): [string, Array<string>] {
  if (model.includes('/'))
    return ['opencode', ['run', '--model', model, '--variant', effort]]
  if (model.startsWith('claude-')) {
    return [
      'claude',
      [
        '--print',
        '--safe-mode',
        '--no-session-persistence',
        ...['--model', model],
        ...['--effort', effort],
        ...['--tools', ''],
      ],
    ]
  }
  return [
    'codex',
    [
      'exec',
      '--ephemeral',
      '--ignore-user-config',
      '--skip-git-repo-check',
      ...['--sandbox', 'read-only'],
      ...['--model', model],
      ...['--config', `model_reasoning_effort="${effort}"`],
    ],
  ]
}

const [cli, args] = command()
const prompt = readFileSync(join(import.meta.dirname, 'prompt.txt'), 'utf8')

// An empty folder, so the model can't see this repo or earlier results.
const cwd = mkdtempSync(join(tmpdir(), 'bench-'))
console.log(
  `Running ${model} on ${effort} with ${cli}. This can take a few minutes.`,
)
const start = Date.now()
const { stdout, status, error } = spawnSync(cli, args, {
  cwd,
  input: prompt,
  encoding: 'utf8',
  maxBuffer: 64 * 1024 * 1024,
  stdio: ['pipe', 'pipe', 'inherit'],
})
const seconds = Math.round((Date.now() - start) / 1000)
rmSync(cwd, { recursive: true, force: true })

if (error) throw error
const html = stdout.match(/<!doctype html[\s\S]*<\/html>/i)?.[0]
if (status !== 0 || !html) {
  console.error(stdout.slice(-2000))
  console.error(`\nNothing saved: ${cli} did not return a full HTML page.`)
  process.exit(1)
}

const date = new Date().toLocaleDateString('en-CA')
const name = `${date}_${`${model}-${effort}`.replace(/[^\w.-]+/g, '-')}.html`
writeFileSync(
  join(import.meta.dirname, 'results', name),
  `<!-- ${seconds} seconds -->\n${html}\n`,
)
console.log(`Saved bench/results/${name} after ${seconds}s`)
