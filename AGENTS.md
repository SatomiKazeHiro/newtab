# AGENTS.md

> 本文件面向 AI 编码代理，介绍本项目的关键信息。项目文档与代码注释以中文为主。

## 项目概述

**newtab** 是一个基于 **Vite + Manifest V3** 的 Chrome 浏览器扩展，主要提供：

1. **自定义新标签页**：覆盖浏览器默认新标签页，包含搜索引擎切换（谷歌 / 必应 / 百度）、可配置背景（CSS 渐变[默认] / 图片 / 视频 / 轮播）、应用快捷方式网格、设置面板、沉浸模式（隐藏网格并淡化搜索区，右下角按钮切换，状态存 `focusMode`）。
2. **Google 搜索增强**：在 Google 图片搜索结果页注入一个尺寸筛选面板（浮动列出搜索结果中图片的尺寸，点击可定位）。
3. **后台 Service Worker**：目前仅处理 `download` 类型的下载消息（`chrome.downloads.download`）。

构建使用 [@crxjs/vite-plugin](https://crxjs.dev/)，直接读取项目根目录的 `manifest.json`，开发时支持 HMR。

## 技术栈

| 类别 | 技术 |
|------|------|
| 构建工具 | Vite 7.x + @crxjs/vite-plugin 2.x（MV3） |
| 新标签页框架 | Vue 3（`<script setup>` 组合式 API） |
| 内容脚本 | jQuery + Less |
| 样式 | Tailwind CSS 4.x（经 `@tailwindcss/postcss` 接入） |
| 数据存储 | IndexedDB（`idb` 库封装） |
| 国际化 | vue-i18n 11（`@intlify/unplugin-vue-i18n` 预编译语言包，正式界面文案走 `src/newtab/i18n/`） |
| 备份打包 | fflate（ZIP 读写，`Backup.js` 仅在设置面板导出/导入时按需加载） |
| 图标 | Boxicons（本地拷贝于 `src/lib/boxicons.v2/`） |
| 其他依赖 | sortablejs（应用网格拖拽排序）、gridstack、lodash、string-similarity（部分依赖可能尚未在源码中使用） |

注意：`package.json` 中部分依赖（`gridstack`、`string-similarity`）可能尚未在源码中使用。

## 构建与开发命令

包管理器使用 **pnpm**（仓库有 `pnpm-workspace.yaml`，`.gitignore` 中忽略了各 lock 文件）。`npm`/`pnpm` 均可执行以下脚本：

```bash
pnpm install       # 安装依赖
pnpm dev           # 开发模式（vite，端口固定 9130，strictPort + HMR）
pnpm build         # 生产构建，输出到 dist/
```

开发流程：

1. 运行 `pnpm dev` 后，打开 `chrome://extensions/`，开启**开发者模式**。
2. 点击**加载已解压的扩展程序**，选择项目根目录下的 `dist` 文件夹。
3. 修改源码后扩展自动重新编译并刷新。

**项目没有任何测试框架、lint 或格式化工具的配置**（无 ESLint / Prettier / Vitest 等）。验证改动的方式是构建后加载扩展手动检查。开发模式下新标签页左下角有"组件展示"按钮（`CompCaseModal`，仅 `import.meta.env.MODE === 'development'` 时渲染），用于查看 `src/newtab/components/` 下各组件的 Demo。

## 目录结构

```
manifest.json            # Chrome 扩展清单（MV3），被 vite.config.js 直接引用
vite.config.js           # Vite 配置：vue/crx 插件，别名 '@' → /src，dev 端口 9130
postcss.config.js        # Tailwind 4 PostCSS 插件
public/images/           # 静态资源（icons/、popup/、web/），构建时拷入 dist
docs/kimi-code.md        # UI 设计规范（见下文"UI 设计规范"）
src/
├── background.js        # Service Worker：仅一个 download 消息监听器
├── content/
│   └── google-search/   # 内容脚本（jQuery + style.less），匹配 https://www.google.com/search?*
├── core/newtab/         # 配置管理类（JSDoc 注释齐全）：
│   │                    #   Setting.js（统一配置注册表/持久化）、Background.js（背景/轮播状态机）、Search.js、
│   │                    #   Backup.js（备份清单构建/ ZIP 打包 / 导入校验，结构见文件头注释）
├── newtab/              # 新标签页 Vue 应用
│   ├── index.html / main.js / App.vue / style.css
│   ├── background-boot.js  # 挂载前预解码首屏背景图（配合 main.js 实现首帧无闪白、无淡入等待）
│   ├── features/        # 业务功能组件：BackgroundLayer、SearchEngine、AppGrid、ColorPicker、
│   │   │                #   CompCaseModal（开发用组件展示）、setting/（SettingsModal、四个设置子页
│   │   │                #   Background/Search/App/PluginSetting 及统一表单行组件 SettingRow）
│   ├── components/      # 自研通用 UI 组件库（Button/Card/Modal/Table/Tree 等 20+ 个组件，
│   │   │                #   每个组件目录内含 Demo.vue；index.js 统一导出，demo.js 汇总 Demo）
│   ├── i18n/            # vue-i18n 入口（index.js）与语言包（locales/zh-CN.json、en.json）
│   ├── composables/     # useSearchEngine.js（搜索引擎列表与当前引擎的响应式状态）
│   ├── utils/           # key-listener.js（KeyListener 类）
│   └── assets/icon/     # 搜索引擎 svg 图标
├── lib/boxicons.v2/     # Boxicons 本地字体与 css
└── utils/db.js          # IndexedDB 封装（idb）
```

## 数据存储约定

`src/utils/db.js` 基于 `idb` 封装了 IndexedDB：

- 数据库名 `pandora_db`，版本 1，单一对象仓库 `settings`（key-value 结构）。
- 导出 `dbPromise`、`getSettings(key = 'config')`、`saveSettings(val, key = 'config')`、`saveSettingsBatch(entries)`（单事务批量写入）。
- 已使用的 key：`'config'`（背景配置）、`'apps'`（应用网格配置）、`'searchConfig'`（搜索配置：`{ version, currentId, engines[] }`，引擎含 id/name/url[带 %s 占位符]/icon[builtin 令牌或 dataURL]/builtin，结构见 `src/core/newtab/Search.js` 头部注释）、`'currentSlideIndex'`（轮播索引）、`'locale'`（界面语言 `zh-CN` / `en`）、`'focusMode'`（沉浸模式开关，boolean）。旧 key `'searchEngine'`（字符串）已废弃，仅在迁移时读取。新增持久化数据请沿用该封装与新 key。

### 备份导入导出

`src/core/newtab/Backup.js` 为纯逻辑模块（不依赖 Vue / IDB）：

- `buildBackup(snapshot)` → `{ manifest, files }`；`packBackupZip(manifest, files)` → `Uint8Array`；`parseBackupBytes(bytes)` → 校验后的 `{ background, apps, searchConfig, locale }`。
- ZIP 结构：`backup.json`（`format: "newtab-backup"`、`schemaVersion: 1`、`data.*`、`assets[]`）+ `assets/`（媒体 STORE 不压缩）。仅支持完整备份 ZIP，不接受单独 JSON 文件。
- 导入错误统一抛 `BackupError(code, params)`，i18n 文案在 `plugin.backup.errors.*`；`schemaVersion` 高于当前时拒绝，后续低版本迁移在 `validateManifest` 中接版本链。
- 入口在 `PluginSetting.vue`（「插件」Tab）：导出触发浏览器下载；导入解析成功后弹 `Modal` 二次确认，再用 `saveSettingsBatch` 单事务覆盖 `config` / `apps` / `searchConfig` / `locale` 与 `currentSlideIndex: 0`，随后 `location.reload()`。备份模块通过动态 `import()` 懒加载，不进入首屏包。

## 代码风格与约定

- **注释语言**：代码注释和文档使用中文；`src/core/` 下的类使用完整的 JSDoc（含 `@param`/`@enum` 等）。
- **Vue**：统一使用 Vue 3 `<script setup>`；props 带中文 JSDoc 注释和 `validator` 校验。
- **样式**：新标签页以 Tailwind 4 工具类为主（`style.css` 中 `@import "tailwindcss"; @source "../";`）；内容脚本使用 Less（`style.less`）。主题色克制，遵循 `docs/kimi-code.md` 的设计规范。
- **模块**：`package.json` 为 `"type": "module"`，全部使用 ES Module；路径别名 `@` 指向 `/src`（源码中目前多用相对路径）。
- **通用组件**：新增通用组件放入 `src/newtab/components/<Name>/`，包含组件本体与 `Demo.vue`，并在 `components/index.js` 与 `demo.js` 中登记导出。
- **内容脚本**：如需新增，在 `manifest.json` 的 `content_scripts` 中配置，并将需要被页面引用的资源加入 `web_accessible_resources`。

## UI 设计规范

修改 UI 前请阅读 `docs/kimi-code.md`。要点：**现代简约扁平风格**——

- 使用中性色 zinc 色系（`zinc-900` 黑 / 白），仅在聚焦、选中等强交互状态保留克制的主题色；不使用大面积鲜艳颜色。
- 细线条边框（`border border-zinc-200`），无背景渐变。
- 阴影极淡（如 `shadow-[0_1px_2px_rgb(0,0,0,0.05)]`），避免 `shadow-md`/`shadow-2xl`。

## 扩展机制注意事项

- **manifest**：MV3；权限 `scripting`、`activeTab`、`storage`；`host_permissions` 为 `https://*/*`。修改权限或页面入口需同步改 `manifest.json`（构建时由 crxjs 直接读取）。
- **Service Worker**（`src/background.js`）：消息监听必须 `return true` 以支持异步 `sendResponse`。
- **内容脚本**：运行在 Google 搜索页，依赖页面 DOM 结构（如 `div.wyccme span.cyspcb`），Google 改版可能使其失效；通过 `chrome.runtime.getURL()` 引用 `public/images/web/` 下的图标。
- **浏览器兼容**：Chrome / Edge 88+，Brave 1.19+。

## 测试与部署

- 无自动化测试。改动后至少执行 `pnpm build` 确认构建通过，并在浏览器中加载 `dist` 手动验证。
- 部署即发布 `dist/` 目录（加载已解压扩展或打包上传 Chrome Web Store）。
