<script setup>
import { ChevronLeft, ChevronRight } from '@lucide/vue';
import { computed, ref } from 'vue';

const props = defineProps({
  /** 当前页码 */
  current: {
    type: Number,
    default: 1
  },
  /** 每页条数 */
  pageSize: {
    type: Number,
    default: 10
  },
  /** 总条数 */
  total: {
    type: Number,
    default: 0
  },
  /** 自定义类名 */
  className: {
    type: String,
    default: ''
  },
  /** 是否显示总数 */
  showTotal: {
    type: [Boolean, Function],
    default: true
  },
  /** 是否显示快速跳转 */
  showQuickJumper: {
    type: Boolean,
    default: false
  },
  /** 尺寸 */
  size: {
    type: String,
    default: 'md',
    validator: (val) => ['sm', 'md'].includes(val)
  },
  /** 简洁模式 */
  simple: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['update:current', 'change']);

const totalPages = computed(() => Math.max(1, Math.ceil(props.total / props.pageSize)));

const handleChange = (page) => {
  if (page < 1 || page > totalPages.value || page === props.current) return;
  emit('update:current', page);
  emit('change', page);
};

const pageNumbers = computed(() => {
  const pages = [];
  const delta = 1;

  if (totalPages.value <= 7) {
    for (let i = 1; i <= totalPages.value; i++) pages.push(i);
  } else {
    let left = Math.max(2, props.current - delta);
    let right = Math.min(totalPages.value - 1, props.current + delta);

    if (props.current - 1 <= 2) right = 5;
    if (totalPages.value - props.current <= 2) left = totalPages.value - 4;

    pages.push(1);
    if (left > 2) pages.push('...');
    for (let i = left; i <= right; i++) pages.push(i);
    if (right < totalPages.value - 1) pages.push('...');
    pages.push(totalPages.value);
  }
  return pages;
});

// 尺寸样式
const sizeClass = computed(() => props.size === 'sm' ? 'h-7 px-2 text-xs min-w-[1.75rem]' : 'h-9 px-3 text-sm min-w-[2.25rem]');
const navBtnSizeClass = computed(() => props.size === 'sm' ? 'w-7 h-7' : 'w-9 h-9');
const gapClass = computed(() => props.size === 'sm' ? 'gap-1' : 'gap-2');

const baseBtnClass = 'flex items-center justify-center rounded-md font-medium transition-colors duration-200 select-none focus:outline-none focus-visible:ring-1 focus-visible:ring-zinc-900 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-zinc-900';

// 快速跳转输入
const jumperValue = ref('');
const handleJumperKeyDown = (e) => {
  if (e.key === 'Enter') {
    const val = parseInt(e.target.value);
    if (!isNaN(val) && val >= 1 && val <= totalPages.value) {
      handleChange(val);
      jumperValue.value = '';
    }
  }
};

const renderTotal = computed(() => {
  if (!props.showTotal) return null;
  const range = [
    (props.current - 1) * props.pageSize + 1,
    Math.min(props.current * props.pageSize, props.total)
  ];
  if (typeof props.showTotal === 'function') {
    return props.showTotal(props.total, range);
  }
  return `共 ${props.total} 条`;
});
</script>

<template>
  <div v-if="total > 0" :class="['flex flex-wrap items-center justify-between gap-4', className]">
    <!-- 总数 -->
    <div v-if="!simple && showTotal" class="text-zinc-500 dark:text-zinc-400 text-[13px]">
      {{ renderTotal }}
    </div>

    <div :class="['flex items-center', gapClass]">
      <!-- 简洁模式 -->
      <template v-if="simple">
        <button
          @click="handleChange(current - 1)"
          :disabled="current === 1"
          :class="[baseBtnClass, navBtnSizeClass, current === 1 ? 'text-zinc-300 dark:text-zinc-600 cursor-not-allowed' : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800']"
          aria-label="上一页"
        >
          <ChevronLeft :size="16"  />
        </button>
        <span class="text-[13px] text-zinc-600 dark:text-zinc-300 select-none">
          {{ current }} / {{ totalPages }}
        </span>
        <button
          @click="handleChange(current + 1)"
          :disabled="current === totalPages"
          :class="[baseBtnClass, navBtnSizeClass, current === totalPages ? 'text-zinc-300 dark:text-zinc-600 cursor-not-allowed' : 'text-zinc-600 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:bg-zinc-800']"
          aria-label="下一页"
        >
          <ChevronRight :size="16"  />
        </button>
      </template>

      <!-- 标准模式 -->
      <template v-else>
        <!-- 上一页 -->
        <button
          @click="handleChange(current - 1)"
          :disabled="current === 1"
          :class="[baseBtnClass, 'border border-zinc-200 dark:border-zinc-800', navBtnSizeClass, current === 1 ? 'text-zinc-300 dark:text-zinc-600 bg-zinc-50 dark:bg-zinc-800/50 cursor-not-allowed' : 'text-zinc-600 bg-white hover:border-zinc-300 hover:bg-zinc-50 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700']"
          aria-label="上一页"
        >
          <ChevronLeft :size="16"  />
        </button>

        <!-- 页码 -->
        <div :class="['flex items-center', size === 'sm' ? 'gap-1' : 'gap-1.5']">
          <template v-for="(page, index) in pageNumbers" :key="`${page}-${index}`">
            <span
              v-if="page === '...'"
              :class="['flex items-center justify-center text-zinc-400', navBtnSizeClass]"
            >
              •••
            </span>
            <button
              v-else
              @click="handleChange(page)"
              :class="[baseBtnClass, 'border', sizeClass, page === current ? 'border-zinc-900 bg-zinc-900 text-white dark:border-zinc-100 dark:bg-zinc-100 dark:text-zinc-900' : 'border-zinc-200 bg-white text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700']"
            >
              {{ page }}
            </button>
          </template>
        </div>

        <!-- 下一页 -->
        <button
          @click="handleChange(current + 1)"
          :disabled="current === totalPages"
          :class="[baseBtnClass, 'border border-zinc-200 dark:border-zinc-800', navBtnSizeClass, current === totalPages ? 'text-zinc-300 dark:text-zinc-600 bg-zinc-50 dark:bg-zinc-800/50 cursor-not-allowed' : 'text-zinc-600 bg-white hover:border-zinc-300 hover:bg-zinc-50 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:border-zinc-700']"
          aria-label="下一页"
        >
          <ChevronRight :size="16"  />
        </button>

        <!-- 快速跳转 -->
        <div v-if="showQuickJumper" class="flex items-center gap-2 ml-2 text-sm text-zinc-500 dark:text-zinc-400">
          <span>前往</span>
          <input
            v-model="jumperValue"
            type="number"
            min="1"
            :max="totalPages"
            @keydown="handleJumperKeyDown"
            :class="['w-12 px-1 text-center bg-white dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-md focus:outline-none focus:border-zinc-500 focus:ring-1 focus:ring-zinc-500 transition-all duration-200', size === 'sm' ? 'h-7 text-xs' : 'h-9 text-sm']"
          />
          <span>页</span>
        </div>
      </template>
    </div>
  </div>
</template>
