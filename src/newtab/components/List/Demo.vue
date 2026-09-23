<script setup>
import { Bell, Settings, User } from '@lucide/vue';
import { ref } from 'vue';
import List from './List.vue';
import ListItem from './ListItem.vue';
import Button from '../Button/Button.vue';

const copyCode = async (code) => {
  try {
    await navigator.clipboard.writeText(code);
    alert('代码已复制到剪贴板');
  } catch (err) {
    console.error('复制失败:', err);
  }
};

const dataSource = [
  { title: '列表项 1', description: '这是描述文字' },
  { title: '列表项 2', description: '这是描述文字' },
  { title: '列表项 3', description: '这是描述文字' }
];

const listBasicCode = `<template>
  <List>
    <ListItem title="标题1" description="描述1" />
    <ListItem title="标题2" description="描述2" />
    <ListItem title="标题3" description="描述3" />
  </List>
</template>`;

const listDataSourceCode = `<template>
  <List :data-source="dataSource" header="列表标题" />
</template>

<script setup>
const dataSource = [
  { title: '列表项 1', description: '这是描述文字' },
  { title: '列表项 2', description: '这是描述文字' },
  { title: '列表项 3', description: '这是描述文字' }
];
<\/script>`;

const listAdvancedCode = `<template>
  <List bordered rounded>
    <ListItem arrow>
      <template #prefix>
        <User :size="20" class="text-xl text-zinc-400" />
      </template>
      <template #title>用户设置</template>
      <template #description>管理您的账户信息</template>
    </ListItem>
    <ListItem arrow>
      <template #prefix>
        <Bell :size="20" class="text-xl text-zinc-400" />
      </template>
      <template #title>通知</template>
      <template #description>消息推送设置</template>
    </ListItem>
  </List>
</template>`;
</script>

<template>
  <section class="space-y-4">
    <h5 class="text-base font-medium text-zinc-800 dark:text-zinc-200 border-b border-zinc-200 dark:border-zinc-700 pb-2">
      List 列表
    </h5>
    
    <!-- 基础用法 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">基础用法</p>
      <div class="max-w-sm">
        <List>
          <ListItem title="标题1" description="描述1" />
          <ListItem title="标题2" description="描述2" />
          <ListItem title="标题3" description="描述3" />
        </List>
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ listBasicCode }}</code></pre>
        <button 
          @click="copyCode(listBasicCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- DataSource -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">使用 dataSource</p>
      <div class="max-w-sm">
        <List :data-source="dataSource" header="列表标题" bordered />
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ listDataSourceCode }}</code></pre>
        <button 
          @click="copyCode(listDataSourceCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- 高级用法 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">带图标和箭头</p>
      <div class="max-w-sm">
        <List bordered rounded>
          <ListItem arrow>
            <template #prefix>
              <User :size="20" class="text-xl text-zinc-400" />
            </template>
            <template #title>用户设置</template>
            <template #description>管理您的账户信息</template>
          </ListItem>
          <ListItem arrow>
            <template #prefix>
              <Bell :size="20" class="text-xl text-zinc-400" />
            </template>
            <template #title>通知</template>
            <template #description>消息推送设置</template>
          </ListItem>
          <ListItem arrow>
            <template #prefix>
              <Settings :size="24" class="text-xl text-zinc-400" />
            </template>
            <template #title>系统</template>
            <template #description>系统相关设置</template>
          </ListItem>
        </List>
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ listAdvancedCode }}</code></pre>
        <button 
          @click="copyCode(listAdvancedCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
  </section>
</template>
