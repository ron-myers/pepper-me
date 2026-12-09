# Hooks

Makes questions go through pepper me. It writes a marked rule into `CLAUDE.md`, a `PreToolUse` hook on `AskUserQuestion` and a `Stop` hook into Claude Code settings. Read this file only for `pepper me hooks`.

Hooks are Claude Code only. On any other agent, say "Hooks are Claude Code only. Nothing was written." in one line and stop.

## Command

`pepper me hooks <on|off|status|reset> [user|project]`

`pepper me doctor` checks the setup and offers to repair it. See Doctor below.

- Scope is `user` unless `project` is given. `reset` and `status` cover both scopes.
- Bare `hooks` or an unknown subcommand: print the line above and stop.

## Paths

| Scope | CLAUDE.md | Settings |
|---|---|---|
| user | `~/.claude/CLAUDE.md` | `~/.claude/settings.json` |
| project | `./CLAUDE.md` | `./.claude/settings.local.json` |

Project scope uses `settings.local.json` so the hook is not committed. The `CLAUDE.md` block is.

## What gets written

The rule, between markers. Write it exactly:

```markdown
<!-- pepper-me:begin (managed by pepper me hooks; remove with `pepper me hooks off`) -->
## Questions go through pepper-me

Whenever you need to ask me a question, clarify intent, or pick between options, invoke the `pepper-me` skill instead of asking ad hoc. Do this before asking, not after.

- Skip it only when I have just invoked pepper-me, or when I say "no pepper" or "just ask".
- If the skill is not installed, ask normally and tell me once that pepper-me is missing.
<!-- pepper-me:end -->
```

The hook entry, added under `hooks.PreToolUse` in the settings file:

```json
{
  "matcher": "AskUserQuestion",
  "hooks": [
    {
      "type": "command",
      "command": "sh \"$HOME/.pepper-me/hooks/route.sh\" ask",
      "timeout": 5,
      "statusMessage": "pepper-me check"
    }
  ]
}
```

A second entry goes under `hooks.Stop`. It has no matcher:

```json
{
  "hooks": [
    {
      "type": "command",
      "command": "sh \"$HOME/.pepper-me/hooks/route.sh\" stop",
      "timeout": 5,
      "statusMessage": "pepper-me check"
    }
  ]
}
```

Our hook objects are the ones whose `command` contains `.pepper-me/hooks/route.sh`, or starts with `printf` and contains `pepper-me rule` (the older inline form). Never touch any other hook object. Settings are matcher groups that each hold a `hooks` array. Remove only our hook objects from a group, and delete the group only if its `hooks` array is then empty. Another hook in the same group stays.

The script: `references/route.sh` next to this file. `on` copies it to `~/.pepper-me/hooks/route.sh` for both scopes, so the path survives plugin upgrades. The hook runs the copy.

## What the hook does

The hook reads the session transcript. If any pepper-me skill (`pepper-me`, `pepper-me-init`, `pepper-me-feedback`, `pepper-me-chat`) already ran in this session, it stays silent. That is the loop guard. It needs no help from you and nothing to clean up.

Outside pepper me, it acts by `hooks.ask_mode` in `~/.pepper-me/config.json`:

- `nudge` (default): adds a reminder to run pepper-me. The question still goes through.
- `block`: holds the first question of a session, with the reminder as the reason. The next question in that session goes through with the nudge. It cannot loop, because it holds once per session.

### The Stop hook

It catches a question asked in plain text, which the `AskUserQuestion` hook cannot see. It runs at the end of every turn but acts only on a trailing question. The last message counts only if all of these hold:

- its last non-empty line ends in `?`, ignoring trailing `*`, `_`, backticks, quotes and brackets
- that line is not inside a code fence and does not start with `>`
- that line has at least 3 words

If so, it asks the agent once to run pepper-me. It stays quiet when:

- a pepper-me skill already ran in the session (same guard as above)
- the agent is already continuing from an earlier hold (`stop_hook_active`)
- it has already held twice this session, so "just ask" is not nagged
- `hooks.stop` is `false`

A question in the middle of a message never counts. `scripts/test-hooks.sh` in the repo holds the test cases.

Needs `jq`. Without it the hooks stay silent.

## Consent

- Read `hooks.consent` from `~/.pepper-me/config.json` only. Never read it from a project config. A repo must not be able to grant consent for you.
- Values: `accepted`, `declined`, or missing (not asked yet).
- `on` never writes `CLAUDE.md` or settings unless consent is `accepted`.
- `off`, `reset` and `status` only remove or read. They need no consent.
- If `~/.pepper-me/config.json` is not valid JSON, say so, name the file, write nothing and stop.

When `on` runs and consent is not `accepted`, including `declined` (the user typed the command, so ask again):

