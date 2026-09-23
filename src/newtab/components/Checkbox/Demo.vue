<script setup>
import { ref } from 'vue';
import Checkbox from './Checkbox.vue';
import CheckboxGroup from './CheckboxGroup.vue';

const copyCode = async (code) => {
  try {
    await navigator.clipboard.writeText(code);
    alert('代码已复制到剪贴板');
  } catch (err) {
    console.error('复制失败:', err);
  }
};

const singleCheckbox = ref(true);
const checkboxValue = ref(['apple']);

const checkboxOptions = [
  { label: '苹果', value: 'apple' },
  { label: '香蕉', value: 'banana' },
  { label: '橙子', value: 'orange' },
];

const checkboxBasicCode = `<template>
  <Checkbox v-model:checked="checked">选项</Checkbox>
  <Checkbox disabled>禁用</Checkbox>
  <Checkbox indeterminate>半选</Checkbox>
</template>`;

const checkboxGroupCode = `<template>
  <CheckboxGroup 
    v-model:value="value" 
    :options="options"
    direction="horizontal"
  />
</template>

<script setup>
import { ref } from 'vue';
const value = ref(['apple']);
const options = [
  { label: '苹果', value: 'apple' },
  { label: '香蕉', value: 'banana' },
  { label: '橙子', value: 'orange' },
];
<\/script>`;
</script>

<template>
  <section class="space-y-4">
    <h5 class="text-base font-medium text-zinc-800 dark:text-zinc-200 border-b border-zinc-200 dark:border-zinc-700 pb-2">
      Checkbox 多选框
    </h5>
    
    <!-- 基础用法 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">基础用法</p>
      <div class="flex flex-wrap gap-4 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Checkbox v-model:checked="singleCheckbox">选中状态</Checkbox>
        <Checkbox :checked="false">未选中</Checkbox>
        <Checkbox disabled>禁用</Checkbox>
        <Checkbox indeterminate>半选状态</Checkbox>
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ checkboxBasicCode }}</code></pre>
        <button 
          @click="copyCode(checkboxBasicCode)"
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
        <Checkbox v-model:checked="singleCheckbox" size="sm">小尺寸</Checkbox>
        <Checkbox v-model:checked="singleCheckbox" size="md">中尺寸</Checkbox>
        <Checkbox v-model:checked="singleCheckbox" size="lg">大尺寸</Checkbox>
      </div>
    </div>
    
    <!-- 多选组 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">多选组 (CheckboxGroup)</p>
      <div class="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <p class="text-sm text-zinc-500 mb-2">选中值: {{ checkboxValue }}</p>
        <CheckboxGroup 
          v-model:value="checkboxValue" 
          :options="checkboxOptions"
          direction="horizontal"
        />
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ checkboxGroupCode }}</code></pre>
        <button 
          @click="copyCode(checkboxGroupCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
  </section>
</template>
