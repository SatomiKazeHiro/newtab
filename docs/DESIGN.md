# 设计规范（DESIGN）

> 本文件由原 `kimi-code.md` 重构而来。**基于当前项目代码反推**：颜色、阴影、圆角、间距、字号、过渡都来自真实用法统计，请以本文件为准修改 UI。

整体风格：**现代简约扁平**——中性 `zinc` 色系 + 细线边框 + 极淡阴影。无大面积鲜艳色，无重阴影，无渐变背景。

---

## 1. 色彩系统

### 1.1 调色板：只用 `zinc`，外加红做危险态

| 用途 | Light | Dark |
|------|-------|------|
| 主要文字 | `text-zinc-900` | `dark:text-zinc-100` |
| 次要文字 / 标签 | `text-zinc-600` / `text-zinc-500` | `dark:text-zinc-400` |
| 弱化文字 / 占位 | `text-zinc-400` / `text-zinc-300` | `dark:text-zinc-500` |
| 主背景 | `bg-white` | `dark:bg-zinc-900` |
| 浅背景（导航/分组） | `bg-zinc-50` / `bg-zinc-50/80` | `dark:bg-zinc-800` |
| 悬停背景 | `hover:bg-zinc-100` | `dark:hover:bg-zinc-800` |
| 主边框 | `border-zinc-200` | `dark:border-zinc-700` |
| 强边框 / 选中 | `border-zinc-300` / `border-zinc-500` | `dark:border-zinc-600` |
| 危险态背景 | `bg-red-50` / `hover:bg-red-100` | `dark:bg-red-950/30` |
| 危险态文字 | `text-red-600` | `dark:text-red-400` |
| 危险态边框 / focus | `focus:ring-red-500/20` | — |

**反例（不要用）**：
- `gray-*`：全部替换为 `zinc-*`
- `bg-blue-500` / `bg-green-500` 等主题色：仅在 input focus / 选中态保留**极淡**提示（如 `focus:ring-zinc-200`），不作为大面积背景
- 大面积渐变背景（除了用户自定义的 newtab 背景层）

### 1.2 半透明遮罩

浮层 / 模态遮罩统一使用 **暗色 + backdrop-blur**：

```html
<!-- 模态遮罩 -->
<div class="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 backdrop-blur-sm">

<!-- 右下角浮动按钮 -->
<div class="fixed bottom-8 right-8 rounded-full bg-black/50 ... text-3xl">
```

常用值：`bg-black/40`、`bg-black/50`、`bg-black/60`、`bg-black/70`（配 `backdrop-blur-sm` 或 `backdrop-blur-xl`）。

---

## 2. 边框

| 场景 | 写法 |
|------|------|
| 默认 | `border border-zinc-200` / `dark:border-zinc-700` |
| 分割线（横） | `border-b border-zinc-200` |
| 分割线（竖，如侧栏） | `border-r border-zinc-200` |
| 选中项（带极淡阴影） | `border border-zinc-200 shadow-[0_1px_2px_rgb(0,0,0,0.05)]` |
| 透明边框占位（hover 时显示） | `border border-transparent hover:border-zinc-300` |

> **永远用 1px**。不要用 `border-2`，不要用 `border-4`。

---

## 3. 阴影

阴影必须**极淡**，只起到"悬浮感"作用。**不要使用** Tailwind 的内置 `shadow-md` / `shadow-lg` / `shadow-2xl`（它们太重）。

| 强度 | 写法 | 用例 |
|------|------|------|
| 微弱（默认） | `shadow-[0_1px_2px_rgb(0,0,0,0.05)]` | 按钮、选中态的侧栏项 |
| 轻 | `shadow-[0_1px_2px_rgb(0,0,0,0.02)]` | secondary 按钮（更轻） |
| 中（卡片/模态） | `shadow-[0_8px_30px_rgb(0,0,0,0.08)]` | 设置面板 |
| 强（弹窗/抽屉） | `shadow-[0_8px_32px_rgba(0,0,0,0.24)]` | 抽屉、弹窗 |
| 较强（悬浮元素） | `shadow-[0_4px_16px_rgba(0,0,0,0.18)]` | 头像、Toast 等 |
| 应用图标圆形 | `shadow-[0_2px_8px_rgba(0,0,0,0.15)]` | AppGrid 图标 |

