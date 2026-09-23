<script setup>
import { ref } from 'vue';
import Radio from './Radio.vue';
import RadioGroup from './RadioGroup.vue';

const copyCode = async (code) => {
  try {
    await navigator.clipboard.writeText(code);
    alert('代码已复制到剪贴板');
  } catch (err) {
    console.error('复制失败:', err);
  }
};

const singleRadio = ref(true);
const radioValue = ref('apple');
const buttonValue = ref('day');

const radioOptions = [
  { label: '苹果', value: 'apple' },
  { label: '香蕉', value: 'banana' },
  { label: '橙子', value: 'orange' },
];

const radioBasicCode = `<template>
  <Radio v-model:checked="checked">选项</Radio>
  <Radio disabled>禁用</Radio>
</template>`;

const radioGroupCode = `<template>
  <RadioGroup 
    v-model:value="value" 
    :options="options"
    direction="horizontal"
  />
</template>

<script setup>
import { ref } from 'vue';
const value = ref('apple');
const options = [
  { label: '苹果', value: 'apple' },
  { label: '香蕉', value: 'banana' },
  { label: '橙子', value: 'orange' },
];
<\/script>`;

const radioButtonCode = `<template>
  <RadioGroup 
    v-model:value="value" 
    :options="options"
    option-type="button"
    size="md"
  />
</template>`;
</script>

<template>
  <section class="space-y-4">
    <h5 class="text-base font-medium text-zinc-800 dark:text-zinc-200 border-b border-zinc-200 dark:border-zinc-700 pb-2">
      Radio 单选框
    </h5>
    
    <!-- 基础用法 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">基础用法</p>
      <div class="flex flex-wrap gap-4 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Radio v-model:checked="singleRadio">选中状态</Radio>
        <Radio :checked="false">未选中</Radio>
        <Radio disabled>禁用</Radio>
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ radioBasicCode }}</code></pre>
        <button 
          @click="copyCode(radioBasicCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- 不同尺寸 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">不同尺寸</p>
      <div class="flex flex-wrap gap-4 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Radio v-model:checked="singleRadio" size="sm">小尺寸</Radio>
        <Radio v-model:checked="singleRadio" size="md">中尺寸</Radio>
        <Radio v-model:checked="singleRadio" size="lg">大尺寸</Radio>
      </div>
    </div>
    
    <!-- 单选组 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">单选组 (RadioGroup)</p>
      <div class="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <p class="text-sm text-zinc-500 mb-2">选中值: {{ radioValue }}</p>
        <RadioGroup 
          v-model:value="radioValue" 
          :options="radioOptions"
          direction="horizontal"
        />
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ radioGroupCode }}</code></pre>
        <button 
          @click="copyCode(radioGroupCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- 按钮样式 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">按钮样式</p>
      <div class="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <p class="text-sm text-zinc-500 mb-2">选中值: {{ buttonValue }}</p>
        <RadioGroup 
          v-model:value="buttonValue" 
          :options="[
            { label: '日', value: 'day' },
            { label: '周', value: 'week' },
            { label: '月', value: 'month' },
            { label: '年', value: 'year' }
          ]"
          option-type="button"
          size="md"
        />
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ radioButtonCode }}</code></pre>
        <button 
          @click="copyCode(radioButtonCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
  </section>
</template>
