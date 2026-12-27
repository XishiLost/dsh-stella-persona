import { defineTool } from '@deepseek-ai/dsh-tools'
import { listPersonas, readPersona } from './personas.js'
import { readState, writeState } from './state.js'
import { toolCard, listView, getView, stateView } from './view.js'

export const name = 'stella-persona'
export const inject = ['tools']

export function apply(ctx) {
  ctx.tools.register(
    defineTool({
      name: 'stella_persona_list',
      description:
        '列出星塔旅人的人格卡。可按分层（S 主角团 / A 常驻配角 / B 单句角色）筛选，或按角色名 / 一句话钩子搜索。返回角色名、分层、台词数与一句话。',
      parameters: {
        tier: { type: 'string', enum: ['S', 'A', 'B'], description: '按分层筛选，不传则返回全部。' },
        query: { type: 'string', description: '按角色名或一句话搜索的关键词。' },
      },
      output: {
        schema: {
          type: 'object',
          additionalProperties: false,
          properties: {
            total: { type: 'integer', required: true },
            items: {
              type: 'array',
              required: true,
              items: {
                type: 'object',
                additionalProperties: false,
                properties: {
                  name: { type: 'string', required: true },
                  tier: { type: 'string', required: true },
                  lines: { type: 'integer', required: true },
                  hook: { type: 'string', required: true },
                },
              },
            },
          },
        },
        render: (_args, value) => [
          {
            type: 'text',
            text: value.items
              .map((item) => `[${item.tier}] ${item.name}（${item.lines} 句）：${item.hook}`)
              .join('\n'),
          },
        ],
        presentationMeta: toolCard((_args, value) => listView(_args, value)),
      },
      isConcurrencySafe: () => true,
      execute: async (args) => {
        const items = await listPersonas({ tier: args.tier, query: args.query })
        return { total: items.length, items }
      },
    }),
  )

  ctx.tools.register(
    defineTool({
      name: 'stella_persona_get',
      description:
        '按角色名取出一张星塔旅人人格卡的完整提示词（世界设定 + 角色十节），可直接用作系统提示词。角色名从 stella_persona_list 获得。只读包内 personas/*.txt，不写文件。',
      parameters: {
        name: { type: 'string', required: true, description: '角色名，必须与人格卡文件名一致，例如「一叶」。' },
      },
      output: {
        schema: {
          type: 'object',
          additionalProperties: false,
          properties: {
            name: { type: 'string', required: true },
            text: { type: 'string', required: true },
            chars: { type: 'integer', required: true },
          },
        },
        render: (_args, value) => [{ type: 'text', text: value.text }],
        presentationMeta: toolCard((_args, value) => getView(_args, value)),
      },
      isConcurrencySafe: () => true,
      execute: async (args) => {
        const text = await readPersona(args.name)
        return { name: args.name, text, chars: text.length }
      },
    }),
  )

  ctx.tools.register(
    defineTool({
      name: 'stella_persona_state',
      description:
        '读取或设置当前选定的人格，状态保存在本机 ~/.dsh/stella-persona/state.json。set 时人格名必须已存在于人格库中。',
      parameters: {
        action: { type: 'string', enum: ['get', 'set'], required: true, description: 'get 读取当前人格；set 写入。' },
        name: { type: 'string', description: 'action 为 set 时要设置的人格名。' },
      },
      output: {
        schema: {
          type: 'object',
          additionalProperties: false,
          properties: {
            active: { type: 'string', required: true },
            updatedAt: { type: 'string' },
          },
        },
        render: (_args, value) => [
          {
            type: 'text',
            text: value.active ? `当前人格：${value.active}` : '尚未设置当前人格',
          },
        ],
        presentationMeta: toolCard((_args, value) => stateView(_args, value)),
      },
      isConcurrencySafe: () => false,
      execute: async (args) => {
        if (args.action === 'set') {
          const names = new Set((await listPersonas()).map((item) => item.name))
          if (!args.name || !names.has(args.name)) {
            throw new RangeError(`unknown persona: ${args.name ?? ''}`)
          }
          const state = await writeState(args.name)
          return { active: state.active, updatedAt: state.updatedAt }
        }
        const state = await readState()
        return { active: state.active ?? '' }
      },
    }),
  )
}
