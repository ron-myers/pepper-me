#!/bin/sh
# Tests for skills/pepper-me/references/route.sh. Needs jq. Run: scripts/test-hooks.sh
# Uses a scratch PEPPER_ME_HOME. Never touches your real ~/.pepper-me.
command -v jq >/dev/null 2>&1 || { echo "jq required"; exit 1; }
cd "$(dirname "$0")/.." || exit 1
R=skills/pepper-me/references/route.sh
T=$(mktemp -d)
trap 'rm -rf "$T"' EXIT
export PEPPER_ME_HOME="$T/pm"
mkdir -p "$PEPPER_ME_HOME"
pass=0
fail=0
check() { # name expected actual
  if [ "$2" = "$3" ]; then pass=$((pass + 1)); else
    fail=$((fail + 1))
    printf 'FAIL %s\n  expected: %s\n  actual:   %s\n' "$1" "$2" "$3"
  fi
}

# Transcripts
printf '%s\n' '{"type":"user","message":{"content":"hi"}}' >"$T/out.jsonl"
printf '%s\n' '{"type":"assistant","message":{"content":[{"type":"tool_use","name":"Skill","input":{"skill":"pepper-me:pepper-me"}}]}}' >"$T/in-plugin.jsonl"
printf '%s\n' '{"type":"assistant","message":{"content":[{"type":"tool_use","name":"Skill","input":{"skill":"pepper-me-init"}}]}}' >"$T/in-init.jsonl"
printf '%s\n' '{"type":"user","message":{"content":"<command-name>/pepper-me:pepper-me</command-name>"}}' >"$T/in-slash.jsonl"
printf '%s\n' '{"type":"user","message":{"content":"the hook greps \"skill\":\"pepper-me\" in a transcript"}}' >"$T/quote.jsonl"
printf '%s\n' '{"type":"assistant","message":{"content":[{"type":"tool_use","name":"Skill","input":{"skill":"candid-review"}}]}}' >"$T/other.jsonl"

ask() { # session transcript
  printf '{"session_id":"%s","transcript_path":"%s"}' "$1" "$2" | sh "$R" ask
}
kind() { # json -> nudge | deny | silent
  if [ -z "$1" ]; then echo silent; else printf %s "$1" | jq -r 'if .hookSpecificOutput.permissionDecision=="deny" then "deny" else "nudge" end'; fi
}

printf '%s\n' '{"type":"user","message":{"content":[{"type":"tool_result","content":"<command-name>/pepper-me:pepper-me</command-name> and {\"name\":\"Skill\",\"input\":{\"skill\":\"pepper-me\"}}"}]}}' >"$T/quote2.jsonl"
# Loop guard, nudge mode (default)
check "outside nudges" nudge "$(kind "$(ask a "$T/out.jsonl")")"
check "other skill nudges" nudge "$(kind "$(ask a "$T/other.jsonl")")"
check "quoted text nudges" nudge "$(kind "$(ask a "$T/quote.jsonl")")"
check "quoted command-name in a tool result nudges" nudge "$(kind "$(ask a "$T/quote2.jsonl")")"
check "inside (plugin skill) silent" silent "$(kind "$(ask a "$T/in-plugin.jsonl")")"
check "inside (pepper-me-init) silent" silent "$(kind "$(ask a "$T/in-init.jsonl")")"
check "inside (slash command) silent" silent "$(kind "$(ask a "$T/in-slash.jsonl")")"
check "nudge output is valid hook JSON" PreToolUse "$(ask a "$T/out.jsonl" | jq -r '.hookSpecificOutput.hookEventName')"
check "missing transcript nudges" nudge "$(kind "$(printf '{"session_id":"a"}' | sh "$R" ask)")"

# Block mode: holds once per session, never inside pepper me
echo '{"hooks":{"ask_mode":"block"}}' >"$PEPPER_ME_HOME/config.json"
check "block holds first" deny "$(kind "$(ask b "$T/out.jsonl")")"
check "block lets second through" nudge "$(kind "$(ask b "$T/out.jsonl")")"
check "block is per session" deny "$(kind "$(ask c "$T/out.jsonl")")"
check "block silent inside" silent "$(kind "$(ask d "$T/in-plugin.jsonl")")"
check "deny output is valid hook JSON" PreToolUse "$(ask e "$T/out.jsonl" | jq -r '.hookSpecificOutput.hookEventName')"
echo '{"hooks":{"ask_mode":"bogus"}}' >"$PEPPER_ME_HOME/config.json"
check "unknown mode nudges" nudge "$(kind "$(ask f "$T/out.jsonl")")"
echo 'not json' >"$PEPPER_ME_HOME/config.json"
check "bad config nudges" nudge "$(kind "$(ask g "$T/out.jsonl")")"

