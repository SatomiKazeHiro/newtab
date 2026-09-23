<script setup>
import Poster from './Poster.vue';

const copyCode = async (code) => {
  try {
    await navigator.clipboard.writeText(code);
    alert('代码已复制到剪贴板');
  } catch (err) {
    console.error('复制失败:', err);
  }
};

const posterBasicCode = `<template>
  <Poster 
    src="https://example.com/poster.jpg" 
    alt="海报描述"
    ratio="3/4"
  />
</template>`;

const posterRatiosCode = `<template>
  <Poster src="image.jpg" ratio="3/4" />   <!-- 竖版 -->
  <Poster src="image.jpg" ratio="16/9" />  <!-- 横版 -->
  <Poster src="image.jpg" ratio="1/1" />   <!-- 方形 -->
</template>`;
</script>

<template>
  <section class="space-y-4">
    <h5 class="text-base font-medium text-zinc-800 dark:text-zinc-200 border-b border-zinc-200 dark:border-zinc-700 pb-2">
      Poster 海报
    </h5>
    
    <!-- 基础用法 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">基础用法 (3/4 竖版比例)</p>
      <div class="max-w-[200px] p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Poster 
          src="https://picsum.photos/300/400" 
          alt="示例海报"
          ratio="3/4"
        />
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ posterBasicCode }}</code></pre>
        <button 
          @click="copyCode(posterBasicCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- 不同比例 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">不同比例</p>
      <div class="flex flex-wrap gap-4 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <div class="w-32">
          <p class="text-xs text-zinc-500 mb-1">3/4 竖版</p>
          <Poster src="https://picsum.photos/300/400?random=1" ratio="3/4" />
        </div>
        <div class="w-40">
          <p class="text-xs text-zinc-500 mb-1">16/9 横版</p>
          <Poster src="https://picsum.photos/320/180?random=2" ratio="16/9" />
        </div>
        <div class="w-28">
          <p class="text-xs text-zinc-500 mb-1">1/1 方形</p>
          <Poster src="https://picsum.photos/200/200?random=3" ratio="1/1" />
        </div>
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ posterRatiosCode }}</code></pre>
        <button 
          @click="copyCode(posterRatiosCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- 错误状态 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">错误/无图状态</p>
      <div class="max-w-[150px] p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Poster src="" ratio="3/4" />
      </div>
    </div>
  </section>
</template>
