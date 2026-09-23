<script setup>
import { ref } from 'vue';
import Select from './Select.vue';

const copyCode = async (code) => {
  try {
    await navigator.clipboard.writeText(code);
    alert('代码已复制到剪贴板');
  } catch (err) {
    console.error('复制失败:', err);
  }
};

const value1 = ref('');
const value2 = ref('option2');
const value3 = ref('');

const options = [
  { label: '选项一', value: 'option1' },
  { label: '选项二', value: 'option2' },
  { label: '选项三', value: 'option3' },
  { label: '选项四', value: 'option4' },
  { label: '禁用选项', value: 'disabled', disabled: true }
];

const selectBasicCode = `<template>
  <Select 
    v-model="value" 
    :options="options" 
    placeholder="请选择"
  />
</template>

<script setup>
import { ref } from 'vue';
const value = ref('');
const options = [
  { label: '选项一', value: 'option1' },
  { label: '选项二', value: 'option2' },
  { label: '选项三', value: 'option3' },
];
<\/script>`;

const selectLabelCode = `<template>
  <Select 
    v-model="value" 
    :options="options" 
    label="选择类别"
  />
</template>`;

const selectClearCode = `<template>
  <Select 
    v-model="value" 
    :options="options" 
    allow-clear
  />
</template>`;
</script>

<template>
  <section class="space-y-4">
    <h5 class="text-base font-medium text-zinc-800 dark:text-zinc-200 border-b border-zinc-200 dark:border-zinc-700 pb-2">
      Select 选择器
    </h5>
    
    <!-- 基础用法 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">基础用法</p>
      <div class="max-w-xs p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Select v-model="value1" :options="options" placeholder="请选择" />
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ selectBasicCode }}</code></pre>
        <button 
          @click="copyCode(selectBasicCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- 带标签 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">带标签</p>
      <div class="max-w-xs p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Select v-model="value2" :options="options" label="选择类别" />
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ selectLabelCode }}</code></pre>
        <button 
          @click="copyCode(selectLabelCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- 可清除 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">可清除</p>
      <div class="max-w-xs p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Select v-model="value3" :options="options" allow-clear />
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ selectClearCode }}</code></pre>
        <button 
          @click="copyCode(selectClearCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- 不同尺寸 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">不同尺寸</p>
      <div class="max-w-xs space-y-3 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Select v-model="value1" :options="options" size="sm" placeholder="小尺寸" />
        <Select v-model="value1" :options="options" size="md" placeholder="中尺寸" />
        <Select v-model="value1" :options="options" size="lg" placeholder="大尺寸" />
      </div>
    </div>
  </section>
</template>
