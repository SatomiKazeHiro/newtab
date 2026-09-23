<script setup>
import Input from './Input.vue';

const copyCode = async (code) => {
  try {
    await navigator.clipboard.writeText(code);
    alert('代码已复制到剪贴板');
  } catch (err) {
    console.error('复制失败:', err);
  }
};

const inputBasicCode = `<template>
  <Input v-model="value" placeholder="默认尺寸" />
  <Input size="sm" placeholder="小尺寸" />
  <Input size="lg" placeholder="大尺寸" />
</template>`;

const inputVariantCode = `<template>
  <Input label="用户名" placeholder="带标签输入框" />
  <Input allow-clear placeholder="可清除输入框" />
  <Input type="password" placeholder="密码输入框" />
  <Input variant="textarea" :rows="3" placeholder="文本域" />
</template>`;
</script>

<template>
  <section class="space-y-4">
    <h5 class="text-base font-medium text-zinc-800 dark:text-zinc-200 border-b border-zinc-200 dark:border-zinc-700 pb-2">
      Input 输入框
    </h5>
    
    <!-- 基础用法 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">基础用法</p>
      <div class="max-w-sm space-y-3 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Input placeholder="默认尺寸" />
        <Input size="sm" placeholder="小尺寸" />
        <Input size="lg" placeholder="大尺寸" />
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ inputBasicCode }}</code></pre>
        <button 
          @click="copyCode(inputBasicCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- 变体用法 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">变体用法</p>
      <div class="max-w-sm space-y-3 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Input label="用户名" placeholder="带标签输入框" />
        <Input allow-clear placeholder="可清除输入框" />
        <Input type="password" placeholder="密码输入框" />
        <Input variant="textarea" :rows="3" placeholder="文本域" />
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ inputVariantCode }}</code></pre>
        <button 
          @click="copyCode(inputVariantCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
  </section>
</template>
