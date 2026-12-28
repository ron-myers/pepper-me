// One source for the paste-into-your-agent install prompt. The home page hero,
// /install/desktop and the README all render from here. The README copy is
// written and checked by scripts/install-prompt.mts, which runs before every build.
// Keep this file free of imports so that script can load it with plain Node.
// Every path and command here comes from /install/desktop or the README, which
// take them from each vendor's docs. Don't add one that isn't documented there.

export const REPO = 'github.com/ron-myers/pepper-me'

const SKILLS = 'pepper-me, pepper-me-init, pepper-me-chat and pepper-me-feedback'

type Method =
  | { kind: 'folder'; path: string }
  | { kind: 'command'; cmd: string }
  | { kind: 'upload'; zip: 'folder' | 'contents'; where: string }

// `id` is the section id on /install/desktop, so a per-app prompt can sit in its section.
export const TARGETS: { id: string; name: string; method: Method }[] = [
  { id: 'claude-desktop-code-tab', name: 'Claude Code (terminal, Desktop Code tab, Conductor)', method: { kind: 'folder', path: '~/.claude/skills/' } },
  { id: 'chatgpt-desktop-app', name: 'Codex', method: { kind: 'folder', path: '~/.agents/skills/' } },
  { id: 'cursor', name: 'Cursor', method: { kind: 'folder', path: '~/.agents/skills/' } },
  { id: 'grok-build-agents-window', name: 'Grok Build', method: { kind: 'folder', path: '~/.agents/skills/' } },
  { id: 'goose-desktop', name: 'goose', method: { kind: 'folder', path: '~/.agents/skills/' } },
  { id: 'warp', name: 'Warp', method: { kind: 'folder', path: '~/.agents/skills/' } },
  { id: 'zed', name: 'Zed', method: { kind: 'folder', path: '~/.agents/skills/' } },
  { id: 'jetbrains-junie', name: 'JetBrains Junie', method: { kind: 'folder', path: '~/.agents/skills/' } },
  { id: 'kilo-code', name: 'Kilo Code', method: { kind: 'folder', path: '~/.agents/skills/' } },
  { id: 'android-studio', name: 'Android Studio', method: { kind: 'folder', path: '~/.agents/skills/' } },
  { id: 'opencode-ide-extension', name: 'OpenCode', method: { kind: 'folder', path: '~/.agents/skills/' } },
  { id: 'github-copilot-in-visual-studio', name: 'Copilot in Visual Studio', method: { kind: 'folder', path: '~/.agents/skills/' } },
  { id: 'windsurf-devin-desktop', name: 'Windsurf (Devin Desktop)', method: { kind: 'folder', path: '~/.agents/skills/' } },
  { id: 'factory-app', name: 'Factory', method: { kind: 'folder', path: '~/.agents/skills/' } },
  { id: 'github-copilot-in-vs-code', name: 'Copilot in VS Code', method: { kind: 'folder', path: '~/.copilot/skills/' } },
  { id: 'github-copilot-in-jetbrains-ides', name: 'Copilot in JetBrains', method: { kind: 'folder', path: '~/.copilot/skills/' } },
  { id: 'antigravity', name: 'Antigravity', method: { kind: 'folder', path: '~/.gemini/config/skills/' } },
  { id: 'cline', name: 'Cline', method: { kind: 'folder', path: '~/.cline/skills/' } },
  { id: 'trae', name: 'Trae', method: { kind: 'folder', path: '~/.trae/skills/' } },
  { id: 'kiro', name: 'Kiro', method: { kind: 'folder', path: '~/.kiro/skills/' } },
  { id: 'hermes-desktop', name: 'Hermes', method: { kind: 'folder', path: '~/.hermes/skills/' } },
  { id: 'gemini-cli', name: 'Gemini CLI', method: { kind: 'command', cmd: 'gemini extensions install https://github.com/ron-myers/pepper-me' } },
  { id: 'copilot-cli', name: 'Copilot CLI', method: { kind: 'command', cmd: 'copilot plugin marketplace add ron-myers/pepper-me, then copilot plugin install pepper-me@pepper-me' } },
  { id: 'pi', name: 'Pi', method: { kind: 'command', cmd: 'pi install git:github.com/ron-myers/pepper-me' } },
  { id: 'qwen-code', name: 'Qwen Code', method: { kind: 'command', cmd: 'qwen extensions install ron-myers/pepper-me' } },
  { id: 'devin-cli', name: 'Devin CLI', method: { kind: 'command', cmd: 'devin plugins install ron-myers/pepper-me' } },
  { id: 'muse-code', name: 'Muse Code', method: { kind: 'command', cmd: 'git clone https://github.com/ron-myers/pepper-me.git, then in the clone muse plugins install ./ and muse plugins approve pepper-me' } },
  {
    id: 'claude-desktop',
    name: 'Claude Desktop (chat)',
    method: { kind: 'upload', zip: 'folder', where: 'Settings > Capabilities: turn on code execution, then Customize > Skills > + > Create skill > Upload a skill' },
  },
  {
    id: 'chatgpt-desktop-app',
    name: 'ChatGPT (chat skills)',
    method: { kind: 'upload', zip: 'folder', where: "Plugins > Plugin Directory > Skills > Add > Upload from your computer (OpenAI's docs don't name a file format)" },
  },
  {
    id: 'perplexity-desktop-app',
    name: 'Perplexity',
    method: { kind: 'upload', zip: 'contents', where: 'Plugins > Add custom > Upload plugin or skill, or Settings > Import from an agent you already installed it in' },
  },
]

