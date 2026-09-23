<script setup>
import { ref, computed, watch, inject, useSlots } from 'vue';
import { X, Eye, EyeOff } from '@lucide/vue';

const slots = useSlots();

const props = defineProps({
  /** 输入框大小 */
  size: {
    type: String,
    default: 'md',
    validator: (val) => ['sm', 'md', 'lg'].includes(val)
  },
  /** 变体类型：input 或 textarea */
  variant: {
    type: String,
    default: 'input',
    validator: (val) => ['input', 'textarea'].includes(val)
  },
  /** 输入框类型（仅 input 模式有效） */
  type: {
    type: String,
    default: 'text'
  },
  /** 模型值 */
  modelValue: {
    type: String,
    default: ''
  },
  /** 默认值 */
  defaultValue: {
    type: String,
    default: ''
  },
  /** 错误状态 */
  error: Boolean,
  /** 错误提示 */
  errorMessage: {
    type: String,
    default: ''
  },
  /** 标签 */
  label: {
    type: [String, Object],
    default: ''
  },
  /** 标签类名 */
  labelClassName: {
    type: String,
    default: ''
  },
  /** 是否允许清除 */
  allowClear: {
    type: Boolean,
    default: false
  },
  /** 自定义类名 */
  className: {
    type: String,
    default: ''
  },
  /** 输入框类名 */
  inputClassName: {
    type: String,
    default: ''
  },
  /** 输入框行数（仅 textarea） */
  rows: {
    type: Number,
    default: 3
  },
  /** 是否禁用 */
  disabled: Boolean,
  /** 占位符 */
  placeholder: {
    type: String,
    default: ''
  }
});

const emit = defineEmits(['update:modelValue', 'change', 'clear', 'blur']);

// 注入 FormItem 上下文
const formItemContext = inject('formItemContext', null);

// 受控/非受控逻辑
const internalValue = ref(props.defaultValue);
const isControlled = computed(() => props.modelValue !== undefined);

const value = computed({
  get() {
    return isControlled.value ? props.modelValue : internalValue.value;
  },
  set(val) {
    if (!isControlled.value) {
      internalValue.value = val;
    }
    emit('update:modelValue', val);
    emit('change', val);
    // 通知 FormItem
    if (formItemContext) {
      formItemContext.onChange(val);
    }
  }
});

// 密码显示切换
const showPassword = ref(false);
const isPassword = computed(() => props.variant === 'input' && props.type === 'password');
const inputType = computed(() => {
  if (isPassword.value) {
    return showPassword.value ? 'text' : 'password';
  }
  return props.type;
});

const togglePassword = () => {
  showPassword.value = !showPassword.value;
};

// 清除功能
const hasValue = computed(() => value.value !== undefined && value.value !== '');
const showClear = computed(() => props.allowClear && hasValue.value && !props.disabled && props.variant === 'input');

const handleClear = () => {
  emit('clear');
  value.value = '';
};

// 处理 blur
const handleBlur = () => {
  emit('blur');
  if (formItemContext) {
    formItemContext.onBlur();
  }
};

// 尺寸样式
const sizeMap = {
  sm: 'min-h-[28px] px-3 text-sm',
  md: 'min-h-[40px] px-4 text-sm',
  lg: 'min-h-[48px] px-4 text-base',
};

// 计算是否有错误
const hasError = computed(() => {
  return props.error || formItemContext?.hasError?.value;
});

// 基础样式
const baseClasses = computed(() => [
  'w-full rounded-md border bg-white dark:bg-zinc-900',
  'transition-all duration-200 ease-out',
  'placeholder:text-zinc-400 dark:placeholder:text-zinc-500',
  'disabled:cursor-not-allowed disabled:bg-zinc-50 dark:disabled:bg-zinc-800/50',
  'disabled:text-zinc-400 dark:disabled:text-zinc-600',
  sizeMap[props.size],
  slots.prefix ? 'pl-9' : '',
  (props.variant === 'input' && (slots.suffix || showClear.value || isPassword.value)) ? 'pr-9' : '',
  hasError.value
    ? 'border-red-500 focus:outline-none focus:ring-1 focus:ring-red-500 focus:border-red-500 bg-red-50/30 dark:bg-red-950/10'
    : 'border-zinc-200 dark:border-zinc-800 focus:outline-none focus:ring-1 focus:ring-zinc-500 focus:border-zinc-500 hover:border-zinc-300 dark:hover:border-zinc-700',
  props.variant === 'textarea' ? 'py-2.5 resize-y' : '',
  props.inputClassName
].join(' '));
</script>

<template>
  <div :class="`w-full ${className}`">
    <label 
      v-if="label || $slots.label" 
      :class="`mb-1.5 block text-[13px] font-medium text-zinc-700 dark:text-zinc-300 ${labelClassName}`"
    >
      <slot name="label">{{ label }}</slot>
    </label>
    <div :class="`relative ${variant === 'input' ? 'flex items-center' : ''}`">
      <!-- 前缀 -->
      <div 
        v-if="$slots.prefix" 
        :class="`absolute left-3 flex items-center text-zinc-400 dark:text-zinc-500 ${variant === 'textarea' ? 'top-3' : ''}`"
      >
        <slot name="prefix"></slot>
      </div>

      <!-- 输入框 -->
      <textarea
        v-if="variant === 'textarea'"
        v-model="value"
        :disabled="disabled"
        :rows="rows"
        :class="baseClasses"
        :placeholder="placeholder"
        @blur="handleBlur"
      />
      <input
        v-else
        :type="inputType"
        v-model="value"
        :disabled="disabled"
        :class="baseClasses"
        :placeholder="placeholder"
        @blur="handleBlur"
      />

      <!-- 清除按钮 / 密码切换 / 后缀（仅 input 模式） -->
      <div v-if="variant === 'input'" class="absolute right-3 flex items-center gap-1.5">
        <!-- 清除按钮 -->
        <button
          v-if="showClear"
          type="button"
          @click="handleClear"
          class="rounded-full p-0.5 text-zinc-400 transition-colors hover:bg-zinc-100 hover:text-zinc-600 dark:hover:bg-zinc-700 dark:hover:text-zinc-300"
        >
          <X :size="16" />
        </button>

        <!-- 密码切换 -->
        <button
          v-if="isPassword"
          type="button"
          @click="togglePassword"
          class="rounded p-0.5 text-zinc-400 transition-colors hover:text-zinc-600 dark:hover:text-zinc-300"
        >
          <EyeOff v-if="showPassword" :size="16" />
          <Eye v-else :size="16" />
        </button>

        <!-- 后缀 -->
        <span v-if="$slots.suffix && !showClear && !isPassword" class="text-zinc-400 dark:text-zinc-500">
          <slot name="suffix"></slot>
        </span>
      </div>
    </div>

    <!-- 错误提示 -->
    <p v-if="error && errorMessage" class="mt-1.5 text-[13px] text-red-500">
      {{ errorMessage }}
    </p>
  </div>
</template>
