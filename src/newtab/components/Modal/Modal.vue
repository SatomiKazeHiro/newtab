<script setup>
import { Loader, X, Info, CheckCircle, AlertTriangle, AlertCircle, XCircle } from '@lucide/vue';
import { ref, watch, computed, onMounted, onUnmounted, markRaw } from 'vue';

const props = defineProps({
  /** 是否可见 */
  open: Boolean,
  /** 标题 */
  title: {
    type: [String, Object],
    default: ''
  },
  /** 自定义底部 */
  footer: {
    type: [String, Object, null],
    default: undefined
  },
  /** 确认按钮文字 */
  okText: {
    type: String,
    default: '确认'
  },
  /** 取消按钮文字 */
  cancelText: {
    type: String,
    default: '取消'
  },
  /** 是否显示取消按钮 */
  showCancel: {
    type: Boolean,
    default: true
  },
  /** 是否显示确认按钮 */
  showOk: {
    type: Boolean,
    default: true
  },
  /** 弹窗类型 */
  type: {
    type: String,
    default: 'info',
    validator: (val) => ['info', 'success', 'warning', 'error', 'confirm'].includes(val)
  },
  /** 弹窗宽度 */
  width: {
    type: [String, Number],
    default: 'md'
  },
  /** 是否显示关闭图标 */
  closable: {
    type: Boolean,
    default: true
  },
  /** 是否允许点击蒙层关闭 */
  maskClosable: {
    type: Boolean,
    default: true
  },
  /** 是否显示蒙层 */
  mask: {
    type: Boolean,
    default: true
  },
  /** 确认按钮加载状态 */
  confirmLoading: {
    type: Boolean,
    default: false
  },
  /** 确认按钮是否禁用 */
  okButtonDisabled: {
    type: Boolean,
    default: false
  },
  /** 自定义类名 */
  className: {
    type: String,
    default: ''
  },
  /** 自定义内容类名 */
  contentClassName: {
    type: String,
    default: ''
  },
  /** 垂直居中 */
  centered: {
    type: Boolean,
    default: true
  },
  /** 层级 */
  zIndex: {
    type: Number,
    default: 50
  },
  /** 是否销毁关闭时 */
  destroyOnClose: {
    type: Boolean,
    default: false
  }
});

const emit = defineEmits(['update:open', 'ok', 'cancel', 'afterClose']);

const visible = ref(false);
const internalLoading = ref(false);
const animationClass = ref('opacity-0 scale-95');
const hasDestroyed = ref(false);

// 宽度映射
const widthMap = {
  sm: 'max-w-sm',
  md: 'max-w-md',
  lg: 'max-w-lg',
  xl: 'max-w-xl'
};

// 类型配置
const typeConfig = {
  info: {
    icon: markRaw(Info),
    color: 'text-blue-500 dark:text-blue-400',
    btnClass: 'bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200'
  },
  success: {
    icon: markRaw(CheckCircle),
    color: 'text-green-600 dark:text-green-400',
    btnClass: 'bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200'
  },
  warning: {
    icon: markRaw(AlertTriangle),
    color: 'text-amber-600 dark:text-amber-400',
    btnClass: 'bg-amber-600 text-white hover:bg-amber-700 dark:bg-amber-500 dark:hover:bg-amber-600'
  },
  error: {
    icon: markRaw(AlertCircle),
    color: 'text-red-600 dark:text-red-400',
    btnClass: 'bg-red-600 text-white hover:bg-red-700 dark:bg-red-500 dark:hover:bg-red-600'
  },
  confirm: {
    icon: markRaw(AlertCircle),
    color: 'text-zinc-500 dark:text-zinc-400',
    btnClass: 'bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200'
  }
};

// 监听 open 变化
watch(() => props.open, (newVal) => {
  if (newVal) {
    visible.value = true;
    hasDestroyed.value = false;
    requestAnimationFrame(() => {
      animationClass.value = 'opacity-100 scale-100';
    });
  } else {
    animationClass.value = 'opacity-0 scale-95';
    setTimeout(() => {
      visible.value = false;
      emit('afterClose');
      if (props.destroyOnClose) {
        hasDestroyed.value = true;
      }
    }, 200);
  }
}, { immediate: true });

// ESC 关闭
const handleKeyDown = (e) => {
  if (e.key === 'Escape' && props.open && props.maskClosable && !isLoading.value) {
    handleCancel();
  }
};

// 锁定 body 滚动
let originalOverflow = '';

watch(() => visible.value, (val) => {
  if (val) {
    originalOverflow = window.getComputedStyle(document.body).overflow;
    document.body.style.overflow = 'hidden';
    document.addEventListener('keydown', handleKeyDown);
  } else {
    document.body.style.overflow = originalOverflow;
    document.removeEventListener('keydown', handleKeyDown);
  }
});

