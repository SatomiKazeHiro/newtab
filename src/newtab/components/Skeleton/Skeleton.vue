<script setup>
const props = defineProps({
  className: {
    type: String,
    default: ''
  }
});
</script>

<template>
  <div
    :class="[
      'animate-shimmer rounded bg-gradient-to-r from-zinc-200 via-zinc-300 to-zinc-200 bg-[length:200%_100%]',
      className
    ]"
  />
</template>

<style scoped>
@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}

.animate-shimmer {
  animation: shimmer 2s infinite linear;
}
</style>
