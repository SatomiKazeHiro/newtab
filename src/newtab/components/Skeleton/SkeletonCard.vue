<script setup>
import Skeleton from './Skeleton.vue';

const props = defineProps({
  className: {
    type: String,
    default: ''
  }
});
</script>

<template>
  <div :class="['space-y-3 rounded-xl border border-zinc-300 dark:border-zinc-700 p-4', className]">
    <Skeleton class="h-4 w-1/2" />
    <Skeleton class="h-40 w-full rounded-lg" />
    <div class="space-y-2">
      <Skeleton class="h-4 w-full" />
    </div>
  </div>
</template>
