<script setup>
import Skeleton from './Skeleton.vue';
import SkeletonBlock from './SkeletonBlock.vue';
import SkeletonLines from './SkeletonLines.vue';
import SkeletonCard from './SkeletonCard.vue';

const copyCode = async (code) => {
  try {
    await navigator.clipboard.writeText(code);
    alert('代码已复制到剪贴板');
  } catch (err) {
    console.error('复制失败:', err);
  }
};

const skeletonBasicCode = `<template>
  <Skeleton class="h-4 w-full" />
  <Skeleton class="h-20 w-20 rounded-full" />
</template>`;

const skeletonBlockCode = `<template>
  <SkeletonBlock width="w-full" height="h-4" />
  <SkeletonBlock width="w-1/2" height="h-8" rounded="rounded-lg" />
</template>`;

const skeletonLinesCode = `<template>
  <SkeletonLines :count="4" />
</template>`;

const skeletonCardCode = `<template>
  <SkeletonCard />
</template>`;
</script>

<template>
  <section class="space-y-4">
    <h5 class="text-base font-medium text-zinc-800 dark:text-zinc-200 border-b border-zinc-200 dark:border-zinc-700 pb-2">
      Skeleton 骨架屏
    </h5>
    
    <!-- 基础用法 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">基础用法</p>
      <div class="max-w-sm space-y-2 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Skeleton class="h-4 w-full" />
        <Skeleton class="h-4 w-3/4" />
        <Skeleton class="h-4 w-1/2" />
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ skeletonBasicCode }}</code></pre>
        <button 
          @click="copyCode(skeletonBasicCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- SkeletonBlock -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">SkeletonBlock</p>
      <div class="max-w-sm space-y-2 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <SkeletonBlock width="w-full" height="h-4" />
        <SkeletonBlock width="w-3/4" height="h-4" />
        <SkeletonBlock width="w-1/2" height="h-8" rounded="rounded-lg" />
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ skeletonBlockCode }}</code></pre>
        <button 
          @click="copyCode(skeletonBlockCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- SkeletonLines -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">SkeletonLines</p>
      <div class="max-w-sm p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <SkeletonLines :count="4" />
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ skeletonLinesCode }}</code></pre>
        <button 
          @click="copyCode(skeletonLinesCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- SkeletonCard -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">SkeletonCard</p>
      <div class="max-w-sm p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <SkeletonCard />
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ skeletonCardCode }}</code></pre>
        <button 
          @click="copyCode(skeletonCardCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
  </section>
</template>
