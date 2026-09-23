<script setup>
import { computed } from 'vue';

const props = defineProps({
  /** 是否启用省略 */
  enabled: {
    type: Boolean,
    default: false
  },
  /** 自定义类名 */
  className: {
    type: String,
    default: ''
  }
});

const textTitle = computed(() => {
  // 仅在纯文本时设置 title 属性，增强 A11Y
  // 注意：默认插槽的内容无法直接获取，这里只能提供一个基础实现
  return undefined;
});

const boxClasses = computed(() => {
  if (props.enabled) {
    return `block w-full truncate ${props.className}`;
  }
  return props.className;
});
</script>

<template>
  <span :class="boxClasses" :title="textTitle">
    <slot></slot>
  </span>
</template>
