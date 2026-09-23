<script setup>
import { ChevronLeft, ChevronRight, X } from '@lucide/vue';
import { ref, computed, watch, nextTick } from 'vue';

const props = defineProps({
  activeKey: { type: String, default: undefined },
  defaultActiveKey: { type: String, default: undefined },
  items: { type: Array, default: () => [] },
  position: { type: String, default: 'top', validator: (v) => ['top', 'left', 'right', 'bottom'].includes(v) },
  type: { type: String, default: 'line', validator: (v) => ['line', 'card', 'pills'].includes(v) },
  closable: { type: Boolean, default: false },
  className: { type: String, default: '' },
  tabBarClassName: { type: String, default: '' },
  contentClassName: { type: String, default: '' },
  size: { type: String, default: 'md', validator: (v) => ['sm', 'md', 'lg'].includes(v) },
  centered: { type: Boolean, default: false }
});

const emit = defineEmits(['update:activeKey', 'change', 'close']);

const currentKey = computed({
  get() {
    return props.activeKey || props.defaultActiveKey || props.items?.[0]?.key;
  },
  set(val) {
    emit('update:activeKey', val);
    emit('change', val);
  }
});

const indicatorStyle = ref({ left: 0, width: 0, top: 0, height: 0 });
const showScrollButtons = ref(false);
const tabRefs = ref(new Map());
const containerRef = ref(null);
const scrollContainerRef = ref(null);

const isHorizontal = computed(() => props.position === 'top' || props.position === 'bottom');

const sizeMap = {
  sm: 'py-1 px-3 text-xs',
  md: 'py-1.5 px-4 text-sm',
  lg: 'py-2 px-5 text-sm'
};

const handleTabChange = (key, disabled) => {
  if (disabled) return;
  currentKey.value = key;
};

const handleClose = (e, key) => {
  e.stopPropagation();
  emit('close', key);
};

// 更新指示器位置
const updateIndicator = async () => {
  await nextTick();
  const activeTab = tabRefs.value.get(currentKey.value);
  if (!activeTab) return;

  if (isHorizontal.value) {
    indicatorStyle.value = {
      left: activeTab.offsetLeft,
      width: activeTab.offsetWidth,
      top: props.position === 'top' ? activeTab.offsetHeight - 2 : 0,
      height: 2
    };
  } else {
    indicatorStyle.value = {
      left: props.position === 'left' ? activeTab.offsetWidth - 2 : 0,
      width: 2,
      top: activeTab.offsetTop,
      height: activeTab.offsetHeight
    };
  }
};

watch(() => currentKey.value, updateIndicator, { immediate: true });
watch(() => props.items, updateIndicator, { deep: true });

// 滚动处理
const handleScroll = (direction) => {
  const scrollContainer = scrollContainerRef.value;
  if (!scrollContainer) return;
  const scrollAmount = scrollContainer.clientWidth * 0.5;
  scrollContainer.scrollBy({ left: direction === 'left' ? -scrollAmount : scrollAmount, behavior: 'smooth' });
};

const activeItem = computed(() => props.items?.find((item) => item.key === currentKey.value));
</script>

