<script setup>
import { ref, watch, defineAsyncComponent } from "vue";
import { useI18n } from "vue-i18n";
import { Settings, Component, Eye, EyeOff } from "@lucide/vue";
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
  /** 挂载前预读的沉浸模式开关 */
  initialFocusMode: {
    type: Boolean,
    default: false,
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

// 沉浸模式：隐藏应用网格并淡化搜索区，突出背景内容
const focusMode = ref(props.initialFocusMode);
// 搜索区在沉浸模式下被用户操作（点击/输入）时恢复正常透明度，失焦后重新淡化。
// 不用 :focus-within 是因为新标签页会 autofocus 输入框，那会让首帧误判为“正在输入”。
const searchEngaged = ref(false);

watch(focusMode, () => {
  searchEngaged.value = false;
});

const toggleFocusMode = async () => {
  focusMode.value = !focusMode.value;
  try {
    await saveSettings(focusMode.value, "focusMode");
  } catch (err) {
    console.error("保存沉浸模式失败:", err);
  }
};

const handleSearchFocusOut = (e) => {
  const root = e.currentTarget;
  if (!root?.contains(e.relatedTarget)) searchEngaged.value = false;
};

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
      <!-- 搜索引擎：固定在上方；沉浸模式下淡化，用户操作时恢复正常 -->
      <SearchEngine
        class="shrink-0 transition-opacity duration-300"
        :class="focusMode && !searchEngaged ? 'opacity-40' : 'opacity-100'"
        @pointerdown="searchEngaged = true"
        @keydown="searchEngaged = true"
        @focusout="handleSearchFocusOut"
      />
      <!-- 应用网格：占据剩余空间并居中；沉浸模式下淡出隐藏且不可交互 -->
      <div class="flex-1 flex items-center justify-center w-full pt-[clamp(24px,4vh,56px)] pb-[min(4vh,40px)] px-[clamp(16px,12vw,240px)]">
        <div
          class="w-full transition-all duration-300 ease-out"
          :class="
            focusMode
              ? 'opacity-0 translate-y-2 scale-[0.98] pointer-events-none'
              : 'opacity-100 translate-y-0 scale-100'
          "
          :inert="focusMode ? '' : null"
          :aria-hidden="focusMode ? 'true' : null"
        >
          <AppGrid :apps-config="appsConfig" />
        </div>
      </div>
    </div>

    <!-- 右下角悬浮按钮：沉浸模式切换 + 设置 -->
    <div
      class="fixed bottom-8 right-8 z-20 flex items-center gap-3 transition-opacity duration-300"
      :class="
        focusMode ? 'opacity-50 hover:opacity-100 focus-within:opacity-100' : 'opacity-100'
      "
    >
      <button
        type="button"
        :title="focusMode ? t('focusMode.exit') : t('focusMode.enter')"
        :aria-label="focusMode ? t('focusMode.exit') : t('focusMode.enter')"
        :aria-pressed="focusMode"
        class="rounded-full shadow-lg transition-all p-2 cursor-pointer"
        :class="
          focusMode
            ? 'bg-white/20 text-white ring-1 ring-white/40 hover:bg-white/25'
            : 'bg-black/50 text-white/60 hover:bg-black/60 hover:text-white/80'
        "
        @click="toggleFocusMode"
      >
        <Eye v-if="focusMode" :size="30" />
        <EyeOff v-else :size="30" />
      </button>
      <div
        :title="t('common.settings')"
        class="rounded-full bg-black/50 shadow-lg transition-all hover:bg-black/60 p-2 text-3xl text-white/60 hover:text-white/80 cursor-pointer"
        @click="showSettings = true"
      >
        <Settings :size="30" />
      </div>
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