---

## 4. 圆角

| 元素 | 圆角 |
|------|------|
| 模态/面板 | `rounded-xl` |
| 卡片、输入框、容器 | `rounded-lg`（最常用，135 处） |
| 按钮、内联小元素 | `rounded-md` |
| 头像、徽章、pill | `rounded-full` |

---

## 5. 间距

### 5.1 padding / margin（Tailwind 标准）

- 紧凑：`px-2`、`px-2.5`、`py-1.5`
- 标准：`px-3 py-1.5`（按钮 sm）、`px-4 py-2`（按钮 md）
- 容器：`px-5 py-3.5`（标题栏）、`px-6 py-5`（内容区）

### 5.2 gap（Flex/Grid）

- 元素内部极紧凑：`gap-0.5` / `gap-1` / `gap-1.5`
- 组件内部：`gap-2` / `gap-2.5`
- 区段之间：`gap-4` / `gap-6`

### 5.3 响应式间距（见 §7）

newtab 页面大量使用 `clamp()` 让内边距/间距随视口缩放，避免小屏拥挤。

---

## 6. 字体

### 6.1 字号

| 场景 | 字号 |
|------|------|
| 数字（输入框、计数） | `tabular-nums` |
| 次要说明、placeholder | `text-xs`（12px） |
| UI 标签、按钮文字、表单行标签 | `text-sm`（14px） |
| 主体文字 | `text-base`（16px） |
| 大图标 | `text-xl`（20px） / `text-2xl`（24px） |
| 浮动按钮图标 | `text-3xl`（30px） |

### 6.2 字重

只用三种：`font-medium`（默认强调，58 处）、`font-semibold`（4 处）、`font-bold`（4 处，用于图标缺字兜底字符）。
> 不要用 `font-light` / `font-extralight`。

### 6.3 行高 / 字距

- 长文本用 `leading-relaxed`
- 标签/标题用默认即可，不显式设置

---

## 7. 响应式尺寸（`clamp()` 范式）

newtab 页面（搜索栏、应用网格、容器内边距）**统一使用 `clamp(MIN, VW/VH/VMIN, MAX)`**，让元素在不同视口下平滑缩放。**不要写死 px**。

```html
<!-- 应用图标大小（80–130px，随视口短边） -->
<div class="w-[clamp(80px,10vmin,130px)] h-[clamp(80px,10vmin,130px)]">

<!-- 网格行距（32–64px，随视口高度） -->
<div class="gap-y-[clamp(32px,5vh,64px)]">

<!-- 网格列距（24–48px，随视口短边） -->
<div class="gap-x-[clamp(24px,4vmin,48px)]">

<!-- 单元格内部 gap（10–18px） -->
<div class="gap-[clamp(10px,1.5vmin,18px)]">

<!-- 应用名字号（14–18px） -->
<span class="text-[clamp(14px,1.8vmin,18px)]">

<!-- 顶部留白（60–140px，随视口高度） -->
<div class="pt-[clamp(60px,10vh,140px)]">

<!-- 水平 padding（16–240px，随视口宽度） -->
<div class="px-[clamp(16px,12vw,240px)]">
```

**视图单位选择**：
- 元素**与屏幕短边相关**（图标、单元格内部间距）→ `vmin`
- 元素**与高度相关**（行距、上下留白）→ `vh`
- 元素**与宽度相关**（水平 padding）→ `vw`

**`min()` 用法**：当某个值不应超过某上限时，用 `min()` 兜底：

```html
<!-- 底部留白：不超过 4vh 或 40px -->
<div class="pb-[min(4vh,40px)]">
```

**JS 中组合**：用 `calc()` 拼接多个 clamp 表达式，常用于 `min-height`：

```js
:style="{
  minHeight: `calc(${rows} * (clamp(80px,10vmin,130px) + clamp(10px,1.5vmin,18px) + 27px) + (${rows} - 1) * clamp(32px,5vh,64px))`,
}"
```

---

## 8. 过渡与动效

### 8.1 Tailwind 过渡类

| 场景 | 写法 |
|------|------|
| 颜色变化（hover） | `transition-colors` |
| 通用（hover 多属性） | `transition-all duration-200` |
| 形变（hover scale） | `transition-transform duration-200` |
| 单次快按 | `transition-all duration-150` |
| 慢动作（背景淡入） | `duration-300` / `duration-500` |

