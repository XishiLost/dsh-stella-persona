import { readdir, readFile } from 'node:fs/promises'
import { fileURLToPath } from 'node:url'
import path from 'node:path'

const PERSONAS_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'personas')
const INDEX_FILE = path.join(PERSONAS_DIR, '00_索引.txt')

const INDEX_ROW = /^\|\s*([^|]+?)\s*\|\s*([^|]+?)\s*\|\s*(\d+)\s*\|\s*(.*?)\s*\|\s*$/

let namesCache
let indexCache

async function personaNames() {
  if (!namesCache) {
    const entries = await readdir(PERSONAS_DIR)
    namesCache = new Set(
      entries
        .filter((name) => name.endsWith('.txt'))
        .map((name) => name.slice(0, -4)),
    )
  }
  return namesCache
}

export async function listPersonas({ tier, query } = {}) {
  if (!indexCache) {
    const raw = await readFile(INDEX_FILE, 'utf8')
    const items = []
    for (const line of raw.split(/\r?\n/)) {
      const match = INDEX_ROW.exec(line)
      if (!match) continue
      const [, name, cardTier, lines, hook] = match
      items.push({ name, tier: cardTier, lines: Number(lines), hook })
    }
    indexCache = items
  }
  let items = indexCache
  if (tier !== undefined) {
    items = items.filter((item) => item.tier === tier)
  }
  if (query && typeof query === 'string') {
    const needle = query.trim().toLowerCase()
    if (needle) {
      items = items.filter(
        (item) => item.name.toLowerCase().includes(needle) || item.hook.toLowerCase().includes(needle),
      )
    }
  }
  return items
}

export async function readPersona(name) {
  if (typeof name !== 'string' || !name) {
    throw new TypeError('name must be a non-empty string')
  }
  if (name.includes('/') || name.includes('\\') || name.includes('..')) {
    throw new TypeError('invalid persona name')
  }
  const names = await personaNames()
  if (!names.has(name)) {
    throw new RangeError(`unknown persona: ${name}`)
  }
  return readFile(path.join(PERSONAS_DIR, `${name}.txt`), 'utf8')
}
