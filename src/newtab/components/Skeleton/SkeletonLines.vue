<script setup>
import SkeletonBlock from './SkeletonBlock.vue';

const props = defineProps({
  count: {
    type: Number,
    default: 4
  },
  className: {
    type: String,
    default: ''
  }
});
</script>

<template>
  <div :class="['space-y-2', className]">
    <SkeletonBlock
      v-for="i in count"
      :key="i"
      :width="i === 1 ? 'w-1/2' : (i === count ? 'w-3/4' : 'w-full')"
    />
  </div>
</template>
