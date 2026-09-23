<script setup>
const props = defineProps({
  showHeader: { type: Boolean, default: true },
  showFooter: { type: Boolean, default: false },
  headerClass: { type: String, default: "" },
  footerClass: { type: String, default: "" },
  contentClass: { type: String, default: "" },
});
</script>

<template>
  <div class="flex flex-col h-full bg-white dark:bg-zinc-900">
    <!-- Header -->
    <div
      v-if="showHeader"
      :class="[
        'shrink-0 px-4 py-3 border-b border-zinc-200 dark:border-zinc-800',
        headerClass,
      ]"
    >
      <slot name="header"></slot>
    </div>

    <!-- Content -->
    <div :class="['flex-1 overflow-auto', contentClass]">
      <slot></slot>
    </div>

    <!-- Footer -->
    <div
      v-if="showFooter"
      :class="[
        'shrink-0 px-4 py-3 border-t border-zinc-200 dark:border-zinc-800',
        footerClass,
      ]"
    >
      <slot name="footer"></slot>
    </div>
  </div>
</template>
