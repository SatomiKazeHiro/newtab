<script setup>
import { ChevronDown, X } from '@lucide/vue';
import { ref, computed, watch, onMounted, onUnmounted } from 'vue';

const props = defineProps({
  /** 选项列表 */
  options: {
    type: Array,
    required: true
  },
  /** 当前值 */
  modelValue: {
    type: String,
    default: ''
  },
  /** 占位文本 */
  placeholder: {
    type: String,
    default: '请选择'
  },
  /** 是否禁用 */
  disabled: {
    type: Boolean,
    default: false
  },
  /** 是否显示清除按钮 */
  allowClear: {
    type: Boolean,
    default: false
  },
  /** 自定义类名 */
  className: {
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
  /** 尺寸大小 */
  size: {
    type: String,
    default: 'md',
    validator: (val) => ['sm', 'md', 'lg'].includes(val)
  }
});

const emit = defineEmits(['update:modelValue', 'change', 'clear']);

const isOpen = ref(false);
const highlightedIndex = ref(-1);
const containerRef = ref(null);

const selectedOption = computed(() => {
  return props.options.find((opt) => opt.value === props.modelValue);
});

// 尺寸映射
const sizeMap = {
  sm: 'h-[28px] px-3 text-sm',
  md: 'h-10 px-4 text-sm',
  lg: 'h-12 px-4 text-base'
};

// 点击外部关闭
const handleClickOutside = (event) => {
  if (containerRef.value && !containerRef.value.contains(event.target)) {
    isOpen.value = false;
  }
};

watch(isOpen, (val) => {
  if (val) {
    document.addEventListener('mousedown', handleClickOutside);
  } else {
    document.removeEventListener('mousedown', handleClickOutside);
  }
});

onUnmounted(() => {
  document.removeEventListener('mousedown', handleClickOutside);
});

// 键盘导航
const handleKeyDown = (e) => {
  if (props.disabled) return;

  switch (e.key) {
    case 'Enter':
      e.preventDefault();
      if (isOpen.value && highlightedIndex.value >= 0) {
        const option = props.options[highlightedIndex.value];
        if (!option.disabled) {
          handleSelect(option.value);
        }
      } else {
        isOpen.value = !isOpen.value;
      }
      break;
    case 'ArrowDown':
      e.preventDefault();
      if (!isOpen.value) {
        isOpen.value = true;
      }
      highlightedIndex.value = Math.min(highlightedIndex.value + 1, props.options.length - 1);
      break;
    case 'ArrowUp':
      e.preventDefault();
      highlightedIndex.value = Math.max(highlightedIndex.value - 1, 0);
      break;
    case 'Escape':
      isOpen.value = false;
      break;
  }
};

const handleSelect = (selectedValue) => {
  if (selectedValue !== props.modelValue) {
    emit('update:modelValue', selectedValue);
    emit('change', selectedValue);
  }
  isOpen.value = false;
  highlightedIndex.value = -1;
};

const handleClear = (e) => {
  e.stopPropagation();
  emit('clear');
  emit('update:modelValue', '');
  emit('change', '');
};

const hasValue = computed(() => {
  return props.modelValue !== undefined && props.modelValue !== '' && props.modelValue !== null;
});

const showClearButton = computed(() => {
  return props.allowClear && hasValue.value && !props.disabled;
});

// 触发器样式
const triggerClasses = computed(() => [
  'flex items-center justify-between w-full',
  'border rounded-md cursor-pointer outline-none',
  'transition-all duration-200 ease-out',
  sizeMap[props.size],
  props.disabled
    ? 'bg-zinc-50 dark:bg-zinc-800/50 text-zinc-400 dark:text-zinc-600 cursor-not-allowed border-zinc-200 dark:border-zinc-800'
    : 'bg-white dark:bg-zinc-900 border-zinc-200 dark:border-zinc-800 hover:border-zinc-300 dark:hover:border-zinc-700',
  isOpen.value ? 'ring-1 ring-zinc-500 border-zinc-500' : ''
].join(' '));
</script>

<template>
  <div class="w-full">
    <label 
      v-if="label || $slots.label" 
      :class="['block text-[13px] font-medium text-zinc-700 dark:text-zinc-300 mb-1.5', labelClassName]"
    >
      <slot name="label">{{ label }}</slot>
    </label>
    <div
      ref="containerRef"
      :class="['relative', className]"
      @keydown="handleKeyDown"
      :tabindex="disabled ? -1 : 0"
    >
      <!-- 选择器触发区域 -->
      <div
        @click="() => !disabled && (isOpen = !isOpen)"
        :class="triggerClasses"
      >
        <!-- 选中的值或占位符 -->
        <span
          :class="[
            'truncate flex-1',
            hasValue ? 'text-zinc-900 dark:text-zinc-100' : 'text-zinc-400 dark:text-zinc-500'
          ]"
        >
          {{ selectedOption?.label || placeholder }}
        </span>

        <!-- 右侧按钮区域 -->
        <div class="flex items-center gap-1 ml-2 shrink-0">
          <!-- 清除按钮 -->
          <button
            v-if="showClearButton"
            type="button"
            @click="handleClear"
            class="p-0.5 rounded-full text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors focus:outline-none focus:ring-1 focus:ring-zinc-300"
            aria-label="清除"
          >
            <X :size="20" class="text-base" />
          </button>

          <!-- 下拉箭头 -->
          <ChevronDown
            :size="14"
            :class="[
              'text-zinc-400 dark:text-zinc-500 transition-transform duration-200',
              isOpen ? 'rotate-180' : ''
            ]"
          />
        </div>
      </div>

      <!-- 下拉选项列表 -->
      <div
        v-if="isOpen"
        class="absolute z-50 w-full mt-1.5 py-1.5 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-md shadow-lg max-h-60 overflow-auto"
      >
        <div v-if="options.length === 0" class="px-3 py-2 text-sm text-zinc-500 dark:text-zinc-400 text-center">
          暂无选项
        </div>
        <div
          v-for="(option, index) in options"
          :key="option.value"
          @click="() => !option.disabled && handleSelect(option.value)"
          :class="[
            'px-3 py-2 text-[13px] cursor-pointer transition-colors duration-150 mx-1.5 rounded-sm',
            option.value === modelValue
              ? 'bg-zinc-100 dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 font-medium'
              : 'text-zinc-700 dark:text-zinc-300 hover:bg-zinc-50 dark:hover:bg-zinc-800/50',
            option.disabled ? 'opacity-50 cursor-not-allowed' : '',
            index === highlightedIndex && option.value !== modelValue ? 'bg-zinc-50 dark:bg-zinc-800/50' : ''
          ]"
        >
          {{ option.label }}
        </div>
      </div>
    </div>
  </div>
</template>
