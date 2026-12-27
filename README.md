# 星塔旅人 · 人格库（dsh-stella-persona）

把《星塔旅人》110 个角色整理成可直接取用的人格提示词卡，供 DSH / dsh-go 调用。每个角色的 txt 自带世界设定，单独一张就是完整可用的系统提示词，不用再补背景。

**非官方同人作品。角色与剧情版权归官方所有；本项目只做人物语感的整理与索引。**
内容已跟进游戏 2026-12-22「雪夜对决·梦幻舞台的嫌疑人X」版本剧情（小禾、枫、夏花）。

## 它能做什么

插件向 DSH 注册三个工具：

| 工具 | 作用 |
| --- | --- |
| `stella_persona_list` | 列出角色，可按分层（S/A/B）或关键词筛选 |
| `stella_persona_get` | 按角色名取出完整人格卡（世界设定 + 角色十节） |
| `stella_persona_state` | 读取 / 设置当前选定人格，保存在本机 `~/.dsh/stella-persona/state.json` |

调用示例（工具参数）：

| 场景 | 调用 |
| --- | --- |
| 列出 S 层角色 | `stella_persona_list({ tier: "S" })` |
| 按名字或一句话钩子搜索 | `stella_persona_list({ query: "琥珀" })` |
| 取出完整人格卡 | `stella_persona_get({ name: "琥珀" })` |
| 记住当前人格 | `stella_persona_state({ action: "set", name: "琥珀" })` |
| 查看当前人格 | `stella_persona_state({ action: "get" })` |

数据全部来自包内 `personas/*.txt`；`stella_persona_get` 只读文件，不联网。唯一写入是 `stella_persona_state` 在本机写一个小状态文件，因此市场风险扫描可能标记 `filesystem`（中风险），属正常能力特征，非恶意判断。状态文件路径可通过环境变量 `DSH_STELLA_PERSONA_STATE` 覆盖。

## 人格卡结构

每张卡固定包含「世界（先读）」+ 十节：你是谁 / 你说话的样子 / 你的内核 / 你的矛盾 / 你和魔王 / 情绪光谱 / 行为边界 / 知道与不知道 / 示例对话 / 扮演禁忌。

- `personas/00_索引.txt`：110 个角色（S 36 / A 37 / B 37）、分层、台词数与一句话钩子，用来挑人。
- `personas/00_总设定.txt`：群像/通用底稿与扮演规则。
- `personas/00_使用说明.txt`：单卡与多人同场的用法。

用法：取出某张卡全文放进系统提示词 / 人设 / 预设；多人同场时明确「现在只演 X」。卡里没写的设定不要往外补。

## 目录结构

```
dsh-stella-persona/
├── lib/                     # 插件入口与三个工具实现
│   ├── index.js             # 注册 stella_persona_list/get/state
│   ├── personas.js          # 索引筛选与人格卡读取
│   ├── state.js             # 本机状态读写
│   └── view.js              # 展示视图
├── personas/                # 110 张角色卡 + 索引/总设定/使用说明
├── market-entry/            # dsh-go-market 投稿条目
├── test/                    # 单元测试
├── cordis.patch.yml         # DSH bundle 补丁声明
└── package.json
```

## 安装

通过 DSH Go 插件市场搜索 `dsh-stella-persona` 安装，或用 dsh CLI 从本地目录安装。安装后让模型调用 `stella_persona_list` 试一句即可确认加载成功。

## 兼容范围

- Node >= 22.19
- DSH / dsh-tools `>=0.2.1-rc.2 <0.2.2-0 || >=0.2.2-0 <0.2.3-0 || >=0.2.3-0 <0.3.0-0 || >=0.3.0-0 <0.4.0-0 || >=0.4.0-0 <0.5.0-0`
- dsh-go：工具卡 `dsh-go/view` 协议 v1 永久兼容，仅用 `stack` / `text` / `metric` 稳定组件

已实测通过：dsh-tools `0.3.0-rc.5`、`0.4.0-rc.1`（含工具注册、schema 校验、`presentationMeta`、人格卡读取与路径防护）。插件未使用 0.3 起移除的 `agentLoop` / `agents` 配置 / `settings.plugins.tab` 等接口。

## 开发与校验

```sh
npm install --ignore-scripts
npm test
```

`@deepseek-ai/dsh-tools` 由 DSH 运行时以 peer 提供，不随包分发。

## 更新记录

- **0.1.3**：兼容 DSH / dsh-tools 0.3.x 与 0.4.x（含 dsh-go 2.3 基线）。放宽 `engines.dsh` 与 `@deepseek-ai/dsh-tools` 版本范围；实测 `0.3.0-rc.5`、`0.4.0-rc.1` 下三个工具与工具卡展示正常。插件代码本身无需改动。
- **0.1.2**：跟进 2026-12-22「雪夜对决·梦幻舞台的嫌疑人X」版本剧情。更新小禾人格卡（雪夜侦探 / 圣夜装、灰城区童年与「掌间星芒」记忆故事），补入枫、夏花的相关童年设定与示例对话，更新索引中小禾的一句话钩子。
- **0.1.1**：修复仓库内文本此前被以 base64 编码入库的问题，README、插件代码、市场投稿条目与 113 个人格卡文件全部恢复为 UTF-8 明文；核对 110 张角色卡与索引（S 36 / A 37 / B 37）；完善本 README。
- **0.1.0**：初始发布，含 110 张人格卡、三个 DSH 工具与单元测试。

详见 [CHANGELOG.md](./CHANGELOG.md)。

## 许可

MIT。见 [LICENSE](./LICENSE)。
