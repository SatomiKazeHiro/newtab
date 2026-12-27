import { createApp } from "vue";
import "./style.css";
import App from "./App.vue";
import { i18n, loadLocale } from "./i18n/index.js";
import { getSettings, saveSettings } from "../utils/db.js";
import { migrateBgConfig } from "../core/newtab/Background.js";
import { defaultApps } from "./features/setting/defaultApps.js";
import { prepareBootBackground } from "./background-boot.js";
import { loadEngine } from "./composables/useSearchEngine.js";

/**
 * 挂载前读取持久化配置与内置应用，并预解码首屏背景：
 * 避免首帧先渲染默认 CSS 背景、再读取 IndexedDB 切到图片/视频
 */
const loadInitialData = async () => {
  const [rawConfig, rawApps, rawFocusMode] = await Promise.all([
    getSettings(),
    getSettings("apps"),
    getSettings("focusMode"),
    // 搜索配置同时预读：挂载前填充引擎列表，避免首帧胶囊无高度、图标显示 "?"
    loadEngine(),
  ]);

  let apps = rawApps;
  if (!apps) {
    // 首次安装：写入内置默认应用（后续可自由编辑/删除，不再还原）
    apps = { rows: 3, cols: 5, list: [...defaultApps] };
    await saveSettings(apps, "apps");
  }

  const config = rawConfig ? migrateBgConfig(rawConfig) : null;
  let boot = null;
  if (config) {
    let slideIndex = 0;
    if (config.bgType === "slideshow") {
      const saved = await getSettings("currentSlideIndex");
      slideIndex = Number.isInteger(saved) && saved >= 0 ? saved : 0;
    }
    boot = await prepareBootBackground(config, slideIndex);
  }

  return { config, apps, boot, focusMode: Boolean(rawFocusMode) };
};

const initialData = loadInitialData().catch((err) => {
  console.error("读取初始配置失败:", err);
  return { config: null, apps: null, boot: null, focusMode: false };
});

// 语言偏好与配置并行读取，全部完成后再挂载，避免首屏闪烁
Promise.all([loadLocale(), initialData]).then(([, data]) => {
  createApp(App, {
    initialConfig: data.config,
    initialApps: data.apps,
    initialBoot: data.boot,
    initialFocusMode: data.focusMode,
  })
    .use(i18n)
    .mount("#app");
});
