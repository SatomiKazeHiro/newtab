<script setup>
import { ref } from 'vue';
import Modal from './Modal.vue';
import Button from '../Button/Button.vue';

const copyCode = async (code) => {
  try {
    await navigator.clipboard.writeText(code);
    alert('代码已复制到剪贴板');
  } catch (err) {
    console.error('复制失败:', err);
  }
};

const modalOpen = ref(false);
const confirmOpen = ref(false);
const loadingOpen = ref(false);
const loading = ref(false);

const handleOk = () => {
  loading.value = true;
  setTimeout(() => {
    loading.value = false;
    loadingOpen.value = false;
  }, 1500);
};

const modalBasicCode = `<template>
  <Button @click="open = true">打开弹窗</Button>
  <Modal v-model:open="open" title="弹窗标题">
    <p>这是弹窗内容</p>
  </Modal>
</template>

<script setup>
import { ref } from 'vue';
const open = ref(false);
<\/script>`;

const modalTypeCode = `<template>
  <Modal v-model:open="open" title="确认删除？" type="warning">
    <p>删除后数据将无法恢复，请谨慎操作。</p>
  </Modal>
</template>`;

const modalLoadingCode = `<template>
  <Modal 
    v-model:open="open" 
    title="提交中"
    :confirm-loading="loading"
    @ok="handleOk"
  >
    <p>点击确定将模拟异步操作</p>
  </Modal>
</template>`;
</script>

<template>
  <section class="space-y-4">
    <h5 class="text-base font-medium text-zinc-800 dark:text-zinc-200 border-b border-zinc-200 dark:border-zinc-700 pb-2">
      Modal 弹窗
    </h5>
    
    <!-- 基础用法 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">基础用法</p>
      <div class="flex flex-wrap gap-3 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Button @click="modalOpen = true">打开弹窗</Button>
      </div>
      <Modal v-model:open="modalOpen" title="弹窗标题">
        <p class="text-zinc-600 dark:text-zinc-400">这是一个基础的弹窗组件，支持多种类型和自定义配置。</p>
      </Modal>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ modalBasicCode }}</code></pre>
        <button 
          @click="copyCode(modalBasicCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- 不同类型 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">不同类型</p>
      <div class="flex flex-wrap gap-3 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Button variant="primary" @click="confirmOpen = true">警告弹窗</Button>
      </div>
      <Modal v-model:open="confirmOpen" title="确认删除？" type="warning">
        <p class="text-zinc-600 dark:text-zinc-400">删除后数据将无法恢复，请谨慎操作。</p>
      </Modal>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ modalTypeCode }}</code></pre>
        <button 
          @click="copyCode(modalTypeCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- 加载状态 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">加载状态</p>
      <div class="flex flex-wrap gap-3 p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg">
        <Button @click="loadingOpen = true">加载演示</Button>
      </div>
      <Modal 
        v-model:open="loadingOpen" 
        title="提交中"
        :confirm-loading="loading"
        @ok="handleOk"
      >
        <p class="text-zinc-600 dark:text-zinc-400">点击确定将模拟异步操作，持续 1.5 秒</p>
      </Modal>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ modalLoadingCode }}</code></pre>
        <button 
          @click="copyCode(modalLoadingCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
  </section>
</template>
