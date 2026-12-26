// Prompt check, step 1: the local screen. No model call, no I/O.
//
// screen() sorts a prompt into one of three verdicts:
//   pass   - never interrupt, or clearly fine. Send it.
//   unsure - might be vague. Normal mode asks the model step (classify.mts).
//   vague  - clearly vague. Quiet mode asks only these, with a canned question.
//
// Shared by the Claude Code mod (hooks/register.tsx, PEP-62) and the scorer
// (scripts/prompt-check-score.mts). Keep it free of engine and Node APIs.

export type Verdict = 'pass' | 'unsure' | 'vague'

export type Gap = 'goal' | 'audience' | 'done' | 'scope' | 'problem'

export type ScreenInput = {
  text: string
  // True once the session has had a turn. Short replies mid-task never trigger.
  midTask: boolean
}

export type ScreenResult = {
  verdict: Verdict
  // Why it passed (a never-interrupt rule), or the signals that scored it.
  reason: string
  score: number
  gap: Gap
}

// Score thresholds. unsure goes to the model step; vague is asked in quiet mode.
export const UNSURE_AT = 1
export const VAGUE_AT = 4

// A mid-task reply this short is never checked.
export const SHORT_REPLY_WORDS = 12

// ---------- Never interrupt ----------

const PEPPER = /\bpepper[- ]?(me|init)\b/i

const ERROR_PATTERNS: readonly RegExp[] = [
  /\b\w*(Error|Exception)\b:/,
  /\berror(\[\w+\])?:/i,
  /\bTraceback\b/,
  /\bnpm ERR!/,
  /\bfatal:/i,
  /\bpanic:/i,
  /\bfail(ed|s)?( with)?:/i,
  /\bat \S+ \(?\S+:\d+:\d+\)?/,
  /\bline \d+\b/i,
  /\b(connection|permission) (refused|denied)\b/i,
  /\bexit (code|status) \d+/i,
]

const FILE_EXT =
  'ts|tsx|js|jsx|mjs|cjs|py|rb|go|rs|java|kt|swift|c|cpp|h|cs|php|md|mdx|json|ya?ml|toml|ini|env|sh|zsh|css|scss|html|vue|svelte|sql|docx?|xlsx?|csv|pdf|txt|pptx?|key|numbers|pages|png|jpe?g|svg|gif'

const FILE_REF: readonly RegExp[] = [
  /(^|\s)@[\w./~-]+/,
  new RegExp(`\\b[\\w-]+\\.(${FILE_EXT})\\b`, 'i'),
  /\b[\w.-]+\/[\w.-]+\/?/,
]

