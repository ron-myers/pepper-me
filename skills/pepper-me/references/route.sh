#!/bin/sh
# pepper-me hook router, version 1.
# Managed by `pepper me hooks`. Remove with `pepper me hooks off`.
# Usage: route.sh ask   (PreToolUse on AskUserQuestion)
# Reads the hook JSON on stdin. Needs jq. Without jq it stays silent.
# Config: ~/.pepper-me/config.json only, never a project file.
#   hooks.ask_mode  "nudge" (default) or "block"
# State:  ~/.pepper-me/hooks/state/<session_id>.ask

command -v jq >/dev/null 2>&1 || exit 0
mode=$1
input=$(cat)
home_dir=${PEPPER_ME_HOME:-$HOME/.pepper-me}
sid=$(printf %s "$input" | jq -r '.session_id // empty' 2>/dev/null)
tp=$(printf %s "$input" | jq -r '.transcript_path // empty' 2>/dev/null)
state="$home_dir/hooks/state"

# Loop guard: quiet once any pepper-me skill ran in this session.
# Reads the transcript, so it does not depend on the agent remembering anything.
if [ -n "$tp" ] && [ -r "$tp" ] &&
  grep -Eq '"skill":"([A-Za-z0-9_-]+:)?pepper-me|<command-name>/([A-Za-z0-9_-]+:)?pepper-me' "$tp"; then
  exit 0
fi

case "$mode" in
ask)
  how=$(jq -r '.hooks.ask_mode // "nudge"' "$home_dir/config.json" 2>/dev/null)
  msg="pepper-me rule: questions for the user go through the pepper-me skill. You are not inside a pepper-me session. Invoke pepper-me before asking. If the user said \"no pepper\" or \"just ask\", ask normally."
  if [ "$how" = "block" ] && [ -n "$sid" ] && [ ! -e "$state/$sid.ask" ]; then
    mkdir -p "$state" 2>/dev/null && : >"$state/$sid.ask"
    jq -n --arg m "$msg (This question was held once. Asking again goes through.)" \
      '{hookSpecificOutput:{hookEventName:"PreToolUse",permissionDecision:"deny",permissionDecisionReason:$m}}'
  else
    jq -n --arg m "$msg" \
      '{hookSpecificOutput:{hookEventName:"PreToolUse",additionalContext:$m}}'
  fi
  ;;
*) exit 0 ;;
esac
exit 0
