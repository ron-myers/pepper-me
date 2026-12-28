'use client'
import { useRef, useState } from 'react'
import { CopyButton } from './CopyButton'
import { EVENTS } from '@/lib/events'
import { rovingIndex } from '@/lib/roving'
import { track } from '@/lib/track'

const MODES = [
  { id: 'prompt', label: 'Prompt', what: 'install prompt', copy: 'Copy prompt' },
  { id: 'command', label: 'Command', what: 'install command', copy: 'Copy install' },
] as const
type Mode = (typeof MODES)[number]['id']

/** Hero install: a paste-into-your-agent prompt (default) or the one-line command. */
export function HeroTabs({ prompt, command }: { prompt: string; command: string }) {
  const [mode, setMode] = useState<Mode>('prompt')
  const refs = useRef<(HTMLButtonElement | null)[]>([])
  const cur = MODES.find((m) => m.id === mode)!
  const text = mode === 'prompt' ? prompt : command

  function pick(next: Mode) {
    if (next === mode) return
    setMode(next)
    track(EVENTS.heroTab(next))
  }

  function onKey(e: React.KeyboardEvent, i: number) {
    const n = rovingIndex(e.key, i, MODES.length)
    if (n === null) return
    e.preventDefault()
    pick(MODES[n].id)
    refs.current[n]?.focus()
  }

  return (
    <div className="heroinstall-wrap">
      <div role="radiogroup" aria-label="How to install" className="sizes">
        {MODES.map((m, i) => (
          <button
            key={m.id}
            ref={(el) => {
              refs.current[i] = el
            }}
            type="button"
            role="radio"
            aria-checked={mode === m.id}
            tabIndex={mode === m.id ? 0 : -1}
            className="size"
            onClick={() => pick(m.id)}
            onKeyDown={(e) => onKey(e, i)}
          >
            {m.label}
          </button>
        ))}
      </div>
      <p className="heroinstall-note">
        {mode === 'prompt'
          ? 'Paste it into an agent that can run commands, like Claude Code, Codex or Cursor. It finds your apps, shows its plan and waits for your yes.'
          : 'Run it in your terminal. One command installs every skill for Claude Code, Codex, Cursor and other agents.'}
      </p>
      <div className="heroinstall" data-mode={mode}>
        <pre tabIndex={0}>
          <code>{text}</code>
        </pre>
        <CopyButton
          text={text}
          label={cur.copy}
          what={cur.what}
          event={mode === 'prompt' ? EVENTS.copyHeroPrompt : EVENTS.copyHeroInstall}
        />
      </div>
    </div>
  )
}
