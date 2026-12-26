// Desktop apps and IDEs with install steps on /install/desktop. Each id is the
// section id there (built from the H2 text), so the home page can link straight to it.
export const DESKTOP_APPS: { name: string; id: string; how: string }[] = [
  { name: 'Claude Desktop', id: 'claude-desktop', how: 'Upload a ZIP' },
  { name: 'Claude Desktop Code tab', id: 'claude-desktop-code-tab', how: 'Install the plugin' },
  { name: 'ChatGPT and Codex', id: 'chatgpt-desktop-app', how: 'Upload or one command' },
  { name: 'Cursor', id: 'cursor', how: 'One command' },
  { name: 'VS Code (Copilot)', id: 'github-copilot-in-vs-code', how: 'Install the plugin' },
  { name: 'Windsurf (Devin Desktop)', id: 'windsurf-devin-desktop', how: 'One command' },
  { name: 'JetBrains (Junie)', id: 'jetbrains-junie', how: 'Copy a folder' },
  { name: 'Conductor', id: 'conductor', how: 'Install for your agent' },
  { name: 'Antigravity', id: 'antigravity', how: 'One command' },
  { name: 'Zed', id: 'zed', how: 'Copy a folder' },
  { name: 'Cline', id: 'cline', how: 'Copy a folder' },
  { name: 'Warp', id: 'warp', how: 'One command' },
]
