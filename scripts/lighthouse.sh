#!/bin/sh
# Run Lighthouse on built site pages and fail if a score is under the bar.
# Usage: scripts/lighthouse.sh [path ...]   (default: / /install/desktop /articles)
# Needs: a built site (cd site && npm run build), Node, and Chrome.
# Bars: SEO 100, Accessibility 95, Best Practices 95. Performance is reported, not gated,
# because a local static server is not the production CDN.
set -eu

ROOT=$(cd "$(dirname "$0")/.." && pwd)
OUT="$ROOT/site/out"
PORT=${LIGHTHOUSE_PORT:-4173}
REPORTS="$ROOT/.context/tmp/lighthouse"

[ -d "$OUT" ] || { echo "No site/out. Run: cd site && npm run build" >&2; exit 2; }
[ $# -gt 0 ] || set -- / /install/desktop /articles
mkdir -p "$REPORTS"

npx --yes serve@14 "$OUT" -l "$PORT" >/dev/null 2>&1 &
SERVER=$!
trap 'kill "$SERVER" 2>/dev/null || true' EXIT INT TERM
i=0
until curl -fs "http://localhost:$PORT/" >/dev/null 2>&1; do
  i=$((i + 1)); [ "$i" -lt 60 ] || { echo "Server did not start on :$PORT" >&2; exit 2; }
  sleep 0.5
done

FAIL=0
for path in "$@"; do
  name=$(printf '%s' "$path" | sed 's#^/##; s#/#_#g'); [ -n "$name" ] || name=home
  json="$REPORTS/$name.json"
  npx --yes lighthouse@12 "http://localhost:$PORT$path" --quiet --output=json --output-path="$json" \
    --only-categories=performance,accessibility,best-practices,seo \
    --chrome-flags="--headless=new --no-sandbox" >/dev/null 2>&1 || { echo "$path: lighthouse failed" >&2; FAIL=1; continue; }
  scores=$(node -e '
    const r = require(process.argv[1]); const c = r.categories; const s = (k) => Math.round(c[k].score * 100);
    const bad = Object.values(r.audits).filter((a) => a.score !== null && a.score < 1 && ["seo","accessibility","best-practices"].some((k) => c[k].auditRefs.some((x) => x.id === a.id && x.weight > 0))).map((a) => a.id);
    console.log(`${s("performance")} ${s("accessibility")} ${s("best-practices")} ${s("seo")} ${bad.join(",")}`);
  ' "$json")
  perf=$(echo "$scores" | cut -d' ' -f1); a11y=$(echo "$scores" | cut -d' ' -f2)
  bp=$(echo "$scores" | cut -d' ' -f3); seo=$(echo "$scores" | cut -d' ' -f4); bad=$(echo "$scores" | cut -d' ' -f5)
  status=pass
  if [ "$seo" -lt 100 ] || [ "$a11y" -lt 95 ] || [ "$bp" -lt 95 ]; then status=FAIL; FAIL=1; fi
  echo "$status $path  perf $perf  a11y $a11y  best $bp  seo $seo${bad:+  failing: $bad}"
done
exit "$FAIL"
