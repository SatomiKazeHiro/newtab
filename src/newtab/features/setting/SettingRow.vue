<script setup>
/**
 * 设置面板统一表单行：左侧固定宽度标签 + 右侧控件区
 */
defineProps({
  /** 行标签文本 */
  label: {
    type: String,
    required: true,
  },
  /** 控件区顶部对齐（用于多行内容，如列表） */
  top: {
    type: Boolean,
    default: false,
  },
});
</script>

<template>
  <div class="flex gap-4" :class="top ? 'items-start' : 'items-center'">
    <label
      class="w-20 shrink-0 text-sm text-zinc-600 select-none"
      :class="{ 'pt-1': top }"
    >
      {{ label }}
    </label>
    <div class="flex-1 min-w-0">
      <slot />
    </div>
  </div>
</template>
