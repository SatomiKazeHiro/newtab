<script setup>
import { ref, watch, onMounted, onUnmounted, computed } from "vue";
import { useI18n } from "vue-i18n";
import { VolumeX, Volume2 } from "@lucide/vue";
import { getSettings, saveSettings } from "../../utils/db";
import { DEFAULT_CSS_BG } from "../../core/newtab/Background.js";

/** 媒体淡入/轮播交叉淡化的时长（ms） */
const FADE_MS = 1000;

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
  /** 挂载前预解码的首屏背景（main.js 提供，用于首帧直接显示，不再淡入） */
  boot: {
    type: Object,
    default: null,
  },
});

const { t } = useI18n();

/** 尚未消费的首屏预加载背景；消费或失效后置空，URL 交由图层/卸载统一释放 */
let bootAsset = props.boot;

/** 当前视频地址（仅视频模式使用；CSS 模式不设置） */
const currentBgUrl = ref("");
const isVideo = ref(false);
/** 视频是否已就绪（首帧可用）：就绪前保持中性底色，就绪后再淡入 */
const isMediaReady = ref(false);
const isMuted = ref(true); // 视频是否静音
const videoRef = ref(null); // 视频元素引用
/** 图片层叠放：轮播时新图叠在旧图上方淡入，淡入完成后移除旧层 */
const imageLayers = ref([]);
let layerSeq = 0;
let slideshowTimer = null;
let currentSlideIndex = 0;
/** 每次重新应用背景递增，用于丢弃过期的异步预加载结果 */
let generation = 0;

// CSS 背景值（配置缺失时回退到默认渐变）
const cssBackground = computed(() => props.config.cssBg || DEFAULT_CSS_BG);

/** 释放旧媒体地址并替换为新地址 */
const replaceBgUrl = (nextUrl) => {
  if (currentBgUrl.value && currentBgUrl.value !== nextUrl) {
    URL.revokeObjectURL(currentBgUrl.value);
  }
  currentBgUrl.value = nextUrl || "";
};

/** 清除所有图片层并释放其 Blob URL */
const clearImageLayers = () => {
  for (const layer of imageLayers.value) {
    URL.revokeObjectURL(layer.url);
  }
  imageLayers.value = [];
};

/** 预加载并解码图片，成功后才切换到画面（避免加载期露出空白或旧背景） */
const preloadImage = (url) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const done = () => resolve(true);
      if (typeof img.decode === "function") {
        img.decode().then(done, done);
      } else {
        done();
      }
    };
    img.onerror = () => resolve(false);
    img.src = url;
  });

/** 淡入完成后再移除更早的图片层，避免轮播内旧层残留 */
const pruneLayersBefore = (keepId, token) => {
  setTimeout(() => {
    if (token !== generation) return;
    const kept = [];
    for (const layer of imageLayers.value) {
      if (layer.id < keepId) {
        URL.revokeObjectURL(layer.url);
      } else {
        kept.push(layer);
      }
    }
    imageLayers.value = kept;
  }, FADE_MS + 80);
};

/**
 * 追加一层图片并淡入
 * @param {string} url - 已预解码的 Blob URL
 * @param {number} token - 当前背景应用代次
 * @param {{ prune?: boolean, immediate?: boolean }} [options] - prune: 淡入后移除更早的层（轮播用）；immediate: 首帧直接显示不淡入
 */
const appendImageLayer = (url, token, { prune = false, immediate = false } = {}) => {
  const layer = { id: ++layerSeq, url, visible: immediate };
  imageLayers.value.push(layer);
  if (!immediate) {
    // 先以透明状态渲染一帧，再切为可见，才能触发 opacity 过渡
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (token !== generation) return;
        const target = imageLayers.value.find((item) => item.id === layer.id);
        if (target) target.visible = true;
      });
    });
  }
  if (prune) pruneLayersBefore(layer.id, token);
};

/** 视频首帧可用（loadeddata）后淡入 */
const markMediaReady = () => {
  if (isVideo.value && currentBgUrl.value) isMediaReady.value = true;
};

/** 媒体加载失败：保持中性底色并记录错误 */
const handleMediaError = (e) => {
  console.error("背景媒体加载失败:", e);
  isMediaReady.value = false;
};

const applyBackground = () => {
  const token = ++generation;
  stopSlideshow();
  isMediaReady.value = false;
  replaceBgUrl("");
  clearImageLayers();

  // 首屏预加载资源与当前模式不再匹配：直接释放，避免泄漏
  if (bootAsset && bootAsset.bgType !== props.config.bgType) {
    URL.revokeObjectURL(bootAsset.url);
    bootAsset = null;
  }

  const { bgType, imageFile, videoFile, slideFiles } = props.config;

  if (bgType === "css") {
    // CSS 背景：无需加载文件资源
    isVideo.value = false;
    return;
  }

  if (bgType === "slideshow" && slideFiles?.length > 0) {
    isVideo.value = false;
    startSlideshow(token);
    return;
  }

  if (bgType === "video" && videoFile) {
    isVideo.value = true;
    currentBgUrl.value = URL.createObjectURL(videoFile);
    return;
  }

  if (bgType === "image" && imageFile) {
    isVideo.value = false;
    if (bootAsset && bootAsset.bgType === "image") {
      // 首屏图片已在挂载前解码完成：直接显示，不再经历「深色底 → 淡入」
      appendImageLayer(bootAsset.url, token, { immediate: true });
      bootAsset = null;
      return;
    }
    const url = URL.createObjectURL(imageFile);
    preloadImage(url).then((ok) => {
      if (token !== generation || !ok) {
        URL.revokeObjectURL(url);
        return;
      }
      appendImageLayer(url, token);
    });
    return;
  }

  // 资源缺失：保持中性底色
  isVideo.value = false;
};

