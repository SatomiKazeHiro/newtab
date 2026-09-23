<script setup>
const props = defineProps({
  className: {
    type: String,
    default: ''
  },
  hoverable: {
    type: Boolean,
    default: false
  }
});
</script>

<template>
  <div
    :class="[
      'p-5 border-r border-b border-zinc-100 dark:border-zinc-800',
      'transition-colors duration-200 ease-out',
      hoverable ? 'hover:bg-zinc-50 dark:hover:bg-zinc-800/50 cursor-pointer' : '',
      className
    ]"
  >
    <slot></slot>
  </div>
</template>
