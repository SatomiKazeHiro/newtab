<script setup>
import { ref } from 'vue';
import Tabs from './Tabs.vue';

const copyCode = async (code) => {
  try {
    await navigator.clipboard.writeText(code);
    alert('代码已复制到剪贴板');
  } catch (err) {
    console.error('复制失败:', err);
  }
};

const activeKey1 = ref('1');
const activeKey2 = ref('1');
const activeKey3 = ref('1');

const items = [
  { key: '1', label: '标签页 1', children: '内容 1' },
  { key: '2', label: '标签页 2', children: '内容 2' },
  { key: '3', label: '标签页 3', children: '内容 3' }
];

const tabsBasicCode = `<template>
  <Tabs v-model:activeKey="activeKey" :items="items" />
</template>

<script setup>
import { ref } from 'vue';
const activeKey = ref('1');
const items = [
  { key: '1', label: '标签页 1', children: '内容 1' },
  { key: '2', label: '标签页 2', children: '内容 2' }
];
<\/script>`;

const tabsTypeCode = `<template>
  <Tabs v-model:activeKey="activeKey" :items="items" type="card" />
  <Tabs v-model:activeKey="activeKey" :items="items" type="pills" />
</template>`;

const tabsIconCode = `<template>
  <Tabs v-model:activeKey="activeKey" :items="itemsWithIcon" />
</template>

<script setup>
const itemsWithIcon = [
  { key: '1', label: '首页', icon: 'Home' },
  { key: '2', label: '设置', icon: 'Settings' }
];
<\/script>`;
</script>

<template>
  <section class="space-y-4">
    <h5 class="text-base font-medium text-zinc-800 dark:text-zinc-200 border-b border-zinc-200 dark:border-zinc-700 pb-2">
      Tabs 标签页
    </h5>
    
    <!-- 基础用法 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">基础用法 (line)</p>
      <div class="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Tabs v-model:activeKey="activeKey1" :items="items" />
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ tabsBasicCode }}</code></pre>
        <button 
          @click="copyCode(tabsBasicCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- 不同类型 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">不同类型</p>
      <div class="space-y-4 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Tabs v-model:activeKey="activeKey2" :items="items" type="card" />
        <Tabs v-model:activeKey="activeKey2" :items="items" type="pills" />
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ tabsTypeCode }}</code></pre>
        <button 
          @click="copyCode(tabsTypeCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- 带图标 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">带图标</p>
      <div class="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Tabs 
          v-model:activeKey="activeKey3" 
          :items="[
            { key: '1', label: '首页', icon: 'Home', children: '首页内容' },
            { key: '2', label: '设置', icon: 'Settings', children: '设置内容' },
            { key: '3', label: '用户', icon: 'User', children: '用户内容' }
          ]" 
        />
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ tabsIconCode }}</code></pre>
        <button 
          @click="copyCode(tabsIconCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
  </section>
</template>