onUnmounted(() => {
  document.body.style.overflow = originalOverflow;
  document.removeEventListener('keydown', handleKeyDown);
});

const isLoading = computed(() => internalLoading.value || props.confirmLoading);
const config = computed(() => typeConfig[props.type] || typeConfig.info);

const widthClass = computed(() => {
  return typeof props.width === 'number' ? '' : (widthMap[props.width] || widthMap.md);
});

const widthStyle = computed(() => {
  return typeof props.width === 'number' ? { maxWidth: `${props.width}px` } : {};
});

const handleOk = async () => {
  try {
    internalLoading.value = true;
    emit('ok');
  } finally {
    internalLoading.value = false;
  }
};

const handleCancel = () => {
  if (isLoading.value) return;
  emit('update:open', false);
  emit('cancel');
};

const handleMaskClick = () => {
  if (props.maskClosable && !isLoading.value) {
    handleCancel();
  }
};

const modalClasses = computed(() => [
  'fixed inset-0 flex justify-center',
  props.centered ? 'items-center' : 'items-start pt-[10vh]',
  visible.value ? 'opacity-100' : 'opacity-0'
].join(' '));

const contentClasses = computed(() => [
  'relative mx-4 w-full transform rounded-lg border border-zinc-200 bg-white p-6 shadow-lg transition-all duration-200',
  'dark:border-zinc-800 dark:bg-zinc-900',
  widthClass.value,
  animationClass.value,
  props.className
].join(' '));
</script>

<template>
  <Teleport to="body">
    <div v-if="visible && !hasDestroyed" :class="modalClasses" :style="{ zIndex }">
      <!-- 蒙层 -->
      <div
        v-if="mask"
        class="absolute inset-0 bg-zinc-950/40 backdrop-blur-sm transition-all"
        @click="handleMaskClick"
      />

      <!-- 弹窗主体 -->
      <div
        :class="contentClasses"
        :style="widthStyle"
        @click.stop
      >
        <!-- 标题区 -->
        <div v-if="title || $slots.title" class="mb-5 flex items-center justify-between gap-3">
          <div class="flex items-center gap-3">
            <component v-if="type !== 'confirm'" :is="config.icon" :size="20" :class="config.color" />
            <h3 class="text-base font-medium tracking-wide text-zinc-900 dark:text-white">
              <slot name="title">{{ title }}</slot>
            </h3>
          </div>
          <!-- 关闭按钮 -->
          <button
            v-if="closable"
            @click="handleCancel"
            :disabled="isLoading"
            class="shrink-0 rounded-full p-1.5 text-zinc-400 transition-all hover:bg-zinc-100 hover:text-zinc-600 disabled:cursor-not-allowed disabled:opacity-50 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-300"
            aria-label="关闭"
          >
            <X :size="20" class="text-xl" />
          </button>
        </div>

        <!-- 无标题时的关闭按钮 -->
        <button
          v-else-if="closable"
          @click="handleCancel"
          :disabled="isLoading"
          class="absolute top-4 right-4 rounded-full p-1.5 text-zinc-400 transition-all hover:bg-zinc-100 hover:text-zinc-600 disabled:cursor-not-allowed disabled:opacity-50 dark:text-zinc-500 dark:hover:bg-zinc-800 dark:hover:text-zinc-300"
          aria-label="关闭"
        >
          <X :size="20" class="text-xl" />
        </button>

        <!-- 内容区 -->
        <div :class="['text-sm leading-relaxed text-zinc-600 dark:text-zinc-300', contentClassName]">
          <slot></slot>
        </div>

        <!-- 底部按钮区 -->
        <div v-if="footer !== null" class="mt-6">
          <slot name="footer">
            <div class="flex justify-end gap-3">
              <button
                v-if="showCancel"
                @click="handleCancel"
                :disabled="isLoading"
                class="rounded-md border border-zinc-200 bg-white px-4 py-2 text-[13px] font-medium text-zinc-700 transition-colors hover:bg-zinc-50 hover:border-zinc-300 disabled:cursor-not-allowed disabled:opacity-50 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800"
              >
                {{ cancelText }}
              </button>
              <button
                v-if="showOk"
                @click="handleOk"
                :disabled="isLoading || okButtonDisabled"
                :class="['flex items-center justify-center gap-2 rounded-md px-4 py-2 text-[13px] font-medium text-white transition-colors disabled:cursor-not-allowed disabled:opacity-50', config.btnClass]"
              >
                <Loader :size="16" v-if="isLoading" class="animate-spin" />
                {{ okText }}
              </button>
            </div>
          </slot>
        </div>
      </div>
    </div>
  </Teleport>
</template>
