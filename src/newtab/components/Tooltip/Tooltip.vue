<script setup>
import { ref, computed, onUnmounted } from 'vue';

const props = defineProps({
  content: { type: [String, Object], required: true },
  position: { type: String, default: 'top', validator: (v) => ['top', 'bottom', 'left', 'right'].includes(v) },
  delay: { type: Number, default: 200 },
  className: { type: String, default: '' }
});

const isVisible = ref(false);
const coords = ref({ top: 0, left: 0 });
const triggerRef = ref(null);
const timeoutRef = ref(null);

const updatePosition = () => {
  if (!triggerRef.value) return;
  const rect = triggerRef.value.getBoundingClientRect();

  let top = 0;
  let left = 0;

  switch (props.position) {
    case 'top':
      top = rect.top - 8;
      left = rect.left + rect.width / 2;
      break;
    case 'bottom':
      top = rect.bottom + 8;
      left = rect.left + rect.width / 2;
      break;
    case 'left':
      top = rect.top + rect.height / 2;
      left = rect.left - 8;
      break;
    case 'right':
      top = rect.top + rect.height / 2;
      left = rect.right + 8;
      break;
  }

  coords.value = { top, left };
};

const handleMouseEnter = () => {
  if (timeoutRef.value) clearTimeout(timeoutRef.value);
  timeoutRef.value = setTimeout(() => {
    updatePosition();
    isVisible.value = true;
  }, props.delay);
};

const handleMouseLeave = () => {
  if (timeoutRef.value) clearTimeout(timeoutRef.value);
  isVisible.value = false;
};

onUnmounted(() => {
  if (timeoutRef.value) clearTimeout(timeoutRef.value);
});

const tooltipStyle = computed(() => {
  const transforms = {
    top: 'translate(-50%, -100%)',
    bottom: 'translate(-50%, 0)',
    left: 'translate(-100%, -50%)',
    right: 'translate(0, -50%)'
  };
  return {
    top: coords.value.top + 'px',
    left: coords.value.left + 'px',
    transform: transforms[props.position]
  };
});

const arrowClasses = computed(() => {
  const classes = {
    top: 'bottom-[-4px] left-1/2 -translate-x-1/2',
    bottom: 'top-[-4px] left-1/2 -translate-x-1/2',
    left: 'right-[-4px] top-1/2 -translate-y-1/2',
    right: 'left-[-4px] top-1/2 -translate-y-1/2'
  };
  return classes[props.position];
});
</script>

<template>
  <div
    ref="triggerRef"
    @mouseenter="handleMouseEnter"
    @mouseleave="handleMouseLeave"
    class="inline-block"
  >
    <slot></slot>
  </div>
  <Teleport to="body">
    <div
      v-if="isVisible"
      :class="[
        'fixed z-1000 pointer-events-none rounded px-2 py-1 text-xs text-white shadow-md',
        'bg-zinc-900 dark:bg-zinc-700',
        className
      ]"
      :style="tooltipStyle"
    >
      {{ content }}
      <!-- 箭头 -->
      <div :class="['absolute h-2 w-2 rotate-45 bg-zinc-900 dark:bg-zinc-700', arrowClasses]"></div>
    </div>
  </Teleport>
</template>
