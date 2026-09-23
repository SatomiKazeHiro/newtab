<script setup>
import { computed } from 'vue';
import Radio from './Radio.vue';

const props = defineProps({
  /** 当前选中的值 */
  value: {
    type: [String, Number],
    default: undefined
  },
  /** 默认值 */
  defaultValue: {
    type: [String, Number],
    default: undefined
  },
  /** 选项列表 */
  options: {
    type: Array,
    default: undefined
  },
  /** 是否禁用整个组 */
  disabled: {
    type: Boolean,
    default: false
  },
  /** 布局方向 */
  direction: {
    type: String,
    default: 'horizontal',
    validator: (val) => ['horizontal', 'vertical'].includes(val)
  },
  /** 自定义类名 */
  className: {
    type: String,
    default: ''
  },
  /** 选项按钮样式 */
  optionType: {
    type: String,
    default: 'default',
    validator: (val) => ['default', 'button'].includes(val)
  },
  /** 按钮大小 */
  size: {
    type: String,
    default: 'md',
    validator: (val) => ['sm', 'md', 'lg'].includes(val)
  }
});

const emit = defineEmits(['update:value', 'change']);

// 受控/非受控逻辑
const currentValue = computed({
  get() {
    return props.value !== undefined ? props.value : props.defaultValue;
  },
  set(val) {
    emit('update:value', val);
    emit('change', val);
  }
});

const handleChange = (newValue) => {
  if (props.disabled) return;
  currentValue.value = newValue;
};

const sizeClasses = {
  sm: 'px-3 py-1 text-xs',
  md: 'px-4 py-1.5 text-sm',
  lg: 'px-5 py-2 text-sm'
};

const groupClasses = computed(() => [
  props.direction === 'vertical' ? 'flex-col gap-2' : 'flex-wrap gap-4',
  props.className
].join(' '));

const isSelected = (optionValue) => currentValue.value === optionValue;
</script>

<template>
  <!-- 按钮样式 -->
  <div
    v-if="optionType === 'button'"
    :class="['inline-flex rounded bg-zinc-100 dark:bg-zinc-800 p-0.5', className]"
  >
    <button
      v-for="option in options"
      :key="option.value"
      type="button"
      :disabled="disabled || option.disabled"
      @click="handleChange(option.value)"
      :class="[
        'rounded-sm transition-colors',
        sizeClasses[size],
        isSelected(option.value)
          ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900'
          : 'text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700',
        (disabled || option.disabled) ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'
      ]"
    >
      {{ option.label }}
    </button>
  </div>

  <!-- 默认样式 -->
  <div v-else :class="['flex', groupClasses]">
    <template v-if="options">
      <Radio
        v-for="option in options"
        :key="option.value"
        :value="option.value"
        :checked="isSelected(option.value)"
        @change="() => handleChange(option.value)"
        :disabled="disabled || option.disabled"
        :size="size"
      >
        {{ option.label }}
      </Radio>
    </template>
    <template v-else>
      <slot></slot>
    </template>
  </div>
</template>
