<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue';

const props = defineProps({
  value: { type: Number, default: undefined },
  defaultValue: { type: Number, default: undefined },
  min: { type: Number, default: 0 },
  max: { type: Number, default: 100 },
  step: { type: Number, default: 1 },
  disabled: { type: Boolean, default: false },
  label: { type: [String, Object], default: '' },
  showInput: { type: Boolean, default: false },
  showTicks: { type: Boolean, default: false },
  marks: { type: Object, default: undefined },
  tipFormatter: { type: Function, default: null },
  tooltipVisible: { type: Boolean, default: undefined },
  className: { type: String, default: '' },
  trackClassName: { type: String, default: '' },
  progressClassName: { type: String, default: '' },
  thumbClassName: { type: String, default: '' },
  /** 尺寸大小 */
  size: {
    type: String,
    default: 'md',
    validator: (val) => ['sm', 'md', 'lg'].includes(val)
  }
});

const emit = defineEmits(['update:value', 'change', 'changeComplete']);

const trackRef = ref(null);
const isDragging = ref(false);
const isTooltipVisible = ref(false);

// 受控/非受控逻辑
const internalValue = ref(props.defaultValue ?? props.min);
const isControlled = computed(() => props.value !== undefined);

const currentValue = computed({
  get() {
    return isControlled.value ? props.value : internalValue.value;
  },
  set(val) {
    const clamped = clampValue(val);
    if (!isControlled.value) {
      internalValue.value = clamped;
    }
    emit('update:value', clamped);
    emit('change', clamped);
  }
});

const percentage = computed(() => {
  return ((currentValue.value - props.min) / (props.max - props.min)) * 100;
});

const displayTooltip = computed(() => {
  if (props.tooltipVisible !== undefined) return props.tooltipVisible;
  return isTooltipVisible.value || isDragging.value;
});

// 限制值范围
function clampValue(val) {
  let clamped = Math.max(props.min, Math.min(props.max, val));
  if (props.step > 0) {
    const steps = Math.round((clamped - props.min) / props.step);
    clamped = props.min + steps * props.step;
  }
  return Number(clamped.toFixed(10));
}

// 从位置获取值
function getValueFromPosition(clientX) {
  if (!trackRef.value) return props.min;
  const rect = trackRef.value.getBoundingClientRect();
  const position = (clientX - rect.left) / rect.width;
  return props.min + position * (props.max - props.min);
}

// 鼠标事件
function handleMouseDown(e) {
  if (props.disabled) return;
  e.preventDefault();
  isDragging.value = true;
  currentValue.value = getValueFromPosition(e.clientX);
}

function handleMouseMove(e) {
  if (!isDragging.value) return;
  currentValue.value = getValueFromPosition(e.clientX);
}

function handleMouseUp() {
  if (isDragging.value) {
    isDragging.value = false;
    emit('changeComplete', currentValue.value);
  }
}

// 全局事件监听
onMounted(() => {
  document.addEventListener('mousemove', handleMouseMove);
  document.addEventListener('mouseup', handleMouseUp);
});

onUnmounted(() => {
  document.removeEventListener('mousemove', handleMouseMove);
  document.removeEventListener('mouseup', handleMouseUp);
});

// 键盘导航
function handleKeyDown(e) {
  if (props.disabled) return;
  
  let newValue = currentValue.value;
  switch (e.key) {
    case 'ArrowRight':
    case 'ArrowUp':
      e.preventDefault();
      newValue = currentValue.value + props.step;
      break;
    case 'ArrowLeft':
    case 'ArrowDown':
      e.preventDefault();
      newValue = currentValue.value - props.step;
      break;
    case 'Home':
      e.preventDefault();
      newValue = props.min;
      break;
    case 'End':
      e.preventDefault();
      newValue = props.max;
      break;
    default:
      return;
  }
  currentValue.value = newValue;
  emit('changeComplete', newValue);
}

// 刻度
const ticks = computed(() => {
  if (!props.showTicks) return [];
  const count = Math.floor((props.max - props.min) / props.step) + 1;
  return Array.from({ length: count }, (_, i) => props.min + i * props.step);
});

// 尺寸映射
const sizeMap = {
  sm: { track: 'h-1', thumb: 'w-3 h-3', input: 'px-1.5 py-0.5 text-xs w-14' },
  md: { track: 'h-1.5', thumb: 'w-4 h-4', input: 'px-2 py-1 text-sm w-16' },
  lg: { track: 'h-2', thumb: 'w-5 h-5', input: 'px-2 py-1 text-sm w-16' }
};

