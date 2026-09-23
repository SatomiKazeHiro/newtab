<script setup>
import { Menu } from '@lucide/vue';
import { ref } from 'vue';
import Layout from './Layout.vue';

const copyCode = async (code) => {
  try {
    await navigator.clipboard.writeText(code);
    alert('代码已复制到剪贴板');
  } catch (err) {
    console.error('复制失败:', err);
  }
};

const layoutBasicCode = `<template>
  <Layout>
    <template #header>
      <div class="text-lg font-medium text-zinc-900 dark:text-zinc-100">页面标题</div>
    </template>
    <div class="p-4 text-zinc-700 dark:text-zinc-300">
      这里是内容区域
    </div>
  </Layout>
</template>

<script setup>
import Layout from './Layout.vue';
<\/script>`;

const layoutCompleteCode = `<template>
  <Layout show-header show-footer>
    <template #header>
      <div class="flex items-center justify-between">
        <span class="font-medium text-zinc-900 dark:text-zinc-100">Header</span>
      </div>
    </template>
    
    <div class="p-4">内容区域</div>
    
    <template #footer>
      <div class="text-sm text-zinc-500 dark:text-zinc-400 text-center">
        Footer
      </div>
    </template>
  </Layout>
</template>`;
</script>

<template>
  <section class="space-y-4">
    <h5 class="text-base font-medium text-zinc-800 dark:text-zinc-200 border-b border-zinc-200 dark:border-zinc-700 pb-2">
      Layout 布局
    </h5>
    
    <!-- 基础用法 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">基础用法（仅 Header）</p>
      <div class="h-48 border border-zinc-200 dark:border-zinc-700 rounded-lg overflow-hidden">
        <Layout>
          <template #header>
            <div class="flex items-center justify-between">
              <span class="font-medium text-zinc-900 dark:text-zinc-100">页面标题</span>
              <button class="text-sm text-zinc-500 hover:text-zinc-700 dark:text-zinc-400 dark:hover:text-zinc-200">
                操作
              </button>
            </div>
          </template>
          <div class="p-4 space-y-2">
            <p class="text-zinc-700 dark:text-zinc-300">这是内容区域，可以放置各种组件和数据。</p>
            <p class="text-zinc-500 dark:text-zinc-400 text-sm">Layout 组件会自动处理头部和内容的布局，内容区域支持滚动。</p>
          </div>
        </Layout>
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ layoutBasicCode }}</code></pre>
        <button 
          @click="copyCode(layoutBasicCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- 完整布局 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">完整布局（Header + Footer）</p>
      <div class="h-48 border border-zinc-200 dark:border-zinc-700 rounded-lg overflow-hidden">
        <Layout show-header show-footer>
          <template #header>
            <div class="flex items-center gap-2">
              <Menu :size="16" class="text-zinc-500" />
              <span class="font-medium text-zinc-900 dark:text-zinc-100">应用名称</span>
            </div>
          </template>
          <div class="p-4">
            <div class="grid grid-cols-2 gap-3">
              <div class="h-16 bg-zinc-50 dark:bg-zinc-800 rounded border border-zinc-200 dark:border-zinc-700"></div>
              <div class="h-16 bg-zinc-50 dark:bg-zinc-800 rounded border border-zinc-200 dark:border-zinc-700"></div>
              <div class="h-16 bg-zinc-50 dark:bg-zinc-800 rounded border border-zinc-200 dark:border-zinc-700"></div>
              <div class="h-16 bg-zinc-50 dark:bg-zinc-800 rounded border border-zinc-200 dark:border-zinc-700"></div>
            </div>
          </div>
          <template #footer>
            <div class="flex items-center justify-between text-xs text-zinc-500 dark:text-zinc-400">
              <span>© 2024</span>
              <span>v1.0.0</span>
            </div>
          </template>
        </Layout>
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ layoutCompleteCode }}</code></pre>
        <button 
          @click="copyCode(layoutCompleteCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
  </section>
</template>
