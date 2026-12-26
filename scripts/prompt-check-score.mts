#!/usr/bin/env node
// Scores the prompt check against tests/prompt-check/prompts.jsonl.
//
//   node scripts/prompt-check-score.mts            normal mode: local screen + model step
//   node scripts/prompt-check-score.mts --local    local screen only (unsure counts as quiet)
//   node scripts/prompt-check-score.mts --quiet    quiet mode: local rules only, vague asks
//   --verbose    print every miss with its reason
//   --jobs N     model calls at once (default 6)
//   --set NAME   score tests/prompt-check/NAME.jsonl (default prompts; holdout
//                is a second set written without seeing the rules)
//
// Needs Node 22.18+ (runs TypeScript directly). The model step calls
// `claude -p --model haiku` with the same system prompt the mod sends. Prompts
// in the test set are written for it: nothing private.
//
// Targets (PEP-61): fewer than 5 of 100 fine prompts interrupted, at least 70
// of 100 vague prompts caught, and no short mid-task reply ever interrupted.

import { execFile } from 'node:child_process'
import { readFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { MODEL, SYSTEM, parseReply, userMessage } from '../hooks/prompt-check/classify.mts'
import { screen } from '../hooks/prompt-check/screen.mts'

type Case = {
  id: string
  ctx: 'start' | 'mid'
  cat: string
  label: 'ask' | 'quiet'
  text: string
  q?: string
  a?: string[]
}

type Outcome = {
  c: Case
  asked: boolean
  how: string
  question?: string
}

const args = process.argv.slice(2)
const local = args.includes('--local')
const quiet = args.includes('--quiet')
const verbose = args.includes('--verbose')
const jobsAt = args.indexOf('--jobs')
const jobs = jobsAt >= 0 ? Math.max(1, Number(args[jobsAt + 1]) || 6) : 6
const setAt = args.indexOf('--set')
const set = setAt >= 0 ? (args[setAt + 1] ?? 'prompts') : 'prompts'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const cases: Case[] = readFileSync(join(root, `tests/prompt-check/${set}.jsonl`), 'utf8')
  .split('\n')
  .filter(l => l.trim() !== '')
  .map(l => JSON.parse(l) as Case)

function callModel(text: string, midTask: boolean): Promise<string> {
  return new Promise(resolve => {
    execFile(
      'claude',
      [
        '-p',
        '--model', MODEL,
        '--system-prompt', SYSTEM,
        '--effort', 'low',
        '--tools', '',
        '--no-session-persistence',
        '--disable-slash-commands',
        '--strict-mcp-config',
        '--settings', JSON.stringify({ disableAllHooks: true }),
        '--output-format', 'json',
        userMessage(text, midTask),
      ],
      { timeout: 120_000, maxBuffer: 1 << 20, cwd: '/tmp' },
      (err, stdout) => {
        if (err) return resolve('')
        try {
          const out = JSON.parse(stdout) as { result?: string }
          resolve(out.result ?? '')
        } catch {
          resolve('')
        }
      },
    )
  })
}

async function run(c: Case): Promise<Outcome> {
  const midTask = c.ctx === 'mid'
  const r = screen({ text: c.text, midTask })
  if (r.verdict === 'pass') return { c, asked: false, how: `local pass (${r.reason})` }
  if (quiet) {
    return r.verdict === 'vague'
      ? { c, asked: true, how: `local vague ${r.score}` }
      : { c, asked: false, how: `local unsure ${r.score}, quiet skips` }
  }
  if (local) return { c, asked: true, how: `local ${r.verdict} ${r.score}` }
  const parsed = parseReply(await callModel(c.text, midTask))
  if (parsed === null) return { c, asked: false, how: `model failed after local ${r.score}` }
  if (parsed.verdict === 'fine') return { c, asked: false, how: `model fine after local ${r.score}` }
  return {
    c,
    asked: true,
    how: `model ask after local ${r.score}`,
    question: `${parsed.question} [${parsed.answers.join(' | ')}]`,
  }
}

async function pool<T, U>(items: T[], n: number, fn: (t: T) => Promise<U>): Promise<U[]> {
  const out: U[] = new Array(items.length)
  let next = 0
  await Promise.all(
    Array.from({ length: n }, async () => {
      while (next < items.length) {
        const i = next++
        out[i] = await fn(items[i] as T)
      }
    }),
  )
  return out
}

const started = Date.now()
const outcomes = await pool(cases, jobs, run)

const fine = outcomes.filter(o => o.c.label === 'quiet')
const vague = outcomes.filter(o => o.c.label === 'ask')
const falseStops = fine.filter(o => o.asked)
const caught = vague.filter(o => o.asked)
const shortReplies = fine.filter(o => o.c.cat === 'short-reply')
const shortStops = shortReplies.filter(o => o.asked)
const modelCalls = outcomes.filter(o => o.how.startsWith('model')).length

const mode = quiet ? 'quiet' : local ? 'local only' : 'normal'
const pass = (ok: boolean) => (ok ? 'PASS' : 'FAIL')
// Targets are per 100: under 5% false stops, at least 70% caught.
const okFalse = falseStops.length < fine.length * 0.05
const okCaught = caught.length >= vague.length * 0.7
const okShort = shortStops.length === 0

console.log(`Prompt check score (${mode}, ${set}), ${cases.length} prompts, ${((Date.now() - started) / 1000).toFixed(1)}s`)
console.log(`  ${pass(okFalse)}  fine prompts interrupted: ${falseStops.length} of ${fine.length} (target under ${fine.length * 0.05})`)
console.log(`  ${pass(okCaught)}  vague prompts caught:     ${caught.length} of ${vague.length} (target ${vague.length * 0.7} or more)`)
console.log(`  ${pass(okShort)}  short mid-task replies interrupted: ${shortStops.length} of ${shortReplies.length} (target 0)`)
console.log(`  model calls: ${modelCalls}`)

const byCat = new Map<string, { n: number; wrong: number }>()
for (const o of outcomes) {
  const wrong = o.asked !== (o.c.label === 'ask')
  const row = byCat.get(o.c.cat) ?? { n: 0, wrong: 0 }
  row.n++
  if (wrong) row.wrong++
  byCat.set(o.c.cat, row)
}
console.log('  by category (wrong / total):')
for (const [cat, row] of [...byCat].sort()) console.log(`    ${cat.padEnd(15)} ${row.wrong} / ${row.n}`)

if (verbose || falseStops.length + (vague.length - caught.length) <= 40) {
  if (falseStops.length > 0) {
    console.log('\nFine prompts interrupted:')
    for (const o of falseStops) console.log(`  ${o.c.id} ${JSON.stringify(o.c.text.slice(0, 70))}  ${o.how}${o.question ? `\n       asked: ${o.question}` : ''}`)
  }
  const missed = vague.filter(o => !o.asked)
  if (missed.length > 0) {
    console.log('\nVague prompts missed:')
    for (const o of missed) console.log(`  ${o.c.id} ${JSON.stringify(o.c.text.slice(0, 70))}  ${o.how}`)
  }
}
if (verbose) {
  console.log('\nQuestions asked:')
  for (const o of caught) if (o.question) console.log(`  ${o.c.id} ${JSON.stringify(o.c.text)}\n       ${o.question}`)
}

process.exitCode = okFalse && okCaught && okShort ? 0 : 1
