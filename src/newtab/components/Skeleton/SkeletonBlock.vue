<script setup>
const props = defineProps({
  width: {
    type: String,
    default: 'w-full'
  },
  height: {
    type: String,
    default: 'h-4'
  },
  rounded: {
    type: String,
    default: 'rounded-md'
  }
});
</script>

<template>
  <div
    :class="[
      'animate-shimmer bg-gradient-to-r from-zinc-200 via-zinc-300 to-zinc-200 bg-[length:200%_100%]',
      width,
      height,
      rounded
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