# Stop hook: what counts as a trailing question
stop() { # message [extra jq object merged into input]
  jq -n --arg m "$1" --arg s "${2:-s1}" '{session_id:$s,last_assistant_message:$m}' | sh "$R" stop
}
held() { if [ -n "$(stop "$1" "$2")" ]; then echo hold; else echo quiet; fi; }
echo '{}' >"$PEPPER_ME_HOME/config.json"
sess() { printf "s%s" "$(od -An -N4 -tu4 /dev/urandom | tr -d " ")"; }
silent() { if [ -n "$1" ]; then echo hold; else echo quiet; fi; }
# Should hold
check "plain trailing question" hold "$(held 'Done. Want me to commit this?' "$(sess)")"
check "bold question" hold "$(held 'Which one do you prefer, **A** or **B**?' "$(sess)")"
check "question in quotes" hold "$(held 'Should I go ahead with "the rename"?' "$(sess)")"
check "question then blank lines" hold "$(held "$(printf 'Ready.\n\nShall I open the PR?\n\n')" "$(sess)")"
check "list item question" hold "$(held "$(printf 'Options:\n- Do you want A?\n- Do you want B?')" "$(sess)")"
# Should stay quiet (false positives)
check "no question" quiet "$(held 'All done. Tests pass.' "$(sess)")"
check "question mid-message" quiet "$(held "$(printf 'Why did it fail? The token expired.\nFixed it.')" "$(sess)")"
check "question inside code fence" quiet "$(held "$(printf 'The SQL is:\n```\nselect 1 where x = ?\n```')" "$(sess)")"
check "question inside open code fence" quiet "$(held "$(printf 'Run:\n```sh\ngrep -r foo . ?')" "$(sess)")"
check "quoted question" quiet "$(held "$(printf 'You asked:\n> Is this safe to merge?')" "$(sess)")"
check "indented quote" quiet "$(held "$(printf 'See:\n   > Is this safe to merge today?')" "$(sess)")"
check "too short" quiet "$(held 'Really?' "$(sess)")"
check "two words" quiet "$(held 'Why not?' "$(sess)")"
check "question followed by statement" quiet "$(held "$(printf 'Is it done? Yes.')" "$(sess)")"
check "empty message" quiet "$(held '' "$(sess)")"
# Guards
check "stop_hook_active is quiet" quiet "$(silent "$(jq -n '{session_id:"g1",stop_hook_active:true,last_assistant_message:"Want me to commit this?"}' | sh "$R" stop)")"
check "inside pepper me is quiet" quiet "$(silent "$(jq -n --arg t "$T/in-plugin.jsonl" '{session_id:"g2",transcript_path:$t,last_assistant_message:"Want me to commit this?"}' | sh "$R" stop)")"
check "holds at most twice per session" "hold hold quiet" "$(echo "$(held 'Want me to commit this?' cap) $(held 'Want me to commit this?' cap) $(held 'Want me to commit this?' cap)")"
echo '{"hooks":{"stop":false}}' >"$PEPPER_ME_HOME/config.json"
check "hooks.stop false is quiet" quiet "$(held 'Want me to commit this?' "$(sess)")"
echo '{}' >"$PEPPER_ME_HOME/config.json"
check "stop output is valid hook JSON" block "$(stop 'Want me to commit this?' j1 | jq -r '.decision')"
# Falls back to the transcript when the input has no last_assistant_message
printf '%s\n' '{"type":"assistant","message":{"content":[{"type":"text","text":"Done.\n\nShall I open the PR?"}]}}' >"$T/last-q.jsonl"
printf '%s\n' '{"type":"assistant","message":{"content":[{"type":"text","text":"Done."}]}}' >"$T/last-s.jsonl"
check "transcript fallback holds" block "$(jq -n --arg t "$T/last-q.jsonl" '{session_id:"t1",transcript_path:$t}' | sh "$R" stop | jq -r '.decision')"
check "transcript fallback quiet" quiet "$(silent "$(jq -n --arg t "$T/last-s.jsonl" '{session_id:"t2",transcript_path:$t}' | sh "$R" stop)")"

printf '%s passed, %s failed\n' "$pass" "$fail"
[ "$fail" -eq 0 ]
