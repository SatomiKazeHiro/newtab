<script setup>
import { ref, onMounted, defineAsyncComponent } from "vue";
import { useI18n } from "vue-i18n";
import { Settings, Component } from "@lucide/vue";
import { SettingsModal } from "./features/setting/index.js";
import BackgroundLayer from "./features/BackgroundLayer.vue";
import SearchEngine from "./features/SearchEngine.vue";
import AppGrid from "./features/AppGrid.vue";
import { getSettings, saveSettings } from "../utils/db";
import { DEFAULT_CSS_BG, migrateBgConfig } from "../core/newtab/Background.js";
import { defaultApps } from "./features/setting/defaultApps.js";

const { t } = useI18n();

// 仅开发模式加载组件展示：生产构建时 import.meta.env.DEV 为 false，
// 该分支及其依赖的所有 Demo 组件会被 Rollup 裁剪，不进入产物
const IS_DEV = import.meta.env.DEV;
const CompCaseModal = IS_DEV
  ? defineAsyncComponent(() => import("./features/CompCaseModal.vue"))
  : null;
const showSettings = ref(false);
const showCompCase = ref(false);

// 初始默认配置：首次安装使用 CSS 渐变背景；每种背景模式使用独立字段
const bgConfig = ref({
  bgType: "css",
  imageFile: null,
  videoFile: null,
  slideFiles: [],
  cssBg: DEFAULT_CSS_BG,
  maskColor: "rgba(0,0,0,0.15)",
  blur: 0,
  slideshowInterval: 10000,
});

const appsConfig = ref({
  rows: 3,
  cols: 5,
  list: [],
});

const loadConfig = async () => {
  const config = await getSettings();
  if (config) {
    // 旧版配置（bgFile/bgSlides 共用字段）加载时一次性迁移为按模式独立字段
    bgConfig.value = { ...bgConfig.value, ...migrateBgConfig(config) };
  }
  const apps = await getSettings("apps");
  if (apps) {
    appsConfig.value = apps;
  } else {
    // 首次安装：写入内置默认应用（用户后续可自由编辑/删除，不再还原）
    const seed = { rows: 3, cols: 5, list: [...defaultApps] };
    await saveSettings(seed, "apps");
    appsConfig.value = seed;
  }
};

const handleSaveSettings = async (newConfig) => {
  await saveSettings(newConfig);
  await saveSettings(0, "currentSlideIndex");
  bgConfig.value = newConfig;
};

const handleSaveApps = async (newAppsConfig) => {
  await saveSettings(newAppsConfig, "apps");
  appsConfig.value = newAppsConfig;
};

onMounted(() => {
  loadConfig();
});
</script>

<template>
  <div class="h-screen w-screen overflow-hidden relative font-sans text-white">
    <!-- Background Layer -->
    <BackgroundLayer :config="bgConfig" />

    <!-- Content Wrapper -->
    <div class="relative z-10 h-full flex flex-col items-center pt-[clamp(60px,10vh,140px)]">
      <!-- 搜索引擎：固定在上方 -->
      <SearchEngine class="shrink-0" />
      <!-- 应用网格：占据剩余空间并居中 -->
      <div class="flex-1 flex items-center justify-center w-full pt-[clamp(24px,4vh,56px)] pb-[min(4vh,40px)] px-[clamp(16px,12vw,240px)]">
        <AppGrid :apps-config="appsConfig" />
      </div>
    </div>

    <!-- Settings Button (Right Bottom) -->
    <div
      :title="t('common.settings')"
      class="fixed bottom-8 right-8 rounded-full bg-black/50 shadow-lg transition-all hover:bg-black/60 p-2 text-3xl text-white/60 hover:text-white/80 cursor-pointer z-20"
      @click="showSettings = true"
    >
      <Settings :size="30" />
    </div>

    <!-- Settings Modal -->
    <SettingsModal
      v-model="showSettings"
      :config="bgConfig"
      @save="handleSaveSettings"
      @save-apps="handleSaveApps"
    />

    <template v-if="IS_DEV">
      <!-- Component Showcase Button (Left Bottom) -->
      <div
        :title="t('common.componentShowcase')"
        class="fixed bottom-8 left-8 rounded-full bg-black/50 shadow-lg transition-all hover:bg-black/60 p-2 text-3xl text-white/60 hover:text-white/80 cursor-pointer z-20"
        @click="showCompCase = true"
      >
        <Component :size="30" />
      </div>

      <!-- Component Showcase Modal -->
      <CompCaseModal v-model="showCompCase" />
    </template>
  </div>
</template>
