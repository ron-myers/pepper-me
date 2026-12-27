// Articles on /articles. Each entry loads its body from src/content/articles/<slug>.mdx.
// Articles aren't about the open-source project, so PRODUCT.md's copy rules don't apply.
// Their claim rule: opinion can stand without a source. Stats and outside facts need a
// dated, linked source. Pepper Me facts trace to the repo. Nothing invented.

import type { ComponentType } from 'react'
import { type TopicSlug, TOPICS } from '@/lib/topics'

export type FaqItem = { q: string; a: string }

// One entry in a roundup. It becomes an ItemList entry in the structured data.
export type ListEntry = { name: string; url: string; description: string }

// The format of a piece. It sets the label on cards. Glossary entries also get DefinedTerm structured data.
export type ArticleKind = 'guide' | 'install' | 'comparison' | 'glossary' | 'template'

export const KIND_LABEL: Record<ArticleKind, string> = {
  guide: 'Guide',
  install: 'Install guide',
  comparison: 'Comparison',
  glossary: 'Definition',
  template: 'Template',
}

export type Article = {
  slug: string
  title: string
  description: string
  // The hub on /topics/<topic> this piece belongs to.
  topic: TopicSlug
  kind: ArticleKind
  // The search query the piece answers. Used in keywords and, for glossary entries, as the term.
  query: string
  // Glossary entries: the term itself, such as 'agent skills'. Defaults to query.
  term?: string
  // ISO dates, YYYY-MM-DD.
  date: string
  updated?: string
  // Mirror the article's FAQ section word for word. It becomes FAQPage structured data.
  faq?: FaqItem[]
  // For roundups: the entries in the order the piece lists them. It becomes ItemList structured data.
  items?: ListEntry[]
  // Which skill page the article's end links to. Defaults to pepper-me.
  skill?: 'pepper-me' | 'pepper-me-init'
  // Static import path, e.g. () => import('@/content/articles/my-slug.mdx').
  body: () => Promise<{ default: ComponentType }>
}

export const AUTHOR = {
  name: 'Ron Myers',
  org: 'Optionality.vc',
  url: 'https://optionality.vc',
} as const

