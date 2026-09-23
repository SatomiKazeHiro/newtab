<script setup>
import { computed } from 'vue';
import { Loader } from '@lucide/vue';

const props = defineProps({
  /** 按钮类型 */
  variant: {
    type: String,
    default: 'primary',
    validator: (value) => ['primary', 'secondary', 'outline', 'ghost', 'danger', 'link'].includes(value)
  },
  /** 按钮大小 */
  size: {
    type: String,
    default: 'md',
    validator: (value) => ['sm', 'md', 'lg'].includes(value)
  },
  /** 加载状态 */
  loading: {
    type: Boolean,
    default: false
  },
  /** 加载文字 */
  loadingText: {
    type: String,
    default: ''
  },
  /** 是否块级按钮 */
  block: {
    type: Boolean,
    default: false
  },
  /** 按钮形状 */
  shape: {
    type: String,
    default: 'default',
    validator: (value) => ['default', 'circle', 'round'].includes(value)
  },
  /** 自定义类名 */
  className: {
    type: String,
    default: ''
  },
  /** 禁用状态 */
  disabled: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['click']);

const variantMap = {
  primary: `
    bg-zinc-900 text-white border border-transparent
    hover:bg-zinc-800 active:bg-zinc-950
    dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200 dark:active:bg-zinc-300
    focus:ring-2 focus:ring-zinc-900/20 focus:ring-offset-2 dark:focus:ring-offset-zinc-900
    shadow-[0_1px_2px_rgb(0,0,0,0.05)]
  `,
  secondary: `
    bg-white text-zinc-700 border border-zinc-200
    hover:bg-zinc-50 hover:border-zinc-300 hover:text-zinc-900
    active:bg-zinc-100
    dark:bg-zinc-900 dark:text-zinc-300 dark:border-zinc-800 dark:hover:bg-zinc-800 dark:hover:border-zinc-700
    focus:ring-2 focus:ring-zinc-200 dark:focus:ring-zinc-800
    shadow-[0_1px_2px_rgb(0,0,0,0.02)]
  `,
  outline: `
    bg-transparent border border-zinc-200 text-zinc-700
    hover:bg-zinc-50 hover:text-zinc-900 hover:border-zinc-300
    active:bg-zinc-100
    dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-800 dark:hover:text-white dark:hover:border-zinc-600
    focus:ring-2 focus:ring-zinc-200 dark:focus:ring-zinc-800
  `,
  ghost: `
    bg-transparent text-zinc-600
    hover:bg-zinc-100 hover:text-zinc-900
    active:bg-zinc-200
    dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100 dark:active:bg-zinc-700
    focus:ring-2 focus:ring-zinc-200 dark:focus:ring-zinc-800
  `,
  danger: `
    bg-red-50 text-red-600 border border-transparent
    hover:bg-red-100 active:bg-red-200
    dark:bg-red-950/30 dark:text-red-400 dark:hover:bg-red-900/50 dark:active:bg-red-900/80
    focus:ring-2 focus:ring-red-500/20 focus:ring-offset-2 dark:focus:ring-offset-zinc-900
  `,
  link: `
    bg-transparent text-zinc-600
    hover:text-zinc-900 hover:underline
    active:text-black
    dark:text-zinc-400 dark:hover:text-zinc-200 dark:active:text-white
    focus:ring-2 focus:ring-zinc-400/20 focus:ring-offset-0
    underline-offset-4
    p-0 h-auto
  `,
};

const sizeMap = {
  sm: 'px-3 py-1.5 text-xs h-[28px]',
  md: 'px-4 py-2 text-sm h-10',
  lg: 'px-5 py-2.5 text-base h-12',
};

const shapeMap = {
  default: 'rounded-md',
  circle: 'rounded-full aspect-square p-0 flex items-center justify-center',
  round: 'rounded-full',
};

const isDisabled = computed(() => props.disabled || props.loading);

const buttonClasses = computed(() => [
  'relative inline-flex items-center justify-center',
  'font-medium transition-all duration-200',
  'outline-none select-none',
  props.block ? 'w-full flex' : 'inline-flex',
  isDisabled.value ? 'opacity-60 cursor-not-allowed pointer-events-none' : 'cursor-pointer',
  variantMap[props.variant],
  sizeMap[props.size],
  shapeMap[props.shape],
  props.className
].join(' '));

const handleClick = (e) => {
  if (!isDisabled.value) {
    emit('click', e);
  }
};
</script>

<template>
  <button
    :class="buttonClasses"
    :disabled="isDisabled"
    @click="handleClick"
  >
    <!-- Loading Icon -->
    <span v-if="loading" class="mr-2">
      <Loader :size="16" class="animate-spin" />
    </span>
    
    <!-- Left Icon Slot -->
    <span v-if="!loading && $slots.icon" :class="$slots.default ? 'mr-2' : ''">
      <slot name="icon"></slot>
    </span>
    
    <!-- Content -->
    <span v-if="loading && loadingText">{{ loadingText }}</span>
    <span v-else><slot></slot></span>
    
    <!-- Right Icon Slot -->
    <span v-if="!loading && $slots.iconRight" :class="$slots.default ? 'ml-2' : ''">
      <slot name="iconRight"></slot>
    </span>
  </button>
</template>
