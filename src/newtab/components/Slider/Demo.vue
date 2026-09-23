<script setup>
import { ref } from 'vue';
import Slider from './Slider.vue';

const copyCode = async (code) => {
  try {
    await navigator.clipboard.writeText(code);
    alert('代码已复制到剪贴板');
  } catch (err) {
    console.error('复制失败:', err);
  }
};

const value1 = ref(30);
const value2 = ref(50);
const value3 = ref(40);

const sliderBasicCode = `<template>
  <Slider v-model:value="value" :min="0" :max="100" />
</template>

<script setup>
import { ref } from 'vue';
const value = ref(30);
<\/script>`;

const sliderLabelCode = `<template>
  <Slider v-model:value="value" label="音量" :show-input="true" />
</template>`;

const sliderTicksCode = `<template>
  <Slider 
    v-model:value="value" 
    :show-ticks="true"
    :step="10"
    :marks="{ 0: '0%', 50: '50%', 100: '100%' }"
  />
</template>`;
</script>

<template>
  <section class="space-y-4">
    <h5 class="text-base font-medium text-zinc-800 dark:text-zinc-200 border-b border-zinc-200 dark:border-zinc-700 pb-2">
      Slider 滑块
    </h5>
    
    <!-- 基础用法 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">基础用法</p>
      <div class="max-w-sm p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Slider v-model:value="value1" :min="0" :max="100" />
        <p class="text-xs text-zinc-500 mt-2">当前值: {{ value1 }}</p>
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ sliderBasicCode }}</code></pre>
        <button 
          @click="copyCode(sliderBasicCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- 带标签和输入框 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">带标签和输入框</p>
      <div class="max-w-sm p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Slider v-model:value="value2" label="音量" :show-input="true" />
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ sliderLabelCode }}</code></pre>
        <button 
          @click="copyCode(sliderLabelCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- 不同尺寸 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">不同尺寸</p>
      <div class="max-w-sm space-y-6 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Slider v-model:value="value1" :min="0" :max="100" size="sm" />
        <Slider v-model:value="value1" :min="0" :max="100" size="md" />
        <Slider v-model:value="value1" :min="0" :max="100" size="lg" />
      </div>
    </div>
    
    <!-- 刻度标记 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">刻度标记</p>
      <div class="max-w-sm p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Slider 
          v-model:value="value3" 
          :show-ticks="true"
          :step="10"
          :marks="{ 0: '0%', 50: '50%', 100: '100%' }"
        />
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ sliderTicksCode }}</code></pre>
        <button 
          @click="copyCode(sliderTicksCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
  </section>
</template>
