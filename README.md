# Newtab Extension

一个基于 **Vite + Manifest V3** 的 Chrome / Edge 浏览器扩展，覆盖默认新标签页并附带 Google 搜索增强。整体采用现代简约扁平风格（中性 zinc 色系 + 细线边框 + 极淡阴影），详见 [`docs/DESIGN.md`](docs/DESIGN.md)。

## 预览

<table>
  <tr>
    <td align="center"><b>新标签页</b></td>
    <td align="center"><b>设置面板</b></td>
  </tr>
  <tr>
    <td><img src="docs/assets/newtab.jpg" alt="新标签页" /></td>
    <td><img src="docs/assets/newtab_setting.jpg" alt="设置面板" /></td>
  </tr>
</table>

## 功能特性

### 🏠 新标签页

- **自定义搜索**：内置 Google / 必应 / 百度，搜索栏可一键切换，支持快捷键（上下方向键 + 回车）
- **个性化背景**：CSS 渐变（默认）/ 单张图片 / 单个视频 / 图片轮播四种模式，支持遮罩颜色、模糊度、轮播间隔
- **应用快捷方式网格**：可配置行列数、内置 16 个常用应用（GitHub、ChatGPT、DeepSeek、Notion、Figma、B 站、抖音、知乎、掘金 等），支持拖拽排序、新增、删除、自定义图标（上传或选择内置 `builtin:*` 令牌）
- **设置面板**：背景 / 搜索 / 应用 / 插件 四个 Tab，支持简体中文 / English 切换，本地缓存改动，点击保存才生效
- **沉浸模式**：右下角按钮一键切换，隐藏应用快捷方式网格并淡化搜索区，让背景内容成为主角；操作搜索区或悬停角落按钮时恢复，状态持久化并在挂载前预读，重新打开新标签页保持生效
- **数据备份**：在「插件」Tab 导出完整备份（`.zip`，含全部设置与背景图片 / 视频 / 轮播资源），导入前校验文件并二次确认，原子覆盖当前数据后刷新页面

### 🔧 浏览器扩展能力

- **Google 搜索增强**：在 `https://www.google.com/search?*` 注入图片尺寸筛选面板（jQuery + Less）
- **Service Worker**：后台消息通道，处理 `chrome.downloads.download` 请求

## 技术栈

