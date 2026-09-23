<script setup>
import { ref } from 'vue';
import Switch from './Switch.vue';

const copyCode = async (code) => {
  try {
    await navigator.clipboard.writeText(code);
    alert('代码已复制到剪贴板');
  } catch (err) {
    console.error('复制失败:', err);
  }
};

const checked1 = ref(true);
const checked2 = ref(false);
const checked3 = ref(true);

const switchBasicCode = `<template>
  <Switch v-model:checked="checked" />
  <Switch v-model:checked="checked" disabled />
</template>`;

const switchTextCode = `<template>
  <Switch v-model:checked="checked">
    <template #checkedChildren>开</template>
    <template #unCheckedChildren>关</template>
  </Switch>
</template>`;

const switchColorCode = `<template>
  <Switch v-model:checked="checked" color="primary" />
  <Switch v-model:checked="checked" color="success" />
  <Switch v-model:checked="checked" color="warning" />
  <Switch v-model:checked="checked" color="danger" />
</template>`;
</script>

<template>
  <section class="space-y-4">
    <h5 class="text-base font-medium text-zinc-800 dark:text-zinc-200 border-b border-zinc-200 dark:border-zinc-700 pb-2">
      Switch 开关
    </h5>
    
    <!-- 基础用法 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">基础用法</p>
      <div class="flex flex-wrap gap-4 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Switch v-model:checked="checked1" />
        <Switch v-model:checked="checked2" />
        <Switch :checked="true" disabled />
        <Switch :checked="false" disabled />
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ switchBasicCode }}</code></pre>
        <button 
          @click="copyCode(switchBasicCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- 带文字 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">带文字</p>
      <div class="flex flex-wrap gap-4 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Switch v-model:checked="checked3">
          <template #checkedChildren>开</template>
          <template #unCheckedChildren>关</template>
        </Switch>
        <Switch v-model:checked="checked3" size="lg">
          <template #checkedChildren>ON</template>
          <template #unCheckedChildren>OFF</template>
        </Switch>
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ switchTextCode }}</code></pre>
        <button 
          @click="copyCode(switchTextCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- 不同颜色 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">不同颜色</p>
      <div class="flex flex-wrap gap-4 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Switch :checked="true" color="default" />
        <Switch :checked="true" color="primary" />
        <Switch :checked="true" color="success" />
        <Switch :checked="true" color="warning" />
        <Switch :checked="true" color="danger" />
        <Switch :checked="true" color="purple" />
        <Switch :checked="true" color="blue" />
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ switchColorCode }}</code></pre>
        <button 
          @click="copyCode(switchColorCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- 不同尺寸 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">不同尺寸</p>
      <div class="flex flex-wrap items-center gap-4 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Switch :checked="true" size="sm" />
        <Switch :checked="true" size="md" />
        <Switch :checked="true" size="lg" />
      </div>
    </div>
  </section>
</template>
