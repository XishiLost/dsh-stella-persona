export function toolCard(build) {
  return (args, value) => {
    try {
      const json = JSON.stringify(build(args, value))
      if (json === undefined || Buffer.byteLength(json, 'utf8') > 8 * 1024) return {}
      return { 'dsh-go/view': JSON.parse(json) }
    } catch {
      return {}
    }
  }
}

export function listView(args, value) {
  const rows = value.items.slice(0, 8).map((item) => ({
    type: 'text',
    text: `[${item.tier}] ${item.name} · ${item.lines} 句 — ${item.hook}`,
    tone: 'default',
  }))
  if (value.items.length === 0) {
    rows.push({ type: 'text', text: '没有匹配的角色', tone: 'muted' })
  }
  const children = [
    { type: 'metric', label: '匹配角色', value: value.total },
    ...rows,
  ]
  if (value.total > value.items.length) {
    children.push({ type: 'text', text: `仅展示前 ${value.items.length} 个`, tone: 'muted' })
  }
  return {
    type: 'stack',
    title: '星塔旅人 · 人格库',
    children,
  }
}

export function getView(args, value) {
  return {
    type: 'stack',
    title: `人格卡 · ${value.name}`,
    children: [
      { type: 'text', text: '完整角色提示词已返回，可直接放入系统提示词 / 人设 / 预设。', tone: 'muted' },
      { type: 'metric', label: '字数', value: value.chars },
    ],
  }
}

export function stateView(args, value) {
  return {
    type: 'stack',
    title: '星塔旅人 · 当前人格',
    children: [
      {
        type: 'text',
        text: value.active ? `当前人格：${value.active}` : '尚未设置当前人格',
        tone: value.active ? 'default' : 'muted',
      },
    ],
  }
}
