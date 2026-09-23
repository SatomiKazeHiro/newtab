<script setup>
import { computed } from 'vue';
import { Check, Minus } from '@lucide/vue';

const props = defineProps({
  /** 是否选中 */
  checked: Boolean,
  /** 半选状态（用于父级） */
  indeterminate: {
    type: Boolean,
    default: false
  },
  /** 默认选中 */
  defaultChecked: {
    type: Boolean,
    default: false
  },
  /** 多选框值（用于 Group） */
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
  sm: { box: 'w-3.5 h-3.5 rounded-sm', icon: 'w-2.5 h-2.5', text: 'text-xs' },
  md: { box: 'w-4 h-4 rounded-sm', icon: 'w-3 h-3', text: 'text-[14px]' },
  lg: { box: 'w-5 h-5 rounded', icon: 'w-4 h-4', text: 'text-sm' }
};

const checkboxClasses = computed(() => [
  'group relative inline-flex items-center gap-2',
  props.disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
  props.className
].join(' '));

const boxClasses = computed(() => [
  'relative flex items-center justify-center shrink-0 border',
  'transition-colors duration-200 ease-out',
  'focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-zinc-900',
  sizeMap[props.size].box,
  (isChecked.value || props.indeterminate)
    ? 'border-zinc-900 bg-zinc-900 dark:border-zinc-100 dark:bg-zinc-100 text-white dark:text-zinc-900'
    : 'border-zinc-300 bg-white dark:border-zinc-600 dark:bg-zinc-900 text-transparent',
  !props.disabled && !isChecked.value && !props.indeterminate && 'group-hover:border-zinc-500 dark:group-hover:border-zinc-400'
].join(' '));

const checkIconClasses = computed(() => [
  'transition-transform duration-200',
  sizeMap[props.size].icon,
  isChecked.value && !props.indeterminate ? 'scale-100' : 'scale-0 absolute'
].join(' '));

const indeterminateIconClasses = computed(() => [
  'transition-transform duration-200',
  sizeMap[props.size].icon,
  props.indeterminate ? 'scale-100' : 'scale-0 absolute'
].join(' '));
</script>

<template>
  <label :class="checkboxClasses">
    <span :class="boxClasses">
      <input
        type="checkbox"
        class="sr-only"
        :checked="isChecked"
        @change="handleChange"
        :disabled="disabled"
      />
      <!-- Checkmark Icon -->
      <Check :class="checkIconClasses" />

      <!-- Indeterminate Icon -->
      <Minus :class="indeterminateIconClasses" />
    </span>
    <span v-if="$slots.default" :class="[sizeMap[props.size].text, 'text-zinc-700 dark:text-zinc-300 select-none']">
      <slot></slot>
    </span>
  </label>
</template>
