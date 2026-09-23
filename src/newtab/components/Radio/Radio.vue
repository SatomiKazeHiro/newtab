<script setup>
import { computed } from 'vue';

const props = defineProps({
  /** 是否选中 */
  checked: Boolean,
  /** 默认选中 */
  defaultChecked: {
    type: Boolean,
    default: false
  },
  /** 单选框值（用于 Group） */
  value: {
    type: [String, Number],
    default: undefined
  },
  /** 是否禁用 */
  disabled: {
    type: Boolean,
    default: false
  },
  /** 尺寸大小 */
  size: {
    type: String,
    default: 'md',
    validator: (val) => ['sm', 'md', 'lg'].includes(val)
  },
  /** 自定义类名 */
  className: {
    type: String,
    default: ''
  }
});

const emit = defineEmits(['update:checked', 'change']);

// 受控/非受控逻辑
const isChecked = computed({
  get() {
    return props.checked !== undefined ? props.checked : props.defaultChecked;
  },
  set(val) {
    emit('update:checked', val);
    emit('change', val);
  }
});

const handleChange = () => {
  if (props.disabled) return;
  isChecked.value = !isChecked.value;
};

const sizeMap = {
  sm: { ring: 'w-3.5 h-3.5', dot: 'w-1.5 h-1.5', text: 'text-xs' },
  md: { ring: 'w-4 h-4', dot: 'w-2 h-2', text: 'text-[14px]' },
  lg: { ring: 'w-5 h-5', dot: 'w-2.5 h-2.5', text: 'text-sm' }
};

const radioClasses = computed(() => [
  'group relative inline-flex items-center gap-2',
  props.disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
  props.className
].join(' '));

const ringClasses = computed(() => [
  'relative flex items-center justify-center shrink-0 rounded-full border',
  'transition-colors duration-200 ease-out',
  'focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-zinc-900',
  sizeMap[props.size].ring,
  isChecked.value
    ? 'border-zinc-900 bg-white dark:border-zinc-100 dark:bg-zinc-900'
    : 'border-zinc-300 bg-white dark:border-zinc-600 dark:bg-zinc-800',
  !props.disabled && !isChecked.value && 'group-hover:border-zinc-500 dark:group-hover:border-zinc-400'
].join(' '));

const dotClasses = computed(() => [
  'rounded-full bg-zinc-900 dark:bg-zinc-100',
  'transition-transform duration-200 ease-out',
  sizeMap[props.size].dot,
  isChecked.value ? 'scale-100' : 'scale-0'
].join(' '));
</script>

<template>
  <label :class="radioClasses">
    <span :class="ringClasses">
      <input
        type="radio"
        class="sr-only"
        :checked="isChecked"
        @change="handleChange"
        :disabled="disabled"
      />
      <!-- 内圆点 -->
      <span :class="dotClasses"></span>
    </span>
    <span v-if="$slots.default" :class="[sizeMap[props.size].text, 'text-zinc-700 dark:text-zinc-300 select-none']">
      <slot></slot>
    </span>
  </label>
</template>
