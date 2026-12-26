// Pepper Me prompt check: a Claude Code mod that asks one question before a
// vague prompt is sent.
//
// - prompt.submit runs the local screen (prompt-check/screen.mts), then, in
//   normal mode, the small-model step (prompt-check/classify.mts).
// - A vague prompt is stopped. The engine puts a dropped prompt back in the
//   box (and it is already in history). The question shows above the prompt
//   with 2 to 4 answers, "Send anyway" and "Pepper me".
// - Any failure or a slow model lets the prompt through. No prompt text is
//   logged, stored or written anywhere.
//
// Setting: prompt_check.mode in ~/.pepper-me/config.json (off, quiet, normal).
// Read from the user file only, never a project config, like hooks.*.

import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import { MAX_TOKENS, MODEL, SYSTEM, TIMEOUT_MS, parseReply, userMessage } from './prompt-check/classify.mts'
import { answerLine, cannedQuestion, screen } from './prompt-check/screen.mts'
import type { PromptCheckQuestion } from '../types'

type Mode = 'off' | 'quiet' | 'normal'
const MODES: readonly Mode[] = ['off', 'quiet', 'normal']
const DEFAULT_MODE: Mode = 'normal'

const shown = atom({ plugin: 'pepper-me', key: 'question' } as const, null as PromptCheckQuestion | null, {
  shape: 'prompt-check-1',
})

// A short, non-reversible fingerprint, so the same prompt twice is never
// asked about. Held in memory only.
function fingerprint(text: string): number {
  let h = 0x811c9dc5
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i)
    h = Math.imul(h, 0x01000193)
  }
  return h >>> 0
}

async function readMode($: EngineInterface): Promise<Mode> {
  try {
    const home = (await $.env.get('HOME')) ?? (await $.env.get('USERPROFILE'))
    if (!home) return DEFAULT_MODE
    const raw = await $.fs.read(`${home}/.pepper-me/config.json`)
    const mode = (JSON.parse(raw) as { prompt_check?: { mode?: unknown } }).prompt_check?.mode
    return MODES.includes(mode as Mode) ? (mode as Mode) : DEFAULT_MODE
  } catch {
    return DEFAULT_MODE
  }
}

// Session facts, in memory. A reload starts them over, which only makes the
// check quieter for a moment, never louder.
const session = { turns: 0, pepperRan: false, skipNext: false, seen: new Set<number>() }

async function clearQuestion($: EngineInterface): Promise<void> {
  await update($, shown, () => null)
}

// Sends what is in the box now, plus an optional line, as the person's own
// words. Their press on our button is the consent.
async function sendBox($: EngineInterface, line: string | null, consent: string): Promise<void> {
  const box = await $.prompt.read()
  const typed = box.text.trimEnd()
  await clearQuestion($)
  session.skipNext = false
  if (typed === '') return
  // Submit first: if it fails, the prompt is still in the box.
  await $.prompt.submit({ text: line ? `${typed}\n\n${line}` : typed, asUser: true, consent })
  await $.prompt.fill({ text: '', mode: 'replace' })
}

async function pepperBox($: EngineInterface): Promise<void> {
  const box = await $.prompt.read()
  const typed = box.text.trim()
  await clearQuestion($)
  session.skipNext = false
  await $.prompt.submit({ text: typed ? `pepper me ${typed}` : 'pepper me', asUser: true, consent: 'Pressed Pepper me' })
  await $.prompt.fill({ text: '', mode: 'replace' })
}

export const register: Register = on => {
  on('turn.complete', ($, e, next) => {
    session.turns++
    return next(e)
  })

  // Loop guard: once any pepper-me skill runs in this session, stay quiet.
  on('skill.prompt', ($, e, next) => {
    if (e.skill.includes('pepper-me')) session.pepperRan = true
    return next(e)
  })

  on('prompt.submit', async ($, e, next) => {
    // Only what a person typed at the prompt. Plugins, schedules, peers, the
    // SDK and notifications go straight through. (Our own resends after a press
    // never reach our hooks.)
    if (e.origin.kind !== 'composer') return next(e)

    // The prompt after a question is the person's answer, edit or a command:
    // never ask again, and take the question down.
    if (session.skipNext) {
      session.skipNext = false
      await clearQuestion($)
      return next(e)
    }
    if (e.command || e.isMeta) return next(e)
    if (session.pepperRan) return next(e)

    const mode = await readMode($)
    if (mode === 'off') return next(e)

    const id = fingerprint(e.text)
    if (session.seen.has(id)) return next(e)
    session.seen.add(id)

    const midTask = session.turns > 0 || e.turnId !== undefined
    const r = screen({ text: e.text, midTask })
    if (r.verdict === 'pass') return next(e)
    if (mode === 'quiet' && r.verdict !== 'vague') return next(e)

    let q: PromptCheckQuestion
    if (mode === 'quiet') {
      q = cannedQuestion({ text: e.text, midTask }, r.gap)
    } else {
      const started = await $.clock.now()
      const reply = await $.model.complete({
        model: MODEL,
        system: SYSTEM,
        prompt: userMessage(e.text, midTask),
        maxTokens: MAX_TOKENS,
        effort: 'low',
        thinking: false,
        timeoutMs: TIMEOUT_MS,
      })
      const parsed = reply.isAnswered ? parseReply(reply.text) : null
      // Timing and verdict only, never the prompt, to the debug log.
      const ms = Math.round((await $.clock.now()) - started)
      $.ui.log(`pepper-me prompt check: model ${parsed?.verdict ?? (reply.isAnswered ? 'unparsed' : reply.reason)} in ${ms}ms`, { to: 'debug' })
      if (parsed === null || parsed.verdict === 'fine') return next(e)
      q = { question: parsed.question, answers: parsed.answers }
    }

    // Pasted images and files can't be put back in the box. Send as typed,
    // and show the question so the person can follow up.
    if (e.attachments && e.attachments.length > 0) {
      $.ui.toast(`Sent as is, because it has an attachment. Pepper Me would ask: ${q.question}`)
      return next(e)
    }

    // Stop the send. The engine puts the dropped prompt back in the box.
    await update($, shown, () => q)
    session.skipNext = true
    return { drop: 'Pepper Me has one question first' }
  })

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    const q = await read($, shown)
    if (q === null || e.props.hasSurvey) return next(e)
    const { Box, Button, Text } = $.ui.resolve(e)

    return (
      <Box flexDirection="column" gap="sm">
        <Text>
          <Text bold>Pepper Me: </Text>
          {q.question}
        </Text>
        <Box gap="sm" flexWrap="wrap">
          {q.answers.map((a, i) => (
            <Button
              key={`answer-${i}`}
              hotkey={String(i + 1)}
              label={a}
              onPress={() => sendBox($, answerLine(q.question, a), 'Picked an answer')}
            />
          ))}
          <Button key="send-anyway" hotkey="s" label="Send anyway" variant="primary" onPress={() => sendBox($, null, 'Pressed Send anyway')} />
          <Button key="pepper-me" hotkey="p" label="Pepper me" onPress={() => pepperBox($)} />
        </Box>
        <Text dimColor>Your prompt is back in the box. Type your own answer and press Enter, or pick one.</Text>
      </Box>
    )
  })
}