<template>
  <div :class="[
    'flex',
    position === 'bottom' ? 'flex-col-reverse' : position === 'right' ? 'flex-row-reverse' : 'flex-col',
    position === 'left' || position === 'right' ? 'flex-row' : '',
    className
  ]">
    <!-- Tab Bar -->
    <div :class="[
      'relative flex',
      isHorizontal ? 'flex-row items-center' : 'flex-col',
      type === 'card' 
        ? '' 
        : (isHorizontal ? 'border-b border-zinc-200 dark:border-zinc-800' : 'border-r border-zinc-200 dark:border-zinc-800 min-w-[120px]'),
      tabBarClassName
    ]">
      <!-- 左滚动按钮 -->
      <button
        v-if="showScrollButtons && isHorizontal"
        @click="handleScroll('left')"
        class="shrink-0 p-1.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
        type="button"
      >
        <ChevronLeft :size="16" class="text-lg" />
      </button>

      <!-- Tab 列表 -->
      <div :class="[
        'relative flex-1 overflow-hidden',
        centered && isHorizontal ? 'flex justify-center' : ''
      ]">
        <div
          ref="scrollContainerRef"
          :class="[
            'flex',
            type === 'card' ? 'gap-1' : '',
            isHorizontal ? 'flex-row overflow-x-auto scrollbar-hide' : 'flex-col overflow-y-auto'
          ]"
          style="scrollbar-width: none; -ms-overflow-style: none;"
        >
          <button
            v-for="item in items"
            :key="item.key"
            :ref="(el) => { if (el) tabRefs.set(item.key, el); }"
            @click="handleTabChange(item.key, item.disabled)"
            :disabled="item.disabled"
            :class="[
              'relative flex items-center gap-1.5 font-medium transition-all duration-200 focus:outline-none select-none whitespace-nowrap',
              sizeMap[size],
              // line 类型
              type === 'line' ? 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-300' : '',
              // card 类型
              type === 'card' ? [
                'rounded-t border border-zinc-200 dark:border-zinc-700 border-b-0',
                'bg-zinc-50 dark:bg-zinc-800/50',
                'text-zinc-500 dark:text-zinc-400',
                'hover:text-zinc-700 dark:hover:text-zinc-300'
              ] : '',
              // pills 类型
              type === 'pills' ? 'rounded-md' : '',
              // 选中状态 - line
              type === 'line' && currentKey === item.key ? 'text-zinc-900 dark:text-zinc-100' : '',
              // 选中状态 - card
              type === 'card' && currentKey === item.key ? [
                'bg-white dark:bg-zinc-900',
                'text-zinc-900 dark:text-zinc-100',
                'border-zinc-200 dark:border-zinc-700 border-b-0',
                'relative z-10',
              ] : '',
              // 选中状态 - pills
              type === 'pills' && currentKey === item.key ? [
                'bg-zinc-900 dark:bg-zinc-100',
                'text-white dark:text-zinc-900'
              ] : '',
              type === 'pills' && currentKey !== item.key ? [
                'text-zinc-500 dark:text-zinc-400',
                'hover:bg-zinc-100 dark:hover:bg-zinc-800'
              ] : '',
              // 禁用状态
              item.disabled ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'
            ]"
          >
            <component v-if="item.icon" :is="item.icon" :size="14" class="shrink-0" />
            <span>{{ item.label }}</span>
            <span
              v-if="closable"
              @click="(e) => handleClose(e, item.key)"
              :class="[
                'ml-0.5 p-0.5 rounded transition-colors',
                type === 'card' && currentKey === item.key 
                  ? 'hover:bg-zinc-100 dark:hover:bg-zinc-800' 
                  : 'hover:bg-zinc-200/50 dark:hover:bg-zinc-700/50',
                type === 'pills' && currentKey === item.key 
                  ? 'hover:bg-white/20' 
                  : ''
              ]"
            >
              <X :size="20" class="text-xs" />
            </span>
          </button>

          <!-- line 类型指示器 -->
          <div
            v-if="type === 'line'"
            class="absolute bg-zinc-900 dark:bg-zinc-100 transition-all duration-200 ease-out rounded-full pointer-events-none"
            :style="{
              left: isHorizontal ? indicatorStyle.left + 'px' : position === 'left' ? 'auto' : indicatorStyle.left + 'px',
              right: position === 'left' ? '0' : 'auto',
              width: indicatorStyle.width + 'px',
              top: position === 'top' ? 'auto' : indicatorStyle.top + 'px',
              bottom: position === 'top' ? '0' : 'auto',
              height: indicatorStyle.height + 'px'
            }"
          />
        </div>
      </div>

      <!-- card 类型的底部边框线 -->
      <div 
        v-if="type === 'card' && isHorizontal" 
        class="absolute bottom-0 left-0 right-0 h-px bg-zinc-200 dark:bg-zinc-700"
      ></div>

      <!-- 右滚动按钮 -->
      <button
        v-if="showScrollButtons && isHorizontal"
        @click="handleScroll('right')"
        class="shrink-0 p-1.5 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 transition-colors"
        type="button"
      >
        <ChevronRight :size="16" class="text-lg" />
      </button>
    </div>

    <!-- 内容区 -->
    <div :class="[
      'flex-1',
      type === 'card' ? 'p-4 border border-zinc-200 dark:border-zinc-700 border-t-0 bg-white dark:bg-zinc-900' : 'p-4',
      contentClassName
    ]">
      <slot :activeKey="currentKey" :activeItem="activeItem">
        {{ activeItem?.children }}
      </slot>
    </div>
  </div>
</template>
