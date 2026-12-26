---
description: Build and publish the next piece from the Pepper Me content plan in Linear. Run it on its own, or as `/loop /content-next` to work through the whole queue.
---

# Next content piece

Do one piece from start to publish, then stop. When `/loop` runs this, schedule the next tick about 60 seconds out. If the queue is empty, end the loop.

Write the piece in plain prose. Everything below the steps is the standard it must meet.

## 1. Pick the issue

- In Linear, list issues in team PEP, project "Content concepts", with the label "Content loop" and status Todo.
- Take the one with the highest priority (Urgent, then High, Medium, Low). Break ties by the lowest "Content plan #n" in the description.
- If none are left, say "Content queue empty." End the loop and stop.
- Move it to In Progress.

## 2. Read before you write

- The issue: slug, format, pillar, primary query, related queries, angle, tie-in, sources.
- Every issue under "Prior work to read first". If one holds a full draft, start from that draft.
- PEP-22: the voice, claim rules and the AEO, GEO and SEO checklist.
- `site/src/content/articles/README.md` and `src/lib/articles.ts` in `site/`.
- Every repo file the issue lists under Sources. Pepper Me facts come only from the repo.
- `PRODUCT.md` "Capabilities and Constraints", so the piece names agents and limits the way the site does. One example: other-session lookup works only in Claude Code.
- For install guides, also read `site/src/app/install/desktop/page.mdx` and the vendor's own docs. Use only steps the vendor documents. Put the doc link and the date you checked in the piece.
- Search the primary query. Read the top results. Write one sentence on what this piece adds that they don't. If you can't, say why in a comment on the issue and move it to Backlog. Go to the next tick.
- List the existing slugs in `src/lib/articles.ts`. If a published piece already answers the same query, comment that on the issue, mark it Duplicate, and go to the next tick.

## 3. Branch

- Start from a clean tree. If `git status --porcelain` shows changes you didn't make, stop and report them. Never stash or discard them.
- Run `git fetch origin`. If a `content/<slug>` branch already exists from an earlier tick, check `gh pr list --head content/<slug>`. If it has an open PR, finish that PR from step 6 on. If not, delete the branch.
- `git switch -c content/<slug> origin/stable`.

## 4. Write

- Write `site/src/content/articles/<slug>.mdx`. Start with the answer block, not an H1.
- Add the entry to `ARTICLES` in `site/src/lib/articles.ts`: `slug`, `title`, `description`, `topic` (the issue's pillar, as a slug from `src/lib/topics.ts`), `kind` (the issue's format), `query`, `date` (today), `faq`, `skill` when it is about project context, and `body`.
- Mirror the FAQ section word for word in `faq`.

## 5. The standard

Every piece meets all of these. Check each one before you build.

**Search (SEO)**
- The primary query appears in the title, the slug, the first paragraph and one H2. Never stuff it.
- Title: 60 characters or fewer when possible. It reads like a person wrote it.
- `description`: 140 to 160 characters. It answers the query.
- One idea per paragraph. Tables for comparisons. Numbered steps for how-tos.

**Answers (AEO)**
- The first 40 to 60 words answer the primary query on their own.
- H2s are phrased as the questions people type into a chat box.
- Each key section opens with a 2 to 3 sentence answer that stands alone.
- An FAQ at the end with 2 or 3 natural questions and direct answers.

**Citations (GEO)**
- Cover the related queries in the issue, or link to the sibling piece that does.
- Every stat or outside fact has a dated, linked source. Opinion needs no source.
- Use real transcripts, briefs and commands from the repo. Show a You/Agent exchange with `<Exchange beats={[...]} />`.
- When Pepper Me comes up, describe it as "Pepper Me: skills that give your agent the context it needs."

**Links**
- Link the topic hub `/topics/<topic>`.
- Link two published sibling pieces, if they exist.
- Link the matching skill page or install page, and `/#install` once.

**Format rules**
- Glossary pieces: a one-sentence definition first, then 300 to 600 words.
- Templates: one copyable block (a `text` or `md` fence), then notes on each section.
- Install guides: numbered steps, a "How to check it worked" section, the vendor source link and the date checked.
- Comparisons: a table near the top, then when to pick each one.

**Voice and claims**
- PEP-22's voice: direct and candid, plain words, short sentences, contractions, US spelling. Say "we" for us and "you" to the reader.
- Never use "it's not X, it's Y", negation lists, colon reveals or stock openers.
- Never invent stats, users, testimonials or time savings. Never say whether an agent was tested.
- No AI disclosure line.

## 6. Verify

- `cd site && npm run build` passes.
- In `site/out/articles/<slug>.html` there is one `<h1>`, and the JSON-LD holds `Article` and `BreadcrumbList`, plus `FAQPage` when there's an FAQ and `DefinedTerm` for glossary pieces.
- `scripts/lighthouse.sh /articles/<slug> /topics/<topic>` passes. If it fails, fix the cause and run it again.
- Reread the piece against section 5 and fix what misses.

## 7. Review, PR and merge

- Commit with a message like `docs(articles): <title> (PEP-<n>)`.
- Run the `candid-review` skill on the branch diff. Fix every finding. Rebuild if a fix touched the site.
- Push. Open the PR with `gh pr create --base stable`. Its body holds the primary query, the one-sentence "what this adds", the Lighthouse line, and `Linear: PEP-<n>`.
- If Conductor's `LinkPullRequest` tool is available, link the PR to this workspace.
- Merge with `gh pr merge --squash --delete-branch`. If the merge fails, leave the PR open, comment on the issue, and stop the loop.

## 8. Close out

- On the Linear issue, comment the PR URL and the live URL `https://www.pepperme.dev/articles/<slug>`. Move the issue to Done.
- Run `git switch --detach origin/stable` after a `git fetch origin`, so the next tick starts from what is live.
- Report one line: `Published <title> (PEP-<n>), <PR URL>. <k> left in the queue.`
