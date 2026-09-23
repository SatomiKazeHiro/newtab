<script setup>
import { provide, reactive, readonly, computed } from 'vue';

const props = defineProps({
  /** 表单布局 */
  layout: {
    type: String,
    default: 'vertical',
    validator: (val) => ['horizontal', 'vertical', 'inline'].includes(val)
  },
  /** 标签对齐方式（horizontal布局有效） */
  labelAlign: {
    type: String,
    default: 'right',
    validator: (val) => ['left', 'right'].includes(val)
  },
  /** 标签宽度（horizontal布局有效） */
  labelWidth: {
    type: [Number, String],
    default: undefined
  },
  /** 是否显示冒号 */
  colon: {
    type: Boolean,
    default: true
  },
  /** 自定义类名 */
  className: {
    type: String,
    default: ''
  }
});

const emit = defineEmits(['finish', 'finishFailed', 'submit']);

// 存储所有字段
const fields = reactive(new Map());

const registerField = (name, rules = []) => {
  if (!name) return;
  fields.set(name, { rules, value: undefined, errors: [] });
};

const unregisterField = (name) => {
  if (!name) return;
  fields.delete(name);
};

const setFieldValue = (name, value) => {
  const field = fields.get(name);
  if (field) {
    field.value = value;
    field.errors = [];
  }
};

const getFieldValue = (name) => {
  return fields.get(name)?.value;
};

const validateField = async (name) => {
  const field = fields.get(name);
  if (!field?.rules) return [];

  const errors = [];
  const value = field.value;

  for (const rule of field.rules) {
    if (rule.required && (value === undefined || value === '' || value === null)) {
      errors.push(rule.message || '此字段为必填项');
    }
    if (rule.min !== undefined && typeof value === 'string' && value.length < rule.min) {
      errors.push(rule.message || `长度不能少于 ${rule.min} 个字符`);
    }
    if (rule.max !== undefined && typeof value === 'string' && value.length > rule.max) {
      errors.push(rule.message || `长度不能超过 ${rule.max} 个字符`);
    }
    if (rule.pattern && typeof value === 'string' && !rule.pattern.test(value)) {
      errors.push(rule.message || '格式不正确');
    }
    if (rule.validator) {
      try {
        await rule.validator(value);
      } catch (error) {
        errors.push(error.message || '验证失败');
      }
    }
  }

  field.errors = errors;
  return errors;
};

const handleSubmit = async (e) => {
  e.preventDefault();

  const values = {};
  const errors = [];

  for (const [name, field] of fields) {
    values[name] = field.value;
    const fieldErrors = await validateField(name);
    if (fieldErrors.length > 0) {
      errors.push({ name, errors: fieldErrors });
    }
  }

  if (errors.length > 0) {
    emit('finishFailed', errors);
  } else {
    emit('finish', values);
  }

  emit('submit', e);
};

// 提供给子组件使用
provide('formContext', readonly({
  layout: props.layout,
  labelAlign: props.labelAlign,
  labelWidth: props.labelWidth,
  colon: props.colon,
  registerField,
  unregisterField,
  setFieldValue,
  getFieldValue,
  validateField
}));

const formClasses = computed(() => [
  props.layout === 'inline' ? 'flex flex-wrap gap-4 items-start' : '',
  props.className
].join(' '));
</script>

<template>
  <form @submit="handleSubmit" :class="formClasses">
    <slot></slot>
  </form>
</template>
