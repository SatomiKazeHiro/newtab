<script setup>
import { Tv } from '@lucide/vue';
import { ref, computed } from 'vue';

const props = defineProps({
  /** 图片地址 */
  src: {
    type: String,
    required: true
  },
  /** 图片 alt */
  alt: {
    type: String,
    default: ''
  },
  /** 比例，默认 3/4 (竖版海报)，可传 "2/3", "16/9", "1/1" 等 */
  ratio: {
    type: String,
    default: '3/4'
  }
});

const loaded = ref(false);
const useCover = ref(false);
const error = ref(false);
const containerRef = ref(null);
const imgRef = ref(null);

// 容器样式
const containerStyle = computed(() => {
  return props.ratio ? { aspectRatio: props.ratio } : {};
});

// 图片样式
const imgClass = computed(() => {
  const baseClass = 'h-full w-full transition-all duration-500';
  const objectFit = useCover.value ? 'object-cover' : 'object-contain';
  const opacity = loaded.value ? 'blur-0 opacity-100' : 'opacity-0 blur-md';
  return `${baseClass} ${objectFit} ${opacity}`;
});

// 加载处理
const handleLoad = () => {
  const img = imgRef.value;
  const container = containerRef.value;
  if (!img || !container) return;

  const imageRatio = img.naturalWidth / img.naturalHeight;
  const { width, height } = container.getBoundingClientRect();
  const containerRatio = width / height;

  // 如果图片比容器更"瘦长"，使用 cover，否则使用 contain
  if (imageRatio < containerRatio) {
    useCover.value = true;
  } else {
    useCover.value = false;
  }

  loaded.value = true;
};

const handleError = () => {
  error.value = true;
};
</script>

<template>
  <!-- 错误/无图状态 -->
  <div
    v-if="!src || error"
    class="flex w-full flex-col items-center justify-center rounded-lg bg-zinc-100 shadow text-zinc-400 dark:bg-zinc-800"
    :style="containerStyle"
  >
    <Tv :size="48" class="text-5xl opacity-25" />
  </div>

  <!-- 正常图片 -->
  <div
    v-else
    ref="containerRef"
    class="relative w-full overflow-hidden rounded-lg bg-zinc-100 shadow dark:bg-zinc-800"
    :class="ratio ? '' : 'h-full'"
    :style="containerStyle"
  >
    <!-- 加载占位 -->
    <div v-if="!loaded" class="absolute inset-0 z-10 animate-pulse bg-zinc-300 dark:bg-zinc-700" />

    <img
      ref="imgRef"
      :src="src"
      :alt="alt"
      draggable="false"
      :class="imgClass"
      @load="handleLoad"
      @error="handleError"
    />
  </div>
</template>

<style scoped>
@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}

.animate-shimmer {
  animation: shimmer 2s infinite linear;
}
</style>
