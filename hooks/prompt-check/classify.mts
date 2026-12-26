// Prompt check, step 2: the small-model step for prompts the local screen
// marks unsure or vague. Builds the request and parses the reply. No I/O:
// the mod sends it with $.model.complete, the scorer with `claude -p`.

import type { Gap, Question } from './screen.mts'

export const MODEL = 'haiku'
export const TIMEOUT_MS = 2000
export const MAX_TOKENS = 300

export const SYSTEM = `You check one prompt a person is about to send to an AI agent. The agent works in the person's project folder and can read its files. It cannot see anything the person has not typed or pasted.

Decide if the prompt is too vague to start well. A prompt is vague when a capable colleague would have to stop and ask before starting, because the goal, the audience, what done looks like, or the scope is missing and a wrong guess would waste the work.

A prompt is fine when:
- it names a specific thing to do, even in a few words ("Rename getUser to fetchUser everywhere")
- it is a question the agent can answer by reading the project or from general knowledge
- it points at a file, an error, a link or pasted text
- the agent can find what's missing by looking at the project
- it is a reply in an ongoing task

When unsure, answer fine. Interrupting a clear prompt is worse than missing a vague one.

If vague, write the one question that matters most, with 2 to 4 short answers the person can pick with one click.
- Ask about the biggest gap only: goal, audience, done, scope or problem.
- Plain words a non-developer understands. Use technical words only if the prompt does.
- The question is under 70 characters. Each answer is under 40 characters.
- Answers are concrete and different from each other. No "Other" or "I'll explain" answers: the person can always type their own.

Reply with JSON only, no prose:
{"verdict":"fine"}
or
{"verdict":"ask","gap":"goal|audience|done|scope|problem","question":"...","answers":["...","..."]}`

export function userMessage(text: string, midTask: boolean): string {
  const where = midTask
    ? 'The session already has earlier turns. This may be a reply in an ongoing task.'
    : 'This is the first prompt of the session. There is no earlier context.'
  return `${where}\n\n<prompt>\n${text}\n</prompt>`
}

export type ClassifyResult = { verdict: 'fine' } | ({ verdict: 'ask'; gap: Gap } & Question)

// The UI already says "type your own answer": drop answers that say it again.
const OWN_ANSWER = /\bI'?ll (type|say|explain|describe|tell)|\bsomething else\b|^other\b|\bnot sure\b/i

const GAPS: readonly Gap[] = ['goal', 'audience', 'done', 'scope', 'problem']

// Returns null for anything malformed. Callers treat null as fine: a broken
// reply never stops a prompt.
export function parseReply(reply: string): ClassifyResult | null {
  const start = reply.indexOf('{')
  const end = reply.lastIndexOf('}')
  if (start === -1 || end <= start) return null
  let data: unknown
  try {
    data = JSON.parse(reply.slice(start, end + 1))
  } catch {
    return null
  }
  if (typeof data !== 'object' || data === null) return null
  const d = data as Record<string, unknown>
  if (d.verdict === 'fine') return { verdict: 'fine' }
  if (d.verdict !== 'ask') return null
  const question = typeof d.question === 'string' ? d.question.trim() : ''
  if (question === '' || question.length > 120) return null
  if (!Array.isArray(d.answers)) return null
  const answers = d.answers
    .filter((a): a is string => typeof a === 'string')
    .map(a => a.trim())
    .filter(a => a !== '' && a.length <= 60 && !OWN_ANSWER.test(a))
  if (answers.length < 2) return null
  const gap = GAPS.includes(d.gap as Gap) ? (d.gap as Gap) : 'done'
  return { verdict: 'ask', gap, question, answers: answers.slice(0, 4) }
}
