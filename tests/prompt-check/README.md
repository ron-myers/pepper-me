# Prompt check test sets

Test prompts for the vague-prompt check in `hooks/prompt-check/`. Every prompt was written for these sets. None are real user prompts, and they hold no names or private details. The folder also holds the mod's own tests (see "Mod tests" below).

| File | Prompts | Written |
|---|---|---|
| `prompts.jsonl` | 200: 100 fine, 100 vague | Before the rules, used to tune them |
| `holdout.jsonl` | 100: 50 fine, 50 vague | Separately, without seeing the rules, to check they generalize |

One JSON object per line:

```json
{"id":"v001","ctx":"start","cat":"dev-oneline","label":"ask","text":"build an app","q":"What should the app do?","a":["Track something","Sell something"]}
```

- `ctx`: `start` for the first prompt of a session, `mid` for a reply during a task.
- `label`: `ask` if the check should ask a question, `quiet` if it should stay out of the way.
- `cat`: the kind of prompt, such as `short-reply`, `slash`, `error`, `brief`, `file-ref`, `specific`, `question`, `dev-oneline`, `nondev-oneline`, `medium` or `deixis`.
- `q` and `a`: the best single question and 2 to 4 answers, for `ask` prompts only. They are a reference for reviewers, not scored.

## Mod tests

`register.test.tsx` holds the tests for the mod in `hooks/register.tsx`. Run them from the repo root:

```
claude plugin test .
```

The test file is kept out of `hooks/`. It is not left out of the install: `plugin.json` has no exclude field (`claude plugin validate` flags `exclude`, `files` and `ignore` as unknown fields), so `tests/` ships with the plugin.

## Scoring

```
node scripts/prompt-check-score.mts                 # normal mode: local rules, then the model step
node scripts/prompt-check-score.mts --set holdout   # the held-out set
node scripts/prompt-check-score.mts --local         # local rules only, no model calls
node scripts/prompt-check-score.mts --quiet         # quiet mode
node scripts/prompt-check-score.mts --verbose       # every miss and every question asked
```

Needs Node 22.18 or later. The model step calls `claude -p --model haiku` with the same system prompt the mod sends, so a full run makes about 100 small model calls on your account.

Targets, per 100 prompts: fewer than 5 fine prompts interrupted, at least 70 vague prompts caught, and no short mid-task reply interrupted. The command exits non-zero if any target fails.

Results on 2026-12-26, normal mode:

| Set | Fine prompts interrupted | Vague prompts caught | Short replies interrupted |
|---|---|---|---|
| `prompts` | 0 of 100 | 96 of 100 | 0 of 20 |
| `holdout` | 0 of 50 | 41 of 50 | 0 of 8 |

Quiet mode (local rules only) interrupts 0 fine prompts on either set. It catches 83 of 100 on `prompts` but only 18 of 50 on `holdout`, so quiet mode misses most vague prompts that are worded unusually.
