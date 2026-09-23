<script setup>
import { computed, watch } from 'vue';
import { ChevronLeft, ChevronRight } from '@lucide/vue';
import { useSeamlessCarousel } from './useSeamlessCarousel.js';

const props = defineProps({
  /** 轮播项列表 */
  items: {
    type: Array,
    default: () => []
  },
  /** 自动播放间隔（毫秒） */
  interval: {
    type: Number,
    default: 5000
  },
  /** 自定义类名 */
  className: {
    type: String,
    default: ''
  },
  /** 是否显示箭头 */
  showArrows: {
    type: Boolean,
    default: true
  },
  /** 是否显示圆点 */
  showDots: {
    type: Boolean,
    default: true
  },
  /** 宽高比 */
  aspectRatio: {
    type: String,
    default: 'aspect-video'
  },
  /** 项间距 */
  gap: {
    type: Number,
    default: 20
  },
  /** 切换动画时长（毫秒） */
  duration: {
    type: Number,
    default: 500
  }
});

const emit = defineEmits(['change']);

const { 
  current, 
  isAnimating, 
  realIndex,
  goNext, 
  goPrev, 
  goTo, 
  onTransitionEnd, 
  pause, 
  resume 
} = useSeamlessCarousel({
  length: computed(() => props.items.length).value,
  interval: props.interval
});

// 扩展后的项列表（用于无缝循环）
const extendedItems = computed(() => {
  if (props.items.length <= 1) return props.items;
  return [
    props.items[props.items.length - 1],
    ...props.items,
    props.items[0]
  ];
});

// 监听变化
watch(realIndex, (newVal) => {
  emit('change', newVal);
});
</script>

<template>
  <!-- 最外层容器：不能有 overflow-hidden -->
  <div :class="['relative flex w-full flex-col items-center', className]">
    
    <!-- 轮播包装层：定位基准 -->
    <div :class="['relative w-full', aspectRatio]">
      
      <!-- 左右按钮：使用负值定位到容器外 -->
      <template v-if="items.length > 1 && showArrows">
        <button
          @click="goPrev"
          :disabled="isAnimating"
          class="absolute -left-4 top-1/2 z-20 -translate-x-full -translate-y-1/2 cursor-pointer rounded-full bg-white/5 p-2 text-white transition-all hover:bg-white/15 active:scale-95 disabled:opacity-0"
          aria-label="Previous slide"
        >
          <ChevronLeft :size="16" />
        </button>
        
        <button
          @click="goNext"
          :disabled="isAnimating"
          class="absolute -right-4 top-1/2 z-20 translate-x-full -translate-y-1/2 cursor-pointer rounded-full bg-white/5 p-2 text-white transition-all hover:bg-white/15 active:scale-95 disabled:opacity-0"
          aria-label="Next slide"
        >
          <ChevronRight :size="16" />
        </button>
      </template>

      <!-- 真正负责裁剪的视口层 -->
      <div class="h-full w-full overflow-hidden">
        <div
          :class="['flex h-full', isAnimating ? 'pointer-events-none' : '']"
          @mouseenter="pause"
          @mouseleave="resume"
          :style="{
            width: `${extendedItems.length * 100}%`,
            transform: `translateX(-${current * (100 / extendedItems.length)}%)`,
            transition: isAnimating ? `transform ${duration}ms cubic-bezier(0.4, 0, 0.2, 1)` : 'none'
          }"
          @transitionend="onTransitionEnd"
        >
          <div
            v-for="(item, i) in extendedItems"
            :key="i"
            class="h-full shrink-0"
            :style="{
              width: `${100 / extendedItems.length}%`,
              paddingLeft: `${gap / 2}px`,
              paddingRight: `${gap / 2}px`
            }"
          >
            <slot :item="item" :index="i">
              <!-- 默认渲染 -->
              <div class="w-full h-full bg-zinc-200 dark:bg-zinc-800 rounded-lg flex items-center justify-center text-zinc-500">
                {{ typeof item === 'string' ? item : `Slide ${i}` }}
              </div>
            </slot>
          </div>
        </div>
      </div>
    </div>

    <!-- 圆点导航 -->
    <div v-if="items.length > 1 && showDots" class="mt-6 flex gap-2.5">
      <button
        v-for="(_, i) in items"
        :key="i"
        @click="() => goTo(i)"
        :class="[
          'h-1.5 rounded-full transition-all duration-300',
          i === realIndex ? 'w-8 bg-zinc-900 dark:bg-white' : 'w-1.5 bg-zinc-300 dark:bg-zinc-600 hover:bg-zinc-400 dark:hover:bg-zinc-500'
        ]"
        :aria-label="`Go to slide ${i + 1}`"
      />
    </div>
  </div>
</template>
