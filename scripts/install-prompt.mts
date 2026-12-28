#!/usr/bin/env node
// Writes the install prompt into README.md between the install-prompt markers.
//
//   node scripts/install-prompt.mts           update README.md
//   node scripts/install-prompt.mts --check   exit 1 if README.md is out of date
//
// The prompt itself lives in site/src/lib/install-prompt.ts. The site build
// runs the same check (site/src/lib/site.ts), so a stale README fails the deploy.
// Needs Node 22.18+ (runs TypeScript directly).

import { readFileSync, writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

import { README_END, README_START, readmeBlock, readmeSlice } from '../site/src/lib/install-prompt.ts'

const file = join(dirname(fileURLToPath(import.meta.url)), '..', 'README.md')
const readme = readFileSync(file, 'utf8')
const current = readmeSlice(readme)
const next = readmeBlock()

if (current === null) {
  console.error(`README.md has no install-prompt markers. Add these two lines where the prompt goes:\n${README_START}\n${README_END}`)
  process.exit(1)
}
if (current === next) {
  console.log('README.md install prompt is up to date.')
  process.exit(0)
}
if (process.argv.includes('--check')) {
  console.error('README.md install prompt is out of date. Run: node scripts/install-prompt.mts')
  process.exit(1)
}
writeFileSync(file, readme.replace(current, () => next))
console.log('Updated the install prompt in README.md.')
