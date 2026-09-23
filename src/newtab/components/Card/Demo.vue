<script setup>
import { User } from '@lucide/vue';
import Card from './Card.vue';
import CardMeta from './CardMeta.vue';
import Button from '../Button/Button.vue';

const copyCode = async (code) => {
  try {
    await navigator.clipboard.writeText(code);
    alert('代码已复制到剪贴板');
  } catch (err) {
    console.error('复制失败:', err);
  }
};

const cardBasicCode = `<template>
  <Card title="卡片标题" extra="更多">
    <p>这是一段卡片内容，展示基本的卡片使用方法。</p>
  </Card>
</template>`;

const cardFooterCode = `<template>
  <Card title="带底部" footer="底部内容">
    <p>卡片主体内容...</p>
  </Card>
</template>`;

const cardHoverableCode = `<template>
  <Card hoverable title="悬浮效果" @click="handleClick">
    <p>鼠标悬停或点击会触发效果</p>
  </Card>
</template>`;

const cardMetaCode = `<template>
  <Card>
    <CardMeta title="标题" description="这是一段描述文字">
      <template #avatar>
        <div class="w-10 h-10 rounded-full bg-zinc-200"></div>
      </template>
    </CardMeta>
  </Card>
</template>`;
</script>

<template>
  <section class="space-y-4">
    <h5 class="text-base font-medium text-zinc-800 dark:text-zinc-200 border-b border-zinc-200 dark:border-zinc-700 pb-2">
      Card 卡片
    </h5>
    
    <!-- 基础卡片 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">基础用法</p>
      <div class="max-w-sm">
        <Card title="卡片标题">
          <template #extra>
            <Button variant="link" size="sm">更多</Button>
          </template>
          <p class="text-zinc-600 dark:text-zinc-400">
            这是一段卡片内容，展示基本的卡片使用方法。卡片采用现代简约风格设计。
          </p>
        </Card>
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ cardBasicCode }}</code></pre>
        <button 
          @click="copyCode(cardBasicCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- 带底部的卡片 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">带底部</p>
      <div class="max-w-sm">
        <Card title="带底部" footer="2024-01-01 发布">
          <p class="text-zinc-600 dark:text-zinc-400">
            这张卡片带有底部区域，可以用来显示时间、操作按钮等信息。
          </p>
        </Card>
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ cardFooterCode }}</code></pre>
        <button 
          @click="copyCode(cardFooterCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- 悬浮效果 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">悬浮效果 (hoverable)</p>
      <div class="max-w-sm">
        <Card hoverable title="悬浮效果">
          <p class="text-zinc-600 dark:text-zinc-400">
            鼠标悬停在此卡片上可以看到悬浮效果，包括边框变化和轻微阴影。
          </p>
        </Card>
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ cardHoverableCode }}</code></pre>
        <button 
          @click="copyCode(cardHoverableCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- Meta 信息 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">Meta 信息</p>
      <div class="max-w-sm">
        <Card>
          <CardMeta 
            title="CardMeta 标题" 
            description="这是描述文字，使用 CardMeta 组件可以快速创建带头像的信息卡片。"
          >
            <template #avatar>
              <div class="w-10 h-10 rounded-full bg-zinc-200 dark:bg-zinc-700 flex items-center justify-center">
                <User :size="20" class="text-zinc-500" />
              </div>
            </template>
          </CardMeta>
        </Card>
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ cardMetaCode }}</code></pre>
        <button 
          @click="copyCode(cardMetaCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
  </section>
</template>
