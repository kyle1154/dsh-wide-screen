# DSH Wide Screen

[简体中文](README.md) | [English](README.en.md)

[![Validate](https://github.com/kyle1154/dsh-wide-screen/actions/workflows/validate.yml/badge.svg)](https://github.com/kyle1154/dsh-wide-screen/actions/workflows/validate.yml)

面向 DSH Web GUI 的宽屏增强插件，尤其适合大尺寸显示器：

- **字号不再受内置上限限制。** 在 **设置 → 通用** 中新增三行：*正文与界面*、*代码*、*终端*。可以选择预设，或选择 **自定义…** 后输入范围内的任意整数。插件通过公开的 theme 服务把值写入内容 CSS 变量（`--dsh-content-font-size`、`--dsh-code-font-size`、`--dsh-terminal-font-size`），因此可以超过内置的 22 / 16 / 20 px 上限。
- **更容易发现内容宽度把手。** 会话本身支持拖动内容宽度，但把手此前只在悬停时出现。本插件让把手保持淡色可见（悬停时完全显示），方便找到这个调整入口。
- **可拖动输入框高度。** 输入框默认最多自动增高到 14 行。拖动输入框顶部边缘的把手，可以把它拉高，方便集中检查较长的提示词；双击把手即可恢复自动增高。

插件是**纯客户端 bundle**：没有原生代码、后台进程、网络请求或宿主配置，因此同一个包可用于 DSH Desktop（macOS、Windows、Linux）以及通过 `dsh web` 打开的浏览器。

## 行为说明

- **跟随内置设置**（默认）不改变主题原有的字号设置。
- 预设：正文 14 / 18 / 22 / 28 / 32 / 40 / 48 / 64 px；代码 11–32 px；终端 13–32 px。自定义：正文 10–200 px，代码和终端 8–96 px。
- 设置按浏览器保存在 `localStorage`（`dsh.wide-screen.font-sizes.v1`），刷新后仍然保留。
- 内置的 **外观 → 字号** 和 `Cmd/Ctrl +/−` 快捷键仍会把字号限制在 22 px；本插件覆盖的是最终渲染的 CSS 变量，而不是这些控件。因此自定义值生效时，内置字号行不会带来可见变化。
- 侧边栏未做改动，宽度仍受内置 420 px 上限限制。
- **输入框高度**：拖动输入框卡片顶部边缘的把手设置，范围是 48 px 到 min(视口高度的 70%, 1200 px)。高度按浏览器保存在 `dsh.wide-screen.composer-height.v1`。双击把手可移除覆盖，回到内置的 14 行自动增高。
- 输入框把手只在活动会话中显示，触摸输入下禁用；请使用鼠标或触控笔拖动。
- 字号过大时，表格或输入框可能溢出；插件不设硬性布局上限，舒适值通常在 64 px 以下。

## 安装

各平台的完整说明见 [INSTALL.md](./INSTALL.md)。

**从 GitHub 安装**：在 DSH 中打开 **插件 → 安装第三方插件**，粘贴仓库地址；或使用 CLI：

```sh
dsh plugin --profile desktop add github:kyle1154/dsh-wide-screen
```

需要固定版本时：

```sh
dsh plugin --profile desktop add github:kyle1154/dsh-wide-screen#v1.2.0
```

**从本地目录安装**：粘贴本目录的绝对路径，或用 CLI 安装该目录或 `.tgz`：

```sh
dsh plugin --profile desktop add /absolute/path/to/wide-screen
```

GUI 安装不需要终端。GUI 和 CLI 都会安装到某个 DSH profile；只要 profile 里的副本还在，即使本地目录之后移动，也不影响使用。

## 发布产物

GitHub Releases 提供与本目录一致的产物：
`local-wide-screen-1.2.0.tgz`（npm 兼容 tarball）和
`wide-screen-1.2.0.zip`（解压后安装的目录）。两者内容相同。包目前仍标记为 `private`，避免误发到 npm；npm 发布是单独步骤，届时会把 `@local/wide-screen` 改成公开包名。

## 兼容性

- 已针对 DSH `0.2.2-rc.5` 测试；`engines.dsh` 为 `>=0.2.2-rc.5 <0.3.0`。
- 未设置 `dsh.bundle.platforms`，因此不限制操作系统。
- 设置项使用原生 `<select>` / `<input type="number">`，在窄屏下自动堆叠，不依赖 Electron 专属 API。
- 内容宽度把手和输入框区域由 DSH 会话 UI 提供；本插件只改变它们的可见性和高度，依赖 `data-composer-card`、`data-input-scroll`、`data-content-phase` 等稳定属性。未来 DSH UI 重构可能需要更新。

## 仓库

<https://github.com/kyle1154/dsh-wide-screen>

欢迎提交 Issue 和 PR。报告 bug 时请附上 DSH 版本（**设置 → 关于**）、操作系统，以及使用的是 Desktop 还是 `dsh web`。

## 许可证

MIT，见 [LICENSE](./LICENSE)。
