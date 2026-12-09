#!/bin/sh
# Tests for skills/pepper-me/references/route.sh. Needs jq. Run: scripts/test-hooks.sh
# Uses a scratch PEPPER_ME_HOME. Never touches your real ~/.pepper-me.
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

# Loop guard, nudge mode (default)
check "outside nudges" nudge "$(kind "$(ask a "$T/out.jsonl")")"
check "other skill nudges" nudge "$(kind "$(ask a "$T/other.jsonl")")"
check "quoted text nudges" nudge "$(kind "$(ask a "$T/quote.jsonl")")"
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

printf '%s passed, %s failed\n' "$pass" "$fail"
[ "$fail" -eq 0 ]
