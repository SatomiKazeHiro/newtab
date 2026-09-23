<script setup>
import Tooltip from './Tooltip.vue';
import Button from '../Button/Button.vue';

const copyCode = async (code) => {
  try {
    await navigator.clipboard.writeText(code);
    alert('代码已复制到剪贴板');
  } catch (err) {
    console.error('复制失败:', err);
  }
};

const tooltipBasicCode = `<template>
  <Tooltip content="提示文字">
    <Button>悬停查看提示</Button>
  </Tooltip>
</template>`;

const tooltipPositionCode = `<template>
  <Tooltip content="上方提示" position="top">
    <Button>上</Button>
  </Tooltip>
  <Tooltip content="下方提示" position="bottom">
    <Button>下</Button>
  </Tooltip>
  <Tooltip content="左侧提示" position="left">
    <Button>左</Button>
  </Tooltip>
  <Tooltip content="右侧提示" position="right">
    <Button>右</Button>
  </Tooltip>
</template>`;
</script>

<template>
  <section class="space-y-4">
    <h5 class="text-base font-medium text-zinc-800 dark:text-zinc-200 border-b border-zinc-200 dark:border-zinc-700 pb-2">
      Tooltip 文字提示
    </h5>
    
    <!-- 基础用法 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">基础用法</p>
      <div class="flex flex-wrap gap-4 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Tooltip content="这是一个提示">
          <Button>悬停查看提示</Button>
        </Tooltip>
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ tooltipBasicCode }}</code></pre>
        <button 
          @click="copyCode(tooltipBasicCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- 不同位置 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">不同位置</p>
      <div class="flex flex-wrap gap-4 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Tooltip content="上方提示" position="top">
          <Button size="sm">上</Button>
        </Tooltip>
        <Tooltip content="下方提示" position="bottom">
          <Button size="sm">下</Button>
        </Tooltip>
        <Tooltip content="左侧提示" position="left">
          <Button size="sm">左</Button>
        </Tooltip>
        <Tooltip content="右侧提示" position="right">
          <Button size="sm">右</Button>
        </Tooltip>
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ tooltipPositionCode }}</code></pre>
        <button 
          @click="copyCode(tooltipPositionCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- 长文本 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">长文本提示</p>
      <div class="flex flex-wrap gap-4 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Tooltip content="这是一段比较长的提示文字，用来说明更多内容">
          <Button variant="outline">长文本提示</Button>
        </Tooltip>
      </div>
    </div>
  </section>
</template>
