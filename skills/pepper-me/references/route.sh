#!/bin/sh
# pepper-me hook router, version 1.
# Managed by `pepper me hooks`. Remove with `pepper me hooks off`.
# Usage: route.sh ask   (PreToolUse on AskUserQuestion)
#        route.sh stop  (Stop)
# Reads the hook JSON on stdin. Needs jq. Without jq it stays silent.
# Config: ~/.pepper-me/config.json only, never a project file.
#   hooks.ask_mode  "nudge" (default) or "block"
#   hooks.stop      true (default) or false
# State:  ~/.pepper-me/hooks/state/<session_id>.{ask,stop}

command -v jq >/dev/null 2>&1 || exit 0
mode=$1
input=$(cat)
home_dir=${PEPPER_ME_HOME:-$HOME/.pepper-me}
sid=$(printf %s "$input" | jq -r '.session_id // empty' 2>/dev/null | tr -cd 'A-Za-z0-9_-')
tp=$(printf %s "$input" | jq -r '.transcript_path // empty' 2>/dev/null)
state="$home_dir/hooks/state"

# Loop guard: quiet once any pepper-me skill ran in this session.
# Reads the transcript, so it does not depend on the agent remembering anything.
# It matches only a real Skill tool call or a slash command that opens a message,
# never the same words quoted inside a file the agent read.
inside() {
  [ -n "$tp" ] && [ -r "$tp" ] &&
    grep -Eq '"name":"Skill","input":\{"skill":"([A-Za-z0-9_-]+:)?pepper-me|"message":\{("role":"user",)?"content":"<command-name>/([A-Za-z0-9_-]+:)?pepper-me' "$tp"
}

case "$mode" in
ask)
  inside && exit 0
  how=$(jq -r '.hooks.ask_mode // "nudge"' "$home_dir/config.json" 2>/dev/null)
  msg="pepper-me rule: questions for the user go through the pepper-me skill. You are not inside a pepper-me session. Invoke pepper-me before asking. If the user said \"no pepper\" or \"just ask\", ask normally."
  # Claiming the state file is atomic (noclobber), so two hooks cannot both hold.
  # If the file cannot be created, fall back to a nudge: never a permanent lock-out.
  if [ "$how" = "block" ] && [ -n "$sid" ] && mkdir -p "$state" 2>/dev/null &&
    (set -C; : >"$state/$sid.ask") 2>/dev/null; then
    jq -n --arg m "$msg (This question was held once. Asking again goes through.)" \
      '{hookSpecificOutput:{hookEventName:"PreToolUse",permissionDecision:"deny",permissionDecisionReason:$m}}'
  else
    jq -n --arg m "$msg" \
      '{hookSpecificOutput:{hookEventName:"PreToolUse",additionalContext:$m}}'
  fi
  ;;
stop)
  [ "$(printf %s "$input" | jq -r '.stop_hook_active // false')" = "true" ] && exit 0
  [ "$(jq -r '.hooks.stop == false' "$home_dir/config.json" 2>/dev/null)" = "true" ] && exit 0
  msg=$(printf %s "$input" | jq -r '.last_assistant_message // empty' 2>/dev/null)
  if [ -z "$msg" ] && [ -n "$tp" ] && [ -r "$tp" ]; then
    msg=$(tail -n 60 "$tp" | jq -rs '[.[] | select(.type=="assistant")] | last | .message.content
      | if type=="array" then map(select(.type=="text").text) | join("\n") else . end // empty' 2>/dev/null)
  fi
  [ -n "$msg" ] || exit 0
  # A trailing question: the last non-empty line, outside a code fence and not a
  # quote, ends in "?" (after trailing markdown), and has at least 3 words.
  last=$(printf '%s\n' "$msg" | awk '
    /^[ \t]*```/ { fence = !fence; next }
    fence { next }
    /^[ \t]*$/ { next }
    { line = $0 }
    END { print line }')
  last=$(printf %s "$last" | sed -E 's/^[[:space:]]+//')
  case "$last" in '>'*) exit 0 ;; esac
  last=$(printf %s "$last" | sed -E 's/[][*_`"'"'"')[:space:]]+$//')
  case "$last" in *'?') ;; *) exit 0 ;; esac
  [ "$(printf %s "$last" | wc -w | tr -d ' ')" -ge 3 ] || exit 0
  # At most 2 holds per session, so a user who says "just ask" is not nagged.
  n=0
  [ -n "$sid" ] && [ -r "$state/$sid.stop" ] && n=$(cat "$state/$sid.stop" 2>/dev/null)
  case "$n" in '' | *[!0-9]*) n=0 ;; esac
  [ "$n" -lt 2 ] || exit 0
  inside && exit 0
  [ -n "$sid" ] && mkdir -p "$state" 2>/dev/null && printf %s $((n + 1)) >"$state/$sid.stop"
  jq -n '{decision:"block",reason:"pepper-me rule: your last message ends with a question for the user. If it is a real question, invoke the pepper-me skill and ask it there. If it is rhetorical, or the user said \"no pepper\" or \"just ask\", stop without adding anything."}'
  ;;
*) exit 0 ;;
esac
exit 0
