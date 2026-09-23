<script setup>
import OverflowableBox from './OverflowableBox.vue';

const copyCode = async (code) => {
  try {
    await navigator.clipboard.writeText(code);
    alert('代码已复制到剪贴板');
  } catch (err) {
    console.error('复制失败:', err);
  }
};

const overflowCode = `<template>
  <!-- 普通文本 -->
  <OverflowableBox>
    这是一段很长的文本内容
  </OverflowableBox>
  
  <!-- 启用省略 -->
  <OverflowableBox enabled class="max-w-[150px]">
    这是一段很长的文本内容，超出宽度会显示省略号
  </OverflowableBox>
</template>`;
</script>

<template>
  <section class="space-y-4">
    <h5 class="text-base font-medium text-zinc-800 dark:text-zinc-200 border-b border-zinc-200 dark:border-zinc-700 pb-2">
      OverflowableBox 文本省略
    </h5>
    
    <!-- 基础用法 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">基础用法</p>
      <div class="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg space-y-4">
        <div>
          <p class="text-xs text-zinc-500 mb-1">普通文本（不省略）</p>
          <OverflowableBox class="text-zinc-700 dark:text-zinc-300">
            这是一段很长的文本内容，不会显示省略号
          </OverflowableBox>
        </div>
        <div>
          <p class="text-xs text-zinc-500 mb-1">启用省略（max-width: 150px）</p>
          <OverflowableBox enabled class="max-w-[150px] text-zinc-700 dark:text-zinc-300">
            这是一段很长的文本内容，超出宽度会显示省略号
          </OverflowableBox>
        </div>
        <div>
          <p class="text-xs text-zinc-500 mb-1">启用省略（max-width: 200px）</p>
          <OverflowableBox enabled class="max-w-[200px] text-zinc-700 dark:text-zinc-300">
            Lorem ipsum dolor sit amet, consectetur adipiscing elit.
          </OverflowableBox>
        </div>
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ overflowCode }}</code></pre>
        <button 
          @click="copyCode(overflowCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
  </section>
</template>
