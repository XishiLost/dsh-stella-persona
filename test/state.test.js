import assert from 'node:assert/strict'
import { test } from 'node:test'
import { mkdtemp, rm } from 'node:fs/promises'
import os from 'node:os'
import path from 'node:path'

const temp = await mkdtemp(path.join(os.tmpdir(), 'stella-persona-state-'))
process.env.DSH_STELLA_PERSONA_STATE = path.join(temp, 'nested', 'state.json')

const { readState, writeState, stateFilePath } = await import('../lib/state.js')

test('初始状态为空', async () => {
  assert.deepEqual(await readState(), { active: null })
})

test('set 后可读回，含时间戳', async () => {
  const saved = await writeState('一叶')
  assert.equal(saved.active, '一叶')
  assert.ok(!Number.isNaN(Date.parse(saved.updatedAt)))
  assert.equal((await readState()).active, '一叶')
  assert.equal(stateFilePath, path.join(temp, 'nested', 'state.json'))
})

test('清理临时目录', async () => {
  await rm(temp, { recursive: true, force: true })
})
