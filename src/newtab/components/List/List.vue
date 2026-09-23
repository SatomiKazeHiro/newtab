<script setup>
import { Loader } from '@lucide/vue';
import { computed, useSlots } from 'vue';
import ListItem from './ListItem.vue';

const props = defineProps({
  /** 列表数据 */
  dataSource: {
    type: Array,
    default: undefined
  },
  /** 列表头部 */
  header: {
    type: [String, Object],
    default: ''
  },
  /** 列表底部 */
  footer: {
    type: [String, Object],
    default: ''
  },
  /** 是否显示边框 */
  bordered: {
    type: Boolean,
    default: false
  },
  /** 是否显示分割线 */
  split: {
    type: Boolean,
    default: true
  },
  /** 是否圆角 */
  rounded: {
    type: Boolean,
    default: false
  },
  /** 自定义类名 */
  className: {
    type: String,
    default: ''
  },
  /** 空状态显示 */
  emptyText: {
    type: [String, Object],
    default: '暂无数据'
  },
  /** 加载状态 */
  loading: {
    type: Boolean,
    default: false
  },
  /** 尺寸 */
  size: {
    type: String,
    default: 'md',
    validator: (val) => ['sm', 'md', 'lg'].includes(val)
  }
});

const slots = useSlots();

const sizeMap = {
  sm: 'py-2',
  md: 'py-3',
  lg: 'py-4'
};

const listClasses = computed(() => [
  'bg-white dark:bg-zinc-800',
  props.bordered ? 'border border-zinc-200 dark:border-zinc-700' : '',
  props.rounded ? 'rounded-xl overflow-hidden' : '',
  props.className
].join(' '));

const hasData = computed(() => {
  return props.dataSource && props.dataSource.length > 0;
});

const hasDefaultSlot = computed(() => !!slots.default);
</script>

<template>
  <div :class="listClasses">
    <!-- Header -->
    <div v-if="header || $slots.header" class="px-4 py-3 border-b border-zinc-100 dark:border-zinc-700 bg-zinc-50 dark:bg-zinc-900/50">
      <slot name="header">
        <h3 v-if="typeof header === 'string'" class="text-sm font-semibold text-zinc-900 dark:text-white">{{ header }}</h3>
        <template v-else>{{ header }}</template>
      </slot>
    </div>

    <!-- Content -->
    <div :class="sizeMap[size]">
      <!-- Loading -->
      <div v-if="loading" class="p-8 text-center">
        <Loader :size="16" class="animate-spin text-2xl text-zinc-400" />
        <p class="mt-2 text-sm text-zinc-500">加载中...</p>
      </div>

      <!-- Empty -->
      <div v-else-if="!hasData && !hasDefaultSlot" class="p-8 text-center text-zinc-500 dark:text-zinc-400">
        {{ emptyText }}
      </div>

      <!-- Data Source -->
      <template v-else-if="hasData">
        <template v-for="(item, index) in dataSource" :key="index">
          <ListItem v-bind="item" />
          <div v-if="split && index < dataSource.length - 1" class="mx-4 border-b border-zinc-100 dark:border-zinc-700" />
        </template>
      </template>

      <!-- Default Slot -->
      <template v-else>
        <slot></slot>
      </template>
    </div>

    <!-- Footer -->
    <div v-if="footer || $slots.footer" class="px-4 py-3 border-t border-zinc-100 dark:border-zinc-700">
      <slot name="footer">{{ footer }}</slot>
    </div>
  </div>
</template>