const startSlideshow = (token) => {
  const slides = props.config.slideFiles;
  if (!slides || slides.length === 0) return;

  let initialShown = false;
  if (bootAsset && bootAsset.bgType === "slideshow") {
    // 首屏轮播首图已预解码：直接显示，并从下一张继续计时
    const index =
      Number.isInteger(bootAsset.slideIndex) &&
      bootAsset.slideIndex >= 0 &&
      bootAsset.slideIndex < slides.length
        ? bootAsset.slideIndex
        : 0;
    currentSlideIndex = (index + 1) % slides.length;
    appendImageLayer(bootAsset.url, token, { immediate: true });
    bootAsset = null;
    initialShown = true;
  } else if (currentSlideIndex < 0 || currentSlideIndex >= slides.length) {
    currentSlideIndex = 0;
  }

  let pending = false;

  const showNextSlide = async () => {
    if (token !== generation || pending) return;
    pending = true;
    const index = currentSlideIndex;
    currentSlideIndex = (index + 1) % slides.length;
    const url = URL.createObjectURL(slides[index]);
    const ok = await preloadImage(url);
    if (token !== generation || !ok) {
      URL.revokeObjectURL(url);
      pending = false;
      return;
    }
    // 预加载期间旧图保持可见；新图叠在上方淡入，淡入完成后再移除旧层
    appendImageLayer(url, token, { prune: true });
    // 每次切图就落盘当前展示索引，避免依赖 beforeunload（彼时 IDB 已不可用）
    saveSettings(index, "currentSlideIndex").catch((e) => {
      console.error("保存轮播索引失败:", e);
    });
    pending = false;
  };

  if (!initialShown) showNextSlide();
  // Use config interval or default 10000
  const interval = props.config.slideshowInterval || 10000;
  slideshowTimer = setInterval(showNextSlide, interval);
};

const stopSlideshow = () => {
  if (slideshowTimer) {
    clearInterval(slideshowTimer);
    slideshowTimer = null;
  }
};

// 仅监听资源与模式相关字段：调整遮罩、模糊、CSS 文本时不重启媒体加载
watch(
  () => [
    props.config.bgType,
    props.config.imageFile,
    props.config.videoFile,
    props.config.slideFiles,
    props.config.slideshowInterval,
  ],
  () => {
    applyBackground();
  },
);

onMounted(async () => {
  // 轮播需要先读取上次展示的索引；首屏已预加载首图时索引随 boot 提供，无需再读
  if (props.config.bgType === "slideshow" && !bootAsset) {
    const saved = await getSettings("currentSlideIndex");
    currentSlideIndex = Number.isInteger(saved) && saved >= 0 ? saved : 0;
    // 等待期间配置已切换：交给 watch 处理
    if (props.config.bgType !== "slideshow") return;
  }
  applyBackground();
});

onUnmounted(() => {
  generation++;
  stopSlideshow();
  replaceBgUrl("");
  clearImageLayers();
  if (bootAsset) {
    URL.revokeObjectURL(bootAsset.url);
    bootAsset = null;
  }
});
</script>

<template>
  <div
    class="absolute top-0 left-0 w-full h-full z-0 overflow-hidden bg-[#09090b]"
    :style="{ filter: `blur(${config.blur}px)` }"
  >
    <!-- CSS 渐变背景：仅 CSS 模式渲染 -->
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
      class="w-full h-full object-cover transition-opacity ease-in-out"
      :class="isMediaReady ? 'opacity-100' : 'opacity-0'"
      :style="{ transitionDuration: `${FADE_MS}ms` }"
      @loadeddata="markMediaReady"
      @error="handleMediaError"
    ></video>
    <!-- 图片 / 轮播：单层淡入，轮播时新旧两层交叉淡化 -->
    <template v-else>
      <div
        v-for="layer in imageLayers"
        :key="layer.id"
        class="absolute inset-0 w-full h-full bg-cover bg-center transition-opacity ease-in-out"
        :class="layer.visible ? 'opacity-100' : 'opacity-0'"
        :style="{
          transitionDuration: `${FADE_MS}ms`,
          backgroundImage: `url(${layer.url})`,
        }"
      ></div>
    </template>
  </div>

  <!-- Mask Layer -->
  <div
    class="absolute top-0 left-0 w-full h-full z-1 pointer-events-none"
    :style="{ backgroundColor: config.maskColor }"
  ></div>

  <!-- Audio Toggle -->
  <div
    v-if="isVideo && isMediaReady"
    @click="isMuted = !isMuted"
    class="absolute top-4 right-4 rounded-full bg-black/50 shadow-lg transition-all hover:bg-black/60 p-2 text-md cursor-pointer z-20"
    :class="isMuted ? 'text-white/60 hover:text-white/80' : 'text-white bg-black/70'"
    :title="isMuted ? t('common.unmute') : t('common.mute')"
  >
    <VolumeX v-if="isMuted" :size="18" />
    <Volume2 v-else :size="18" />
  </div>
</template>
