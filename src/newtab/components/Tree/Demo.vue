<script setup>
import { ref } from 'vue';
import Tree from './Tree.vue';

const copyCode = async (code) => {
  try {
    await navigator.clipboard.writeText(code);
    alert('代码已复制到剪贴板');
  } catch (err) {
    console.error('复制失败:', err);
  }
};

const treeData = [
  {
    key: '0-0',
    title: '文件夹 1',
    children: [
      {
        key: '0-0-0',
        title: '子文件夹 1-1',
        children: [
          { key: '0-0-0-0', title: '文件 1-1-1' },
          { key: '0-0-0-1', title: '文件 1-1-2' }
        ]
      },
      { key: '0-0-1', title: '文件 1-2' }
    ]
  },
  {
    key: '0-1',
    title: '文件夹 2',
    children: [
      { key: '0-1-0', title: '文件 2-1' },
      { key: '0-1-1', title: '文件 2-2' }
    ]
  },
  { key: '0-2', title: '文件 3' }
];

const treeBasicCode = `<template>
  <Tree :tree-data="treeData" />
</template>

<script setup>
const treeData = [
  {
    key: '0-0',
    title: '文件夹 1',
    children: [
      { key: '0-0-0', title: '子文件夹 1-1' }
    ]
  }
];
<\/script>`;

const treeCheckableCode = `<template>
  <Tree :tree-data="treeData" checkable />
</template>`;

const treeLineCode = `<template>
  <Tree :tree-data="treeData" show-line />
</template>`;

const expandedKeys = ref(['0-0']);
const selectedKeys = ref([]);
const checkedKeys = ref([]);

const handleExpand = (keys) => {
  expandedKeys.value = keys;
};

const handleSelect = (keys) => {
  selectedKeys.value = keys;
};

const handleCheck = (keys) => {
  checkedKeys.value = keys;
};
</script>

<template>
  <section class="space-y-4">
    <h5 class="text-base font-medium text-zinc-800 dark:text-zinc-200 border-b border-zinc-200 dark:border-zinc-700 pb-2">
      Tree 树形控件
    </h5>
    
    <!-- 基础用法 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">基础用法</p>
      <div class="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg max-h-60 overflow-auto">
        <Tree :tree-data="treeData" />
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ treeBasicCode }}</code></pre>
        <button 
          @click="copyCode(treeBasicCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- 可选中 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">可选中</p>
      <div class="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg max-h-60 overflow-auto">
        <Tree 
          :tree-data="treeData" 
          checkable
          v-model:expandedKeys="expandedKeys"
          v-model:checkedKeys="checkedKeys"
          @expand="handleExpand"
          @check="handleCheck"
        />
      </div>
      <div class="text-sm text-zinc-600 dark:text-zinc-400">
        选中节点: {{ checkedKeys.join(', ') || '无' }}
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ treeCheckableCode }}</code></pre>
        <button 
          @click="copyCode(treeCheckableCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- 显示连接线 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">显示连接线</p>
      <div class="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg max-h-60 overflow-auto">
        <Tree :tree-data="treeData" show-line />
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ treeLineCode }}</code></pre>
        <button 
          @click="copyCode(treeLineCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
  </section>
</template>
