<script setup>
import { ref, watch, onMounted, onUnmounted, computed, useSlots } from 'vue';
import { X } from '@lucide/vue';

const slots = useSlots();

const props = defineProps({
  /** 是否可见 */
  open: Boolean,
  /** 标题 */
  title: {
    type: [String, Object],
    default: ''
  },
  /** 抽屉位置 */
  placement: {
    type: String,
    default: 'right',
    validator: (val) => ['left', 'right', 'top', 'bottom'].includes(val)
  },
  /** 抽屉宽度（左右位置） */
  width: {
    type: [Number, String],
    default: 400
  },
  /** 抽屉高度（上下位置） */
  height: {
    type: [Number, String],
    default: 400
  },
  /** 是否显示遮罩 */
  mask: {
    type: Boolean,
    default: true
  },
  /** 点击遮罩是否关闭 */
  maskClosable: {
    type: Boolean,
    default: true
  },
  /** 是否显示关闭按钮 */
  closable: {
    type: Boolean,
    default: true
  },
  /** 自定义类名 */
  className: {
    type: String,
    default: ''
  },
  /** 自定义头部额外内容 */
  extra: {
    type: [String, Object],
    default: null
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

const emit = defineEmits(['update:open', 'close', 'afterClose']);

const visible = ref(false);
const animationClass = ref('');
const hasDestroyed = ref(false);

// 计算尺寸样式
const sizeStyle = computed(() => {
  if (props.placement === 'left' || props.placement === 'right') {
    return { width: typeof props.width === 'number' ? `${props.width}px` : props.width };
  }
  return { height: typeof props.height === 'number' ? `${props.height}px` : props.height };
});

// 计算动画类
const getAnimationClass = (isOpen) => {
  const translateClasses = {
    left: isOpen ? 'translate-x-0' : '-translate-x-full',
    right: isOpen ? 'translate-x-0' : 'translate-x-full',
    top: isOpen ? 'translate-y-0' : '-translate-y-full',
    bottom: isOpen ? 'translate-y-0' : 'translate-y-full',
  };
  return translateClasses[props.placement];
};

// 监听 open 变化
watch(() => props.open, (newVal) => {
  if (newVal) {
    hasDestroyed.value = false;
    visible.value = true;
    // 下一帧执行动画
    requestAnimationFrame(() => {
      animationClass.value = getAnimationClass(true);
    });
  } else {
    animationClass.value = getAnimationClass(false);
    setTimeout(() => {
      visible.value = false;
      emit('afterClose');
      if (props.destroyOnClose) {
        hasDestroyed.value = true;
      }
    }, 300);
  }
}, { immediate: true });

// ESC 关闭
const handleKeyDown = (e) => {
  if (e.key === 'Escape' && props.open && props.maskClosable) {
    handleClose();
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

const handleClose = () => {
  emit('update:open', false);
  emit('close');
};

const handleMaskClick = () => {
  if (props.maskClosable) {
    handleClose();
  }
};

const placementClasses = {
  left: 'left-0 top-0 h-full',
  right: 'right-0 top-0 h-full',
  top: 'top-0 left-0 w-full',
  bottom: 'bottom-0 left-0 w-full',
};

const drawerClasses = computed(() => [
  'absolute bg-white dark:bg-zinc-800 shadow-xl',
  'transition-transform duration-300 ease-out',
  placementClasses[props.placement],
  animationClass.value,
  props.className
].join(' '));

const hasHeader = computed(() => props.title || props.closable || props.extra || slots.title || slots.extra);
const hasFooter = computed(() => slots.footer);

const contentMaxHeight = computed(() => {
  const headerHeight = hasHeader.value ? '73px' : '0px';
  const footerHeight = hasFooter.value ? '73px' : '0px';
  return `calc(100% - ${headerHeight} - ${footerHeight})`;
});
</script>

<template>
  <Teleport to="body">
    <div v-if="visible && !hasDestroyed" class="fixed inset-0" :style="{ zIndex }">
      <!-- 遮罩 -->
      <div
        v-if="mask"
        :class="[
          'absolute inset-0 bg-black/20 backdrop-blur-sm',
          'transition-opacity duration-300',
          open ? 'opacity-100' : 'opacity-0'
        ]"
        @click="handleMaskClick"
      />

      <!-- 抽屉主体 -->
      <div
        :class="drawerClasses"
        :style="sizeStyle"
        @click.stop
      >
        <!-- 头部 -->
        <div v-if="hasHeader" class="flex items-center justify-between gap-4 px-6 py-4">
          <div class="flex-1 min-w-0">
            <slot name="title">
              <h3 v-if="title" class="text-lg font-semibold text-zinc-900 dark:text-white truncate">
                {{ title }}
              </h3>
            </slot>
          </div>
          <div class="flex items-center gap-3 shrink-0">
            <slot name="extra">{{ extra }}</slot>
            <button
              v-if="closable"
              @click="handleClose"
              class="p-2 rounded-full text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 dark:text-zinc-500 dark:hover:text-zinc-300 dark:hover:bg-zinc-700 transition-colors duration-200"
              aria-label="关闭"
            >
              <X :size="20" />
            </button>
          </div>
        </div>

        <!-- 内容区 -->
        <div
          class="overflow-auto"
          :style="{ maxHeight: contentMaxHeight }"
        >
          <div class="px-6 pb-6">
            <slot></slot>
          </div>
        </div>

        <!-- 底部 -->
        <div
          v-if="hasFooter"
          class="absolute bottom-0 left-0 right-0 px-6 py-4 border-t border-zinc-100 dark:border-zinc-700 bg-white dark:bg-zinc-800"
        >
          <slot name="footer"></slot>
        </div>
      </div>
    </div>
  </Teleport>
</template>
