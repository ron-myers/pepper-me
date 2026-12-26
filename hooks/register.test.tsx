import type { ModelCompleteResult, On } from 'claude-code'
import { expect, test } from 'claude-code/testing'

// Hooks registered here sit beneath the mod and stand for the engine.

const ABOVE = {
  plugin: 'pepper-me',
  component: 'AbovePrompt',
  props: {
    hasSurvey: false,
    isCollapsed: false,
    isWorking: false,
    maxRows: 20,
    bodyColumns: 80,
    scroll: { offset: 0, bodyRows: 20 },
    view: {},
  },
} as const

const COMPOSER = { kind: 'composer' } as const

type Engine = On

// Answers $.env.get and $.fs.read so the mod reads this config file.
function config(on: Engine, mode: string | null) {
  on('env.get', () => ({ value: '/home/test' }))
  on('fs.read', () => {
    if (mode === null) return { deny: 'ENOENT: no such file' }
    return { value: JSON.stringify({ prompt_check: { mode } }) }
  })
}

type Options = {
  model?: () => ModelCompleteResult
}

const USAGE = { input_tokens: 0, output_tokens: 0, cache_read_input_tokens: 0, cache_creation_input_tokens: 0 }

const ASK: ModelCompleteResult = {
  usage: USAGE,
  isAnswered: true,
  text: JSON.stringify({
    verdict: 'ask',
    gap: 'goal',
    question: 'What should the app do?',
    answers: ['Track habits', 'Sell things'],
  }),
}

// Records what reaches the engine.
function engine(on: Engine, options: Options = {}) {
  const sent: string[] = []
  const filled: string[] = []
  let box = ''
  on('prompt.submit', (_, e) => {
    sent.push(e.text)
    return { text: e.text }
  })
  on('prompt.fill', (_, e) => {
    filled.push(e.text)
    box = e.text
    return { isFilled: true }
  })
  on('prompt.read', () => ({ value: { text: box, cursor: box.length } }))
  on('clock.now', () => ({ value: 0 }))
  on('model.complete', () => ({ value: options.model ? options.model() : ASK }))
  return { sent, filled, setBox: (t: string) => (box = t) }
}

test('a specific prompt goes straight through', async ($, on) => {
  config(on, 'normal')
  const r = engine(on)
  const out = await $.prompt.submit({ text: 'Rename getUser to fetchUser everywhere', origin: COMPOSER, wait: false })
  expect(out).toEqual({ text: 'Rename getUser to fetchUser everywhere' })
  expect(r.filled).toEqual([])
})

test('a vague prompt is stopped and asked about', async ($, on) => {
  config(on, 'normal')
  const r = engine(on)
  const out = await $.prompt.submit({ text: 'build an app', origin: COMPOSER, wait: false })
  expect(out).toEqual({ drop: expect.any(String) })
  expect(r.sent).toEqual([])

  for (const surface of ['terminal', 'desktop', 'vscode'] as const) {
    const ui = await $.ui.mount({ ...ABOVE, surface })
    expect((await ui.find({ type: 'Text', text: /What should the app do/ }))?.text).toContain('What should the app do?')
    await ui.unmount()
  }
})

test('an answer adds one line and sends', async ($, on) => {
  config(on, 'normal')
  const r = engine(on)
  await $.prompt.submit({ text: 'build an app', origin: COMPOSER, wait: false })
  r.setBox('build an app')
  const ui = await $.ui.mount({ ...ABOVE, surface: 'terminal' })
  await ui.press({ key: 'answer-0' })
  expect(r.sent).toEqual(['build an app\n\nWhat should the app do? Track habits'])
  await ui.unmount()
})

test('Send anyway sends the prompt as typed, with no second question', async ($, on) => {
  config(on, 'normal')
  const r = engine(on)
  await $.prompt.submit({ text: 'build an app', origin: COMPOSER, wait: false })
  r.setBox('build an app')
  const ui = await $.ui.mount({ ...ABOVE, surface: 'desktop' })
  await ui.press({ key: 'send-anyway' })
  expect(r.sent).toEqual(['build an app'])
  await ui.unmount()
})