const URL = /\bhttps?:\/\/\S+/i
const CODE = /```|`[^`\n]+`/

// A prompt this long, or with this many lines, holds a brief.
const BRIEF_CHARS = 300
const BRIEF_LINES = 4

export type NeverReason =
  | 'empty'
  | 'slash-command'
  | 'pepper-me'
  | 'short-reply'
  | 'error'
  | 'brief'
  | 'code'
  | 'file-reference'
  | 'url'

// The never-interrupt list from the project brief, as code. The mod adds the
// rules that need session state: the same prompt twice, a pepper-me session
// already running, attachments, and any prompt the person didn't type.
export function neverInterrupt(input: ScreenInput): NeverReason | null {
  const text = input.text.trim()
  if (text === '') return 'empty'
  if (text.startsWith('/')) return 'slash-command'
  if (PEPPER.test(text)) return 'pepper-me'
  if (input.midTask && words(text).length <= SHORT_REPLY_WORDS) return 'short-reply'
  if (ERROR_PATTERNS.some(re => re.test(text))) return 'error'
  const lines = text.split('\n').filter(l => l.trim() !== '').length
  if (text.length >= BRIEF_CHARS || lines >= BRIEF_LINES || /pepper_brief:/.test(text)) return 'brief'
  if (CODE.test(text)) return 'code'
  if (FILE_REF.some(re => re.test(text))) return 'file-reference'
  if (URL.test(text)) return 'url'
  return null
}

// ---------- Vagueness score ----------

// Openers that carry no task: "can you", "please", "I want to".
const OPENER =
  /^(hey|hi|ok|okay|so|please|pls|can you|could you|would you|will you|i want( you)? to|i need( you)? to|i'?d like( you)? to|let'?s|help me( to)?|i need|i want|we need( to)?|we should( probably)?)\b[\s,]*/i

const BROAD_VERBS = [
  'build', 'make', 'create', 'write', 'add', 'fix', 'improve', 'clean up', 'refactor',
  'optimize', 'optimise', 'update', 'redesign', 'set up', 'setup', 'plan', 'draft', 'help',
  'design', 'deploy', 'finish', 'do', 'review', 'analyze', 'analyse', 'summarize',
  'summarise', 'come up with', 'prepare', 'give me', 'start', 'develop', 'automate',
]

const BROAD_NOUNS = [
  'app', 'apps', 'website', 'site', 'page', 'landing page', 'homepage', 'dashboard', 'api',
  'backend', 'frontend', 'tool', 'feature', 'features', 'plan', 'strategy', 'post', 'blog post',
  'email', 'emails', 'newsletter', 'deck', 'pitch deck', 'report', 'policy', 'proposal',
  'budget', 'survey', 'presentation', 'speech', 'ad', 'name', 'flow', 'game', 'mvp', 'crm',
  'script', 'tests', 'docs', 'documentation', 'code', 'codebase', 'design', 'ux', 'ui',
  'performance', 'bug', 'bugs', 'auth', 'ci', 'analytics', 'caching', 'cache', 'database',
  'notifications', 'styling', 'styles', 'extension', 'project', 'market', 'business',
  'competitors', 'calendar', 'content', 'roadmap', 'case study', 'one pager', 'faq',
  'contract', 'description', 'descriptions', 'copy', 'meeting', 'hiring', 'spreadsheet',
  'week', 'offsite', 'launch', 'payments', 'workflow', 'doc', 'video', 'ideas', 'user stories',
  'onboarding', 'job description', 'press release', 'cold email', 'retention', 'settings page',
]

const FILLERS = /\b(stuff|something|things|some stuff|whatever|anything)\b/i

const QUALITY =
  /\b(better|nicer|cleaner|faster|easier|stronger|simpler|modern|professional|secure|scalable|improve|optimi[sz]e|polish(ed)?|pop|cool|awesome|good|great|more \w+)\b/i

// "fix this", "make it better", "the thing we talked about": a referent the
// model can't see at the start of a session.
const DEIXIS = /\b(it|this|that)\b/i
const DEIXIS_OK =
  /\b(this|that)\s+(repo|repository|codebase|project|file|folder|page|function|component|error|test|branch|pr|diff|commit|bug|message|screen|doc|document|email|code)\b/i
const DEIXIS_PHRASE = /\b(the thing|what) we (talked|spoke|discussed|chatted)( about)?\b|\bas discussed\b|\blike before\b/i

const QUESTION_START =
  /^(what|whats|what's|how|why|when|where|who|which|is|are|does|do|did|should|would|will|was|were|has|have|explain)\b/i

// Words that pin a prompt down.
const CONSTRAINTS =
  /\b(so that|because|without|instead of|using|must|only|exactly|under|at most|at least|before|by (monday|tuesday|wednesday|thursday|friday|saturday|sunday|tomorrow|tonight|next)|per|every|each|same|keep)\b/gi

const NUMBER = /\d/
const QUOTED = /["“'‘][^"”'’]{3,}["”'’]/
const IDENTIFIER = /\b[a-z]+[A-Z]\w*\b|\b\w+_\w+\b|(^|\s)--?[a-z][\w-]*/

// Words a sentence may capitalize that say nothing specific.
const CAPS_STOP = new Set(['I', "I'm", "I'd", "I'll", "I've", 'Please', 'Can', 'Could', 'Hey', 'Hi', 'OK', 'Ok', 'So', 'We', 'My', 'Our'])

function words(text: string): string[] {
  return text.split(/\s+/).filter(w => w !== '')
}

function properNouns(text: string): number {
  let count = 0
  for (const sentence of text.split(/[.!?:\n]+/)) {
    const ws = words(sentence).map(w => w.replace(/^[^\w]+|[^\w']+$/g, ''))
    for (let i = 1; i < ws.length; i++) {
      const w = ws[i]
      if (w === undefined || w === '' || CAPS_STOP.has(w)) continue
      // All-caps acronyms (CI, API, MVP, UX, US) say little on their own.
      if (/^[A-Z]{1,4}s?$/.test(w)) continue
      if (/^[A-Z][a-zA-Z']+$/.test(w)) count++
    }
  }
  return count
}

function hasPhrase(lower: string, phrases: readonly string[]): string | null {
  for (const p of phrases) {
    if (new RegExp(`(^|[^\\w])${p.replace(/ /g, '\\s+')}([^\\w]|$)`).test(lower)) return p
  }
  return null
}

function clauseStartsWithVerb(lower: string): string | null {
  for (const clause of lower.split(/[.,;!?]+/)) {
    const c = clause.trim().replace(OPENER, '').trim()
    for (const v of BROAD_VERBS) {
      if (c === v || c.startsWith(`${v} `)) return v
    }
  }
  return null
}

export function score(input: ScreenInput): { score: number; gap: Gap; signals: string[] } {
  const text = input.text.trim()
  const lower = text.toLowerCase()
  const n = words(text).length
  const signals: string[] = []
  let s = 0
  const add = (points: number, why: string) => {
    s += points
    signals.push(`${why} ${points > 0 ? '+' : ''}${points}`)
  }

  // Vague signals
  if (n <= 3) add(3, 'very short')
  else if (n <= 6) add(2, 'short')
  else if (n <= 10) add(1, 'brief')

  const verb = clauseStartsWithVerb(lower)
  if (verb) add(1, `broad verb "${verb}"`)

  const noun = hasPhrase(lower, BROAD_NOUNS)
  if (noun) add(1, `broad noun "${noun}"`)

  if (FILLERS.test(lower)) add(1.5, 'filler word')

  const quality = lower.match(QUALITY)
  if (quality) add(1.5, `quality word "${quality[0]}"`)

  let deixis = false
  if (!input.midTask) {
    if (DEIXIS_PHRASE.test(lower)) {
      deixis = true
      add(2, 'refers to an earlier talk')
    } else if (n <= 8 && DEIXIS.test(lower) && !DEIXIS_OK.test(lower)) {
      deixis = true
      add(2, 'unclear "it" or "this"')
    }
  }

  // Specific signals
  if (QUESTION_START.test(lower) && !deixis) add(-3, 'a question')
  if (NUMBER.test(text)) add(-2, 'has a number')
  if (QUOTED.test(text)) add(-2, 'has a quote')
  if (IDENTIFIER.test(text)) add(-2, 'has an identifier')
  const caps = properNouns(text)
  if (caps > 0) add(-Math.min(4, caps * 1.5), `${caps} proper noun(s)`)
  const constraints = (lower.match(CONSTRAINTS) ?? []).length
  if (constraints > 0) add(-Math.min(2, constraints * 0.75), 'constraint words')
  if (n > 15) add(-Math.round(((n - 15) / 5) * 10) / 10, 'long')

  let gap: Gap = 'done'
  if (deixis) gap = 'scope'
  else if (verb === 'fix' || noun === 'bug' || noun === 'bugs') gap = 'problem'
  else if (quality) gap = 'done'
  else if (noun) gap = 'goal'

  return { score: Math.round(s * 10) / 10, gap, signals }
}

export function screen(input: ScreenInput): ScreenResult {
  const never = neverInterrupt(input)
  if (never) return { verdict: 'pass', reason: never, score: 0, gap: 'done' }
  const r = score(input)
  const verdict: Verdict = r.score >= VAGUE_AT ? 'vague' : r.score >= UNSURE_AT ? 'unsure' : 'pass'
  return { verdict, reason: r.signals.join(', '), score: r.score, gap: r.gap }
}

// ---------- Canned questions (quiet mode, no model) ----------

export type Question = {
  question: string
  answers: string[]
}

export function cannedQuestion(input: ScreenInput, gap: Gap): Question {
  const lower = input.text.trim().toLowerCase()
  const noun = hasPhrase(lower, BROAD_NOUNS)
  const quality = lower.match(QUALITY)
  switch (gap) {
    case 'scope':
      return {
        question: 'What should I work on?',
        answers: ['What I have open', 'The whole project', 'Something I will paste next'],
      }
    case 'problem':
      return {
        question: "What's going wrong?",
        answers: ['An error message', 'Something looks wrong', 'Something is slow'],
      }
    case 'goal':
      return {
        question: `Who is the ${noun ?? 'result'} for?`,
        answers: ['Just me', 'My team', 'Customers', 'The public'],
      }
    case 'audience':
      return {
        question: 'Who is this for?',
        answers: ['Just me', 'My team', 'Customers', 'The public'],
      }
    case 'done':
    default:
      if (quality) {
        return {
          question: `What would "${quality[0]}" look like?`,
          answers: ['Faster', 'Easier to use', 'Looks more polished', 'More signups or sales'],
        }
      }
      return {
        question: 'What should I hand back?',
        answers: ['A first draft to react to', 'Something ready to use', 'A plan, not the work'],
      }
  }
}

// The one line an answer adds to the end of the prompt.
export function answerLine(question: string, answer: string): string {
  return `${question} ${answer}`
}