const ARTICLES: Article[] = [
  {
    slug: 'make-ai-agent-ask-questions-before-coding',
    title: 'How to make Claude ask clarifying questions before it codes',
    description:
      'Three ways to make Claude ask clarifying questions before it codes: a line in your prompt, a CLAUDE.md rule, or a skill that runs the interview for you.',
    topic: 'briefing-agents',
    kind: 'guide',
    query: 'how to make claude ask clarifying questions',
    date: '2026-12-27',
    faq: [
      {
        q: 'Does this work in Cursor or Codex?',
        a: 'Yes. The prompt line works in any agent. Codex and Cursor read AGENTS.md, so the rule works there too. Pepper Me installs in both with `npx skills add ron-myers/pepper-me`.',
      },
      {
        q: 'What if I just want it to start?',
        a: 'Say `go`. It stops asking and writes the brief from what it has, listing the gaps as assumptions. For short tasks, `pepper me mild` asks one round only.',
      },
      {
        q: 'Can Claude ask automatically when I forget?',
        a: 'In Claude Code, yes. The Pepper Me prompt check asks one question when you press Enter on a vague prompt. It comes with the Claude Code plugin, not with skills.sh.',
      },
    ],
    body: () => import('@/content/articles/make-ai-agent-ask-questions-before-coding.mdx'),
  },
  {
    slug: 'how-to-brief-an-ai-coding-agent',
    title: 'How to brief an AI coding agent: the kickoff it never got',
    description:
      "Brief an AI coding agent the way you'd kick off a new teammate: let it read the repo, reflect back your goal, ask about the risky gaps, then approve a brief.",
    topic: 'briefing-agents',
    kind: 'guide',
    query: 'how to brief an ai coding agent',
    date: '2026-12-27',
    faq: [
      {
        q: 'What is an agent kickoff?',
        a: 'An agent kickoff is a short interview the agent runs before it starts a task. It reads the context it already has, reflects back what it thinks you want, asks only about high-risk gaps, checks your answers against your repo, and writes a brief you approve before work begins.',
      },
      {
        q: 'How is this different from plan mode?',
        a: 'Plan mode designs the solution. A kickoff captures the intent the plan should be built on. Run the kickoff first, then plan.',
      },
      {
        q: "Isn't this more work for me?",
        a: 'At the lightest setting, `pepper me mild`, it\'s one round of questions, and most answers are one tap. Fixing a wrong guess after the work is done usually costs more.',
      },
    ],
    body: () => import('@/content/articles/how-to-brief-an-ai-coding-agent.mdx'),
  },
  {
    slug: 'prompt-check-claude-code',
    title: 'How to improve prompts before sending them in Claude Code',
    description:
      'Catch a vague prompt when you press Enter in Claude Code: one question, 2 to 4 answers, your pick added as one line. How the Pepper Me prompt check decides.',
    topic: 'prompting',
    kind: 'guide',
    query: 'improve prompts before sending claude code',
    date: '2026-12-27',
    faq: [
      {
        q: 'Does the prompt check rewrite my prompt?',
        a: 'No. Your words are sent as you typed them. Picking an answer adds one line to the end, made of the question and your answer.',
      },
      {
        q: 'Does it slow down every prompt?',
        a: 'No. Local rules clear most prompts with no delay and no model call. The rest wait up to 2 seconds for Haiku, and a slow or failed call lets the prompt through.',
      },
      {
        q: 'Does it work in Cursor, Codex or Claude Desktop?',
        a: 'No. The prompt check is a Claude Code mod that comes with the Claude Code plugin. In other agents, type `pepper me` before a task to get the full kickoff.',
      },
    ],
    body: () => import('@/content/articles/prompt-check-claude-code.mdx'),
  },
  {
    slug: 'how-to-write-a-task-prompt-for-a-coding-agent',
    title: 'How to write a prompt for a coding agent: five layers',
    description:
      'How to write a prompt for a coding agent: five layers in order, intent first, with a before and after example and a template you can paste into any agent.',
    topic: 'prompting',
    kind: 'guide',
    query: 'how to write a prompt for a coding agent',
    date: '2026-12-27',
    faq: [
      {
        q: 'Should I write the prompt or let the agent interview me?',
        a: "For a small task you understand well, write it. For anything where you haven't decided what done looks like, let the agent interview you. It asks about the gaps you didn't notice.",
      },
      {
        q: 'Do the same layers work for Codex, Cursor and Gemini CLI?',
        a: 'Yes. The layers describe what you want, so they carry over to any agent that reads your prompt, including Codex, Cursor and Gemini CLI.',
      },
      {
        q: "What if I don't know the constraints yet?",
        a: 'Say so in the prompt. "I don\'t know if we can add a library, ask me first" is a constraint too. It tells the agent to stop and check instead of guessing.',
      },
    ],
    body: () => import('@/content/articles/how-to-write-a-task-prompt-for-a-coding-agent.mdx'),
  },
  {
    slug: 'cost-of-a-vague-request',
    title: 'AI agent did the wrong thing? What a vague request costs',
    description:
      'Your AI agent did the wrong thing because a vague request got a confident answer to the wrong question. What each round trip costs, and the four-line fix.',
    topic: 'why-agents-go-wrong',
    kind: 'guide',
    query: 'ai agent did the wrong thing',
    date: '2026-12-27',
    faq: [
      {
        q: 'Why does my AI agent build the wrong thing?',
        a: 'Usually because the request left gaps, and the agent filled each one with a confident guess. Some guesses are wrong, and they look the same as the right ones. Stating the goal, the audience and what done looks like closes the biggest gaps.',
      },
      {
        q: 'How much detail should a request to a coding agent include?',
        a: 'Enough to answer four things: the goal, the audience, what done looks like and the riskiest unknown. For a typo fix, one line covers it. For a feature, a sentence on each is usually enough.',
      },
      {
        q: "Does a kickoff help when I don't know what I want yet?",
        a: 'Not much. Build a quick prototype first and look at it. Once you can say what done looks like, a kickoff turns that into a brief.',
      },
    ],
    body: () => import('@/content/articles/cost-of-a-vague-request.mdx'),
  },
  {
    slug: 'why-ai-agent-ignores-instructions',
    title: 'Why does Claude ignore my instructions? Five causes',
    description:
      'Why Claude ignores your instructions: a long CLAUDE.md, two files that disagree, vague or stale rules, or a rule that lives only in chat. A fix for each one.',
    topic: 'why-agents-go-wrong',
    kind: 'guide',
    query: 'why does claude ignore my instructions',
    date: '2026-12-27',
    skill: 'pepper-me-init',
    faq: [
      {
        q: 'Does putting a rule in capitals help?',
        a: "It may make the rule stand out, but it won't fix a conflict, a stale rule or a file that's too long. Fix those first. If a rule truly can't be broken, enforce it with a hook instead of louder text.",
      },
      {
        q: 'Should I repeat important rules in every prompt?',
        a: "No. Put rules that hold every session in CLAUDE.md or AGENTS.md. Repeat a rule in a prompt only when it's specific to that task.",
      },
      {
        q: 'How do I check whether my files contradict each other?',
        a: 'In Claude Code, run `/doctor prompt-audit`. It checks your instruction files for conflicts and outdated rules and proposes edits. Pepper Me also checks your answers against your repo during a kickoff and quotes both sides when they disagree.',
      },
    ],
    body: () => import('@/content/articles/why-ai-agent-ignores-instructions.mdx'),
  },
  {
    slug: 'what-is-context-engineering',
    title: 'What is context engineering? A guide for coding agents',
    description:
      'What is context engineering? Deciding what an AI agent knows before it reads your request: the session, repo docs, memory and other sessions, in that order.',
    topic: 'context-engineering',
    kind: 'guide',
    query: 'what is context engineering',
    date: '2026-12-27',
    skill: 'pepper-me-init',
    faq: [
      {
        q: 'Is context engineering only for developers?',
        a: 'No. Anyone who works with an agent across more than one session does it, whether they call it that or not. A saved style guide for a writing assistant is context engineering too.',
      },
      {
        q: 'Does a bigger context window remove the need for context engineering?',
        a: 'No. A bigger window lets you load more, but the model still has a limited attention budget. The goal stays the same: the smallest set of information that gets the result you want.',
      },
      {
        q: 'Where should I start if I have no context files yet?',
        a: 'Write one short project file and point your agent at it from CLAUDE.md or AGENTS.md. `pepper me init` writes that file for you by reading your repo and asking only about the gaps.',
      },
    ],
    body: () => import('@/content/articles/what-is-context-engineering.mdx'),
  },
  {
    slug: 'give-claude-code-more-context',
    title: 'How to give Claude Code context about your project',
    description:
      'How to give Claude Code context about your project: what it reads each session, where CLAUDE.md, AGENTS.md and a project file fit, and how to keep them current.',
    topic: 'context-engineering',
    kind: 'guide',
    query: 'how to give claude code context about my project',
    date: '2026-12-27',
    skill: 'pepper-me-init',
    faq: [
      {
        q: 'Does Claude Code read AGENTS.md?',
        a: 'Yes, when your repo has no CLAUDE.md. If you have both, Claude reads CLAUDE.md only, so import AGENTS.md from it with `@AGENTS.md`. Reading AGENTS.md directly needs Claude Code v2.1.277 or later.',
      },
      {
        q: 'How long should CLAUDE.md be?',
        a: 'Under 200 lines, per the Claude Code docs. Longer files use more context and reduce adherence. Move detail into a linked project file or into `.claude/rules/`.',
      },
      {
        q: 'Will Claude Code remember what I told it in a past session?',
        a: 'Only what made it into a file. Each session starts with a fresh context window. Auto memory saves some notes from your corrections, and CLAUDE.md holds what you write there. Write the decisions that matter into your project file.',
      },
    ],
    body: () => import('@/content/articles/give-claude-code-more-context.mdx'),
  },
  {
    slug: 'agent-is-a-new-hire-every-session',
    title: 'Why does Claude forget between sessions? Give it a first day',
    description:
      'Why does Claude forget between sessions? Each one starts with a fresh context window. Write the first-day conversation into one file and keep it current.',
    topic: 'context-files',
    kind: 'guide',
    query: 'why does claude forget between sessions',
    date: '2026-12-27',
    skill: 'pepper-me-init',
    faq: [
      {
        q: 'Why does my AI coding agent forget my project between sessions?',
        a: "Each session starts with no memory of earlier ones, unless context is loaded from a file such as CLAUDE.md or AGENTS.md, or from a memory feature. Writing the project's purpose, commands, rules and open questions into a context file gives every session the same starting point.",
      },
      {
        q: 'What should a project context file for an agent include?',
        a: "Why the project exists, who it's for, the commands, the conventions, what never to do, how work gets checked and what's still unresolved. Keep it to what holds for every task.",
      },
      {
        q: 'How often should I update CLAUDE.md or AGENTS.md?',
        a: 'Whenever a decision changes: a new command, a new branch rule, a new audience. Re-running `pepper me init` asks only about what changed, so a check after each big change stays short.',
      },
    ],
    body: () => import('@/content/articles/agent-is-a-new-hire-every-session.mdx'),
  },
  {
    slug: 'agents-md-guide',
    title: 'AGENTS.md: what it is, who reads it and what to put in it',
    description:
      'AGENTS.md explained: what the format is, which of 15 coding agents read it and in what order, where it lives, and what to put in it or leave out.',
    topic: 'context-files',
    kind: 'guide',
    query: 'AGENTS.md',
    date: '2026-12-27',
    skill: 'pepper-me-init',
    faq: [
      {
        q: 'Do I need both AGENTS.md and CLAUDE.md?',
        a: 'Only if you use Claude Code alongside other agents and already have a CLAUDE.md. Claude Code skips AGENTS.md when a CLAUDE.md exists, so add `@AGENTS.md` to your CLAUDE.md to load both.',
      },
      {
        q: 'Can AGENTS.md just point to another file?',
        a: 'Yes. A short pointer to a project file keeps one source of truth for every agent. That\'s how `pepper me init` links `PROJECT.md`.',
      },
      {
        q: 'Who maintains the AGENTS.md format?',
        a: 'Per agents.md, it came out of work across OpenAI Codex, Amp, Jules from Google, Cursor and Factory, and is now stewarded by the Agentic AI Foundation under the Linux Foundation.',
      },
    ],
    body: () => import('@/content/articles/agents-md-guide.mdx'),
  },
  {
    slug: 'claude-md-best-practices',
    title: 'CLAUDE.md best practices: 10 rules from a real file',
    description:
      'CLAUDE.md best practices: write only what Claude cannot see, stay under 200 lines, one rule per bullet, exact commands, open items and dated decisions.',
    topic: 'context-files',
    kind: 'guide',
    query: 'claude.md best practices',
    date: '2026-12-27',
    skill: 'pepper-me-init',
    faq: [
      {
        q: 'Should CLAUDE.md be checked into git?',
        a: 'Yes, for the project file. The Claude Code docs describe `./CLAUDE.md` as team-shared through source control. Personal preferences go in `CLAUDE.local.md`, which you add to `.gitignore`.',
      },
      {
        q: 'Can CLAUDE.md point to another file?',
        a: 'Yes. Use an `@path` import to load the file into every session, or a pointer sentence to tell Claude where to read. `pepper me init` uses a pointer to `PROJECT.md`.',
      },
      {
        q: 'How often should I update CLAUDE.md?',
        a: 'Whenever a decision changes: a new command, a new rule, a new open question. Run `/doctor prompt-audit` or re-run `pepper me init` after any big change.',
      },
    ],
    body: () => import('@/content/articles/claude-md-best-practices.mdx'),
  },
  {
    slug: 'questions-or-assumptions',
    title: 'When should AI ask questions vs make assumptions?',
    description:
      "AI should ask when a wrong guess is costly and unclear. Score each unknown by the cost of a wrong guess times how unsure you are. Assume the rest, in writing.",
    topic: 'briefing-agents',
    kind: 'guide',
    query: 'when should ai ask questions vs make assumptions',
    date: '2026-12-27',
    faq: [
      {
        q: "How do you decide whether an agent should ask a question or make an assumption?",
        a: "Score the unknown by the cost of a wrong guess times how unsure the agent is. Ask about the high scorers. Turn the low scorers into written assumptions you can veto before work starts.",
      },
      {
        q: "Should my AI agent ask more questions or fewer?",
        a: "Fewer, better ones. Rank the unknowns and ask only the top few. Everything else becomes an assumption in the brief, so nothing is hidden and you spend your attention where a wrong guess costs the most.",
      },
      {
        q: "When is it fine to tell the agent \"you decide\"?",
        a: "When a wrong call is cheap to undo, such as something you could change in one edit. Ask the agent to log what it picked with a one-line reason, so you can veto it later.",
      },
    ],
    body: () => import('@/content/articles/questions-or-assumptions.mdx'),
  },
  {
    slug: 'how-to-write-a-skill-md',
    title: 'How to write a SKILL.md agents actually follow',
    description:
      "How to write a SKILL.md agents follow: triggers in the description, one behavior per bullet, a default for every option and a red-flags table for shortcuts.",
    topic: 'agent-skills',
    kind: 'guide',
    query: 'how to write a SKILL.md',
    date: '2026-12-27',
    faq: [
      {
        q: "Should a SKILL.md description summarize the workflow?",
        a: "No. Put the triggers in it and keep the steps in the body. In release 0.2.1 we cut our descriptions to triggers only, so agents read the skill body instead of acting on a summary.",
      },
      {
        q: "How long should a SKILL.md be?",
        a: "The Agent Skills spec recommends under 500 lines and about 5,000 tokens for the body. Move reference material into separate files the skill reads when it needs them.",
      },
      {
        q: "Can a skill have settings?",
        a: "Yes. Give every option a default and list the defaults in the skill, so it behaves the same way until someone changes a setting on purpose.",
      },
    ],
    body: () => import('@/content/articles/how-to-write-a-skill-md.mdx'),
  },
  {
    slug: 'interview-me-first-prompt',
    title: "How to ask AI to interview you before starting",
    description:
      "Ask AI to interview you before starting with one line, then add the rules that make it work: small rounds, best guess first, a stop point and a brief.",
    topic: 'prompting',
    kind: 'guide',
    query: 'ask ai to interview me before starting',
    date: '2026-12-27',
    faq: [
      {
        q: "What do I type to make ChatGPT or Claude interview me?",
        a: "End your request with \"Before you start, interview me.\" Add rules for how many questions per round, when to stop and what to write at the end. The full prompt above works in both.",
      },
      {
        q: "How many questions should the AI ask?",
        a: "As few as it takes to settle the goal, who it's for and what done looks like. Ask in rounds of up to 3, best guess first, and turn small gaps into stated assumptions instead of questions.",
      },
      {
        q: "What is reverse prompting?",
        a: "It's asking the AI to question you before it does the task, instead of writing a complete prompt yourself. The \"interview me first\" prompt is one form of it.",
      },
    ],
    body: () => import('@/content/articles/interview-me-first-prompt.mdx'),
  },
  {
    slug: 'install-skills-claude-code',
    title: "How to install skills in Claude Code",
    description:
      "How to install skills in Claude Code three ways: npx skills add, a plugin, or a manual copy into ~/.claude/skills. Then check it loaded and fix a missing skill.",
    topic: 'install',
    kind: 'install',
    query: 'how to install skills in claude code',
    date: '2026-12-27',
    faq: [
      {
        q: "Where are Claude Code skills stored?",
        a: "Personal skills live in `~/.claude/skills/<skill-name>/SKILL.md` and load in every project. Project skills live in `.claude/skills/<skill-name>/SKILL.md` inside the repo. Plugin skills live inside the plugin's own `skills/` folder.",
      },
      {
        q: "Do I need to restart Claude Code after installing a skill?",
        a: "Usually not. Claude Code watches the skills folders and picks up changes in the open session. If a new skill doesn't appear, run `/reload-skills`. For a plugin, run `/reload-plugins` or start a new session.",
      },
      {
        q: "Should I use npx skills add or the plugin?",
        a: "Use `npx skills add` for one command that works across agents. Use the plugin when it carries more than skills. For Pepper Me, only the plugin includes the prompt check.",
      },
    ],
    body: () => import('@/content/articles/install-skills-claude-code.mdx'),
  },
  {
    slug: 'install-claude-code-plugins',
    title: "How to install Claude Code plugins from a marketplace",
    description:
      "How to install Claude Code plugins: add the marketplace, run /plugin install, pick a scope, then check, update, disable or remove the plugin when you need to.",
    topic: 'install',
    kind: 'install',
    query: 'how to install claude code plugins',
    date: '2026-12-27',
    faq: [
      {
        q: "How do I add a plugin marketplace in Claude Code?",
        a: "In a session, run `/plugin marketplace add` with the marketplace's source, such as a GitHub `owner/repo`. From your shell, run `claude plugin marketplace add` with the same source. You add each marketplace once.",
      },
      {
        q: "Do Claude Code plugins update automatically?",
        a: "Only if auto-update is on for their marketplace. It's on by default for Anthropic's official marketplaces and off for most third-party ones. Turn it on in the Marketplaces tab of `/plugin`, or run `claude plugin update <plugin>@<marketplace>`.",
      },
      {
        q: "How do I uninstall a Claude Code plugin?",
        a: "Run `/plugin uninstall` in a session, or `claude plugin uninstall <plugin>@<marketplace>` in your shell. To keep it installed but off, disable it instead.",
      },
    ],
    body: () => import('@/content/articles/install-claude-code-plugins.mdx'),
  },
  {
    slug: 'add-skills-to-claude-desktop',
    title: "How to add skills to Claude Desktop",
    description:
      "How to add skills to Claude Desktop: turn on code execution, zip the skill folder the right way, upload it from Plugins, then check it runs or fix the upload.",
    topic: 'install',
    kind: 'install',
    query: 'how to add skills to claude desktop',
    date: '2026-12-27',
    faq: [
      {
        q: "Can I add custom skills to Claude Desktop?",
        a: "Yes. Turn on code execution, zip the skill folder, and upload the ZIP from **Plugins > Add > Upload plugin**. In older layouts, use **Customize > Skills** instead. Skills are on the Free, Pro, Max, Ultra, Team and Enterprise plans.",
      },
      {
        q: "How do I zip a skill for Claude?",
        a: "Zip the skill folder itself, so the folder sits at the root of the ZIP and its files sit inside it. The folder name must match the skill's name.",
      },
      {
        q: "Do skills I upload in Claude Desktop work on claude.ai?",
        a: "Yes. Anthropic gives one set of upload steps for both, and uploaded skills sit in your account's skills list, which Cowork uses too. The Code tab reads skill folders from your disk instead.",
      },
    ],
    body: () => import('@/content/articles/add-skills-to-claude-desktop.mdx'),
  },
  {
    slug: 'claude-desktop-code-tab-skills',
    title: "Claude Code desktop app: plugins and skills in the Code tab",
    description:
      "Use Claude Code plugins and skills in the Claude Desktop Code tab: install from the + menu, add skill folders, run them, and see what differs from the terminal.",
    topic: 'install',
    kind: 'install',
    query: 'claude code desktop app plugins',
    date: '2026-12-27',
    faq: [
      {
        q: "Do Claude Code plugins work in the desktop app?",
        a: "Yes, in the Code tab. Click **+** next to the prompt box and open the plugin browser. Plugins installed at user scope in the terminal also show up there, because local sessions share the same settings files. They don't load in WSL sessions.",
      },
      {
        q: "Where does the Claude Desktop Code tab look for skills?",
        a: "Local sessions load personal skills from `~/.claude/skills/` and project skills from `.claude/skills/` in your repo, plus the skills enabled for your Claude account. SSH sessions read `~/.claude/skills/` on the remote machine.",
      },
      {
        q: "Is the Code tab the same as Claude Code in the terminal?",
        a: "It runs the same agent and reads the same settings in local sessions. The controls differ: plugins use a manager in the **+** menu instead of `/plugin`, and scripting with `claude -p` isn't available.",
      },
    ],
    body: () => import('@/content/articles/claude-desktop-code-tab-skills.mdx'),
  },
  {
    slug: 'add-skills-to-chatgpt',
    title: "How to add skills to ChatGPT",
    description:
      "How to add skills to ChatGPT: upload from Plugins > Skills, wait for the scan, then use the skill with @. Covers plan limits, admin settings and Codex.",
    topic: 'install',
    kind: 'install',
    query: 'how to add skills to chatgpt',
    date: '2026-12-27',
    faq: [
      {
        q: "Can I add custom skills to ChatGPT?",
        a: "Yes, on eligible ChatGPT Business, Enterprise, Healthcare and Edu plans. Go to **Plugins**, open the **Skills** tab, select **Add**, then **Upload from your computer**. ChatGPT scans the skill before it becomes available.",
      },
      {
        q: "Does ChatGPT Plus have skills?",
        a: "OpenAI's help page lists skills for Business, Enterprise, Healthcare and Edu users and doesn't mention Plus or Free. Codex in the ChatGPT desktop app reads skill folders from your disk, and OpenAI's Codex skills docs don't tie that to a plan.",
      },
      {
        q: "How do I use a skill in ChatGPT?",
        a: "Type `@` in a chat and pick the skill, or describe a task that matches the skill's description and ChatGPT can choose it on its own.",
      },
    ],
    body: () => import('@/content/articles/add-skills-to-chatgpt.mdx'),
  },
  {
    slug: 'install-skills-codex-cli',
    title: "How to install skills in Codex CLI",
    description:
      "How to install skills in Codex: run npx skills add or copy a SKILL.md folder into ~/.agents/skills/, then check with /skills. Covers repo paths and fixes.",
    topic: 'install',
    kind: 'install',
    query: 'how to install skills in codex',
    date: '2026-12-27',
    faq: [
      {
        q: "Where are Codex skills stored?",
        a: "User skills live in `~/.agents/skills/<skill-name>/SKILL.md` and load in every project. Repo skills live in `.agents/skills/` folders, from where you start Codex up to the repo root. Admin skills live in `/etc/codex/skills/`, and system skills come bundled with Codex.",
      },
      {
        q: "Can I use Claude Code skills in Codex?",
        a: "Yes, when the skill is a folder with a `SKILL.md` that has a `name` and a `description`, which is what Codex requires. Copy the folder into `~/.agents/skills/`. Parts that call Claude Code tools may need a fallback, which is why Pepper Me ships a `codex-tools.md` note.",
      },
      {
        q: "Do I need to restart Codex after installing a skill?",
        a: "Usually not. OpenAI's docs say Codex detects skill changes automatically. If a new skill doesn't appear, restart Codex. Changes to `~/.codex/config.toml` do need a restart.",
      },
    ],
    body: () => import('@/content/articles/install-skills-codex-cli.mdx'),
  },
  {
    slug: 'skills-codex-desktop-app',
    title: "Codex app skills: how to add and use them",
    description:
      "Codex app skills load from ~/.agents/skills/ or a repo's .agents/skills/. Add one, open Codex in the ChatGPT desktop app, and check the Skills sidebar.",
    topic: 'install',
    kind: 'install',
    query: 'codex app skills',
    date: '2026-12-27',
    faq: [
      {
        q: "Does the Codex app share skills with the Codex CLI?",
        a: "OpenAI's docs list one set of skill folders for Codex, including `~/.agents/skills/`, and say standalone skills are available in the ChatGPT desktop app, the Codex CLI and the IDE extension. They don't list separate folders for the app.",
      },
      {
        q: "Where is the Codex desktop app now?",
        a: "It's part of the ChatGPT desktop app. OpenAI's old Codex app docs page redirects to the ChatGPT desktop app page, which says to choose **Codex** in the sidebar for coding tasks.",
      },
      {
        q: "How do I use a skill in the Codex app?",
        a: "Type the words that start it, such as `pepper me`, or mention it with `$`. OpenAI's docs say Codex supports `$` mentions for skills and ChatGPT chat uses `@`. Open **Skills** in the sidebar to see what's installed.",
      },
    ],
    body: () => import('@/content/articles/skills-codex-desktop-app.mdx'),
  },
  {
    slug: 'install-skills-cursor',
    title: "How to install skills in Cursor",
    description:
      "How to install skills in Cursor: run npx skills add or copy a SKILL.md folder into ~/.agents/skills/, restart, and check Customize > Skills. Covers rules too.",
    topic: 'install',
    kind: 'install',
    query: 'how to install skills in cursor',
    date: '2026-12-27',
    faq: [
      {
        q: "Where are Cursor skills stored?",
        a: "User skills live in `~/.agents/skills/` or `~/.cursor/skills/` and load in every project. Project skills live in `.agents/skills/` or `.cursor/skills/`. Cursor also reads `.claude/skills/` and `.codex/skills/`, in the project and in your home folder.",
      },
      {
        q: "Can I use Claude Code skills in Cursor?",
        a: "Yes. The docs list `.claude/skills/` and `~/.claude/skills/` as compatibility folders, so skills you installed for Claude Code show up in Cursor. Parts that call Claude Code tools may need a fallback, which is why Pepper Me ships a `cursor-tools.md` note.",
      },
      {
        q: "Do I need to restart Cursor after adding a skill?",
        a: "Yes, to be safe. The docs say Cursor discovers skills when it starts. Restart the app, then check **Customize > Skills**.",
      },
    ],
    body: () => import('@/content/articles/install-skills-cursor.mdx'),
  },
  {
    slug: 'agent-skills-vscode-copilot',
    title: "Agent skills in VS Code with GitHub Copilot",
    description:
      "VS Code Copilot agent skills: where SKILL.md folders go for each harness, how to install a skill plugin, run it with /, and how skills differ from instructions.",
    topic: 'install',
    kind: 'install',
    query: "vs code copilot agent skills",
    date: '2026-12-27',
    faq: [
      {
        q: "Where do I put agent skills for GitHub Copilot in VS Code?",
        a: "For the Copilot harness, put each skill folder in `.github/skills/` in your project or `~/.copilot/skills/` for every project. The Claude harness reads `.claude/skills/`, and the Codex harness reads `.agents/skills/`.",
      },
      {
        q: "Do I need to turn on a setting for agent skills in VS Code?",
        a: "VS Code's current skills docs don't mention one. Plugins need the `chat.plugins.enabled` setting. Running a skill in a subagent with `context: fork` needs `github.copilot.chat.skillTool.enabled`.",
      },
      {
        q: "How do I run a skill in Copilot chat?",
        a: "Type `/` in the chat input and pick the skill, and add any text after it. Plugin skills show as `/plugin-name:skill-name`. The agent can also load a skill on its own when your request matches its description.",
      },
    ],
    body: () => import('@/content/articles/agent-skills-vscode-copilot.mdx'),
  },
  {
    slug: 'skills-sh-explained',
    title: "npx skills add: what skills.sh installs and where",
    description:
      "npx skills add installs agent skills from a repo into each agent's skills folder. What it changes, where files go, which agents it covers, how to remove one.",
    topic: 'install',
    kind: 'install',
    query: "npx skills add",
    date: '2026-12-27',
    faq: [
      {
        q: "Do I need Node.js for npx skills add?",
        a: "Yes. The CLI runs through `npx`, which comes with npm, and its README asks for Node.js 22.20 or later. If you can't run Node, copy a skill folder into your agent's skills folder by hand.",
      },
      {
        q: "Does npx skills add install globally?",
        a: "No, it installs to the current project by default. Pass `-g` to install for every project on your machine. The global folder is `~/.claude/skills/` for Claude Code and `~/.agents/skills/` for most other agents.",
      },
      {
        q: "How do I uninstall a skill installed with npx skills?",
        a: "Run `npx skills remove` with the skill's name, such as `npx skills remove pepper-me`. Add `-g` if you installed it globally. Run it with no name to pick from a list.",
      },
    ],
    body: () => import('@/content/articles/skills-sh-explained.mdx'),
  },
  {
    slug: 'install-agent-skills-every-agent',
    title: "How to install agent skills in every major agent",
    description:
      "How to install agent skills: the folder each agent reads, one npx skills add command for many agents, and Pepper Me's install command for 16 agents.",
    topic: 'install',
    kind: 'install',
    query: "how to install agent skills",
    date: '2026-12-27',
    faq: [
      {
        q: "Where do agent skills go?",
        a: "In the agent's skills folder. Claude Code reads `.claude/skills/` in a project and `~/.claude/skills/` for every project. Codex, Cursor, Gemini CLI, GitHub Copilot and most others read `.agents/skills/` and `~/.agents/skills/`. Each skill gets its own folder with a `SKILL.md` inside.",
      },
      {
        q: "Can one skill work in Claude Code, Codex and Cursor?",
        a: "Yes, when it's a folder with a `SKILL.md` that has a `name` and a `description`. The skills CLI's agent list says its agents follow the Agent Skills specification. Parts that call one agent's tools may need a fallback, which is why Pepper Me ships a note per agent.",
      },
      {
        q: "How do I install a skill in several agents at once?",
        a: "Run `npx skills add <owner/repo>` from your project and pick the agents when it asks. Add `-g` to install for every project on your machine.",
      },
    ],
    body: () => import('@/content/articles/install-agent-skills-every-agent.mdx'),
  },
  {
    slug: 'context-engineering-vs-prompt-engineering',
    title: "Context engineering vs prompt engineering",
    description:
      "Context engineering vs prompt engineering: a prompt is the ask, context is what the agent knows when it reads it. A side-by-side example and when each matters.",
    topic: 'context-engineering',
    kind: 'comparison',
    query: "context engineering vs prompt engineering",
    date: '2026-12-27',
    skill: 'pepper-me-init',
    faq: [
      {
        q: "Is prompt engineering dead?",
        a: "No. You still need a clear ask. What's faded is the idea that wording alone fixes an agent that lacks project context. Once the context lives in files and briefs, the prompt can be short and plain.",
      },
      {
        q: "Can a long prompt do the job of context files?",
        a: "For one task, partly. But you'd retype it every session, and it can drift from the repo. Files the agent reads every session stay put, and you fix them once when something changes.",
      },
      {
        q: "Which should I fix first if my agent keeps getting it wrong?",
        a: "Look at what it got wrong. If it misread what you asked, fix the prompt. If it guessed a project fact, such as the audience or a constraint, fix the context.",
      },
    ],
    body: () => import('@/content/articles/context-engineering-vs-prompt-engineering.mdx'),
  },
  {
    slug: 'claude-md-vs-agents-md-vs-gemini-md',
    title: "CLAUDE.md vs AGENTS.md vs GEMINI.md vs Cursor rules",
    description:
      "CLAUDE.md vs AGENTS.md: which agent reads which file, what wins when both exist, and four ways to keep one source of truth across Claude, Gemini and Cursor.",
    topic: 'context-files',
    kind: 'comparison',
    query: "claude.md vs agents.md",
    date: '2026-12-27',
    skill: 'pepper-me-init',
    faq: [
      {
        q: "Can I symlink CLAUDE.md to AGENTS.md?",
        a: "Yes. The Claude Code docs give `ln -s AGENTS.md CLAUDE.md` for when you don't need Claude-only content. Claude's Edit and Write tools won't write through the link, and on Windows the docs recommend an `@AGENTS.md` import in CLAUDE.md instead.",
      },
      {
        q: "Which file should I create first?",
        a: "AGENTS.md, if you use more than one agent, because most agents read it. Then add a CLAUDE.md that imports it with `@AGENTS.md` if you also use Claude Code and want Claude-only notes.",
      },
      {
        q: "Does CLAUDE.local.md stop Claude Code from reading AGENTS.md?",
        a: "Yes, by default. The Claude Code docs say `CLAUDE.local.md` counts as a CLAUDE.md for that check. Set **Project instructions** to `claude-md-and-agents-md` in `/config` to load both.",
      },
    ],
    body: () => import('@/content/articles/claude-md-vs-agents-md-vs-gemini-md.mdx'),
  },
  {
    slug: 'skills-vs-slash-commands-vs-subagents-vs-hooks',
    title: "Claude Code skills vs slash commands vs subagents vs hooks",
    description:
      "Claude Code skills vs slash commands, subagents and hooks: who starts each, what it costs in context, and which to pick, with examples from Pepper Me.",
    topic: 'agent-skills',
    kind: 'comparison',
    query: "claude code skills vs slash commands",
    date: '2026-12-27',
    faq: [
      {
        q: "Are slash commands and skills the same thing in Claude Code?",
        a: "Nearly. Claude Code's docs say custom commands were merged into skills. Files in `.claude/commands/` still work as the older format, and any skill can be called with `/name`. If a skill and a command share a name, the skill wins.",
      },
      {
        q: "Do subagents share my main context?",
        a: "No. Each subagent runs in its own context window with its own system prompt, and only a summary comes back to your conversation. That's why the docs suggest one when your context is getting full.",
      },
      {
        q: "Should I use a hook or a skill?",
        a: "Use a hook when the action must happen the same way every time and needs no judgment, such as a check before a tool call. Use a skill when Claude should decide how to do the work. An instruction in a skill is a request, while a hook runs every time.",
      },
    ],
    body: () => import('@/content/articles/skills-vs-slash-commands-vs-subagents-vs-hooks.mdx'),
  },
  {
    slug: 'plan-mode-vs-brief',
    title: "Claude Code plan mode vs a brief: when to use each",
    description:
      "Claude Code plan mode designs how to build a change. A brief settles what to build, for whom and when it's done. How to turn plan mode on, and why brief first.",
    topic: 'briefing-agents',
    kind: 'comparison',
    query: "claude code plan mode",
    date: '2026-12-27',
    faq: [
      {
        q: "How do I turn on plan mode in Claude Code?",
        a: "Press `Shift+Tab` to cycle permission modes until plan mode is on, or start a prompt with `/plan`. To start a session in it, run `claude --permission-mode plan`. To make it your default, set `permissions.defaultMode` to `\"plan\"` in `.claude/settings.json`.",
      },
      {
        q: "Should I write a brief or use plan mode?",
        a: "Use both, in that order, when a wrong guess would be costly. The brief settles what you're building, who it's for and what done looks like. Plan mode then works out how to build it, and you approve the plan before edits.",
      },
      {
        q: "Do I need a brief for small tasks?",
        a: "No. A typo fix or a rename doesn't need one, and plan mode alone is often more than enough. Write a brief when the task has a goal, an audience or a constraint the agent can't read from the repo.",
      },
    ],
    body: () => import('@/content/articles/plan-mode-vs-brief.mdx'),
  },
  {
    slug: 'best-claude-code-skills-planning',
    title: "Best Claude Code skills for planning and requirements",
    description:
      "The best Claude Code skills for planning, in the order they run: grill-me, Pepper Me, brainstorming, to-spec and writing-plans, with installs and pairings.",
    topic: 'agent-skills',
    kind: 'comparison',
    query: "best claude code skills",
    date: '2026-12-27',
    faq: [
      {
        q: "Is Pepper Me the same as plan mode?",
        a: "No. Plan mode designs the solution. Pepper Me captures the intent a plan should be built on, such as the goal, audience and what done looks like. Run Pepper Me first, then plan.",
      },
      {
        q: "Do grill-me and Pepper Me compete?",
        a: "They overlap, since both interview you before work starts. grill-me runs exhaustive rounds and writes no files. Pepper Me asks a few questions ranked by risk and saves a brief you approve. Use grill-me to think an idea through, and Pepper Me to hand a task to an agent.",
      },
      {
        q: "How do I install a skill in Claude Code?",
        a: "Install the plugin that carries it with `/plugin install`, or run `npx skills add owner/repo`. You can also copy a skill folder into `~/.claude/skills/`. Each entry above gives the command its repo documents.",
      },
    ],
    items: [
      { name: "grill-me", url: "https://github.com/mattpocock/skills/tree/main/skills/productivity/grill-me", description: "Interviews you in rounds about a loose idea until you can commit to it. Writes no files." },
      { name: "grill-with-docs", url: "https://github.com/mattpocock/skills/tree/main/skills/engineering/grill-with-docs", description: "The grill-me interview inside a codebase, keeping a GLOSSARY.md and ADRs." },
      { name: "pepper-me", url: "https://github.com/ron-myers/pepper-me/tree/stable/skills/pepper-me", description: "A kickoff before one task: questions ranked by risk, ending in a brief you approve." },
      { name: "brainstorming", url: "https://github.com/obra/superpowers/tree/main/skills/brainstorming", description: "Lays out approaches, writes a design doc and gets your approval before building." },
      { name: "to-spec", url: "https://github.com/mattpocock/skills/tree/main/skills/engineering/to-spec", description: "Turns the conversation so far into a spec and publishes it to your issue tracker." },
      { name: "writing-plans", url: "https://github.com/obra/superpowers/tree/main/skills/writing-plans", description: "Writes a step-by-step implementation plan from a spec, before code." },
    ],
    body: () => import('@/content/articles/best-claude-code-skills-planning.mdx'),
  },
  {
    slug: 'agent-skills-vs-mcp',
    title: "Agent skills vs MCP: what each does and when to use both",
    description:
      "Agent skills vs MCP: skills teach your agent how to do a task, MCP servers give it tools and data. What each costs in context and when to pair them.",
    topic: 'agent-skills',
    kind: 'comparison',
    query: "agent skills vs mcp",
    date: '2026-12-27',
    faq: [
      {
        q: "Can a skill use an MCP tool?",
        a: "Yes. A skill's instructions can tell the agent when and how to use a tool from a connected MCP server. Claude Code's docs list this as a pattern. The server provides the connection, and the skill teaches the agent to use it well.",
      },
      {
        q: "Do I need an MCP server to use agent skills?",
        a: "No. A skill is a folder with a `SKILL.md` file, and the agent loads it with no server running. You need MCP only when the skill's task depends on a tool or data source the agent can't reach otherwise.",
      },
      {
        q: "Is a SKILL.md the same as an MCP tool?",
        a: "No. An MCP tool is a function a server runs when the agent calls it. A `SKILL.md` holds instructions the agent reads and follows itself. A skill can tell the agent to call MCP tools, but the skill itself executes nothing.",
      },
    ],
    body: () => import('@/content/articles/agent-skills-vs-mcp.mdx'),
  },
  {
    slug: 'clarifying-questions-prompt-vs-skill',
    title: "Prompt to make AI ask clarifying questions vs a skill",
    description:
      "A prompt to make AI ask clarifying questions, and where it should live: pasted, in custom instructions, in a project or in a skill that runs every time.",
    topic: 'prompting',
    kind: 'comparison',
    query: "prompt to make ai ask clarifying questions",
    date: '2026-12-27',
    faq: [
      {
        q: "Can I put \"ask clarifying questions\" in ChatGPT custom instructions?",
        a: "Yes. Open Settings, then Personalization, then Custom instructions, and add the line. It applies to your chats from then on. Inside a project, the project's own instructions override your custom instructions.",
      },
      {
        q: "Is a skill better than a prompt for clarifying questions?",
        a: "For a one-off task, a prompt is quicker. A skill wins when you want the same interview every time, with the same question cap, answer format and finish line, or when a team should share it.",
      },
      {
        q: "Do skills work in both ChatGPT and Claude?",
        a: "Yes, on some plans. OpenAI lists skills for eligible Business, Enterprise, Healthcare and Edu users. Claude needs code execution and file creation turned on. In both, a skill is a folder with a `SKILL.md` file.",
      },
    ],
    body: () => import('@/content/articles/clarifying-questions-prompt-vs-skill.mdx'),
  },
  {
    slug: 'what-are-agent-skills',
    title: "What are agent skills? A definition with a real example",
    description:
      "What are agent skills? Folders with a SKILL.md file that teach an AI agent one kind of task. How they load, how they differ from MCP, and where they run.",
    topic: 'agent-skills',
    kind: 'glossary',
    query: "what are agent skills",
    term: 'agent skills',
    date: '2026-12-27',
    faq: [
      {
        q: "Are agent skills only for Claude?",
        a: "No. The format is an open standard, and agents such as Codex and Cursor read it too. Pepper Me's README gives install steps for its four skills on 15 agents, all from the same folder.",
      },
      {
        q: "Is a skill the same as a plugin?",
        a: "No. A skill is the folder of instructions. A plugin is how some agents package and install skills, often with other parts such as hooks. Pepper Me's Claude Code plugin installs every skill in the repo.",
      },
      {
        q: "Can I install a skill without a plugin manager?",
        a: "Yes. Copy the skill folder into the folder your agent reads, such as `~/.claude/skills/` for Claude Code or `~/.agents/skills/` for Codex.",
      },
    ],
    body: () => import('@/content/articles/what-are-agent-skills.mdx'),
  },
  {
    slug: 'agents-md-template',
    title: "AGENTS.md template: 11 sections, plus a real filled-in file",
    description:
      "A free AGENTS.md template to copy, with notes on every section and a filled-in example from a real project. Or have pepper me init write it from your repo.",
    topic: 'context-files',
    kind: 'template',
    query: "agents.md template",
    date: '2026-12-27',
    skill: 'pepper-me-init',
    faq: [
      {
        q: "Should the template live in AGENTS.md or in a separate file?",
        a: "Either works. Put it straight in AGENTS.md for one file every agent reads. `pepper me init` keeps it in `PROJECT.md` and adds a short pointer to AGENTS.md or CLAUDE.md, so one source serves every agent.",
      },
      {
        q: "How long should the filled-in file be?",
        a: "Short enough to read in a minute. `pepper-me-init` aims for under about 150 lines, and links to longer docs instead of copying them in.",
      },
      {
        q: "Does the same template work for CLAUDE.md?",
        a: "Yes. CLAUDE.md holds the same kind of content for Claude Code. Use the same sections, or keep one file and point the other at it.",
      },
    ],
    body: () => import('@/content/articles/agents-md-template.mdx'),
  },
  {
    slug: 'task-brief-templates',
    title: "Task brief templates: line, card, page and full",
    description:
      "Four task brief templates to copy, from a one-line brief to a full one with a decision log, in the Markdown format Pepper Me writes, with when to use each.",
    topic: 'briefing-agents',
    kind: 'template',
    query: "task brief template",
    date: '2026-12-27',
    faq: [
      {
        q: "Do I need the YAML frontmatter?",
        a: "No, but it helps. It records the format version, how many times the brief changed and whether it's approved, so an agent can tell a draft from a go-ahead. The sections work fine without it.",
      },
      {
        q: "Can the agent pick the brief size for me?",
        a: "Yes. Pepper Me picks from heat when size is set to auto. Mild gives a line or card, medium a card or page, and hot a page or full. Pass `line`, `card`, `page` or `full` to choose it yourself.",
      },
      {
        q: "Should empty sections stay in the brief?",
        a: "No. Pepper Me drops any section with nothing in it and never shows an empty heading. Do the same with these templates.",
      },
    ],
    body: () => import('@/content/articles/task-brief-templates.mdx'),
  },
  {
    slug: 'claude-md-template',
    title: "CLAUDE.md template: a short file that links out",
    description:
      "A short CLAUDE.md template to copy, with notes on each section, a filled-in Next.js example, and how to link PROJECT.md and AGENTS.md instead of copying.",
    topic: 'context-files',
    kind: 'template',
    query: "claude.md template",
    date: '2026-12-27',
    skill: 'pepper-me-init',
    faq: [
      {
        q: "How long should a CLAUDE.md be?",
        a: "Under 200 lines, per Anthropic's memory docs, since longer files use more context and reduce adherence. Start shorter. Move folder-specific rules into `.claude/rules/` and long docs behind pointer lines.",
      },
      {
        q: "Should I use /init or a template?",
        a: "Both work. Claude Code's `/init` reads your codebase and drafts commands and conventions it finds. A template gives you the shape. Either way, add what the code can't show, such as never-do rules and how to check work.",
      },
      {
        q: "Where does CLAUDE.md go?",
        a: "At the repo root as `CLAUDE.md` or `.claude/CLAUDE.md`, so your team shares it. For personal rules across every project, use `~/.claude/CLAUDE.md`.",
      },
    ],
    body: () => import('@/content/articles/claude-md-template.mdx'),
  },
  {
    slug: 'prompt-make-ai-ask-clarifying-questions',
    title: "Prompt to make ChatGPT ask questions first: 3 versions",
    description:
      "Copy a prompt that makes ChatGPT ask clarifying questions first, with lettered options. Plus a trigger-word custom instruction and a project version.",
    topic: 'prompting',
    kind: 'template',
    query: "prompt to make chatgpt ask questions",
    date: '2026-12-27',
    faq: [
      {
        q: "Does the prompt work in Claude and Gemini?",
        a: "Yes. It's plain text with no ChatGPT-only features. In Claude, the account-wide spot for it is Settings, then Your Claude, then Instructions, which Anthropic says apply to all your conversations.",
      },
      {
        q: "Why use lettered options instead of open questions?",
        a: "They're faster to answer. With a best guess as option a, most replies are a few characters like \"1a 2c\". You can still write a full answer when none of the options fit.",
      },
      {
        q: "Should ChatGPT ask questions one at a time?",
        a: "Usually not. One per message is slow when the questions don't depend on each other. Up to 3 per message, with later rounds built on your answers, keeps it quick without turning into a form.",
      },
    ],
    body: () => import('@/content/articles/prompt-make-ai-ask-clarifying-questions.mdx'),
  },
  {
    slug: 'fix-a-vague-prompt',
    title: "How to improve your prompts for AI: fix the one guess",
    description:
      "How to improve your prompts for AI: find the one guess that changes the answer most and answer it in a line. Vague signs, fixes and before and after examples.",
    topic: 'prompting',
    kind: 'guide',
    query: "how to improve my prompts for ai",
    date: '2026-12-27',
    faq: [
      {
        q: "Why is my AI answer so generic?",
        a: "Often because the prompt left the goal or audience open, so the model filled the gap with the most common case. Add one line that says what the answer is for and who it's for, and the reply has something specific to aim at.",
      },
      {
        q: "How specific should a prompt be?",
        a: "Specific enough that a wrong guess can't waste the work. A short prompt that names exactly what to do is fine. A long prompt that never says what done looks like is still vague.",
      },
      {
        q: "Should I rewrite a vague prompt from scratch?",
        a: "Rarely. Keep what you wrote and add the one line that answers the biggest guess. It's faster, and your original wording keeps the details you already got right.",
      },
    ],
    body: () => import('@/content/articles/fix-a-vague-prompt.mdx'),
  },
  {
    slug: 'what-belongs-in-the-context-window',
    title: "What to put in the context window, and what to leave out",
    description:
      "What to put in the context window: a short project file every session, a brief per task, and the rest for the agent to look up. Why it matters, and a checklist.",
    topic: 'context-engineering',
    kind: 'guide',
    query: "what to put in the context window",
    date: '2026-12-27',
    skill: 'pepper-me-init',
    faq: [
      {
        q: "Does a 1M-token context window make this unnecessary?",
        a: "No. Anthropic says you'll rarely run out of context now, but extra context still adds noise and cost. The goal shifts from fitting everything to loading only what earns its place on every request.",
      },
      {
        q: "Should I paste whole files into the chat?",
        a: "Usually not. The agent can read files itself, so name the file and let it look. Paste or `@`-reference a file when the task depends on it right now.",
      },
      {
        q: "How do I tell when my context file is too long?",
        a: "Check it against the targets: under 200 lines for CLAUDE.md per Anthropic, under about 150 for `PROJECT.md`. Then cut any line the agent could learn by reading the code. In Claude Code, `/context` shows what's using space.",
      },
    ],
    body: () => import('@/content/articles/what-belongs-in-the-context-window.mdx'),
  },
  {
    slug: 'context-rot',
    title: "Context rot: why agents get worse late in a session",
    description:
      "Context rot is when an agent gets worse as its context grows. How to spot it, why early decisions get lost, and when to re-brief, compact or restart a session.",
    topic: 'why-agents-go-wrong',
    kind: 'guide',
    query: "context rot",
    date: '2026-12-27',
    skill: 'pepper-me',
    faq: [
      {
        q: "Does a bigger context window prevent context rot?",
        a: "No. Chroma found quality changes with input length even on simple tasks. A bigger window means you run out less often, which is a separate problem.",
      },
      {
        q: "When should I start a new chat?",
        a: "When the session is more noise than signal, or when you're switching to an unrelated task. Save the goal and your decisions to a file first, so the new chat starts from them.",
      },
      {
        q: "What should I save before I restart?",
        a: "The goal, what done looks like, the constraints, and every decision you made along the way, with the reason. That's what a brief with a decision log holds.",
      },
    ],
    body: () => import('@/content/articles/context-rot.mdx'),
  },
  {
    slug: 'restart-or-compact-a-session',
    title: "When to use /compact in Claude Code, and when to restart",
    description:
      "When to use /compact in Claude Code, when to /clear and start fresh, what survives compaction, and how to restart a session without losing your decisions.",
    topic: 'context-engineering',
    kind: 'guide',
    query: "when to use /compact in claude code",
    date: '2026-12-27',
    skill: 'pepper-me',
    faq: [
      {
        q: "Does Claude Code compact on its own?",
        a: "Yes. It compacts automatically as the conversation nears the auto-compact window. The point depends on your model and configuration, and `/autocompact` with a token count changes it.",
      },
      {
        q: "Can I tell /compact what to keep?",
        a: "Yes. Pass a focus, like `/compact keep the API changes and the test commands`, or add a \"Compact Instructions\" section to CLAUDE.md so every compaction follows it.",
      },
      {
        q: "Is restarting slower than compacting?",
        a: "Not in cost. Per Anthropic's costs page, `/clear` costs nothing, while `/compact` on a long session is itself a large request. A restart does mean the agent rereads files it needs, so carry a brief to keep that short.",
      },
    ],
    body: () => import('@/content/articles/restart-or-compact-a-session.mdx'),
  },
  {
    slug: 'onboard-ai-agent-to-existing-codebase',
    title: "How to onboard an AI agent to an existing codebase",
    description:
      "How to onboard an AI agent to an existing codebase: a first week of scan, tour, interview, write it down and a checked first task, with prompts to copy.",
    topic: 'context-files',
    kind: 'guide',
    query: "how to onboard an ai agent to an existing codebase",
    date: '2026-12-27',
    skill: 'pepper-me-init',
    faq: [
      {
        q: "Do I need to redo onboarding when the project changes?",
        a: "Update it rather than redo it. Re-run the interview on what changed. `pepper me init` reads the existing `PROJECT.md`, treats settled answers as settled and asks first about open items and anything that changed.",
      },
      {
        q: "Can the agent onboard itself without me?",
        a: "Partly. It can read the code and draft the commands and conventions, which is what `/init` does. It can't know why the project exists, who it's for or which rules matter most until someone tells it.",
      },
      {
        q: "Should I use /init or pepper me init?",
        a: "Either, or both. `/init` drafts a CLAUDE.md from the code. `pepper me init` adds the interview, cites your files when it asks, and marks what's still unknown. You can start with `/init` and add the interview when the gaps show.",
      },
    ],
    body: () => import('@/content/articles/onboard-ai-agent-to-existing-codebase.mdx'),
  },
  {
    slug: 'stale-context',
    title: "Outdated CLAUDE.md? Why stale context is worse than none",
    description:
      "An outdated CLAUDE.md is worse than none, because the agent follows it. How files go stale, real examples, and three habits to keep context current.",
    topic: 'context-files',
    kind: 'guide',
    query: "outdated claude.md",
    date: '2026-12-27',
    skill: 'pepper-me-init',
    faq: [
      {
        q: "How often should I update AGENTS.md?",
        a: "Whenever the project changes in a way a new teammate would need to know. A renamed command, a new rule or a changed decision is the trigger. Anthropic also suggests a periodic review for outdated or conflicting instructions.",
      },
      {
        q: "Should I rewrite an old rule in CLAUDE.md or log the change?",
        a: "Log it. Add a new dated row that says what it supersedes, and leave the old one. The agent sees what the rule is now and when it changed, and you keep the reason.",
      },
      {
        q: "How do I tell my agent something is still undecided?",
        a: "Put it under an Open items heading, with the date and the source. Add one line to your agent file telling it to ask about open items instead of guessing.",
      },
    ],
    body: () => import('@/content/articles/stale-context.mdx'),
  },
  {
    slug: 'spec-driven-development-ai-agents',
    title: "Spec-driven development with AI: when it's worth it",
    description:
      "Spec-driven development with AI: what it is, the tools like Spec Kit and Kiro, when a spec slows you down, and how to size it from one line to a full spec.",
    topic: 'briefing-agents',
    kind: 'guide',
    query: "spec driven development ai",
    date: '2026-12-27',
    skill: 'pepper-me',
    faq: [
      {
        q: "Is a brief the same as a spec?",
        a: "A brief is the short end of the same scale. It holds the intent: goal, audience, done and constraints. A full spec adds requirements, design and tasks. Small work needs only the brief.",
      },
      {
        q: "Do spec tools like Spec Kit replace a brief?",
        a: "They pick up where a brief stops. Spec Kit and Kiro turn intent into requirements, plans and tasks. A brief makes sure the intent is right before those steps start.",
      },
      {
        q: "Who should write the spec, me or the agent?",
        a: "The agent can draft it, and you approve it. Anthropic suggests having Claude interview you and write `SPEC.md`. Either way, the decisions in it should come from you.",
      },
    ],
    body: () => import('@/content/articles/spec-driven-development-ai-agents.mdx'),
  },
  {
    slug: 'definition-of-done-ai-tasks',
    title: "Definition of done for AI agent tasks: good and bad lines",
    description:
      "A definition of done for AI agent tasks is one line the agent can check. Good and bad examples, a three-question test, and how to make the agent verify it.",
    topic: 'briefing-agents',
    kind: 'guide',
    query: "definition of done for ai agent tasks",
    date: '2026-12-27',
    skill: 'pepper-me',
    faq: [
      {
        q: "Is a definition of done the same as acceptance criteria?",
        a: "Close. Acceptance criteria list the conditions for one piece of work. A done line is the shortest version of them, the one the agent checks before it stops. On a bigger task, the done line can point to the full list.",
      },
      {
        q: "Can a definition of done have more than one condition?",
        a: "Yes, if each one is checkable. \"Login works with an expired session, and the auth tests pass\" has two. Past two or three, consider splitting the task.",
      },
      {
        q: "How does an agent check its own work?",
        a: "By running something that passes or fails: tests, a build, a type check or a screenshot compared with a mockup. Ask it to show the command and the output, so you can see the check itself.",
      },
    ],
    body: () => import('@/content/articles/definition-of-done-ai-tasks.mdx'),
  },
  {
    slug: 'what-didnt-i-ask',
    title: "What didn't I ask? The last question before an AI starts",
    description:
      "What questions should AI ask before starting a task? Intent, done and the riskiest gap, then one open question that catches what you forgot to say.",
    topic: 'briefing-agents',
    kind: 'guide',
    query: "what questions should ai ask before starting a task",
    date: '2026-12-27',
    skill: 'pepper-me',
    faq: [
      {
        q: "What is the \"What didn't I ask?\" question?",
        a: "It's an open closing question at the end of an agent interview. It gives you a chance to add context the structured questions missed, such as a deadline, a past failure or a stakeholder's preference. In Pepper Me it's on by default and takes one tap to skip.",
      },
      {
        q: "What should I ask an AI agent before it starts a task?",
        a: "Ask it to restate the goal and what done looks like, then ask: \"Before you start: is there anything I didn't tell you that you'd need to know?\" Read its answer before it writes anything.",
      },
      {
        q: "How do I make Pepper Me ask it after every round?",
        a: "Set `ask_what_i_missed` to `every_round` in your config, or run the `audit` preset with `pepper me audit`.",
      },
    ],
    body: () => import('@/content/articles/what-didnt-i-ask.mdx'),
  },
  {
    slug: 'ai-agent-asks-too-many-questions',
    title: "Stop Claude asking so many questions: two dials to turn",
    description:
      "How to stop Claude asking so many questions: tell permission prompts from clarifying questions, then lower depth and pressure separately, with exact settings.",
    topic: 'briefing-agents',
    kind: 'guide',
    query: "stop claude asking so many questions",
    date: '2026-12-27',
    skill: 'pepper-me',
    faq: [
      {
        q: "How do I make Claude just do it without asking?",
        a: "Say what it may decide on its own: \"For anything you can find in the repo, decide and state your assumption.\" For tool prompts, switch the permission mode with `Shift+Tab` or add allow rules with `/permissions`.",
      },
      {
        q: "Why does my AI agent keep asking the same question?",
        a: "Often because your answer read as vague. In Pepper Me, an answer that picks no option and gives no checkable fact counts as vague, and firm or relentless rigor asks again. Pick an option or give one concrete fact, or lower the rigor so it logs an assumption instead.",
      },
      {
        q: "What is the quick preset in Pepper Me?",
        a: "A preset for the shortest interview. It sets mild heat, gentle rigor and light research, turns off the reflection and skips the closing card. Run it with `pepper me quick`.",
      },
    ],
    body: () => import('@/content/articles/ai-agent-asks-too-many-questions.mdx'),
  },
  {
    slug: 'get-ai-agent-to-push-back',
    title: "How to make Claude push back on your ideas",
    description:
      "How to make Claude push back: why AI agents agree so easily, five lines to paste, and how to set the pressure from gentle to relentless without nagging.",
    topic: 'briefing-agents',
    kind: 'guide',
    query: "make claude push back",
    date: '2026-12-27',
    skill: 'pepper-me',
    faq: [
      {
        q: "Won't pushback slow me down?",
        a: "A little, up front. You trade a few questions now for less rework later. And you can stop it anytime: \"you decide\", \"go\", \"enough\" or \"write it\" ends the pressure at every rigor level in Pepper Me.",
      },
      {
        q: "How do I make ChatGPT disagree with me?",
        a: "Put a pushback line in your custom instructions, such as \"Before agreeing, name the weakest part of my idea and what would make it wrong.\" In ChatGPT that's under Settings, then Personalization (checked December 2026).",
      },
      {
        q: "What does relentless rigor add?",
        a: "It tests the goal in round 1, asks for numbers or evidence, asks \"What would make this the wrong call?\" for each high-risk decision, and re-asks a vague answer up to 3 times. Then it logs an assumption and moves on.",
      },
    ],
    body: () => import('@/content/articles/get-ai-agent-to-push-back.mdx'),
  },
  {
    slug: 'request-contradicts-readme',
    title: "AI agent got conflicting instructions? Make it ask",
    description:
      "When an AI agent gets conflicting instructions, it often picks one silently. How to make it quote both sides and ask, with hard and soft conflicts explained.",
    topic: 'why-agents-go-wrong',
    kind: 'guide',
    query: "ai agent conflicting instructions",
    date: '2026-12-27',
    skill: 'pepper-me',
    faq: [
      {
        q: "What should an AI agent do when my request conflicts with the README?",
        a: "Stop and ask. Quote both sides, say where each came from, and let you pick: the new answer, the README, both with an explanation, or \"the README is out of date.\"",
      },
      {
        q: "What's a hard conflict vs a soft conflict?",
        a: "A hard conflict is two things that can't both be true, or a difference that changes the work. It gets asked right away. A soft conflict is tension that doesn't change the work. It gets logged in the brief.",
      },
      {
        q: "How do I make the agent ask about every mismatch?",
        a: "In Pepper Me, set `conflict_check.ask_on` to `\"all\"`. Soft conflicts then get a card too, instead of only a line in the brief.",
      },
    ],
    body: () => import('@/content/articles/request-contradicts-readme.mdx'),
  },
  {
    slug: 'rebrief-when-work-drifts',
    title: "AI agent drifts off task? Run a short re-brief",
    description:
      "When an AI agent drifts off task, re-brief on the drift only: name it, check it against the brief, decide, and log it as a new version of the brief.",
    topic: 'why-agents-go-wrong',
    kind: 'guide',
    query: "ai agent drifts off task",
    date: '2026-12-27',
    skill: 'pepper-me',
    faq: [
      {
        q: "Does a re-brief restart the interview?",
        a: "No. Pepper Me runs one mild round on the drift only, then checks conflicts against the brief. Everything already settled stays settled.",
      },
      {
        q: "Do earlier decisions get lost when the brief changes?",
        a: "No. The old decision log stays, and new entries are appended. The skill never overwrites an earlier decision without logging the change.",
      },
      {
        q: "How do I stop scope creep with an AI coding agent?",
        a: "Write what's out of scope into the brief before work starts, and check new work against it when the agent widens the task. When something new comes up, decide on the spot: cut it, accept it or log it as a follow-up.",
      },
    ],
    body: () => import('@/content/articles/rebrief-when-work-drifts.mdx'),
  },
  {
    slug: 'reuse-context-across-sessions',
    title: "Claude Code memory across sessions: where answers live",
    description:
      "Claude Code memory across sessions: CLAUDE.md, auto memory, resume, saved briefs and other-session lookup compared, with what each carries and what's private.",
    topic: 'context-files',
    kind: 'guide',
    query: "claude code memory across sessions",
    date: '2026-12-27',
    skill: 'pepper-me',
    faq: [
      {
        q: "Does other-session lookup read Claude's replies?",
        a: "No. It reads your messages only, so every answer it offers is one you gave yourself.",
      },
      {
        q: "Does anything leave my machine?",
        a: "No. Per the README, everything stays on your machine. The lookup reads local transcript files under `~/.claude/projects/`.",
      },
      {
        q: "How do I keep client work out?",
        a: "Add part of the client's project folder name to `skip_projects`. It matches anywhere in the folder name, case-sensitive, and skip wins over `only_projects`.",
      },
    ],
    body: () => import('@/content/articles/reuse-context-across-sessions.mdx'),
  },
  {
    slug: 'context-across-parallel-agents',
    title: "Run multiple Claude Code agents in parallel without drift",
    description:
      "Running multiple Claude Code agents in parallel? Give each a worktree, share one committed context file and keep a separate brief per agent so scopes don't mix.",
    topic: 'context-engineering',
    kind: 'guide',
    query: "running multiple claude code agents in parallel",
    date: '2026-12-27',
    skill: 'pepper-me',
    faq: [
      {
        q: "Should parallel Claude Code agents share one CLAUDE.md?",
        a: "Yes. Commit it before you create the worktrees, since each worktree is checked out from a commit and won't see uncommitted edits.",
      },
      {
        q: "Can each project have its own Pepper Me settings?",
        a: "Yes. A `.pepper-me/config.json` in a project overrides your global settings for that project. Once it's committed, every worktree gets the same file.",
      },
      {
        q: "Can one agent see another agent's session?",
        a: "Only through Pepper Me's other-session lookup, which is off by default and works only in Claude Code. It reads your messages, never Claude's replies.",
      },
    ],
    body: () => import('@/content/articles/context-across-parallel-agents.mdx'),
  },
  {
    slug: 'porting-one-skill-to-15-agents',
    title: "Cross-platform agent skills: porting one skill to 15 agents",
    description:
      "Agent skills cross platform: how we ported one skill to 15 agents with one folder, a manifest per agent, tool notes and a plain-text fallback for questions.",
    topic: 'agent-skills',
    kind: 'guide',
    query: "agent skills cross platform",
    date: '2026-12-27',
    faq: [
      {
        q: "Do Claude Code skills work in Codex or Cursor?",
        a: "The same `SKILL.md` can. Pepper Me ships one skills folder to both, with a manifest and a tool note for each. Steps that rely on a Claude Code tool need a fallback.",
      },
      {
        q: "What is the equivalent of AskUserQuestion in other coding agents?",
        a: "It depends on the agent. Gemini CLI has `ask_user`, Kimi Code has `AskUserQuestion`, Hermes has `clarify` and Muse Code has `request_user_input`. For Codex, Copilot CLI, Cursor and Pi, Pepper Me uses numbered questions with lettered options.",
      },
      {
        q: "Which file does each agent read for project context?",
        a: "Most read AGENTS.md. Gemini CLI reads GEMINI.md, Qwen Code reads QWEN.md by default and Hermes checks `.hermes.md` first.",
      },
    ],
    body: () => import('@/content/articles/porting-one-skill-to-15-agents.mdx'),
  },
  {
    slug: 'vibe-coding-without-the-hangover',
    title: "Vibe coding best practices: keep the speed, skip the mess",
    description:
      "Vibe coding best practices that keep the speed: a one-round kickoff before the first prompt, one feature per ask, commits as undo and review where it matters.",
    topic: 'beyond-code',
    kind: 'guide',
    query: "vibe coding best practices",
    date: '2026-12-27',
    faq: [
      {
        q: "Won't a kickoff kill the flow?",
        a: "A mild session is one round. The README describes it as one card of taps, and saying go at any point jumps to the brief.",
      },
      {
        q: "What is the quick preset?",
        a: "A Pepper Me preset with mild heat and gentle rigor. It asks one round, takes your answers as given and logs gaps as assumptions in the brief.",
      },
      {
        q: "Do vibe coding best practices apply to beginners?",
        a: "Yes, and the kickoff matters most when you can't read the code well. Saying the goal, the user and what done looks like doesn't take any coding knowledge.",
      },
    ],
    body: () => import('@/content/articles/vibe-coding-without-the-hangover.mdx'),
  },
  {
    slug: 'claude-code-for-product-managers',
    title: "Claude Code for product managers: brief it like a kickoff",
    description:
      "Claude Code for product managers: map your usual brief to an agent brief, state constraints and non-goals outright and check work against what done looks like.",
    topic: 'beyond-code',
    kind: 'guide',
    query: "claude code for product managers",
    date: '2026-12-27',
    skill: 'pepper-me',
    faq: [
      {
        q: "Do I need to read the code?",
        a: "No. Judge the result against the brief's \"Done looks like\" line, and ask the agent to show it working. Anything that ships to customers still needs your team's review.",
      },
      {
        q: "What is the exec tone?",
        a: "A Pepper Me tone in board-meeting style, with decisions and tradeoffs only. It changes the wording of the questions, never how hard the agent presses.",
      },
      {
        q: "Can Pepper Me help with decks or research briefs?",
        a: "Yes. In chat apps, pepper-me-chat asks type-specific questions first for campaigns, research briefs, decks, hires, purchases and decision memos.",
      },
    ],
    body: () => import('@/content/articles/claude-code-for-product-managers.mdx'),
  },
  {
    slug: 'coding-agents-for-non-developers',
    title: "Coding agents for non-developers: what to say and check",
    description:
      "Coding agents for non-developers: say the goal, the audience and what done looks like, approve a brief, check the result without code and know when to stop.",
    topic: 'beyond-code',
    kind: 'guide',
    query: "coding agents for non developers",
    date: '2026-12-27',
    skill: 'pepper-me',
    faq: [
      {
        q: "What if I don't know the answer to a question?",
        a: "Pick \"You decide\" where it's offered. The agent makes the call and logs it as a delegated decision in the brief, where you can change it before work starts.",
      },
      {
        q: "Isn't a kickoff more work for me?",
        a: "Pepper Me's README says a mild session is one card of taps. Type pepper me mild to keep it to one round.",
      },
      {
        q: "Can I use Pepper Me in Claude Desktop?",
        a: "You can install it there. Upload it as a skill in Claude Desktop chat, or install it for Claude Code in the Code tab. The desktop install page has the steps for each, written from Anthropic's docs.",
      },
    ],
    body: () => import('@/content/articles/coding-agents-for-non-developers.mdx'),
  },
  {
    slug: 'prd-to-agent-context',
    title: "How to use a PRD with Claude Code: split it in two",
    description:
      "Use a PRD with Claude Code by splitting it. Project facts go in a context file every session reads, and each task's goal and scope go in a short brief.",
    topic: 'briefing-agents',
    kind: 'guide',
    query: "use a prd with claude code",
    date: '2026-12-27',
    skill: 'pepper-me',
    faq: [
      {
        q: "Should I paste my whole PRD into Claude Code?",
        a: "It's better to split it. Lasting facts go in a context file the agent reads every session, and the intent for one task goes in a short brief.",
      },
      {
        q: "Where do the PRD's open questions go?",
        a: "Project-wide unknowns become open items in PROJECT.md. Questions about one feature go in that task's brief under open questions.",
      },
      {
        q: "Can the agent do the split for me?",
        a: "Yes. Run pepper me init once for the project file, then pepper me for each task. Both read your repo docs before asking.",
      },
    ],
    body: () => import('@/content/articles/prd-to-agent-context.mdx'),
  },
  {
    slug: 'personal-ai-assistant-context',
    title: "How to give an AI assistant context about you",
    description:
      "How to give an AI assistant context about you: lasting facts in memory, permission to read per task and a short brief before it acts on your behalf.",
    topic: 'beyond-code',
    kind: 'guide',
    query: "how to give ai assistant context about me",
    date: '2026-12-27',
    faq: [
      {
        q: "What should I tell my AI assistant about myself?",
        a: "Your role, time zone and hours, how you like replies written and the people who come up often. Keep health details, account numbers and other people's private information out of its memory.",
      },
      {
        q: "Can I stop my assistant reading my email?",
        a: "Ask it to check first. Pepper Me's chat skill asks \"May I read your app for this task?\" before it reads a connected app, and reads only after a yes.",
      },
      {
        q: "Does approving a brief let the assistant pay for things?",
        a: "No. In pepper-me-chat, approving the brief does not approve sending, paying, signing or deleting. The assistant's own approval step still applies.",
      },
    ],
    body: () => import('@/content/articles/personal-ai-assistant-context.mdx'),
  },
  {
    slug: 'plan-a-project-in-claude-desktop',
    title: "Use Claude to plan a project, then build it in Claude Code",
    description:
      "Use Claude to plan a project in Claude Desktop chat, approve a short brief, save it in your project folder and build from it in the Code tab or Claude Code.",
    topic: 'beyond-code',
    kind: 'guide',
    query: "use claude to plan a project",
    date: '2026-12-27',
    skill: 'pepper-me',
    faq: [
      {
        q: "Can I plan in Claude Desktop and build in Claude Code?",
        a: "Yes. Approve the brief in chat, save it as .pepper-me/brief.md in your project folder, then run pepper me in the Code tab or Claude Code. It reads the brief before asking anything.",
      },
      {
        q: "Do I need a Claude Project to plan?",
        a: "No. A Project helps when you have documents to keep with the plan, since it holds a knowledge base and its own chat history. A plain chat works for the kickoff itself.",
      },
      {
        q: "Should I use plan mode instead?",
        a: "Use both. The brief settles what to build and for whom. Plan mode then shows how the agent will build it.",
      },
    ],
    body: () => import('@/content/articles/plan-a-project-in-claude-desktop.mdx'),
  },
  {
    slug: 'claude-code-hooks-better-questions',
    title: "Claude Code hooks examples for better agent questions",
    description:
      "Claude Code hooks examples: a PreToolUse hook on AskUserQuestion and a Stop hook that catches plain-text questions, with the config and how to turn them off.",
    topic: 'agent-skills',
    kind: 'guide',
    query: "claude code hooks examples",
    date: '2026-12-27',
    faq: [
      {
        q: "Can a Claude Code hook block a tool call?",
        a: "Yes. Per Anthropic's hooks reference, a PreToolUse hook that exits with code 2 blocks the tool call. Pepper Me's question hook holds a question only in block mode, and only the first one in a session.",
      },
      {
        q: "Do pepper me hooks work outside Claude Code?",
        a: "No. Hooks are Claude Code only for now. On other agents, pepper me prints one line saying questions are not auto-routed.",
      },
      {
        q: "How do I remove the hooks?",
        a: "Run pepper me hooks off to remove the rule and both hook entries, or pepper me hooks reset to also delete the script and clear consent.",
      },
    ],
    body: () => import('@/content/articles/claude-code-hooks-better-questions.mdx'),
  },
  {
    slug: 'install-skills-windsurf',
    title: "Windsurf skills: install them in Devin Desktop",
    description:
      "Windsurf skills load from .devin/skills, .agents/skills or ~/.config/devin/skills. Copy the folder or install a plugin with the Devin CLI, then check Customize.",
    topic: 'install',
    kind: 'install',
    query: "windsurf skills",
    date: '2026-12-27',
    faq: [
      {
        q: "Where are Windsurf skills stored?",
        a: "In .devin/skills/ or .agents/skills/ inside a workspace, or ~/.config/devin/skills/ or ~/.agents/skills/ for every project. Windsurf still reads the legacy .windsurf/skills/ folder in a workspace.",
      },
      {
        q: "Do Windsurf skills still work after the Devin Desktop rename?",
        a: "Devin's FAQ says only the name and branding changed. The legacy .windsurf/skills/ workspace folder is still read.",
      },
      {
        q: "How do I invoke a skill in Windsurf?",
        a: "Describe a task that matches the skill's description and the agent invokes it, or type /skill-name to make sure it's used. Plugin skills run as /plugin:skill.",
      },
    ],
    body: () => import('@/content/articles/install-skills-windsurf.mdx'),
  },
  {
    slug: 'install-extensions-gemini-cli',
    title: "How to install Gemini CLI extensions",
    description:
      "Install Gemini CLI extensions with one command, check they loaded and see what gemini-extension.json and GEMINI.md do, with Pepper Me as the example.",
    topic: 'install',
    kind: 'install',
    query: "gemini cli extensions install",
    date: '2026-12-27',
    faq: [
      {
        q: "Where does Gemini CLI install extensions?",
        a: "In ~/.gemini/extensions. Gemini CLI copies the extension there when you install it, and loads extensions from that folder.",
      },
      {
        q: "Why isn't my Gemini CLI extension loading?",
        a: "Restart the CLI first. Google's docs say management operations take effect only after a restart. Then run gemini extensions list, and check that the extension wasn't disabled for this workspace.",
      },
      {
        q: "Does other-session lookup work in Gemini CLI?",
        a: "No. Pepper Me's other-session lookup reads Claude Code transcripts, so it works in Claude Code only. On Gemini CLI the skills use the repo and memory instead.",
      },
    ],
    body: () => import('@/content/articles/install-extensions-gemini-cli.mdx'),
  },
  {
    slug: 'install-plugins-copilot-cli',
    title: "Copilot CLI plugins: how to install one from a marketplace",
    description:
      "Install Copilot CLI plugins in two commands, adding a marketplace and then the plugin by name. Check it worked, find its skills and update or remove it.",
    topic: 'install',
    kind: 'install',
    query: "copilot cli plugins",
    date: '2026-12-27',
    faq: [
      {
        q: "What is the default marketplace in Copilot CLI?",
        a: "awesome-copilot. It ships with Copilot CLI and can't be removed. Every other marketplace needs copilot plugin marketplace add before you can install from it.",
      },
      {
        q: "Where does Copilot CLI install plugins?",
        a: "In ~/.copilot/installed-plugins/, in a folder per marketplace and plugin. Pepper Me installs to ~/.copilot/installed-plugins/pepper-me/pepper-me.",
      },
      {
        q: "Does Copilot CLI read Claude Code plugin marketplaces?",
        a: "It reads the marketplace file. Copilot CLI looks for marketplace.json in .claude-plugin/ as well as its own locations. Pepper Me uses that one file for both agents.",
      },
    ],
    body: () => import('@/content/articles/install-plugins-copilot-cli.mdx'),
  },
  {
    slug: 'install-skills-antigravity',
    title: "Antigravity skills: where they live and how to install",
    description:
      "Antigravity skills live in .agents/skills/ or ~/.gemini/config/skills/. Copy a folder there or run agy plugin install, then check that the skill loaded.",
    topic: 'install',
    kind: 'install',
    query: "antigravity skills",
    date: '2026-12-27',
    faq: [
      {
        q: "Where are Antigravity skills stored?",
        a: "In .agents/skills/ at the workspace root for one project. For every project, use ~/.gemini/config/skills/ or ~/.agents/skills/. The first wins when both hold a skill with the same name.",
      },
      {
        q: "Do I need to restart Antigravity after adding a skill?",
        a: "No. Antigravity rereads rules and skills before each turn, so a new skill applies to your next message. In the CLI, /skills reload refreshes the list.",
      },
      {
        q: "What is agy?",
        a: "The Antigravity CLI command. agy plugin install adds a plugin from the marketplace, a GitHub URL or a local folder, and agy plugin list shows what's installed.",
      },
    ],
    body: () => import('@/content/articles/install-skills-antigravity.mdx'),
  },
  {
    slug: 'install-plugins-factory-droid',
    title: "Factory Droid plugins: add a marketplace and install",
    description:
      "Install Factory Droid plugins by adding a marketplace and then the plugin by ID. Check it loaded, add skills without a plugin and update or remove plugins.",
    topic: 'install',
    kind: 'install',
    query: "factory droid plugins",
    date: '2026-12-27',
    faq: [
      {
        q: "What is the official Factory Droid plugin marketplace?",
        a: "Factory-AI/factory-plugins. Factory maintains it. Add it with droid plugin marketplace add Factory-AI/factory-plugins, then browse it in /plugins.",
      },
      {
        q: "Can Factory Droid install Claude Code plugins?",
        a: "Yes. Droid reads .factory-plugin/marketplace.json first and falls back to .claude-plugin/marketplace.json, and its docs say Claude Code plugin layouts are supported.",
      },
      {
        q: "How do I disable a Droid plugin without uninstalling it?",
        a: "Open /plugins, go to the Installed tab and press Space on the plugin. Droid has no enable or disable command, and you can also set the plugin to false under enabledPlugins in settings.",
      },
    ],
    body: () => import('@/content/articles/install-plugins-factory-droid.mdx'),
  },
  {
    slug: 'install-skills-opencode',
    title: "OpenCode skills: where they live and how to install",
    description:
      "OpenCode skills live in .opencode/skills/ or ~/.config/opencode/skills/, or any folder in opencode.json. Install one, check it loads and fix it when it won't.",
    topic: 'install',
    kind: 'install',
    query: "opencode skills",
    date: '2026-12-27',
    faq: [
      {
        q: "Where are OpenCode skills stored?",
        a: "In .opencode/skills/ in a project or ~/.config/opencode/skills/ for every project. OpenCode also reads .claude/skills/ and .agents/skills/ in both places, plus any folder in the skills array in opencode.json.",
      },
      {
        q: "Why isn't my OpenCode skill showing up?",
        a: "Check that the file is named SKILL.md, that it has a description and that you're using the path-derived ID. Then check permission rules and look for another source with the same ID.",
      },
      {
        q: "Can OpenCode use Claude Code skills?",
        a: "Yes. OpenCode reads .claude/skills/ in a project and ~/.claude/skills/ globally, so skills placed there for Claude Code show up in OpenCode too.",
      },
    ],
    body: () => import('@/content/articles/install-skills-opencode.mdx'),
  },
  {
    slug: 'skills-in-conductor',
    title: "Conductor Claude Code plugins and skills: how to set up",
    description:
      "Conductor runs Claude Code plugins and skills through the agents it hosts. Install them for Claude Code or Codex, sync between the two and check they load.",
    topic: 'install',
    kind: 'install',
    query: "conductor claude code plugins",
    date: '2026-12-27',
    faq: [
      {
        q: "Does Conductor have its own skills folder?",
        a: "No. Conductor runs Claude Code, Codex and other agents, and each one reads skills from its own folders. Install the skill for the agent and Conductor's workspaces pick it up.",
      },
      {
        q: "Can Conductor share skills between Claude Code and Codex?",
        a: "Yes. Click Sync Agent Configs in Settings > General. It copies skills, slash commands and MCP servers between Claude Code and Codex.",
      },
      {
        q: "Is Conductor free?",
        a: "Yes. Conductor doesn't bill or resell model usage, so each agent bills through its own provider account or API key.",
      },
    ],
    body: () => import('@/content/articles/skills-in-conductor.mdx'),
  },
  {
    slug: 'project-md-vs-agents-md',
    title: "PROJECT.md for AI agents vs AGENTS.md: what goes where",
    description:
      "AGENTS.md is the file agents load. PROJECT.md holds purpose, rules, open items and decisions. Split them with a short pointer and keep one source of truth.",
    topic: 'context-files',
    kind: 'comparison',
    query: "project.md for ai agents",
    date: '2026-12-27',
    skill: 'pepper-me-init',
    faq: [
      {
        q: "Do agents read PROJECT.md on their own?",
        a: "No. Agents load files like AGENTS.md, CLAUDE.md or GEMINI.md. PROJECT.md is read when one of those files points to it, which is why pepper me init adds a pointer.",
      },
      {
        q: "Should AGENTS.md be long or short?",
        a: "Short works best when a project file holds the details. A pointer to PROJECT.md gives every agent one source of truth and leaves nothing in AGENTS.md to go stale.",
      },
      {
        q: "What's the difference between PROJECT.md and a README?",
        a: "A README is for people who want to use or contribute to the project. PROJECT.md is for an agent starting cold. It lists exact commands, rules with reasons, open questions and dated decisions.",
      },
    ],
    body: () => import('@/content/articles/project-md-vs-agents-md.mdx'),
  },
  {
    slug: 'claude-projects-vs-claude-md',
    title: "Claude Projects vs Claude Code: where your context lives",
    description:
      "A Claude Project holds files and instructions for chat. CLAUDE.md lives in your repo and loads in every Claude Code session. When to use each, and both.",
    topic: 'context-files',
    kind: 'comparison',
    query: "claude projects vs claude code",
    date: '2026-12-27',
    faq: [
      {
        q: "Does Claude Code read my Claude Project's knowledge?",
        a: "Classic Projects are for chats inside the project. The newer Projects beta in claude.ai/code and the desktop Code tab gives cloud threads the project's files, instructions and memory, plus each repo's CLAUDE.md.",
      },
      {
        q: "Should I put my coding rules in Project instructions or CLAUDE.md?",
        a: "CLAUDE.md. Claude Code reads it at the start of every session, it lives in Git with the code, and anyone who clones the repo gets it. Project instructions suit chat work across a whole project.",
      },
      {
        q: "Can I use a Claude Project and CLAUDE.md together?",
        a: "Yes. Plan and keep documents in the Project, then save the decisions to the repo, in CLAUDE.md, PROJECT.md or a brief file, so Claude Code reads them when it builds.",
      },
    ],
    body: () => import('@/content/articles/claude-projects-vs-claude-md.mdx'),
  },
  {
    slug: 'custom-instructions-vs-skills',
    title: "Custom instructions vs skills in ChatGPT and Claude",
    description:
      "Custom instructions load in every chat. Skills load only when a task needs them. When to use each in ChatGPT and Claude, and how they work together.",
    topic: 'agent-skills',
    kind: 'comparison',
    query: "custom instructions vs skills",
    date: '2026-12-27',
    faq: [
      {
        q: "Can I use custom instructions and skills together?",
        a: "Yes. Put standing preferences in custom instructions and repeatable workflows in skills. The instructions apply to every chat, and a skill adds its steps only when the task needs it.",
      },
      {
        q: "Do skills slow down every chat?",
        a: "No. At startup the assistant loads only each skill's name and description. It reads the full skill when a task matches, so unused skills cost very little.",
      },
      {
        q: "Where do I set custom instructions in ChatGPT?",
        a: "On web and desktop, open Settings, select Personalization, then Custom instructions. On iOS and Android, open Settings and select Customize ChatGPT.",
      },
    ],
    body: () => import('@/content/articles/custom-instructions-vs-skills.mdx'),
  },
  {
    slug: 'claude-code-vs-claude-desktop',
    title: "Claude Code vs Claude Desktop for people who don't code",
    description:
      "Claude Desktop holds chat, Cowork and a Code tab, and the Code tab is Claude Code. What each is good at for people who don't code, and how to pick one.",
    topic: 'beyond-code',
    kind: 'comparison',
    query: "claude code vs claude desktop",
    date: '2026-12-27',
    faq: [
      {
        q: "Is Claude Code included in Claude Desktop?",
        a: "Yes. Claude Code is the Code tab in Claude Desktop. Open the app, sign in and click Code. With a claude.ai account you need a paid plan to use it.",
      },
      {
        q: "Do I need to use the terminal for Claude Code?",
        a: "No. The Code tab in Claude Desktop runs Claude Code in a window, with a diff view, a browser preview and a sidebar of sessions. The terminal is one more way to run it.",
      },
      {
        q: "What is Cowork in Claude Desktop?",
        a: "Cowork brings Claude Code's way of working to tasks beyond coding, like organizing files, combining research and building spreadsheets or decks. It can read and write files on your computer and needs a paid plan.",
      },
    ],
    body: () => import('@/content/articles/claude-code-vs-claude-desktop.mdx'),
  },
  {
    slug: 'cursor-rules-vs-skills',
    title: "Cursor rules vs skills: which to use and when",
    description:
      "Cursor rules apply always, by file or when relevant. Skills load for a matching task or a slash command. When to use each, and how to migrate rules.",
    topic: 'agent-skills',
    kind: 'comparison',
    query: "cursor rules vs skills",
    date: '2026-12-27',
    faq: [
      {
        q: "Are Cursor rules loaded in every chat?",
        a: "Only Always Apply rules. Other rules load when a file matches their glob, when the agent judges them relevant from their description, or when you @-mention them.",
      },
      {
        q: "Can I convert Cursor rules into skills?",
        a: "Yes. The built-in /migrate-to-skills converts rules with no globs and alwaysApply off, plus slash commands. Always Apply rules, glob rules and user rules stay as they are.",
      },
      {
        q: "Where do Cursor skills go?",
        a: "In .cursor/skills/ or .agents/skills/ for one project, or ~/.cursor/skills/ or ~/.agents/skills/ for every project. Each skill is a folder with a SKILL.md whose name matches the folder.",
      },
    ],
    body: () => import('@/content/articles/cursor-rules-vs-skills.mdx'),
  },
  {
    slug: 'claude-code-plugin-vs-skill',
    title: "Claude Code plugin vs skill: which should you install?",
    description:
      "A Claude Code skill is a SKILL.md folder. A plugin bundles skills with hooks, agents and MCP servers. When each fits, and why Pepper Me ships both.",
    topic: 'agent-skills',
    kind: 'comparison',
    query: "claude code plugin vs skill",
    date: '2026-12-27',
    faq: [
      {
        q: "Can a Claude Code plugin contain skills?",
        a: "Yes. A plugin is a directory of skills, agents, hooks, MCP servers and other parts. Its skills sit in skills/ and run as /plugin-name:skill-name.",
      },
      {
        q: "Should I install a skill or a plugin?",
        a: "Install the skill alone if all you need is its instructions, or if you want it in other agents too. Install the plugin when it adds hooks, agents or MCP servers you want, or for automatic updates from its marketplace.",
      },
      {
        q: "Why does my plugin skill have a colon in its name?",
        a: "Claude Code namespaces every plugin component under the plugin's name, so a skill called pepper-me in the pepper-me plugin runs as /pepper-me:pepper-me.",
      },
    ],
    body: () => import('@/content/articles/claude-code-plugin-vs-skill.mdx'),
  },
  {
    slug: 'brainstorm-or-brief',
    title: "Brainstorm with AI before coding, or write a brief?",
    description:
      "Brainstorm with AI when you don't know what to build yet. Brief when the what is settled and the details aren't. How to tell which you need, and how to do both.",
    topic: 'briefing-agents',
    kind: 'comparison',
    query: "brainstorm with ai before coding",
    date: '2026-12-27',
    faq: [
      {
        q: "Should I brainstorm with AI before I start coding?",
        a: "When you don't yet know what to build, yes. Ask for a few approaches with trade-offs and pick one. If you already know what you want, skip to a brief.",
      },
      {
        q: "What's the difference between a design doc and a brief?",
        a: "A design doc records the approach you picked and how it works. A brief records what the agent needs to start, like the goal, audience, scope and what done looks like. A brainstorm often ends in the first and leads to the second.",
      },
      {
        q: "Can one session include a brainstorm and a brief?",
        a: "Yes. Brainstorm until you pick an approach, then run a kickoff on it. With Pepper Me, typing pepper me after the brainstorm turns that chat's open questions into the first round.",
      },
    ],
    body: () => import('@/content/articles/brainstorm-or-brief.mdx'),
  },
  {
    slug: 'what-is-skill-md',
    title: "What is SKILL.md? The file, its frontmatter and folder",
    description:
      "SKILL.md is the required file in every agent skill. YAML frontmatter holds a name and description, and Markdown follows. The fields, folders and size limits.",
    topic: 'agent-skills',
    kind: 'glossary',
    query: "what is skill.md",
    date: '2026-12-27',
    faq: [
      {
        q: "Where does SKILL.md go?",
        a: "Inside a folder named after the skill, placed where your agent looks for skills. In Claude Code that's `.claude/skills/<name>/SKILL.md` for a project. Codex, Cursor and most others read `.agents/skills/`.",
      },
      {
        q: "How long should SKILL.md be?",
        a: "The Agent Skills specification recommends under 500 lines and a body under 5,000 tokens. Move long reference material into separate files and tell the agent when to read them.",
      },
      {
        q: "Is SKILL.md the same as AGENTS.md?",
        a: "They do different jobs. Agents that support AGENTS.md read it at the start of every session in a project. A SKILL.md loads only when a task matches its description.",
      },
    ],
    body: () => import('@/content/articles/what-is-skill-md.mdx'),
  },
  {
    slug: 'what-is-project-md',
    title: "What is a PROJECT.md file? Definition and format",
    description:
      "A PROJECT.md file tells an AI agent what a project is for, how to run it, which rules hold and what's still open. Its format, sections and the rules behind it.",
    topic: 'context-files',
    kind: 'glossary',
    query: "project.md file",
    date: '2026-12-27',
    skill: 'pepper-me-init',
    faq: [
      {
        q: "Is PROJECT.md a standard file name?",
        a: "It's a convention. Agents load AGENTS.md, CLAUDE.md or GEMINI.md on their own and read PROJECT.md when one of those files points to it. Pepper Me's init skill adds that pointer for you.",
      },
      {
        q: "How long should a PROJECT.md be?",
        a: "The pepper-me-init skill aims for under about 150 lines. Link to longer docs instead of copying them, and drop any section with nothing in it.",
      },
      {
        q: "Can I edit PROJECT.md by hand?",
        a: "Yes. It's plain Markdown. If you run `pepper me init` again later, it reads your edits, keeps every Decisions row and appends new ones.",
      },
    ],
    body: () => import('@/content/articles/what-is-project-md.mdx'),
  },
  {
    slug: 'what-is-a-context-window',
    title: "What is a context window? A plain definition",
    description:
      "A context window is everything an AI model can see while it replies, measured in tokens. Why it fills up, what happens when it does and how to keep it lean.",
    topic: 'context-engineering',
    kind: 'glossary',
    query: "what is a context window",
    date: '2026-12-27',
    faq: [
      {
        q: "Does the AI's reply count toward the context window?",
        a: "Yes. Anthropic and OpenAI both count output tokens, and reasoning or thinking tokens, toward the window along with your input.",
      },
      {
        q: "Is a bigger context window always better?",
        a: "It means you run out later. Recall still drops as the window fills, so a lean session tends to beat a full one.",
      },
      {
        q: "How do I see how much context Claude Code is using?",
        a: "Run `/context`. It shows a live breakdown by category with suggestions, and `/context all` lists usage per file.",
      },
    ],
    body: () => import('@/content/articles/what-is-a-context-window.mdx'),
  },
  {
    slug: 'what-is-a-task-brief',
    title: "What is a task brief? Definition and the four sizes",
    description:
      "A task brief is a short agreement on one piece of work, with the goal, audience, what done looks like and limits. Its four sizes, format and approval step.",
    topic: 'briefing-agents',
    kind: 'glossary',
    query: "what is a task brief",
    date: '2026-12-27',
    faq: [
      {
        q: "How long should a task brief be?",
        a: "As short as the task allows. A small fix needs one sentence with the goal and what done looks like. A risky change may need a page with conflicts and open questions.",
      },
      {
        q: "Does the agent start before the brief is approved?",
        a: "In Pepper Me, it waits for your approval by default. An auto start setting skips the approval step, and the brief is still shown in chat.",
      },
      {
        q: "Where is the brief saved?",
        a: "Pepper Me saves it to `.pepper-me/brief.md` by default and also shows it in chat. You can change the path or turn saving off in the config.",
      },
    ],
    body: () => import('@/content/articles/what-is-a-task-brief.mdx'),
  },
  {
    slug: 'what-is-a-clarifying-question',
    title: "What is a clarifying question? Examples for people and AI",
    description:
      "A clarifying question pins down what a request means before work starts. Examples, what makes one good, how it differs from probing and how AI should ask.",
    topic: 'briefing-agents',
    kind: 'glossary',
    query: "what is a clarifying question",
    date: '2026-12-27',
    faq: [
      {
        q: "How many clarifying questions should an AI ask?",
        a: "As few as cover the costly unknowns. Pepper Me's default depth allows up to three rounds and its mild setting allows one. Then it turns what's left into stated assumptions.",
      },
      {
        q: "Is asking clarifying questions a sign the AI is less capable?",
        a: "No. A question about a real gap saves a wrong first draft. Asking about what the repo or chat already says is the habit to avoid.",
      },
      {
        q: "Can I stop an AI from asking too many questions?",
        a: "Yes. In Pepper Me, say \"go\", \"enough\" or \"write it\" and it writes the brief right away. You can also cap the total with the max_questions setting.",
      },
    ],
    body: () => import('@/content/articles/what-is-a-clarifying-question.mdx'),
  },
  {
    slug: 'what-is-a-claude-code-plugin-marketplace',
    title: "What is a Claude Code plugin marketplace?",
    description:
      "A Claude Code plugin marketplace is a repo or folder with a marketplace.json that lists plugins. What goes in the file, how to add one and how updates work.",
    topic: 'agent-skills',
    kind: 'glossary',
    query: "claude code plugin marketplace",
    date: '2026-12-27',
    faq: [
      {
        q: "Is there an official Claude Code plugin marketplace?",
        a: "Yes. Anthropic's is called claude-plugins-official, and Claude Code adds it the first time you start an interactive terminal session.",
      },
      {
        q: "Can I host a marketplace without GitHub?",
        a: "Yes. Marketplace add accepts any git URL, a local path or an https link to a marketplace.json file.",
      },
      {
        q: "Do I need a marketplace to install a plugin?",
        a: "For a regular install, yes. The install command takes a plugin name and the marketplace it comes from. Adding a marketplace takes one command, and a repo can be its own marketplace, as Pepper Me's is.",
      },
    ],
    body: () => import('@/content/articles/what-is-a-claude-code-plugin-marketplace.mdx'),
  },
  {
    slug: 'what-are-claude-code-hooks',
    title: "What are Claude Code hooks? Definition and main events",
    description:
      "Claude Code hooks are commands that run at set points in a session, like before a tool call or when Claude stops. The main events, where they go and blocking.",
    topic: 'agent-skills',
    kind: 'glossary',
    query: "what are claude code hooks",
    date: '2026-12-27',
    faq: [
      {
        q: "What is the difference between a hook and a CLAUDE.md instruction?",
        a: "The model reads CLAUDE.md and decides how to follow it. A hook runs every time its event fires, so use one for anything that must always happen.",
      },
      {
        q: "Can a hook stop Claude from running a command?",
        a: "Yes. A PreToolUse hook that exits with code 2 blocks the tool call, and its error output tells Claude why.",
      },
      {
        q: "How do I see which hooks are active?",
        a: "Type /hooks in a Claude Code terminal session. It opens a read-only list that shows what each hook runs and which settings file or plugin defined it.",
      },
    ],
    body: () => import('@/content/articles/what-are-claude-code-hooks.mdx'),
  },
  {
    slug: 'what-is-agentic-coding',
    title: "What is agentic coding? Definition and where context matters",
    description:
      "Agentic coding is when an AI agent reads, edits, runs and checks code in a loop toward a goal you set. How it differs from AI-assisted coding and what it needs.",
    topic: 'context-engineering',
    kind: 'glossary',
    query: "what is agentic coding",
    date: '2026-12-27',
    faq: [
      {
        q: "Is agentic coding the same as vibe coding?",
        a: "They overlap. Vibe coding usually means accepting AI output without reading it closely. Agentic coding describes how the tool works, and you can review every step or none.",
      },
      {
        q: "Do I need to know how to code to use agentic coding tools?",
        a: "It helps for reviewing the work. People who don't code use these tools too, with clear goals and a careful look at the result.",
      },
      {
        q: "What should I give an AI coding agent before it starts?",
        a: "The goal, who it's for, what done looks like and any constraints. A short project file covers the standing facts, and a brief covers the task.",
      },
    ],
    body: () => import('@/content/articles/what-is-agentic-coding.mdx'),
  },
  {
    slug: 'askuserquestion-claude-code',
    title: "What is AskUserQuestion in Claude Code?",
    description:
      "AskUserQuestion is the Claude Code tool that asks multiple-choice questions as cards. Its limits, how skills like Pepper Me use it and how to hook it.",
    topic: 'agent-skills',
    kind: 'glossary',
    query: "claude code AskUserQuestion",
    date: '2026-12-27',
    faq: [
      {
        q: "How many questions can AskUserQuestion ask at once?",
        a: "One to four per call, each with two to four options. A skill that needs more asks in several rounds.",
      },
      {
        q: "Can I answer an AskUserQuestion card with my own text?",
        a: "Yes. In Claude Code you can type your own answer in the Other row.",
      },
      {
        q: "Does AskUserQuestion work in subagents?",
        a: "Not currently. Anthropic's docs say it isn't available in subagents spawned with the Agent tool, so questions have to come from the main session.",
      },
    ],
    body: () => import('@/content/articles/askuserquestion-claude-code.mdx'),
  },
  {
    slug: 'what-is-a-vague-prompt',
    title: "What is a vague prompt? Definition and examples",
    description:
      "A vague prompt leaves the AI to guess something that changes the answer, like the goal or what done looks like. Examples, why it fails and how to fix it fast.",
    topic: 'prompting',
    kind: 'glossary',
    query: "what is a vague prompt",
    date: '2026-12-27',
    faq: [
      {
        q: "Is a short prompt always vague?",
        a: "No. A short prompt is fine when it names a specific thing to do. \"Rename getUser to fetchUser everywhere\" is five words and clear. \"Fix the bug\" is three words and leaves the agent to guess which bug.",
      },
      {
        q: "What's the difference between a vague prompt and an ambiguous one?",
        a: "They overlap. An ambiguous prompt has two or more readings. A vague prompt is missing a detail the AI needs. The fix for both is to answer the open question in the prompt.",
      },
      {
        q: "Does the prompt check rewrite my prompt?",
        a: "No. It asks one question and adds your answer to the prompt as a single line. The rest of your prompt stays as you typed it.",
      },
    ],
    body: () => import('@/content/articles/what-is-a-vague-prompt.mdx'),
  },
  {
    slug: 'project-md-template',
    title: "PROJECT.md template for AI agents, sections explained",
    description:
      "A copyable PROJECT.md template for AI agents with purpose, commands, rules, open items and decisions, plus the version header, pointer block and an example.",
    topic: 'context-files',
    kind: 'template',
    query: "project.md template",
    date: '2026-12-27',
    skill: 'pepper-me-init',
    faq: [
      {
        q: "Do I need every section in the template?",
        a: "No. Delete any section you can't fill. An empty heading tells the agent nothing, and the pepper-me-init skill drops them too.",
      },
      {
        q: "Can I use this template without Pepper Me?",
        a: "Yes. It's plain Markdown. Fill it by hand and add the pointer block to AGENTS.md or CLAUDE.md yourself.",
      },
      {
        q: "How often should I update PROJECT.md?",
        a: "Whenever something is decided or changes. Add a Decisions row, bump the version and date, and move answered open items out of the list.",
      },
    ],
    body: () => import('@/content/articles/project-md-template.mdx'),
  },
  {
    slug: 'task-brief-questions-checklist',
    title: "7 questions to ask before starting a project with AI",
    description:
      "Seven questions to ask before starting a project with an AI agent, from why it matters to what you haven't mentioned. A copyable checklist mapped to a brief.",
    topic: 'briefing-agents',
    kind: 'template',
    query: "questions to ask before starting a project",
    date: '2026-12-27',
    faq: [
      {
        q: "Do small tasks need all seven questions?",
        a: "No. A small task needs the goal and what done looks like, often in one sentence. Add the others as the task gets bigger or riskier.",
      },
      {
        q: "Which of the seven questions matter most?",
        a: "Why, who and done. Pepper Me settles those three before anything else, because every later answer depends on them.",
      },
      {
        q: "Can an AI ask these questions for me?",
        a: "Yes. Typing pepper me before a task starts an interview that asks only what the repo and chat don't already answer, ranked by the cost of a wrong guess.",
      },
    ],
    body: () => import('@/content/articles/task-brief-questions-checklist.mdx'),
  },
  {
    slug: 'decision-log-template',
    title: "Decision log template for AI agents",
    description:
      "A copyable decision log template for AI agents, with a dated table of decisions, answers and sources, real rows from our repo and how to record a change.",
    topic: 'context-files',
    kind: 'template',
    query: "decision log template",
    date: '2026-12-27',
    skill: 'pepper-me-init',
    faq: [
      {
        q: "How is a decision log different from an ADR?",
        a: "An architecture decision record is a short file per decision with context, the decision, status and consequences. A decision log puts one row per decision in a single table, which is easier for an agent to read in one pass.",
      },
      {
        q: "Should I delete old decisions?",
        a: "No. Keep them and add a new row when an answer changes. The old row plus the new one shows the agent what changed and when.",
      },
      {
        q: "How many decisions is too many for a context file?",
        a: "When the table gets long, keep each answer short and link to the issue or doc that holds the detail. Pepper Me's init skill aims to keep all of PROJECT.md under about 150 lines.",
      },
    ],
    body: () => import('@/content/articles/decision-log-template.mdx'),
  },
  {
    slug: 'feature-request-template-ai',
    title: "Feature request template for AI coding agents",
    description:
      "A feature request template a PM can paste into Claude Code, Codex or Cursor, covering goal, audience, done, constraints and scope, plus a filled-in example.",
    topic: 'beyond-code',
    kind: 'template',
    query: "feature request template",
    date: '2026-12-27',
    faq: [
      {
        q: "How is this different from a user story?",
        a: "A user story says who wants what and why, in one sentence. This template keeps that and adds what done looks like, constraints and what's out of scope, which an agent needs before it starts changing code.",
      },
      {
        q: "Should I include technical details?",
        a: "Only when they're constraints, such as a system you can't touch. The agent reads the codebase, so describe the outcome and let it work out the approach.",
      },
      {
        q: "Can I use this template with any AI coding agent?",
        a: "Yes. It's plain Markdown. Paste it into Claude Code, Codex, Cursor or any agent that reads your project.",
      },
    ],
    body: () => import('@/content/articles/feature-request-template-ai.mdx'),
  },
  {
    slug: 'bug-report-template-ai',
    title: "How to report a bug to Claude Code, with a template",
    description:
      "How to report a bug to Claude Code or any AI agent, with repro steps, expected and actual results, what you tried and what fixed means. A copyable template.",
    topic: 'why-agents-go-wrong',
    kind: 'template',
    query: "how to report a bug to claude code",
    date: '2026-12-27',
    faq: [
      {
        q: "What is the most important part of a bug report for an AI agent?",
        a: "The steps to reproduce it. With a command that shows the bug, the agent can confirm the fix itself instead of guessing.",
      },
      {
        q: "Should I paste the whole stack trace?",
        a: "Yes. Paste the exact error text, or pipe a long log in from your shell. The exact text is easier for an agent to search for in your code than a description.",
      },
      {
        q: "Does this template work outside Claude Code?",
        a: "Yes. It's plain text. Paste it into Codex, Cursor or any agent that can run commands in your project.",
      },
    ],
    body: () => import('@/content/articles/bug-report-template-ai.mdx'),
  },
  {
    slug: 'skill-md-template',
    title: "SKILL.md template for agent skills, with notes",
    description:
      "A copyable SKILL.md template with frontmatter, numbered steps, defaults, a fallback and a red-flags table, plus the folder layout and notes on each part.",
    topic: 'agent-skills',
    kind: 'template',
    query: "skill.md template",
    date: '2026-12-27',
    faq: [
      {
        q: "What are the required fields in a SKILL.md?",
        a: "Only name and description are required. The Agent Skills specification also allows license, compatibility, metadata and allowed-tools.",
      },
      {
        q: "Does the same SKILL.md work in Claude Code, Codex and Cursor?",
        a: "The format is shared, so one file can work across agents. Tools differ, so add a fallback for anything the skill needs that an agent may not have, such as a question card.",
      },
      {
        q: "How long should a SKILL.md be?",
        a: "The specification recommends under 500 lines. Move long reference material into separate files and tell the agent when to read them.",
      },
    ],
    body: () => import('@/content/articles/skill-md-template.mdx'),
  },
  {
    slug: 'open-items-for-agents',
    title: "How to tell an AI agent what is undecided",
    description:
      "Tell an AI agent what is undecided with an Open items list in your context file. Give each line a date and source, plus one rule that says ask instead of guess.",
    topic: 'context-files',
    kind: 'guide',
    query: "tell ai agent what is undecided",
    date: '2026-12-27',
    skill: 'pepper-me-init',
    faq: [
      {
        q: "Won't the agent ask about every open item?",
        a: "It shouldn't. Only items that bear on the current task are worth raising. Pepper Me treats Open items as candidate questions and asks only when one matters to what you asked for.",
      },
      {
        q: "Where does an open item go once it's answered?",
        a: "Into your decision log as a dated row, and the line comes off the Open items list. The row keeps the answer and when it was settled, so the agent can see why.",
      },
      {
        q: "Does this work in CLAUDE.md too?",
        a: "Yes. The list and the rule are plain Markdown, so any context file the agent reads will do. Put the rule where the agent reads it at the start of every session.",
      },
    ],
    body: () => import('@/content/articles/open-items-for-agents.mdx'),
  },
  {
    slug: 'what-is-compaction',
    title: "What is compaction in Claude Code?",
    description:
      "Compaction is how Claude Code summarizes a long conversation to fit its context window. See what it keeps, what it can lose and how to keep what matters.",
    topic: 'context-engineering',
    kind: 'glossary',
    query: "what is compaction in claude code",
    date: '2026-12-27',
    faq: [
      {
        q: "What is the difference between /compact and /clear?",
        a: "/compact keeps the same conversation and swaps its history for a summary. /clear starts a new conversation with empty context. Use the first to keep going on one task and the second when you start a new one.",
      },
      {
        q: "Can I change when auto-compact runs?",
        a: "Yes. Run /autocompact with a size such as 500k to set how full the window gets before Claude Code compacts. Pass auto to go back to the default for your model.",
      },
      {
        q: "Why did Claude Code forget my instructions after compacting?",
        a: "The summary keeps your requests and key code but can drop detailed instructions from early in the chat. Put rules you need every time in the project-root CLAUDE.md, which is reloaded from disk after compaction.",
      },
    ],
    body: () => import('@/content/articles/what-is-compaction.mdx'),
  },
  {
    slug: 'what-is-a-subagent',
    title: "What is a subagent? Claude Code subagents explained",
    description:
      "A subagent is a separate AI agent that takes one job in its own context window and returns a short result. Here is when to use one and how to set it up.",
    topic: 'agent-skills',
    kind: 'glossary',
    query: "what is a subagent",
    date: '2026-12-27',
    faq: [
      {
        q: "Does a subagent share my conversation?",
        a: "No. Each subagent runs in its own context window with its own system prompt. It starts from the task it was given and returns a result to your main conversation.",
      },
      {
        q: "Where do Claude Code subagents live?",
        a: "In .claude/agents/ for the current project, or ~/.claude/agents/ for all your projects. Each one is a Markdown file with a description that tells Claude when to use it.",
      },
    ],
    body: () => import('@/content/articles/what-is-a-subagent.mdx'),
  },
  {
    slug: 'what-is-a-slash-command',
    title: "Claude Code slash commands: what they are",
    description:
      "Claude Code slash commands are built-in controls or skills you start by typing a slash. See how they differ from skills and how to write a custom one.",
    topic: 'agent-skills',
    kind: 'glossary',
    query: "claude code slash commands",
    date: '2026-12-27',
    faq: [
      {
        q: "Are slash commands and skills the same thing in Claude Code?",
        a: "Nearly. Custom commands were merged into skills, and both can be started by typing a slash and the name. A skill can also load on its own when your request matches its description.",
      },
      {
        q: "Where do custom slash commands live?",
        a: "The older format lives in .claude/commands/ as one Markdown file per command. New ones should be skills, each in its own folder with a SKILL.md.",
      },
      {
        q: "How do I see every slash command I can use?",
        a: "Type a slash in Claude Code to see the list, then keep typing letters to filter it.",
      },
    ],
    body: () => import('@/content/articles/what-is-a-slash-command.mdx'),
  },
  {
    slug: 'what-is-mcp',
    title: "What is MCP? The Model Context Protocol explained",
    description:
      "MCP is an open standard that connects AI apps like Claude Code to outside tools and data. Here is what an MCP server does and how it differs from a skill.",
    topic: 'agent-skills',
    kind: 'glossary',
    query: "what is mcp",
    date: '2026-12-27',
    faq: [
      {
        q: "What does MCP stand for?",
        a: "Model Context Protocol. It's an open-source standard for connecting AI applications to outside tools and data.",
      },
      {
        q: "Does Claude support MCP?",
        a: "Yes. Claude Code connects to MCP servers you add with the claude mcp add command, and then it can use the tools those servers expose.",
      },
      {
        q: "Do I need MCP to use agent skills?",
        a: "No. A skill is a folder with a SKILL.md file that the agent reads. It works on its own, and it can also tell the agent how to use an MCP server you've connected.",
      },
    ],
    body: () => import('@/content/articles/what-is-mcp.mdx'),
  },
  {
    slug: 'agents-md-monorepo',
    title: "AGENTS.md in a monorepo: root and nested files",
    description:
      "How to set up AGENTS.md in a monorepo with one root file and one per package, which file each agent reads, and how to keep the levels from conflicting.",
    topic: 'context-files',
    kind: 'guide',
    query: "agents.md monorepo",
    date: '2026-12-27',
    skill: 'pepper-me-init',
    faq: [
      {
        q: "Does every package need its own AGENTS.md?",
        a: "No. Add one only where a package has its own commands or rules. A package that follows the root rules can rely on the root file.",
      },
      {
        q: "What happens if the root and a package disagree?",
        a: "In most agents the closer file wins, but some combine both and leave the model to sort it out. Keep each rule in one place, and write any exception in the package file with the rule it replaces.",
      },
      {
        q: "Do nested files work the same for CLAUDE.md?",
        a: "Not quite. Claude Code loads CLAUDE.md files above your working folder at launch and loads subfolder files once it touches a file there. It joins them all instead of letting one override another.",
      },
    ],
    body: () => import('@/content/articles/agents-md-monorepo.mdx'),
  },
  {
    slug: 'ai-agents-for-marketing-work',
    title: "Claude for marketing tasks: brief it like a freelancer",
    description:
      "Use Claude for marketing tasks the way you'd brief a freelancer. Give it a goal, an audience and a finish line, and let it ask about the gaps before it writes.",
    topic: 'beyond-code',
    kind: 'guide',
    query: "claude for marketing tasks",
    date: '2026-12-27',
    skill: 'pepper-me',
    faq: [
      {
        q: "Does a kickoff work for non-code tasks?",
        a: "Yes. Pepper Me's own README example is a pricing page, and pepper chat has task types for campaigns, research briefs, decks, hires, purchases and decision memos.",
      },
      {
        q: "How do I keep brand rules in front of the agent?",
        a: "Put them in a file the agent reads every session, such as PROJECT.md in a project folder. A conflict check can then catch an answer that breaks one.",
      },
      {
        q: "Will the agent post or send things without asking?",
        a: "No. With pepper chat, approving the brief starts the work but never approves sending, paying, signing or deleting. The agent's own approval step still applies.",
      },
    ],
    body: () => import('@/content/articles/ai-agents-for-marketing-work.mdx'),
  },
  {
    slug: 'install-skills-qwen-code',
    title: "How to install Qwen Code skills and extensions",
    description:
      "Install Qwen Code skills with qwen extensions install or by copying a SKILL.md folder into ~/.qwen/skills/, then check it loaded in the /skills panel.",
    topic: 'install',
    kind: 'install',
    query: "qwen code skills",
    date: '2026-12-27',
    faq: [
      {
        q: "Where does Qwen Code look for skills?",
        a: "In ~/.qwen/skills/ for every project and .qwen/skills/ inside a project. It also reads ~/.agents/skills/ and .agents/skills/, plus skills from installed extensions.",
      },
      {
        q: "Can Qwen Code install Claude plugins or Gemini extensions?",
        a: "Its docs say both are converted to Qwen Code format during installation. You install them with the same qwen extensions install command.",
      },
      {
        q: "Do I need to restart Qwen Code after installing?",
        a: "After the shell command, yes. Changes from CLI commands reach running sessions on restart. The in-session /extensions commands take effect right away.",
      },
    ],
    body: () => import('@/content/articles/install-skills-qwen-code.mdx'),
  },
  {
    slug: 'install-plugins-grok-build',
    title: "How to install Grok Build CLI plugins and skills",
    description:
      "Install Grok Build CLI plugins with grok plugin install and --trust, check them with grok plugin list, or copy a skill folder into ~/.agents/skills/.",
    topic: 'install',
    kind: 'install',
    query: "grok build cli plugins",
    date: '2026-12-27',
    faq: [
      {
        q: "What does --trust do in grok plugin install?",
        a: "It confirms you trust the source. Without it, Grok shows the source, warns that the plugin's hooks, MCP servers and skills will be activated, then stops.",
      },
      {
        q: "How do I update or remove a Grok Build plugin?",
        a: "Run grok plugin update with the plugin name, or leave the name off to update every plugin. Run grok plugin uninstall with the name to remove one.",
      },
      {
        q: "Where does Grok Build look for skills?",
        a: "In ~/.grok/skills/ for you, ./.grok/skills/ in a project, ~/.agents/skills/, and the skills folder of any enabled plugin.",
      },
    ],
    body: () => import('@/content/articles/install-plugins-grok-build.mdx'),
  },
  {
    slug: 'agents-md-vs-readme',
    title: "AGENTS.md vs README: who each file is for",
    description:
      "In AGENTS.md vs README, the README tells people what a project is and how to start, and AGENTS.md tells agents how to work in it. Here is what goes where.",
    topic: 'context-files',
    kind: 'comparison',
    query: "agents.md vs readme",
    date: '2026-12-27',
    skill: 'pepper-me',
    faq: [
      {
        q: "Can AGENTS.md replace the README?",
        a: "No. People still need a README to learn what the project is and how to start. AGENTS.md is written for agents doing the work, so it skips the parts a newcomer needs.",
      },
      {
        q: "Does AGENTS.md need special fields?",
        a: "No. The agents.md FAQ says it is standard Markdown with any headings you like. The agent reads the text as written.",
      },
      {
        q: "Should my README link to AGENTS.md?",
        a: "It can. A one-line mention under contributing tells human contributors where the agent rules live, so they can update both when something changes.",
      },
    ],
    body: () => import('@/content/articles/agents-md-vs-readme.mdx'),
  },
]

