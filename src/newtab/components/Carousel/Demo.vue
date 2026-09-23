<script setup>
import { ref } from 'vue';
import Carousel from './Carousel.vue';

const copyCode = async (code) => {
  try {
    await navigator.clipboard.writeText(code);
    alert('代码已复制到剪贴板');
  } catch (err) {
    console.error('复制失败:', err);
  }
};

const activeIndex = ref(0);
const handleChange = (index) => {
  activeIndex.value = index;
};

const carouselItems = [
  { color: 'bg-zinc-200', text: 'Slide 1' },
  { color: 'bg-zinc-300', text: 'Slide 2' },
  { color: 'bg-zinc-200', text: 'Slide 3' },
];

const carouselBasicCode = `<template>
  <Carousel :items="slides" aspect-ratio="aspect-video">
    <template #default="{ item }">
      <div class="w-full h-full bg-zinc-200 rounded-lg flex items-center justify-center">
        {{ item }}
      </div>
    </template>
  </Carousel>
</template>

<script setup>
const slides = ['Slide 1', 'Slide 2', 'Slide 3'];
<\/script>`;
</script>

<template>
  <section class="space-y-4">
    <h5 class="text-base font-medium text-zinc-800 dark:text-zinc-200 border-b border-zinc-200 dark:border-zinc-700 pb-2">
      Carousel 轮播
    </h5>
    
    <!-- 基础轮播 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">基础用法（无缝循环）</p>
      <div class="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Carousel 
          :items="carouselItems" 
          aspect-ratio="aspect-[16/9]"
          @change="handleChange"
        >
          <template #default="{ item }">
            <div :class="['w-full h-full rounded-lg flex items-center justify-center text-zinc-600 dark:text-zinc-400', item.color]">
              {{ item.text }}
            </div>
          </template>
        </Carousel>
      </div>
      <p class="text-xs text-zinc-500">当前索引: {{ activeIndex }}</p>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ carouselBasicCode }}</code></pre>
        <button 
          @click="copyCode(carouselBasicCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- Props 说明 -->
    <div class="space-y-2">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">Props 说明</p>
      <table class="w-full text-sm border-collapse">
        <thead>
          <tr class="border-b border-zinc-200 dark:border-zinc-700">
            <th class="text-left py-2 px-3 text-zinc-700 dark:text-zinc-300 font-medium">属性</th>
            <th class="text-left py-2 px-3 text-zinc-700 dark:text-zinc-300 font-medium">类型</th>
            <th class="text-left py-2 px-3 text-zinc-700 dark:text-zinc-300 font-medium">默认值</th>
            <th class="text-left py-2 px-3 text-zinc-700 dark:text-zinc-300 font-medium">说明</th>
          </tr>
        </thead>
        <tbody class="text-zinc-600 dark:text-zinc-400">
          <tr class="border-b border-zinc-100 dark:border-zinc-800">
            <td class="py-2 px-3 font-mono text-xs">items</td>
            <td class="py-2 px-3">Array</td>
            <td class="py-2 px-3">[]</td>
            <td class="py-2 px-3">轮播项列表</td>
          </tr>
          <tr class="border-b border-zinc-100 dark:border-zinc-800">
            <td class="py-2 px-3 font-mono text-xs">interval</td>
            <td class="py-2 px-3">Number</td>
            <td class="py-2 px-3">5000</td>
            <td class="py-2 px-3">自动播放间隔（毫秒）</td>
          </tr>
          <tr class="border-b border-zinc-100 dark:border-zinc-800">
            <td class="py-2 px-3 font-mono text-xs">showArrows</td>
            <td class="py-2 px-3">Boolean</td>
            <td class="py-2 px-3">true</td>
            <td class="py-2 px-3">是否显示左右箭头</td>
          </tr>
          <tr class="border-b border-zinc-100 dark:border-zinc-800">
            <td class="py-2 px-3 font-mono text-xs">showDots</td>
            <td class="py-2 px-3">Boolean</td>
            <td class="py-2 px-3">true</td>
            <td class="py-2 px-3">是否显示圆点导航</td>
          </tr>
          <tr class="border-b border-zinc-100 dark:border-zinc-800">
            <td class="py-2 px-3 font-mono text-xs">aspectRatio</td>
            <td class="py-2 px-3">String</td>
            <td class="py-2 px-3">aspect-video</td>
            <td class="py-2 px-3">宽高比类名</td>
          </tr>
          <tr>
            <td class="py-2 px-3 font-mono text-xs">gap</td>
            <td class="py-2 px-3">Number</td>
            <td class="py-2 px-3">20</td>
            <td class="py-2 px-3">项间距（像素）</td>
          </tr>
        </tbody>
      </table>
    </div>
  </section>
</template>
