<script setup>
import { Loader } from '@lucide/vue';
import { computed } from 'vue';

const props = defineProps({
  checked: { type: Boolean, default: undefined },
  defaultChecked: { type: Boolean, default: false },
  disabled: { type: Boolean, default: false },
  size: { type: String, default: 'md', validator: (v) => ['sm', 'md', 'lg'].includes(v) },
  loading: { type: Boolean, default: false },
  label: { type: [String, Object], default: '' },
  color: { type: String, default: 'default' },
  checkedBgClassName: { type: String, default: '' },
  className: { type: String, default: '' }
});

const emit = defineEmits(['update:checked', 'change']);

const isControlled = computed(() => props.checked !== undefined);
const internalChecked = computed({
  get() {
    return isControlled.value ? props.checked : props.defaultChecked;
  },
  set(val) {
    if (!isControlled.value) {
      // 更新内部状态（如果需要）
    }
    emit('update:checked', val);
    emit('change', val);
  }
});

const handleToggle = () => {
  if (props.disabled || props.loading) return;
  internalChecked.value = !internalChecked.value;
};

const sizeConfig = {
  sm: { track: 'h-[28px] min-w-[50px]', knob: 'w-5 h-5', text: 'text-xs px-2', offset: '22px' },
  md: { track: 'h-[40px] min-w-[72px]', knob: 'w-7 h-7', text: 'text-sm px-2.5', offset: '30px' },
  lg: { track: 'h-[48px] min-w-[88px]', knob: 'w-9 h-9', text: 'text-base px-3', offset: '38px' }
};

const colorConfig = {
  default: { checked: 'bg-zinc-900 dark:bg-zinc-100', unchecked: 'bg-zinc-200 dark:bg-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-600' },
  primary: { checked: 'bg-blue-600 dark:bg-blue-500', unchecked: 'bg-zinc-200 dark:bg-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-600' },
  success: { checked: 'bg-green-600 dark:bg-green-500', unchecked: 'bg-zinc-200 dark:bg-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-600' },
  warning: { checked: 'bg-amber-500 dark:bg-amber-500', unchecked: 'bg-zinc-200 dark:bg-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-600' },
  danger: { checked: 'bg-red-600 dark:bg-red-500', unchecked: 'bg-zinc-200 dark:bg-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-600' },
  purple: { checked: 'bg-purple-600 dark:bg-purple-500', unchecked: 'bg-zinc-200 dark:bg-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-600' },
  blue: { checked: 'bg-sky-500 dark:bg-sky-500', unchecked: 'bg-zinc-200 dark:bg-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-600' },
  custom: { checked: '', unchecked: 'bg-zinc-200 dark:bg-zinc-700 hover:bg-zinc-300 dark:hover:bg-zinc-600' }
};

const current = computed(() => sizeConfig[props.size]);
const currentColor = computed(() => colorConfig[props.color]);

const checkedBg = computed(() => {
  if (props.color === 'custom' && props.checkedBgClassName) {
    return props.checkedBgClassName;
  }
  return currentColor.value.checked;
});

const labelClasses = computed(() => [
  'inline-flex items-center gap-2.5',
  props.disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
  props.className
].join(' '));

const trackClasses = computed(() => [
  'relative flex items-center rounded-full ring-zinc-400 ring-offset-2 transition-all duration-300 focus:ring-2',
  internalChecked.value ? checkedBg.value : currentColor.value.unchecked,
  current.value.track
].join(' '));

const textClasses = computed(() => [
  'flex w-full items-center justify-between font-medium transition-colors duration-300',
  current.value.text,
  internalChecked.value ? 'text-white dark:text-zinc-900' : 'text-zinc-500 dark:text-zinc-400'
].join(' '));

const knobClasses = computed(() => [
  'absolute flex items-center justify-center rounded-full bg-white shadow-md transition-all duration-300 ease-[cubic-bezier(0.4,0,0.2,1)]',
  current.value.knob,
  internalChecked.value ? 'left-[calc(100%-2px)] -translate-x-full' : 'left-[2px] translate-x-0'
].join(' '));
</script>

<template>
  <label :class="labelClasses">
    <button
      type="button"
      role="switch"
      :aria-checked="internalChecked"
      @click="handleToggle"
      :class="trackClasses"
    >
      <!-- 内容层 -->
      <div :class="textClasses">
        <!-- 选中的文字 -->
        <span
          :class="[
            'flex items-center justify-center transition-all duration-300',
            internalChecked ? 'opacity-100' : 'h-0 w-0 overflow-hidden opacity-0'
          ]"
          :style="internalChecked ? { marginRight: current.offset } : {}"
        >
          <slot name="checkedChildren"></slot>
        </span>

        <!-- 未选中的文字 -->
        <span
          :class="[
            'flex items-center justify-center transition-all duration-300',
            !internalChecked ? 'opacity-100' : 'h-0 w-0 overflow-hidden opacity-0'
          ]"
          :style="!internalChecked ? { marginLeft: current.offset } : {}"
        >
          <slot name="unCheckedChildren"></slot>
        </span>
      </div>

      <!-- 滑块 Knob -->
      <span :class="knobClasses">
        <Loader :size="16" v-if="loading" class="animate-spin text-zinc-400 text-xs" />
      </span>
    </button>

    <span v-if="label || $slots.label" class="text-sm font-medium text-zinc-700 select-none dark:text-zinc-200">
      <slot name="label">{{ label }}</slot>
    </span>
  </label>
</template>
