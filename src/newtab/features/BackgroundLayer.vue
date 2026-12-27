<script setup>
import { ref, watch, onMounted, onUnmounted, computed } from "vue";
import { useI18n } from "vue-i18n";
import { VolumeX, Volume2 } from "@lucide/vue";
import { getSettings, saveSettings } from "../../utils/db";
import { DEFAULT_CSS_BG } from "../../core/newtab/Background.js";

const props = defineProps({
  config: {
    type: Object,
    required: true,
    default: () => ({
      bgType: "css", // 'css', 'image', 'video', 'slideshow'
      imageFile: null,
      videoFile: null,
      slideFiles: [],
      cssBg: DEFAULT_CSS_BG,
      maskColor: "rgba(0,0,0,0.15)",
      blur: 0,
      slideshowInterval: 10000, // Default 10s
    }),
  },
});

const { t } = useI18n();

const currentBgUrl = ref("");
const isVideo = ref(false);
const isMuted = ref(true); // 视频是否静音
const videoRef = ref(null); // 视频元素引用
let slideshowTimer = null;
let currentSlideIndex = 0;

// CSS 背景值（配置缺失时回退到默认渐变）
const cssBackground = computed(() => props.config.cssBg || DEFAULT_CSS_BG);

const applyBackground = () => {
  stopSlideshow();
  if (currentBgUrl.value) {
    URL.revokeObjectURL(currentBgUrl.value);
    currentBgUrl.value = "";
  }

  const { bgType, imageFile, videoFile, slideFiles } = props.config;

  if (bgType === "css") {
    // CSS 背景：无需加载文件资源
    isVideo.value = false;
  } else if (bgType === "slideshow" && slideFiles?.length > 0) {
    isVideo.value = false;
    startSlideshow();
  } else if (bgType === "video" && videoFile) {
    isVideo.value = true;
    currentBgUrl.value = URL.createObjectURL(videoFile);
  } else if (bgType === "image" && imageFile) {
    isVideo.value = false;
    currentBgUrl.value = URL.createObjectURL(imageFile);
  } else {
    // Default or empty
    isVideo.value = false;
    currentBgUrl.value = "";
  }
};

const startSlideshow = () => {
  const slides = props.config.slideFiles;
  if (!slides || slides.length === 0) return;
  if (currentSlideIndex >= slides.length) currentSlideIndex = slides.length - 1;

  const showSlide = () => {
    if (currentBgUrl.value) URL.revokeObjectURL(currentBgUrl.value);
    const blob = slides[currentSlideIndex];
    currentBgUrl.value = URL.createObjectURL(blob);
    currentSlideIndex = (currentSlideIndex + 1) % slides.length;
    // 每次切图就落盘最新索引，避免依赖 beforeunload（彼时 IDB 已不可用）
    saveSettings(currentSlideIndex, "currentSlideIndex");
  };

  showSlide();
  // Use config interval or default 10000
  const interval = props.config.slideshowInterval || 10000;
  slideshowTimer = setInterval(showSlide, interval);
};

const stopSlideshow = () => {
  if (slideshowTimer) {
    clearInterval(slideshowTimer);
    slideshowTimer = null;
  }
};

watch(
  () => props.config,
  () => {
    applyBackground();
  },
  { deep: true },
);

onMounted(async () => {
  currentSlideIndex = (await getSettings("currentSlideIndex")) || 0;
  applyBackground();
});

onUnmounted(() => {
  stopSlideshow();
  if (currentBgUrl.value) URL.revokeObjectURL(currentBgUrl.value);
});
</script>

<template>
  <div
    class="absolute top-0 left-0 w-full h-full z-0 overflow-hidden"
    :style="{ filter: `blur(${config.blur}px)` }"
  >
    <!-- CSS 渐变背景 -->
    <div
      v-if="config.bgType === 'css'"
      class="w-full h-full"
      :style="{ background: cssBackground }"
    ></div>
    <video
      v-else-if="isVideo && currentBgUrl"
      ref="videoRef"
      :src="currentBgUrl"
      autoplay
      loop
      :muted="isMuted"
      class="w-full h-full object-cover"
    ></video>
    <div
      v-else-if="currentBgUrl"
      class="w-full h-full object-cover bg-cover bg-center transition-all duration-1000 ease-in-out"
      :style="{ backgroundImage: `url(${currentBgUrl})` }"
    ></div>
    <div v-else class="w-full h-full bg-gray-100 dark:bg-gray-900"></div>
  </div>

  <!-- Mask Layer -->
  <div
    class="absolute top-0 left-0 w-full h-full z-1 pointer-events-none"
    :style="{ backgroundColor: config.maskColor }"
  ></div>

  <!-- Audio Toggle -->
  <div
    v-if="isVideo"
    @click="isMuted = !isMuted"
    class="absolute top-4 right-4 rounded-full bg-black/50 shadow-lg transition-all hover:bg-black/60 p-2 text-md cursor-pointer z-20"
    :class="isMuted ? 'text-white/60 hover:text-white/80' : 'text-white bg-black/70'"
    :title="isMuted ? t('common.unmute') : t('common.mute')"
  >
    <VolumeX v-if="isMuted" :size="18" />
    <Volume2 v-else :size="18" />
  </div>
</template>
