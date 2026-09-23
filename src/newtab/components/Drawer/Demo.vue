<script setup>
import { ref } from 'vue';
import Drawer from './Drawer.vue';
import Button from '../Button/Button.vue';

const copyCode = async (code) => {
  try {
    await navigator.clipboard.writeText(code);
    alert('代码已复制到剪贴板');
  } catch (err) {
    console.error('复制失败:', err);
  }
};

const drawerOpen = ref(false);

const drawerBasicCode = `<template>
  <Button @click="open = true">打开抽屉</Button>
  <Drawer 
    v-model:open="open" 
    title="抽屉标题"
    placement="right"
    :width="400"
  >
    <p>抽屉内容区域</p>
  </Drawer>
</template>

<script setup>
import { ref } from 'vue';
const open = ref(false);
<\/script>`;
</script>

<template>
  <section class="space-y-4">
    <h5 class="text-base font-medium text-zinc-800 dark:text-zinc-200 border-b border-zinc-200 dark:border-zinc-700 pb-2">
      Drawer 抽屉
    </h5>
    
    <!-- 基础用法 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">基础用法</p>
      <div class="flex flex-wrap gap-3 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Button @click="drawerOpen = true">打开抽屉</Button>
      </div>
      <Drawer 
        v-model:open="drawerOpen" 
        title="抽屉标题"
        placement="right"
        :width="400"
      >
        <p class="text-zinc-600 dark:text-zinc-400">这是一个抽屉组件，可以从四个方向滑出。</p>
        <div class="mt-4 space-y-2">
          <p class="text-sm text-zinc-500">支持特性：</p>
          <ul class="list-disc list-inside text-sm text-zinc-600 dark:text-zinc-400 space-y-1">
            <li>四个方向：left、right、top、bottom</li>
            <li>自定义宽度和高度</li>
            <li>遮罩层点击关闭</li>
            <li>ESC 键关闭</li>
          </ul>
        </div>
        <template #footer>
          <div class="flex justify-end gap-2">
            <Button variant="secondary" @click="drawerOpen = false">取消</Button>
            <Button variant="primary" @click="drawerOpen = false">确定</Button>
          </div>
        </template>
      </Drawer>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ drawerBasicCode }}</code></pre>
        <button 
          @click="copyCode(drawerBasicCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
  </section>
</template>
