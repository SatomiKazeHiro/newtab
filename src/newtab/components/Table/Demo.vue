<script setup>
import { ref } from 'vue';
import Table from './Table.vue';

const copyCode = async (code) => {
  try {
    await navigator.clipboard.writeText(code);
    alert('代码已复制到剪贴板');
  } catch (err) {
    console.error('复制失败:', err);
  }
};

const columns = [
  { title: '姓名', dataIndex: 'name', key: 'name', sorter: true },
  { title: '年龄', dataIndex: 'age', key: 'age', sorter: true, align: 'center' },
  { title: '地址', dataIndex: 'address', key: 'address', ellipsis: true },
  { title: '状态', dataIndex: 'status', key: 'status', align: 'center' }
];

const dataSource = [
  { id: 1, name: '张三', age: 28, address: '北京市朝阳区', status: '在职' },
  { id: 2, name: '李四', age: 32, address: '上海市浦东新区', status: '在职' },
  { id: 3, name: '王五', age: 24, address: '广州市天河区', status: '休假' },
  { id: 4, name: '赵六', age: 35, address: '深圳市南山区', status: '在职' }
];

const pagination = ref({
  current: 1,
  pageSize: 10,
  total: 100
});

const tableBasicCode = `<template>
  <Table :columns="columns" :data-source="dataSource" />
</template>

<script setup>
const columns = [
  { title: '姓名', dataIndex: 'name' },
  { title: '年龄', dataIndex: 'age' },
  { title: '地址', dataIndex: 'address' }
];

const dataSource = [
  { name: '张三', age: 28, address: '北京市' },
  { name: '李四', age: 32, address: '上海市' }
];
<\/script>`;

const tableSortCode = `<template>
  <Table :columns="columns" :data-source="dataSource" bordered striped />
</template>`;

const tablePaginationCode = `<template>
  <Table 
    :columns="columns" 
    :data-source="dataSource"
    :pagination="pagination"
  />
</template>`;
</script>

<template>
  <section class="space-y-4">
    <h5 class="text-base font-medium text-zinc-800 dark:text-zinc-200 border-b border-zinc-200 dark:border-zinc-700 pb-2">
      Table 表格
    </h5>
    
    <!-- 基础用法 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">基础用法</p>
      <div class="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg overflow-x-auto">
        <Table :columns="columns" :data-source="dataSource" size="sm" />
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ tableBasicCode }}</code></pre>
        <button 
          @click="copyCode(tableBasicCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- 带边框和斑马纹 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">带边框和斑马纹</p>
      <div class="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg overflow-x-auto">
        <Table :columns="columns" :data-source="dataSource" bordered striped size="sm" />
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ tableSortCode }}</code></pre>
        <button 
          @click="copyCode(tableSortCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
    
    <!-- 带分页 -->
    <div class="space-y-3">
      <p class="text-sm text-zinc-600 dark:text-zinc-400">带分页</p>
      <div class="p-4 bg-zinc-50 dark:bg-zinc-800/50 rounded-lg overflow-x-auto">
        <Table 
          :columns="columns" 
          :data-source="dataSource"
          :pagination="pagination"
          size="sm"
        />
      </div>
      <div class="relative">
        <pre class="bg-zinc-900 text-zinc-100 p-3 rounded-lg text-xs overflow-x-auto"><code>{{ tablePaginationCode }}</code></pre>
        <button 
          @click="copyCode(tablePaginationCode)"
          class="absolute top-2 right-2 p-1.5 rounded bg-white/10 hover:bg-white/20 text-white text-xs"
        >
          复制
        </button>
      </div>
    </div>
  </section>
</template>
