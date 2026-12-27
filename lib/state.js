import { mkdir, readFile, writeFile } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

const DEFAULT_STATE_FILE = path.join(os.homedir(), '.dsh', 'stella-persona', 'state.json')
const STATE_FILE = process.env.DSH_STELLA_PERSONA_STATE
  ? path.resolve(process.env.DSH_STELLA_PERSONA_STATE)
  : DEFAULT_STATE_FILE
const EMPTY_STATE = { active: null }

export async function readState() {
  try {
    const raw = await readFile(STATE_FILE, 'utf8')
    const parsed = JSON.parse(raw)
    if (parsed && typeof parsed === 'object' && 'active' in parsed) {
      return { active: typeof parsed.active === 'string' ? parsed.active : null }
    }
    return { ...EMPTY_STATE }
  } catch (error) {
    if (error?.code === 'ENOENT') return { ...EMPTY_STATE }
    throw error
  }
}

export async function writeState(name) {
  await mkdir(path.dirname(STATE_FILE), { recursive: true })
  const state = { active: name, updatedAt: new Date().toISOString() }
  await writeFile(STATE_FILE, `${JSON.stringify(state, null, 2)}\n`, 'utf8')
  return state
}

export const stateFilePath = STATE_FILE
