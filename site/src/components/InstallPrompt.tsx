import { CopyButton } from './CopyButton'
import { EVENTS } from '@/lib/events'
import { appPrompt, findTarget, universalPrompt } from '@/lib/install-prompt'

function Block({ text, event, what }: { text: string; event: string; what: string }) {
  return (
    <div className="code promptblock" data-primary="">
      <div className="codebar">
        <span>prompt</span>
        <CopyButton text={text} label="Copy prompt" what={what} event={event} />
      </div>
      <pre tabIndex={0}>
        <code>{text}</code>
      </pre>
    </div>
  )
}

/** The universal install prompt, for every detected app and agent. */
export function InstallPrompt() {
  return <Block text={universalPrompt()} event={EVENTS.copyDesktopPrompt('all')} what="install prompt for every app" />
}

/** A collapsed per-app install prompt for one section of /install/desktop. */
export function AppPrompt({ id, upload = false }: { id: string; upload?: boolean }) {
  const text = appPrompt(id, upload)
  const { name } = findTarget(id, upload)
  return (
    <details className="appprompt">
      <summary>Or paste a prompt for {name}</summary>
      <Block text={text} event={EVENTS.copyDesktopPrompt(upload ? `${id} upload` : id)} what={`install prompt for ${name}`} />
    </details>
  )
}