// Fail the build on a bad registry entry instead of publishing "Invalid Date".
const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/
for (const a of ARTICLES) {
  for (const d of [a.date, a.updated]) {
    if (d !== undefined && (!ISO_DATE.test(d) || Number.isNaN(Date.parse(`${d}T00:00:00Z`)))) {
      throw new Error(`Article "${a.slug}": bad date "${d}". Use YYYY-MM-DD.`)
    }
  }
}
const TOPIC_SLUGS = new Set<string>(TOPICS.map((t) => t.slug))
for (const a of ARTICLES) {
  if (!TOPIC_SLUGS.has(a.topic)) throw new Error(`Article "${a.slug}": unknown topic "${a.topic}".`)
}
if (new Set(ARTICLES.map((a) => a.slug)).size !== ARTICLES.length) {
  throw new Error('Duplicate article slug in lib/articles.ts')
}

export function getArticles(): Article[] {
  return [...ARTICLES].sort((a, b) => b.date.localeCompare(a.date))
}

export function getArticlesByTopic(topic: string): Article[] {
  return getArticles().filter((a) => a.topic === topic)
}

export function getArticle(slug: string): Article | undefined {
  return ARTICLES.find((a) => a.slug === slug)
}

export function lastUpdated(a: Article): string {
  return a.updated ?? a.date
}

export function formatDate(iso: string, month: 'long' | 'short' = 'long'): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString('en-US', {
    year: 'numeric',
    month,
    day: 'numeric',
    timeZone: 'UTC',
  })
}
