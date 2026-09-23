<script setup>
const props = defineProps({
  title: {
    type: [String, Object],
    default: ''
  },
  description: {
    type: [String, Object],
    default: ''
  },
  className: {
    type: String,
    default: ''
  }
});
</script>

<template>
  <div :class="['flex items-start gap-3', className]">
    <!-- 头像/图标插槽 -->
    <div v-if="$slots.avatar" class="shrink-0">
      <slot name="avatar"></slot>
    </div>
    <div class="flex-1 min-w-0">
      <div v-if="title || $slots.title" class="text-base font-semibold text-zinc-900 dark:text-white truncate">
        <slot name="title">{{ title }}</slot>
      </div>
      <div v-if="description || $slots.description" class="mt-1 text-sm text-zinc-600 dark:text-zinc-400 line-clamp-2">
        <slot name="description">{{ description }}</slot>
      </div>
    </div>
  </div>
</template>