| 类别 | 技术 |
|------|------|
| 构建工具 | [Vite](https://vitejs.dev/) 7.x + [@crxjs/vite-plugin](https://crxjs.dev/) 2.x（MV3） |
| 新标签页 | [Vue 3](https://vuejs.org/)（`<script setup>` 组合式 API） |
| 内容脚本 | jQuery + Less |
| 样式 | [Tailwind CSS](https://tailwindcss.com/) 4.x（经 `@tailwindcss/postcss` 接入） |
| 数据存储 | IndexedDB（[`idb`](https://github.com/jakearchibald/idb) 封装，见 `src/utils/db.js`） |
| 图标 | [Lucide](https://lucide.dev/)（`@lucide/vue` 按需导入，tree-shakeable） |
| 交互 | [SortableJS](https://github.com/SortableJS/Sortable)（应用网格拖拽） |
| 备份打包 | [fflate](https://github.com/101arrowz/fflate)（ZIP 读写，仅导出 / 导入时按需加载） |

## 目录结构

```
.
├── manifest.json              # MV3 扩展清单，被 vite.config.js 直接引用
├── vite.config.js             # Vite 配置：vue/crx 插件，dev 端口 9130
├── postcss.config.js          # Tailwind 4 PostCSS 插件
├── public/images/             # 静态资源（icons/、popup/、web/），构建时拷入 dist
├── docs/
│   ├── assets/                # README 预览图（newtab.jpg、newtab_setting.jpg）
│   ├── icons/                 # 内置应用图标的 SVG 源文件
│   └── DESIGN.md              # UI 设计规范
└── src/
    ├── background.js          # Service Worker（download 消息监听）
    ├── content/
    │   └── google-search/     # Google 搜索增强内容脚本
    ├── core/newtab/           # 配置管理类（含完整 JSDoc）
    │   ├── Background.js      # 背景/轮播状态机
    │   ├── Search.js          # 搜索配置 schema 与迁移
    │   ├── Backup.js          # 备份清单构建、ZIP 打包与导入校验
    │   └── Setting.js         # 配置模块注册表
    ├── newtab/                # 新标签页 Vue 应用
    │   ├── App.vue / main.js / index.html / style.css
    │   ├── background-boot.js         # 挂载前读取配置并预解码首屏背景图
    │   ├── features/
    │   │   ├── AppGrid.vue            # 应用网格（拖拽 + 分页）
    │   │   ├── BackgroundLayer.vue    # 背景层（轮播状态机）
    │   │   ├── SearchEngine.vue       # 搜索栏
    │   │   ├── ColorPicker.vue
    │   │   ├── CompCaseModal.vue      # 开发用组件展示（仅 dev 模式）
    │   │   └── setting/               # 设置面板
    │   │       ├── SettingsModal.vue
    │   │       ├── BackgroundSetting.vue / SearchSetting.vue / AppSetting.vue
    │   │       ├── PluginSetting.vue  # 插件级设置：语言切换、备份导入导出
    │   │       ├── SettingRow.vue
    │   │       └── defaultApps.js     # 首次安装内置应用列表
    │   ├── components/        # 自研通用 UI 组件库（Button/Card/Table/Tree 等 20+ 个）
    │   ├── i18n/             # vue-i18n 入口与语言包（locales/zh-CN.json、en.json）
    │   ├── composables/       # useSearchEngine.js（搜索引擎响应式状态）
    │   ├── utils/             # key-listener.js（键盘快捷键）
    │   └── assets/icon/       # SVG 图标（apps/* 内置应用、baidu/google/bing 搜索）
    └── utils/db.js            # IndexedDB 封装
```

## 快速开始

### 环境要求

- Node.js 18+
- Chrome / Edge / 其他 Chromium 内核浏览器（88+）
- 推荐使用 [pnpm](https://pnpm.io/)（仓库有 `pnpm-workspace.yaml`，但 `npm` / `yarn` 也可）

### 安装与开发

```bash
pnpm install          # 安装依赖
pnpm dev              # 启动 vite 开发服务器（端口 9130，HMR）
```

开发服务器启动后：

1. 打开 `chrome://extensions/`
2. 开启右上角的**开发者模式**
3. 点击**加载已解压的扩展程序**，选择项目根目录下的 `dist` 文件夹
4. 之后修改源码，扩展会自动重新编译并刷新

> 开发模式下，新标签页左下角会多一个"组件展示"按钮（`CompCaseModal`），用于查看 `src/newtab/components/` 下各组件的 Demo。

### 生产构建

```bash
pnpm build
```

构建产物输出到 `dist/`，可直接发布到 Chrome Web Store 或打包分发。

## 数据存储

项目使用 IndexedDB（封装在 `src/utils/db.js`）持久化用户设置：

| Key | 用途 |
|-----|------|
| `config` | 背景配置（`bgType`/`maskColor`/`blur`/`slideshowInterval` 等） |
| `apps` | 应用网格配置（`rows`/`cols`/`list[]`），首次安装时写入内置默认应用 |
| `searchConfig` | 搜索配置（`{ version, currentId, engines[] }`），引擎含 `builtin:*` 图标令牌或 dataURL |
| `currentSlideIndex` | 图片轮播当前索引（每次切图即落盘，避免依赖 `beforeunload`） |
| `locale` | 界面语言偏好（`zh-CN` / `en`），未设置时按浏览器语言推断 |
| `focusMode` | 沉浸模式开关（boolean），挂载前预读，首帧即按保存状态渲染 |

旧 key `searchEngine`（字符串）已废弃，仅在迁移时读取一次。

### 导入导出（备份）

实现在 `src/core/newtab/Backup.js`，入口为设置面板「插件」Tab 的数据备份区：

- **备份文件**（`newtab-backup-YYYYMMDD-HHmmss.zip`）：`backup.json` 清单 + `assets/` 媒体目录。媒体使用 STORE 不压缩，清单 deflate 压缩。
- 清单包含 `format: "newtab-backup"`、独立的 `schemaVersion`（当前为 1）、`data.background / apps / searchConfig / preferences.locale` 与 `assets[]` 元数据（路径、原始文件名、MIME、大小）。
- **导入校验**：识别 ZIP 格式；只接受 `backup.json` 与 `assets/*` 条目，拒绝目录穿越、超限条目与总展开体积超限（防 zip 炸弹）；逐项校验 URL（仅 http/https）、图标（`builtin:*` 或 `data:image/`）、媒体 MIME 与大小（图片/轮播单张 5MB、视频 30MB）。
- **覆盖写入**：通过 `saveSettingsBatch` 在单个 IndexedDB 事务内写入 `config` / `apps` / `searchConfig` / `locale` 并把 `currentSlideIndex` 置 0，成功后刷新页面；任一步失败不会改动现有数据。

## 设计规范

UI 修改前请阅读 [`docs/DESIGN.md`](docs/DESIGN.md)。要点：

- **色彩克制**：以 `zinc-900` / 白为主，仅在聚焦、选中状态保留极淡提示色
- **细线边框**：`border border-zinc-200`，无大面积渐变
- **极淡阴影**：如 `shadow-[0_1px_2px_rgb(0,0,0,0.05)]`，避免 `shadow-md` / `shadow-2xl`

## 浏览器兼容性

| 浏览器 | 最低版本 |
|--------|----------|
| Chrome | 88+ |
| Edge | 88+ |
| Brave | 1.19+ |

## 许可证

[ISC](LICENSE)