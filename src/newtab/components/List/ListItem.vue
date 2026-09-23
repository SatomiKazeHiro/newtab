<script setup>
import { ChevronRight } from '@lucide/vue';
import { computed } from 'vue';
const props = defineProps({
  /** 列表项标题 */
  title: {
    type: [String, Object],
    default: ''
  },
  /** 列表项描述 */
  description: {
    type: [String, Object],
    default: ''
  },
  /** 点击回调 */
  onClick: {
    type: Function,
    default: null
  },
  /** 自定义类名 */
  className: {
    type: String,
    default: ''
  },
  /** 是否禁用悬停效果 */
  disabledHover: {
    type: Boolean,
    default: false
  },
  /** 是否显示箭头 */
  arrow: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['click']);

const clickable = computed(() => !!props.onClick);

const itemClasses = computed(() => [
  'flex items-center gap-3 px-4 py-3',
  'transition-all duration-200',
  (clickable.value && !props.disabledHover) ? 'cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800' : '',
  props.className
].join(' '));

const handleClick = () => {
  if (props.onClick) {
    props.onClick();
  } else {
    emit('click');
  }
};
</script>

<template>
  <div :class="itemClasses" @click="handleClick">
    <!-- 左侧：前缀/头像插槽 -->
    <div v-if="$slots.prefix || $slots.avatar" class="shrink-0">
      <slot name="prefix">
        <slot name="avatar"></slot>
      </slot>
    </div>

    <!-- 中间：内容 -->
    <div class="flex-1 min-w-0">
      <div v-if="title || $slots.title" class="text-sm font-medium text-zinc-900 dark:text-white truncate">
        <slot name="title">{{ title }}</slot>
      </div>
      <div v-if="description || $slots.description" class="mt-0.5 text-xs text-zinc-500 dark:text-zinc-400 line-clamp-2">
        <slot name="description">{{ description }}</slot>
      </div>
      <slot></slot>
    </div>

    <!-- 右侧：额外内容/箭头 -->
    <div v-if="$slots.extra || arrow" class="shrink-0 flex items-center gap-2">
      <slot name="extra"></slot>
      <ChevronRight :size="16" v-if="arrow" class="text-zinc-400 dark:text-zinc-500 text-xl" />
    </div>
  </div>
</template>
