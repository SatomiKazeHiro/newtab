<script setup>
import { ref } from 'vue';
import Pagination from './Pagination.vue';

const copyCode = async (code) => {
  try {
    await navigator.clipboard.writeText(code);
    alert('代码已复制到剪贴板');
  } catch (err) {
    console.error('复制失败:', err);
  }
};

const current1 = ref(1);
const current2 = ref(5);
const current3 = ref(3);
const current4 = ref(1);

const paginationBasicCode = `<template>
  <Pagination v-model:current="current" :total="100" :page-size="10" />
</template>

<script setup>
import { ref } from 'vue';
const current = ref(1);
<\/script>`;

const paginationSimpleCode = `<template>
  <Pagination v-model:current="current" :total="100" simple />
</template>`;

const paginationJumperCode = `<template>
  <Pagination 
    v-model:current="current" 
    :total="100" 
    show-quick-jumper 
  />
</template>`;

const paginationSizeCode = `<template>
  <Pagination v-model:current="current" :total="100" size="sm" />
</template>`;
</script>

<template>
  <section class="space-y-4">
    <h5 class="text-base font-medium text-zinc-800 dark:text-zinc-200 border-b border-zinc-200 dark:border-zinc-700 pb-2">
      Pagination 分页
    </h5>
    
    <!-- 基础用法 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">基础用法</p>
      <div class="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Pagination v-model:current="current1" :total="100" :page-size="10" />
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ paginationBasicCode }}</code></pre>
        <button 
          @click="copyCode(paginationBasicCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- 简洁模式 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">简洁模式</p>
      <div class="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Pagination v-model:current="current2" :total="100" :page-size="10" simple />
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ paginationSimpleCode }}</code></pre>
        <button 
          @click="copyCode(paginationSimpleCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- 快速跳转 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">快速跳转</p>
      <div class="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Pagination v-model:current="current3" :total="200" :page-size="10" show-quick-jumper />
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ paginationJumperCode }}</code></pre>
        <button 
          @click="copyCode(paginationJumperCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- 小尺寸 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">小尺寸</p>
      <div class="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Pagination v-model:current="current4" :total="100" :page-size="10" size="sm" />
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ paginationSizeCode }}</code></pre>
        <button 
          @click="copyCode(paginationSizeCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
  </section>
</template>
