<script setup>
import { computed, provide, readonly } from 'vue';
import Checkbox from './Checkbox.vue';

const props = defineProps({
  /** 当前选中的值数组 */
  value: {
    type: Array,
    default: undefined
  },
  /** 默认值 */
  defaultValue: {
    type: Array,
    default: () => []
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

// 提供给子组件使用
provide('checkboxGroup', readonly({
  value: currentValue,
  disabled: computed(() => props.disabled)
}));

const handleChange = (optionValue) => {
  if (props.disabled) return;
  
  const index = currentValue.value.indexOf(optionValue);
  let newValue;
  if (index === -1) {
    newValue = [...currentValue.value, optionValue];
  } else {
    newValue = currentValue.value.filter(v => v !== optionValue);
  }
  currentValue.value = newValue;
};

const groupClasses = computed(() => [
  'flex',
  props.direction === 'vertical' ? 'flex-col gap-2' : 'flex-wrap gap-4',
  props.className
].join(' '));

const isChecked = (optionValue) => currentValue.value.includes(optionValue);
</script>

<template>
  <div :class="groupClasses">
    <template v-if="options">
      <Checkbox
        v-for="option in options"
        :key="option.value"
        :value="option.value"
        :checked="isChecked(option.value)"
        @change="() => handleChange(option.value)"
        :disabled="disabled || option.disabled"
        :size="size"
      >
        {{ option.label }}
      </Checkbox>
    </template>
    <template v-else>
      <slot></slot>
    </template>
  </div>
</template>