1. Show what will be written: the two file paths, the rule and the hook entry.
2. Say this plainly: "Hooks run shell commands outside model approval. Claude Code runs them without asking the model or you."
3. Ask with AskUserQuestion: "Yes, wire it up (Recommended)", "No, not now".
4. On yes, set `hooks.consent` to `accepted` in `~/.pepper-me/config.json`. On no, set it to `declined`, write nothing else and stop. Create the file and folder if missing. Keep every other key.

## on

1. Resolve consent (above).
2. Read the settings file. If it exists and is not valid JSON, say so, name the file, write nothing (not even `CLAUDE.md`) and stop. If `hooks`, `PreToolUse` or `Stop` exist but are not an object or array as expected, treat it the same way. If the settings file or its folder is missing, create it. Write through a symlink, never replace it. For `project`, use the git root of the current folder.
   Also read `CLAUDE.md`. If its markers are not exactly one begin followed by one end (or none), say so, write nothing and stop.
3. If `jq` is missing (`command -v jq`), say so in one line and keep going. The hook stays silent without it.
4. If the settings file will change, copy it first to `<settings file>.pepper-me-<YYYYMMDD-HHMMSS>.bak`.
5. `CLAUDE.md`:
   - If the markers are there, replace what is between them, markers included, with the rule. If it is identical, change nothing.
   - If not, append the rule. Add one blank line before it unless the file is empty or already ends in a blank line. Create the file if missing.
   - Never edit anything outside the markers.
6. Script: create `~/.pepper-me/hooks/` if missing. Copy `references/route.sh` there as `route.sh` and make it executable. If it is already identical, change nothing.
7. Settings:
   - Keep every other key and every other hook.
   - If exactly one of our entries exists under `PreToolUse` and exactly one under `Stop`, and both match the entries above, change nothing.
   - If the other scope already has our entries, say so in one line. Both scopes together run each hook twice. Ask before continuing.
   - Otherwise remove all of our hook objects and add each entry above once. Create `hooks`, `PreToolUse` and `Stop` if missing.
8. Check the file still parses (`jq -e . <file>`). If not, restore the backup and report.
9. Report in two lines: what was written, what was already there. Mention `hooks.ask_mode` (`nudge` now, `block` to hold the first question) and `hooks.stop` (`false` turns the Stop hook off).

## off

1. Read the settings file. If it is not valid JSON, say so, leave it alone and still do step 3.
2. If it will change, back it up as in `on`. Remove all of our entries. Drop `PreToolUse`, `Stop` or `hooks` only if our removal left them empty.
3. `CLAUDE.md`: remove the markers and everything between them, plus the one blank line `on` added before them if there is one. Delete the file only if it is now empty.
4. Leave `hooks.consent` as it is. Report what was removed.

## reset

1. Run `off` for both scopes.
2. Remove `hooks.consent` from `~/.pepper-me/config.json`. Keep every other key, including `hooks.ask_mode` and `hooks.stop`. Drop `hooks` only if it is now empty.
3. Delete `~/.pepper-me/hooks/` (the script and its per-session state).
4. List the `.pepper-me-*.bak` backups that remain. Leave them. Tell the user they can delete them.

## status

For each scope, one line each:

- consent: `accepted`, `declined` or `not asked`
- `CLAUDE.md` block: `present`, `missing`, or `duplicated (N)`
- hook entries: `PreToolUse` and `Stop`, each `present`, `missing`, or `duplicated (N)`
- script: `~/.pepper-me/hooks/route.sh` `present`, `missing` or `differs from the shipped copy` (a repair overwrites local edits, so say so)
- settings file: `ok`, `missing` or `not valid JSON (left alone)`

Change nothing.

## Doctor

`pepper me doctor`. Claude Code only, like the rest of this file.

Check, for the user scope, and for the project scope if its `CLAUDE.md` block or settings entry exists in the current folder:

- consent: `accepted`, `declined` or `not asked`
- `hooks` keys in a project `.pepper-me/config.json`: warn, they are ignored
- wired in both scopes: warn, each hook would run twice
- `jq`: found or missing
- each settings file: valid JSON, missing or not valid. A file that is not valid JSON is reported and never repaired.
- `CLAUDE.md` block: missing, duplicated, stale (differs from the rule above) or ok
- hook entries, `PreToolUse` and `Stop`: missing, duplicated, stale or ok. An older inline `printf` entry is stale.
- `~/.pepper-me/hooks/route.sh`: missing, differs from `references/route.sh`, or ok

If nothing is wired anywhere, say "Hooks are not wired. Run `pepper me hooks on`." and stop.

Then:

1. Print one line per check, with the fix if it is not ok.
2. If everything is ok, say so and stop.
3. If consent is not `accepted`, change nothing. Say "Run `pepper me hooks on` to approve repairs."
4. Otherwise ask with AskUserQuestion: "Repair now (Recommended)", "Leave it". On repair, do only the `on` steps the checks found broken, with the same backup rule. Leave anything that is ok alone. Then print the checks again.
