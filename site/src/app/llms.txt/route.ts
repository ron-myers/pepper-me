import { getArticles } from '@/lib/articles'
import { TOPICS } from '@/lib/topics'
import { getVersion, REPO_URL, SITE_URL } from '@/lib/site'

export const dynamic = 'force-static'

export function GET() {
  const articles = getArticles()
  // Articles grouped under their topic hub, so an agent can find the right one fast.
  const articleList = articles.length
    ? `## Articles\n\n${TOPICS.map((t) => {
        const inTopic = articles.filter((a) => a.topic === t.slug)
        if (!inTopic.length) return ''
        const items = inTopic.map((a) => `- [${a.title}](${SITE_URL}/articles/${a.slug}): ${a.description}`).join('\n')
        return `### [${t.name}](${SITE_URL}/topics/${t.slug})\n\n${items}\n\n`
      }).join('')}`
    : ''
  const body = `# Pepper Me

> Skills that give your agent the context it needs to do its best work. Agents get the one-line task; Pepper Me gives them the kickoff meeting. Current version: ${getVersion()}.

Pepper Me is a set of agent skills. It works in Claude Code, Gemini CLI, GitHub Copilot CLI, Codex, Cursor, Antigravity, Devin CLI, Factory Droid, Grok Build CLI, Kimi Code, OpenCode, Pi, Qwen Code, Hermes Agent and Muse Code. Each skill is a short, structured conversation that makes sure your agent has what it needs before it starts.

## Skills

- [pepper-me](${SITE_URL}/skills/pepper-me): Type \`pepper me\`. A kickoff meeting before any task. The agent reads the room, reflects back, asks what's missing, checks for conflicts, and writes a brief you approve. One closing card asks "Before I write the brief: anything missing or risky?" (set \`ask_what_i_missed\` to \`off\` to skip it). The full brief shows in chat before the approve card, even when saved to a file. By default, work starts only after you say yes.
- [pepper-me-init](${SITE_URL}/skills/pepper-me-init): Type \`pepper me init\`. Reads your repo, asks only what it can't find, and writes PROJECT.md. The full file shows in chat before you approve it.
- [pepper-me-chat](${SITE_URL}/skills/pepper-me-chat): Type \`pepper chat\`. A short kickoff for always-on personal agents (Grok Bot, OpenAI Dots, Claude Duet, Meta Muse) and chats with no project folder. Not yet run in these agents. It asks before searching past chats or reading connected apps (\`references/context-sources.md\`). Several agents on one task can share a workstream note with a \`pepper_workstream: v1\` header (\`references/workstream.md\`). The brief and the note never approve sending, paying, signing or deleting.
- [pepper-me-feedback](${SITE_URL}/skills/pepper-me-feedback): Type \`pepper me feedback\`. Changes your settings, opens a GitHub issue, or drafts an email, and acts only after you confirm.

Hooks (Claude Code only): \`pepper me hooks on\` routes the agent's questions through pepper me with a \`PreToolUse\` hook on \`AskUserQuestion\` and a \`Stop\` hook. It asks first. \`off\` removes them, \`status\` shows them and \`reset\` also clears consent. \`pepper me doctor\` checks and repairs the setup, with consent. The hook script needs \`sh\` and \`jq\`. Without \`jq\` the hooks stay silent.

## Install

skills.sh (Claude Code, Codex, Cursor and other agents):

\`\`\`
npx skills add ron-myers/pepper-me
\`\`\`

Claude Code plugin:

\`\`\`
/plugin marketplace add ron-myers/pepper-me
/plugin install pepper-me@pepper-me
\`\`\`

Gemini CLI:

\`\`\`
gemini extensions install ${REPO_URL}
\`\`\`

GitHub Copilot CLI:

\`\`\`
copilot plugin marketplace add ron-myers/pepper-me
copilot plugin install pepper-me@pepper-me
\`\`\`

Antigravity:

\`\`\`
agy plugin install ${REPO_URL}
\`\`\`

Devin CLI:

\`\`\`
devin plugins install ron-myers/pepper-me
\`\`\`

Factory Droid:

\`\`\`
droid plugin marketplace add ron-myers/pepper-me
droid plugin install pepper-me@pepper-me
\`\`\`

Grok Build CLI:

\`\`\`
grok plugin install ron-myers/pepper-me --trust
\`\`\`

Kimi Code:

\`\`\`
/plugins install https://github.com/ron-myers/pepper-me
\`\`\`

OpenCode:

\`\`\`
git clone https://github.com/ron-myers/pepper-me.git
# then add to opencode.json: "skills": ["/path/to/pepper-me/skills"]
\`\`\`

Pi:

\`\`\`
pi install git:github.com/ron-myers/pepper-me
\`\`\`

Qwen Code:

\`\`\`
qwen extensions install ron-myers/pepper-me
\`\`\`

Hermes Agent:

\`\`\`
hermes plugins install ron-myers/pepper-me --enable
\`\`\`

Muse Code:

\`\`\`
git clone https://github.com/ron-myers/pepper-me.git
cd pepper-me
muse plugins install ./
muse plugins approve pepper-me
\`\`\`

Manual: copy a folder from \`skills/\` into \`~/.claude/skills/\` (Claude Code) or \`~/.agents/skills/\` (Codex).

Each agent has a tool-mapping note in \`skills/*/references/<agent>-tools.md\`. Other-session lookup reads Claude Code transcripts, so it works only in Claude Code.

Desktop apps and IDEs (Claude Desktop and its Code tab, ChatGPT and Codex, Cursor, GitHub Copilot in VS Code, Visual Studio and JetBrains, JetBrains Junie, Windsurf (Devin Desktop), Antigravity, Conductor, Zed, Cline, Warp and more): [step-by-step install](${SITE_URL}/install/desktop).

${articleList}## Links

- [Hooks: route questions through pepper me (Claude Code only)](${SITE_URL}/skills/pepper-me/hooks)
- [Prompt check: one question before a vague prompt is sent (Claude Code plugin only)](${SITE_URL}/skills/pepper-me/prompt-check)
- [Install in desktop apps and IDEs](${SITE_URL}/install/desktop)
- [Personal agents: what each vendor documents](${SITE_URL}/install/personal-agents)
- [Changelog](${SITE_URL}/changelog)
- [Source and README](${REPO_URL})
- [Skill source: pepper-me](${REPO_URL}/blob/stable/skills/pepper-me/SKILL.md)
- [Skill source: pepper-me-init](${REPO_URL}/blob/stable/skills/pepper-me-init/SKILL.md)
- [Skill source: pepper-me-chat](${REPO_URL}/blob/stable/skills/pepper-me-chat/SKILL.md)
- [Skill source: pepper-me-feedback](${REPO_URL}/blob/stable/skills/pepper-me-feedback/SKILL.md)
- [Contributing](${REPO_URL}/blob/stable/CONTRIBUTING.md)

License: MIT.
`
  return new Response(body, { headers: { 'content-type': 'text/plain; charset=utf-8' } })
}
