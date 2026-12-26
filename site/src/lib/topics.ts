// Topic hubs on /topics/<slug>. Every article belongs to one. A hub with no articles yet
// is built but kept out of the sitemap and search indexes, so it never ships thin.

export const TOPICS = [
  {
    slug: 'briefing-agents',
    name: 'Briefing agents',
    description: 'How to brief an AI agent before it starts: kickoffs, clarifying questions, definitions of done and task briefs.',
  },
  {
    slug: 'prompting',
    name: 'Better prompts',
    description: 'How to turn a vague prompt into one an agent can act on, and how to catch the vague ones before you send them.',
  },
  {
    slug: 'context-engineering',
    name: 'Context engineering',
    description: 'What an agent should know before it acts, what to leave out, and how to keep a long session on track.',
  },
  {
    slug: 'context-files',
    name: 'Context files',
    description: 'AGENTS.md, CLAUDE.md, PROJECT.md and the other files agents read first. What goes in, what stays out, and how to keep them current.',
  },
  {
    slug: 'agent-skills',
    name: 'Agent skills',
    description: 'What agent skills are, how to write a SKILL.md agents follow, and how skills compare with plugins, hooks, commands and MCP.',
  },
  {
    slug: 'why-agents-go-wrong',
    name: 'Why agents go wrong',
    description: 'The common ways agents build the wrong thing, from vague requests to conflicting docs, and how to prevent each one.',
  },
  {
    slug: 'beyond-code',
    name: 'Agents beyond code',
    description: 'Using agents for product, marketing and personal work, written for people who do not write code.',
  },
  {
    slug: 'install',
    name: 'Install guides',
    description: 'How to install agent skills and plugins in Claude Code, Claude Desktop, ChatGPT, Codex, Cursor and every other agent Pepper Me supports.',
  },
] as const

export type TopicSlug = (typeof TOPICS)[number]['slug']
export type Topic = (typeof TOPICS)[number]

export function getTopic(slug: string): Topic | undefined {
  return TOPICS.find((t) => t.slug === slug)
}
