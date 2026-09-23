<script setup>
import { Plus } from '@lucide/vue';
import Button from './Button.vue';

const copyCode = async (code) => {
  try {
    await navigator.clipboard.writeText(code);
    alert('代码已复制到剪贴板');
  } catch (err) {
    console.error('复制失败:', err);
  }
};

// 代码示例
const buttonBasicCode = `<template>
  <Button variant="primary">主要按钮</Button>
  <Button variant="secondary">次要按钮</Button>
  <Button variant="outline">边框按钮</Button>
  <Button variant="ghost">幽灵按钮</Button>
  <Button variant="danger">危险按钮</Button>
</template>`;

const buttonSizeCode = `<template>
  <Button size="sm">小按钮</Button>
  <Button size="md">中按钮</Button>
  <Button size="lg">大按钮</Button>
</template>`;

const buttonStateCode = `<template>
  <Button loading>加载中</Button>
  <Button disabled>禁用状态</Button>
  <Button variant="secondary" loading loadingText="提交中...">
    带文字加载
  </Button>
</template>`;

const buttonShapeCode = `<template>
  <Button shape="default">默认形状</Button>
  <Button shape="round">圆角形状</Button>
  <Button shape="circle" size="lg">
    <template #icon>
      <Plus :size="14" />
    </template>
  </Button>
</template>`;
</script>

<template>
  <section class="space-y-4">
    <h5 class="text-base font-medium text-zinc-800 dark:text-zinc-200 border-b border-zinc-200 dark:border-zinc-700 pb-2">
      Button 按钮
    </h5>
    
    <!-- 变体展示 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">变体类型 (variant)</p>
      <div class="flex flex-wrap gap-3 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Button variant="primary">主要</Button>
        <Button variant="secondary">次要</Button>
        <Button variant="outline">边框</Button>
        <Button variant="ghost">幽灵</Button>
        <Button variant="danger">危险</Button>
        <Button variant="link">链接</Button>
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ buttonBasicCode }}</code></pre>
        <button 
          @click="copyCode(buttonBasicCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- 尺寸展示 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">尺寸 (size)</p>
      <div class="flex flex-wrap items-center gap-3 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Button size="sm">小按钮</Button>
        <Button size="md">中按钮</Button>
        <Button size="lg">大按钮</Button>
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ buttonSizeCode }}</code></pre>
        <button 
          @click="copyCode(buttonSizeCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- 状态展示 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">状态</p>
      <div class="flex flex-wrap gap-3 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Button loading>加载中</Button>
        <Button disabled>禁用</Button>
        <Button variant="secondary" loading loadingText="提交中...">提交</Button>
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ buttonStateCode }}</code></pre>
        <button 
          @click="copyCode(buttonStateCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- 形状展示 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">形状 (shape)</p>
      <div class="flex flex-wrap items-center gap-3 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Button shape="default">默认</Button>
        <Button shape="round">圆角</Button>
        <Button shape="circle" size="lg">
          <template #icon>
            <Plus :size="14" />
          </template>
        </Button>
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ buttonShapeCode }}</code></pre>
        <button 
          @click="copyCode(buttonShapeCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
  </section>
</template>