const HOME = '~ means my home folder (%USERPROFILE% on Windows).'
const GET = 'Clone the repo to a temp folder, or download its ZIP if git is missing.'
const ZIPS: Record<'folder' | 'contents', string> = {
  folder: 'the folder itself at the root',
  contents: 'SKILL.md at the root',
}

/** The universal prompt: detect, show the plan, wait for yes, install, report. */
export function universalPrompt(): string {
  const byPath = new Map<string, string[]>()
  const commands: string[] = []
  const uploads: string[] = []
  for (const t of TARGETS) {
    const m = t.method
    if (m.kind === 'folder') byPath.set(m.path, [...(byPath.get(m.path) ?? []), t.name])
    else if (m.kind === 'command') commands.push(`- ${t.name}: ${m.cmd}`)
    else uploads.push(`- ${t.name}: one ZIP per skill, with ${ZIPS[m.zip]}. Upload at ${m.where}.`)
  }
  const folders = [...byPath].map(([path, names]) => `- ${path}: ${names.join(', ')}`)
  return [
    `Install Pepper Me (${REPO}) on this machine for every app and agent I use. ${HOME}`,
    '',
    '1. Detect. Check which apps below are installed: the app, its config folder or its CLI on PATH. Change nothing yet.',
    '2. Plan. Show me what you found and the exact commands you will run. Wait for my yes.',
    `3. Install. ${GET} Copy the four folders in skills/ (${SKILLS}) into each folder below that a detected app reads, replacing older copies. For agents with a command, run it instead. One method per app: if Pepper Me is already a plugin there, update the plugin. No sudo, and don't edit any app's settings.`,
    "4. Uploads. For upload-only apps, make the ZIPs in ~/Downloads/pepper-me-zips/ and tell me where to click. Don't say they're installed.",
    '5. Report what you installed, what you replaced and what I still need to do.',
    '',
    'Folders:',
    ...folders,
    '',
    'Commands:',
    ...commands,
    '',
    'Upload only:',
    ...uploads,
  ].join('\n')
}

/** The target for one section of /install/desktop. Throws on an unknown id, so a typo fails the build. */
export function findTarget(id: string, upload = false) {
  const t = TARGETS.find((x) => x.id === id && (x.method.kind === 'upload') === upload)
  if (!t) throw new Error(`No ${upload ? 'upload ' : ''}install target with id "${id}"`)
  return t
}

/** A prompt for one app, used in that app's section on /install/desktop. */
export function appPrompt(id: string, upload = false): string {
  const t = findTarget(id, upload)
  const m = t.method
  const head = `Install Pepper Me (${REPO}) for ${t.name}. ${HOME} Show me the exact commands first and wait for my yes.`
  if (m.kind === 'folder')
    return `${head} ${GET} Copy the four folders in skills/ (${SKILLS}) into ${m.path}, replacing older copies. No sudo. Then tell me what you installed.`
  if (m.kind === 'command') return `${head} Run: ${m.cmd}. Then tell me what it installed.`
  return `${head} ${GET} In ~/Downloads/pepper-me-zips/, make one ZIP for each of ${SKILLS}, with ${ZIPS[m.zip]}. Then tell me to upload them at ${m.where}. Don't say they're installed.`
}

export const README_START = '<!-- install-prompt:start: generated from site/src/lib/install-prompt.ts by scripts/install-prompt.mts. Edit there. -->'
export const README_END = '<!-- install-prompt:end -->'

/** The README copy of the universal prompt, markers included. The site build fails if README.md drifts from it. */
export function readmeBlock(): string {
  return [
    README_START,
    '**Or paste this prompt into your agent** (one that can run commands, like Claude Code, Codex or Cursor). It finds the apps you have, shows its plan and waits for your yes. Then it installs all four skills in each app. For chat apps that only take uploads, it makes the ZIPs and tells you where to upload them.',
    '',
    '```text',
    universalPrompt(),
    '```',
    README_END,
  ].join('\n')
}

/** Returns the README block between the markers, or null when the markers are missing. */
export function readmeSlice(readme: string): string | null {
  const a = readme.indexOf(README_START)
  const b = readme.indexOf(README_END)
  if (a < 0 || b < a) return null
  return readme.slice(a, b + README_END.length)
}