// thumb 像素宽度（用于边缘对齐计算）
const thumbWidthPx = { sm: 12, md: 16, lg: 20 };

// 输入框处理
function handleInputChange(e) {
  currentValue.value = Number(e.target.value);
}

function handleInputBlur() {
  emit('changeComplete', currentValue.value);
}
</script>

<template>
  <div :class="['w-full', className]">
    <div class="flex items-center gap-4">
      <span v-if="label || $slots.label" class="text-sm font-medium text-zinc-700 dark:text-zinc-300 shrink-0">
        <slot name="label">{{ label }}</slot>
      </span>

      <div class="flex-1">
        <!-- 滑轨 -->
        <div
          ref="trackRef"
          :class="[
            'relative w-full rounded-full',
            sizeMap[props.size].track,
            disabled ? 'cursor-not-allowed opacity-50' : 'cursor-pointer',
            trackClassName || 'bg-zinc-200 dark:bg-zinc-700'
          ]"
          @mousedown="handleMouseDown"
        >
          <!-- 已选择区域 -->
          <div
            :class="['absolute h-full rounded-full', progressClassName || 'bg-zinc-500 dark:bg-zinc-400']"
            :style="{ width: `${percentage}%` }"
          />

          <!-- 滑块：通过 margin-left 动态偏移，使边缘与轨道边缘对齐 -->
          <div
            role="slider"
            :tabindex="disabled ? -1 : 0"
            :aria-valuemin="min"
            :aria-valuemax="max"
            :aria-valuenow="currentValue"
            :class="[
              'absolute top-1/2 -translate-y-1/2',
              'rounded-full shadow-md transition-transform duration-100',
              'focus:outline-none focus:ring-2 focus:ring-zinc-400 focus:ring-offset-2',
              sizeMap[props.size].thumb,
              disabled ? 'cursor-not-allowed' : 'cursor-grab active:cursor-grabbing hover:scale-110',
              thumbClassName || 'bg-white border-2 border-zinc-500 dark:border-zinc-400'
            ]"
            :style="{ left: `${percentage}%`, marginLeft: `${-(percentage / 100) * thumbWidthPx[props.size]}px` }"
            @mouseenter="isTooltipVisible = true"
            @mouseleave="isTooltipVisible = false"
            @keydown="handleKeyDown"
          >
            <!-- Tooltip -->
            <div
              v-if="displayTooltip && tipFormatter !== null"
              class="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-2 py-1 text-xs text-white bg-zinc-900 dark:bg-zinc-700 rounded shadow-lg whitespace-nowrap"
            >
              {{ tipFormatter ? tipFormatter(currentValue) : currentValue }}
              <div class="absolute top-full left-1/2 -translate-x-1/2 border-4 border-transparent border-t-zinc-900 dark:border-t-zinc-700" />
            </div>
          </div>

          <!-- 刻度 -->
          <template v-if="showTicks">
            <div
              v-for="tick in ticks"
              :key="tick"
              class="absolute top-full mt-1 -translate-x-1/2"
              :style="{ left: `${((tick - min) / (max - min)) * 100}%` }"
            >
              <div class="w-0.5 h-1.5 bg-zinc-300 dark:bg-zinc-600 mx-auto" />
              <span v-if="marks?.[tick]" class="text-xs text-zinc-500 dark:text-zinc-400 mt-0.5 block text-center">
                {{ marks[tick] }}
              </span>
            </div>
          </template>
        </div>
      </div>

      <!-- 输入框 -->
      <input
        v-if="showInput"
        type="number"
        :value="currentValue"
        :min="min"
        :max="max"
        :step="step"
        :disabled="disabled"
        @change="handleInputChange"
        @blur="handleInputBlur"
        :class="[
          'text-center border border-zinc-300 dark:border-zinc-600 rounded-md bg-white dark:bg-zinc-800 text-zinc-900 dark:text-zinc-100 focus:outline-none focus:ring-2 focus:ring-zinc-500 focus:border-zinc-500 disabled:opacity-50 disabled:cursor-not-allowed',
          sizeMap[props.size].input
        ]"
      />
    </div>
  </div>
</template>