test('Pepper me starts the kickoff with the prompt as the task', async ($, on) => {
  config(on, 'normal')
  const r = engine(on)
  await $.prompt.submit({ text: 'build an app', origin: COMPOSER, wait: false })
  r.setBox('build an app')
  const ui = await $.ui.mount({ ...ABOVE, surface: 'terminal' })
  await ui.press({ key: 'pepper-me' })
  expect(r.sent).toEqual(['pepper me build an app'])
  await ui.unmount()
})

test('the next Enter after a question is never checked', async ($, on) => {
  config(on, 'normal')
  const r = engine(on)
  await $.prompt.submit({ text: 'build an app', origin: COMPOSER, wait: false })
  const out = await $.prompt.submit({ text: 'build an app for tracking habits', origin: COMPOSER, wait: false })
  expect(out).toEqual({ text: 'build an app for tracking habits' })
  expect(r.sent).toEqual(['build an app for tracking habits'])
})

test('prompts a person did not type are never checked', async ($, on) => {
  config(on, 'normal')
  const r = engine(on)
  for (const origin of [{ kind: 'scheduled-trigger' }, { kind: 'sdk' }, { kind: 'peer' }] as const) {
    await $.prompt.submit({ text: 'build an app', origin, wait: false })
  }
  expect(r.sent).toEqual(['build an app', 'build an app', 'build an app'])
})

test('off sends everything', async ($, on) => {
  config(on, 'off')
  const r = engine(on)
  await $.prompt.submit({ text: 'build an app', origin: COMPOSER, wait: false })
  expect(r.sent).toEqual(['build an app'])
})

test('quiet mode asks a canned question and never calls the model', async ($, on) => {
  config(on, 'quiet')
  let modelCalls = 0
  const r = engine(on, {
    model: () => {
      modelCalls++
      return { isAnswered: false, reason: 'aborted', usage: USAGE }
    },
  })
  const out = await $.prompt.submit({ text: 'make a dashboard', origin: COMPOSER, wait: false })
  expect(out).toEqual({ drop: expect.any(String) })
  expect(modelCalls).toBe(0)
  expect(r.sent).toEqual([])
})

test('a slow or failed model lets the prompt through', async ($, on) => {
  config(on, 'normal')
  const r = engine(on, { model: () => ({ isAnswered: false, reason: 'aborted', usage: USAGE }) })
  await $.prompt.submit({ text: 'build an app', origin: COMPOSER, wait: false })
  expect(r.sent).toEqual(['build an app'])
})


test('a prompt with an attachment is sent as is', async ($, on) => {
  config(on, 'normal')
  const r = engine(on)
  await $.prompt.submit({
    text: 'build an app',
    origin: COMPOSER,
    wait: false,
    attachments: [{ type: 'image', mediaType: 'image/png', id: 'img-1' }],
  })
  expect(r.sent).toEqual(['build an app'])
})

test('no config file means normal mode', async ($, on) => {
  config(on, null)
  const r = engine(on)
  await $.prompt.submit({ text: 'build an app', origin: COMPOSER, wait: false })
  expect(r.sent).toEqual([])
})

test('a slash command after a question takes the question down', async ($, on) => {
  config(on, 'normal')
  const r = engine(on)
  await $.prompt.submit({ text: 'build an app', origin: COMPOSER, wait: false })
  await $.prompt.submit({ text: '/clear', origin: COMPOSER, wait: false, command: { name: 'clear', args: '' } })
  const ui = await $.ui.mount({ ...ABOVE, surface: 'terminal' })
  expect(await ui.find({ type: 'Text', text: /What should the app do/ })).toBeUndefined()
  await ui.unmount()
  const out = await $.prompt.submit({ text: 'build an app please', origin: COMPOSER, wait: false })
  expect(out).toEqual({ drop: expect.any(String) })
  expect(r.sent).toEqual(['/clear'])
})