> **不要**写超过 `duration-300` 的常规过渡（搜索建议、分页等除外）。

### 8.2 Hover / Active 反馈

- 按钮：`hover:bg-*` + `active:bg-*`（颜色递进）
- 卡片 / 图标：`hover:scale-110`（圆形图标 hover 放大）
- 按压反馈：`active:scale-95`（按钮按下微缩）

### 8.3 Vue `<Transition>`

放在 `<style scoped>` 里，常用 `cubic-bezier(0.4, 0, 0.2, 1)`，时长 0.2–0.3s：

```css
.slide-next-enter-active,
.slide-next-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}
.slide-next-enter-from { opacity: 0; transform: translateX(40px); }
.slide-next-leave-to   { opacity: 0; transform: translateX(-40px); }
```

项目中的 Transition：`modal`（设置面板，0.2s 淡入 + 上浮缩放）、`slide-next/slide-prev`（AppGrid 翻页）、`suggest`（搜索建议）。

### 8.4 加载态

- 旋转：`<Loader :size="20" class="animate-spin text-zinc-400" />`
- 骨架屏：`@keyframes shimmer`（在 Skeleton / Poster 组件内）

---

## 9. 图标

### 9.1 Lucide（功能图标）

UI 一律用 [`@lucide/vue`](https://lucide.dev/)（v1.31.0）。**按需 per-file 导入**——Lucide 是 tree-shakeable 的，只引用的图标会进 bundle。

```vue
<script setup>
import { X, Trash2, Plus, Search } from "@lucide/vue";
</script>

<template>
  <X :size="14" class="text-zinc-400" />
  <Search :size="14" class="text-zinc-400" />
</template>
```

**项目常用图标**：

| 用途 | 组件 |
|------|------|
| 关闭 / 删除 / 新增 | `X` / `Trash2` / `Plus` |
| 导航 / 切换 | `ChevronLeft` / `ChevronRight` / `ChevronDown` / `MoveVertical`（拖拽手柄） |
| 设置 / 搜索 | `Settings` / `Search` / `Image` / `AppWindow` / `Component` |
| 加载 / 状态 | `Loader`（配 `animate-spin`）/ `Check` / `Minus` |
| 提示类型 | `Info` / `CheckCircle` / `AlertTriangle` / `AlertCircle` |
| 媒体 | `VolumeX` / `Volume2` |
| 文件树 | `Folder` / `FolderOpen` / `File` |
| 上传 / 多图 | `Upload` / `Images` / `Undo2` |

**别名冲突**：`Settings`、`Search`、`Image` 这些英文单词和 `<script setup>` 局部变量、Vue Router 命名容易撞名——遇到冲突就用 `as` 起别名（参考 `SettingsModal.vue`）：

```js
import { Settings as CogIcon, Search as SearchIcon, Image as ImageIcon } from "@lucide/vue";
```

**尺寸 / 颜色**：图标大小由 `:size`（px）控制，颜色由 Tailwind 文字类（`text-zinc-400`、`text-zinc-600` 等）控制——Lucide 用 `currentColor`，**不要**用 `text-xl` 等字体类，也不要在 SVG 上写 `color`。

| 场景 | `:size` |
|------|---------|
| 行内按钮 / 关闭 / 复选框内 | `12` – `14` |
| 表单 / Tab / 默认 | `14` – `16` |
| 模块入口 / 主交互 | `18` – `20` |
| 大号提示 / 浮动按钮 | `20` – `24` |

**动态图标**（重要）：当图标需要从配置对象按 key 动态选（如 `Tabs.items[i].icon`、`Modal.typeConfig[].icon`、`SettingsModal.moduleMeta[]`），用 **Vue 组件引用 + `<component :is>`**，并用 `markRaw()` 防止被响应式包装破坏：

```js
import { markRaw } from "vue";
import { Info, CheckCircle, AlertTriangle, AlertCircle } from "@lucide/vue";

const typeConfig = {
  info:     { icon: markRaw(Info),          color: "text-blue-500 dark:text-blue-400" },
  success:  { icon: markRaw(CheckCircle),   color: "text-green-600 dark:text-green-400" },
  warning:  { icon: markRaw(AlertTriangle), color: "text-amber-600 dark:text-amber-400" },
  error:    { icon: markRaw(AlertCircle),   color: "text-red-600 dark:text-red-400" },
};
```

```html
<component :is="config.icon" :size="20" :class="config.color" />
```

**旋转加载**：把 `bx-spin` 替换为 Tailwind 的 `animate-spin`：

```vue
<!-- ❌ <i class="bx bx-loader-alt bx-spin text-2xl text-zinc-400"></i> -->
<Loader :size="20" class="animate-spin text-zinc-400" />
```

### 9.2 内置 SVG 图标（应用 / 搜索引擎）

新标签页内置的应用（GitHub / ChatGPT / DeepSeek 等 16 个）和搜索引擎（百度 / Google / Bing）的图标都是打包资源（`src/newtab/assets/icon/`），通过 `builtin:<key>` 令牌持久化到 IndexedDB：

```js
// defaultApps.js
import githubIcon from '../../assets/icon/apps/github.svg';
export const BUILTIN_APP_ICONS = { github: githubIcon, ... };
export const resolveAppIcon = (icon) => {
  if (icon?.startsWith('builtin:')) return BUILTIN_APP_ICONS[icon.slice('builtin:'.length)] || '';
  return icon || '';
};
```

模板里使用：

```html
<img v-if="app.icon" :src="resolveAppIcon(app.icon)" class="w-full h-full object-cover" draggable="false" />
```

> **好处**：避免 `new URL(..., import.meta.url).href` 把构建期 URL 写死。`builtin:` 模式跨构建稳定。

### 9.3 防误拖

所有 `app.icon` 渲染的容器和 `<img>` 都加 `draggable="false"`，避免被拖到新标签页打开（破坏单页 newtab 的"中心化"体验）。

---

## 10. 组件范式

### 10.1 模态（参考 `SettingsModal.vue`）

```html
<Teleport to="body">
  <Transition name="modal">
    <div v-if="modelValue"
         class="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 backdrop-blur-sm">
      <div class="settings-panel relative w-[720px] h-[520px] bg-white rounded-xl
                  border border-zinc-200 shadow-[0_8px_30px_rgb(0,0,0,0.08)]
                  flex flex-col overflow-hidden">
        <!-- 标题栏 -->
        <div class="flex items-center justify-between px-5 py-3.5 border-b border-zinc-200">
          <h3 class="text-sm font-medium text-zinc-900">{{ title }}</h3>
          <button class="w-7 h-7 flex items-center justify-center rounded-md
                         text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 transition-colors">
            <X :size="20" />
          </button>
        </div>
        <!-- 内容区 -->
        <div class="flex flex-1 overflow-hidden">
          <nav class="w-[150px] shrink-0 border-r border-zinc-200 bg-zinc-50/80 p-2.5 ...">...</nav>
          <div class="flex-1 overflow-y-auto px-6 py-5 bg-white">...</div>
        </div>
        <!-- 底部 -->
        <div class="flex justify-end gap-2 px-5 py-3 border-t border-zinc-200 bg-zinc-50/80">...</div>
      </div>
    </div>
  </Transition>
</Teleport>
```

要点：遮罩 `zinc-950/40 + backdrop-blur-sm`、面板 `720×520 + rounded-xl + 极淡阴影`、标题栏 / 内容区 / 底部分别 `border-b` / `border-r` / `border-t` 分割。

### 10.2 表单行（`SettingRow.vue`）

```html
<div class="flex gap-4" :class="top ? 'items-start' : 'items-center'">
  <label class="w-20 shrink-0 text-sm text-zinc-600 select-none" :class="{ 'pt-1': top }">{{ label }}</label>
  <div class="flex-1 min-w-0"><slot /></div>
</div>
```

### 10.3 输入框统一

```html
<input class="w-full h-[28px] px-2 text-xs rounded-md
              border border-zinc-200 bg-white text-zinc-900 placeholder-zinc-400
              focus:outline-none focus:ring-1 focus:ring-zinc-500 focus:border-zinc-500" />
```

- 错误态：`border-red-300 focus:ring-red-500 focus:border-red-500`
- 高度统一 `h-[28px]`，字号统一 `text-xs`

### 10.4 按钮（`Button.vue`）

| variant | 用途 |
|---------|------|
| `primary` | 主操作（保存、确认）。`bg-zinc-900 text-white`，dark 反转为 `bg-zinc-100 text-zinc-900` |
| `secondary` | 次要操作（取消、添加）。`bg-white border-zinc-200`，hover `bg-zinc-50 + border-zinc-300` |
| `outline` | 同 secondary 但更轻（透明背景） |
| `ghost` | 行内按钮 / 关闭。`bg-transparent`，hover `bg-zinc-100` |
| `danger` | 删除。`bg-red-50 text-red-600` |
| `link` | 文字按钮，下划线 hover |

| size | 高度 | 内边距 | 字号 |
|------|------|--------|------|
| `sm` | `h-[28px]` | `px-3 py-1.5` | `text-xs` |
| `md` | `h-10` | `px-4 py-2` | `text-sm` |
| `lg` | `h-12` | `px-5 py-2.5` | `text-base` |

shape：`default` → `rounded-md`，`circle` → `rounded-full aspect-square`，`round` → `rounded-full`（pill）。

### 10.5 浮动按钮（右下角设置入口）

```html
<div class="fixed bottom-8 right-8 rounded-full bg-black/50 shadow-lg
            transition-all hover:bg-black/60 p-2 text-3xl
            text-white/60 hover:text-white/80 cursor-pointer z-20">
  <Settings :size="20" />
</div>
```

### 10.6 应用网格（`AppGrid.vue`）

- 容器用 `grid` + `grid-template-columns: repeat(cols, minmax(0, 1fr))`
- 行距 `gap-y-[clamp(32px,5vh,64px)]`、列距 `gap-x-[clamp(24px,4vmin,48px)]`
- 单元格 `flex flex-col items-center gap-[clamp(10px,1.5vmin,18px)]`
- 图标 `w-[clamp(80px,10vmin,130px)] h-[clamp(80px,10vmin,130px)] rounded-[50%]`
- hover `group-hover:scale-110 transition-transform duration-200`
- 翻页用 `<Transition :name="slideName">`（`slide-next` / `slide-prev`）

---

## 11. 暗色模式

项目统一通过 Tailwind 的 `dark:` 前缀启用（如 `dark:bg-zinc-900 dark:text-zinc-100`）。当前 newtab 页面是亮底配自定义背景，所以暗色分支主要在通用组件库（`components/`）中生效。**不要**单独写 CSS 变量或 SCSS mixin，统一走 Tailwind 的暗色类。

---

## 12. 反模式速查

| 反例 | 改用 |
|------|------|
| `bg-gray-*` / `text-gray-*` | `zinc-*` |
| `shadow-md` / `shadow-lg` / `shadow-2xl` | `shadow-[0_1px_2px_rgb(0,0,0,0.05)]` 等极淡阴影 |
| `bg-blue-500` 大面积主色 | 仅 `focus:ring-zinc-200` 等极淡提示 |
| `border-2` / `border-4` | `border`（1px） |
| 硬编码 px（如 `w-[100px]` 跨屏通用尺寸） | `clamp(MIN, VVW/VH/VMIN, MAX)` |
| 大面积 `bg-gradient-to-*` UI 元素 | 纯色（newtab 自定义背景除外） |
| `font-light` / `font-extralight` | `font-medium` |
| `<i class="bx bx-*">` 写 Boxicons | `@lucide/vue` 按需导入组件 |
| 把 SVG `new URL(..., import.meta.url).href` 写进配置 | `builtin:<key>` 令牌 + 打包导入 |

---

## 13. 命名 / 引用约定

- Tailwind 通过 `src/newtab/style.css` 的 `@import "tailwindcss"; @source "../";` 自动扫描 `src/newtab/` 下所有文件，新写的工具类无需手动注册。
- 通用组件放在 `src/newtab/components/<Name>/`，含本体 + `Demo.vue`，并在 `components/index.js` 与 `demo.js` 中登记导出。
- 设置面板子组件放在 `src/newtab/features/setting/`，统一通过 `SettingRow` 组件控制左右对齐。
- 修改 UI 前请读一遍本文件；新增组件请先想清楚"它属于通用 UI 还是业务功能"，分别放到 `components/` 或 `features/`。