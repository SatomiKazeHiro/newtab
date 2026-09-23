<script setup>
import { computed } from 'vue';

const props = defineProps({
  /** 卡片标题 */
  title: {
    type: [String, Object],
    default: ''
  },
  /** 标题右侧的额外操作 */
  extra: {
    type: [String, Object],
    default: null
  },
  /** 底部操作区 */
  footer: {
    type: [String, Object],
    default: null
  },
  /** 是否有边框 */
  bordered: {
    type: Boolean,
    default: true
  },
  /** 是否悬浮效果 */
  hoverable: {
    type: Boolean,
    default: false
  },
  /** 是否有阴影 */
  shadow: {
    type: String,
    default: 'sm',
    validator: (value) => ['none', 'sm', 'md', 'lg'].includes(value)
  },
  /** 内边距大小 */
  padding: {
    type: String,
    default: 'lg',
    validator: (value) => ['none', 'sm', 'md', 'lg'].includes(value)
  },
  /** 自定义类名 */
  className: {
    type: String,
    default: ''
  },
  /** 头部类名 */
  headerClassName: {
    type: String,
    default: ''
  },
  /** 内容类名 */
  bodyClassName: {
    type: String,
    default: ''
  },
  /** 底部类名 */
  footerClassName: {
    type: String,
    default: ''
  },
  /** 点击回调 */
  onClick: {
    type: Function,
    default: null
  },
  /** 封面 */
  cover: {
    type: [String, Object],
    default: null
  }
});

const emit = defineEmits(['click']);

const paddingMap = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6',
};

const clickable = computed(() => !!props.onClick || props.hoverable);

const cardClasses = computed(() => [
  'group bg-white dark:bg-zinc-900 overflow-hidden rounded-lg',
  'transition-all duration-200 ease-out',
  props.bordered ? 'border border-zinc-200 dark:border-zinc-800' : '',
  props.shadow === 'sm' ? 'shadow-[0_2px_8px_rgb(0,0,0,0.04)] dark:shadow-none' : '',
  clickable.value ? 'cursor-pointer hover:border-zinc-300 dark:hover:border-zinc-700 hover:shadow-[0_4px_12px_rgb(0,0,0,0.06)]' : '',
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
  <div :class="cardClasses" @click="handleClick">
    <!-- 封面 -->
    <div v-if="cover || $slots.cover" class="w-full overflow-hidden border-b border-zinc-100 dark:border-zinc-800">
      <div class="w-full">
        <slot name="cover">{{ cover }}</slot>
      </div>
    </div>

    <!-- 标题区 -->
    <div
      v-if="title || extra || $slots.title || $slots.extra"
      :class="[
        'flex items-center justify-between gap-4',
        'border-b border-zinc-100 dark:border-zinc-800',
        paddingMap[padding],
        'pb-4',
        headerClassName
      ]"
    >
      <div v-if="title || $slots.title">
        <slot name="title">
          <h3 class="text-base font-medium text-zinc-900 dark:text-zinc-100 tracking-wide">
            {{ title }}
          </h3>
        </slot>
      </div>
      <div v-if="extra || $slots.extra" class="shrink-0 text-sm">
        <slot name="extra">{{ extra }}</slot>
      </div>
    </div>

    <!-- 内容区 -->
    <div
      :class="[
        paddingMap[padding],
        'text-zinc-600 dark:text-zinc-400 leading-relaxed text-[14px]',
        bodyClassName
      ]"
    >
      <slot></slot>
    </div>

    <!-- 底部 -->
    <div
      v-if="footer || $slots.footer"
      :class="[
        'border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-800/20',
        paddingMap[padding],
        'pt-4',
        footerClassName
      ]"
    >
      <slot name="footer">{{ footer }}</slot>
    </div>
  </div>
</template>
