<script setup>
import { ref, defineAsyncComponent } from "vue";
import { useI18n } from "vue-i18n";
import { Settings, Component } from "@lucide/vue";
import { SettingsModal } from "./features/setting/index.js";
import BackgroundLayer from "./features/BackgroundLayer.vue";
import SearchEngine from "./features/SearchEngine.vue";
import AppGrid from "./features/AppGrid.vue";
import { saveSettings } from "../utils/db";
import { DEFAULT_CSS_BG, migrateBgConfig } from "../core/newtab/Background.js";

const props = defineProps({
  /** 挂载前预读的背景配置（null 表示首次安装或无数据，使用默认值） */
  initialConfig: {
    type: Object,
    default: null,
  },
  /** 挂载前预读的应用配置（null 时由 main.js 写入内置默认应用） */
  initialApps: {
    type: Object,
    default: null,
  },
  /** 挂载前预解码的首屏背景（图片/轮播首图已就绪的 Blob URL） */
  initialBoot: {
    type: Object,
    default: null,
  },
});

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
  ...(props.initialConfig ? migrateBgConfig(props.initialConfig) : {}),
});

const appsConfig = ref(
  props.initialApps || {
    rows: 3,
    cols: 5,
    list: [],
  },
);

const handleSaveSettings = async (newConfig) => {
  // 先切换内存配置立即生效，避免落盘期间仍显示旧背景（如旧的 CSS 渐变）
  const prev = bgConfig.value;
  bgConfig.value = newConfig;
  try {
    await saveSettings(newConfig);
    await saveSettings(0, "currentSlideIndex");
  } catch (err) {
    console.error("保存背景配置失败:", err);
    bgConfig.value = prev;
  }
};

const handleSaveApps = async (newAppsConfig) => {
  await saveSettings(newAppsConfig, "apps");
  appsConfig.value = newAppsConfig;
};
</script>

<template>
  <div class="h-screen w-screen overflow-hidden relative font-sans text-white">
    <!-- Background Layer -->
    <BackgroundLayer :config="bgConfig" :boot="initialBoot" />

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
