import assert from 'node:assert/strict'
import { test } from 'node:test'
import { listPersonas, readPersona } from '../lib/personas.js'

test('索引解析出全部角色，分层与台词数为数字', async () => {
  const all = await listPersonas()
  assert.ok(all.length >= 110, `期望至少 110 个角色，实际 ${all.length}`)
  const first = all[0]
  assert.equal(typeof first.name, 'string')
  assert.ok(['S', 'A', 'B'].includes(first.tier))
  assert.equal(typeof first.lines, 'number')
  assert.ok(all.every((item) => item.hook.length > 0))
})

test('按 tier 与 query 过滤', async () => {
  const sTier = await listPersonas({ tier: 'S' })
  assert.ok(sTier.length > 0)
  assert.ok(sTier.every((item) => item.tier === 'S'))

  const byName = await listPersonas({ query: '一叶' })
  assert.ok(byName.some((item) => item.name === '一叶'))
})

test('读取人格卡全文，拒绝未知与路径穿越', async () => {
  const text = await readPersona('一叶')
  assert.match(text, /你是谁/)
  assert.match(text, /世界/)
  await assert.rejects(() => readPersona('不存在的人'), RangeError)
  await assert.rejects(() => readPersona('../00_索引'), TypeError)
})
