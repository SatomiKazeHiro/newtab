<script setup>
import { ref, inject, computed, onMounted, onUnmounted, watch, provide } from 'vue';

const props = defineProps({
  /** 字段名 */
  name: {
    type: String,
    default: undefined
  },
  /** 标签 */
  label: {
    type: [String, Object],
    default: ''
  },
  /** 验证规则 */
  rules: {
    type: Array,
    default: () => []
  },
  /** 是否必填 */
  required: {
    type: Boolean,
    default: false
  },
  /** 自定义类名 */
  className: {
    type: String,
    default: ''
  },
  /** 帮助文本 */
  help: {
    type: [String, Object],
    default: ''
  },
  /** 额外的提示信息 */
  extra: {
    type: [String, Object],
    default: ''
  }
});

const formContext = inject('formContext', null);
const errors = ref([]);

// 注册字段
onMounted(() => {
  if (formContext && props.name) {
    const mergedRules = props.required 
      ? [{ required: true, message: '此字段为必填项' }, ...props.rules] 
      : props.rules;
    formContext.registerField(props.name, mergedRules);
  }
});

onUnmounted(() => {
  if (formContext && props.name) {
    formContext.unregisterField(props.name);
  }
});

// 如果没有在 Form 内，简化渲染
const isStandalone = computed(() => !formContext);

const layout = computed(() => formContext?.layout || 'vertical');
const labelAlign = computed(() => formContext?.labelAlign || 'right');
const labelWidth = computed(() => formContext?.labelWidth);
const colon = computed(() => formContext?.colon ?? true);

const labelStyle = computed(() => {
  const style = {};
  if (layout.value === 'horizontal' && labelWidth.value) {
    style.width = typeof labelWidth.value === 'number' ? `${labelWidth.value}px` : labelWidth.value;
  }
  return style;
});

const labelClasses = computed(() => [
  'text-sm font-medium text-zinc-700 dark:text-zinc-300',
  layout.value === 'horizontal' 
    ? `flex-shrink-0 h-10 flex items-center ${labelAlign.value === 'right' ? 'text-right' : 'text-left'}` 
    : 'block mb-2',
  layout.value === 'inline' ? 'mr-2 mb-0' : ''
].join(' '));

const itemClasses = computed(() => [
  layout.value === 'horizontal' ? 'flex items-center gap-4 mb-5 min-h-10' : '',
  layout.value === 'vertical' ? 'mb-5' : '',
  layout.value === 'inline' ? 'flex items-center mb-5' : '',
  props.className
].join(' '));

// 处理子组件的 value 和 onChange
const handleChildChange = (e) => {
  if (!formContext || !props.name) return;
  
  const value = e && typeof e === 'object' && 'target' in e ? e.target.value : e;
  formContext.setFieldValue(props.name, value);
  errors.value = [];
};

const handleChildBlur = async () => {
  if (!formContext || !props.name) return;
  
  const fieldErrors = await formContext.validateField(props.name);
  errors.value = fieldErrors;
};

// 提供给子组件的属性和事件
provide('formItemContext', {
  name: props.name,
  onChange: handleChildChange,
  onBlur: handleChildBlur,
  hasError: computed(() => errors.value.length > 0)
});
</script>

<template>
  <!-- 独立模式 -->
  <div v-if="isStandalone" :class="`mb-4 ${className}`">
    <label v-if="label || $slots.label" class="block text-sm font-medium text-zinc-700 dark:text-zinc-300 mb-2">
      <slot name="label">{{ label }}</slot>
      <span v-if="required" class="text-red-500 ml-1">*</span>
    </label>
    <slot></slot>
  </div>

  <!-- Form 内部模式 -->
  <div v-else :class="itemClasses">
    <label v-if="label || $slots.label" :class="labelClasses" :style="labelStyle">
      <slot name="label">{{ label }}</slot>
      <span v-if="colon && layout === 'horizontal'" class="mx-1">:</span>
      <span v-if="required" class="text-red-500 ml-0.5">*</span>
    </label>
    <div class="flex-1 min-w-0">
      <slot></slot>
      <div v-if="(help && !errors.length) || errors.length > 0 || extra || $slots.extra" class="mt-1.5 space-y-1">
        <p v-if="help && !errors.length" class="text-xs text-zinc-500 dark:text-zinc-400">
          {{ help }}
        </p>
        <p 
          v-for="(error, index) in errors" 
          :key="index" 
          class="text-xs text-red-500 animate-in slide-in-from-top-1 fade-in duration-200"
        >
          {{ error }}
        </p>
        <div v-if="extra || $slots.extra" class="text-xs text-zinc-400 dark:text-zinc-500">
          <slot name="extra">{{ extra }}</slot>
        </div>
      </div>
    </div>
  </div>
</template>
