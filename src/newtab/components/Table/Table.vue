<script setup>
import { ArrowDownUp, ChevronDown, ChevronUp, Loader } from '@lucide/vue';
import { computed, ref } from 'vue';
import Pagination from '../Pagination/Pagination.vue';

const props = defineProps({
  columns: { type: Array, required: true },
  dataSource: { type: Array, required: true },
  loading: { type: Boolean, default: false },
  bordered: { type: Boolean, default: false },
  showHeader: { type: Boolean, default: true },
  size: { type: String, default: 'md', validator: (v) => ['sm', 'md', 'lg'].includes(v) },
  onRowClick: { type: Function, default: null },
  rowClassName: { type: Function, default: null },
  sortField: { type: String, default: '' },
  sortOrder: { type: String, default: null },
  emptyText: { type: [String, Object], default: '暂无数据' },
  rowKey: { type: [String, Function], default: 'id' },
  pagination: { type: Object, default: null },
  striped: { type: Boolean, default: false },
  hoverable: { type: Boolean, default: true },
  className: { type: String, default: '' }
});

const emit = defineEmits(['sortChange', 'rowClick']);

const sizeMap = {
  sm: { th: 'px-3 py-2 text-xs', td: 'px-3 py-2 text-xs' },
  md: { th: 'px-4 py-3 text-sm', td: 'px-4 py-3 text-sm' },
  lg: { th: 'px-6 py-4 text-base', td: 'px-6 py-4 text-base' }
};

const currentSize = computed(() => sizeMap[props.size]);

const currentSortField = ref(props.sortField);
const currentSortOrder = ref(props.sortOrder);

const sortedData = computed(() => {
  if (!currentSortField.value || !currentSortOrder.value) {
    return props.dataSource;
  }
  
  const col = props.columns.find(c => c.dataIndex === currentSortField.value || c.key === currentSortField.value);
  if (!col || !col.sorter) return props.dataSource;
  
  return [...props.dataSource].sort((a, b) => {
    const aVal = a[currentSortField.value];
    const bVal = b[currentSortField.value];
    if (currentSortOrder.value === 'ascend') {
      return aVal > bVal ? 1 : -1;
    } else {
      return aVal < bVal ? 1 : -1;
    }
  });
});

function handleSort(col) {
  if (!col.sorter) return;
  
  const key = col.key || col.dataIndex;
  if (currentSortField.value === key) {
    if (currentSortOrder.value === 'ascend') {
      currentSortOrder.value = 'descend';
    } else if (currentSortOrder.value === 'descend') {
      currentSortOrder.value = null;
      currentSortField.value = '';
    } else {
      currentSortOrder.value = 'ascend';
    }
  } else {
    currentSortField.value = key;
    currentSortOrder.value = 'ascend';
  }
  
  emit('sortChange', currentSortField.value, currentSortOrder.value);
}

function getRowKey(row, index) {
  if (typeof props.rowKey === 'function') {
    return props.rowKey(row);
  }
  return row[props.rowKey] ?? index;
}

function getRowClassName(row, index) {
  const classes = ['group', 'transition-colors', 'border-b', 'border-zinc-100', 'dark:border-zinc-800'];
  
  if (props.hoverable) classes.push('hover:bg-zinc-50 dark:hover:bg-zinc-800/50');
  if (props.striped && index % 2 === 1) {
    classes.push('bg-zinc-50/50 dark:bg-zinc-800/20');
  } else {
    classes.push('bg-white dark:bg-zinc-900');
  }
  if (props.onRowClick) classes.push('cursor-pointer');
  if (props.rowClassName) classes.push(props.rowClassName(row, index));
  
  return classes.join(' ');
}

function handleRowClick(row, index) {
  if (props.onRowClick) {
    props.onRowClick(row, index);
  }
  emit('rowClick', row, index);
}

const containerClasses = computed(() => [
  'relative overflow-hidden bg-white dark:bg-zinc-900',
  props.bordered ? 'rounded-md ring-1 ring-zinc-200 dark:ring-zinc-800' : 'border border-zinc-200 dark:border-zinc-800 rounded-md',
  props.className
].join(' '));
</script>

<template>
  <div class="flex w-full flex-col">
    <div :class="containerClasses">
      <div class="overflow-x-auto">
        <table class="w-full table-fixed border-collapse text-left">
          <thead v-if="showHeader" class="border-b border-zinc-200 bg-zinc-50/80 dark:border-zinc-800 dark:bg-zinc-800/50">
            <tr>
              <th
                v-for="col in columns"
                :key="col.key || col.dataIndex"
                :style="{ width: col.width }"
                :class="[
                  currentSize.th,
                  'font-medium text-zinc-600 dark:text-zinc-400 transition-colors',
                  col.sorter ? 'cursor-pointer select-none hover:bg-zinc-100 dark:hover:bg-zinc-800' : '',
                  col.align === 'center' ? 'text-center' : col.align === 'right' ? 'text-right' : ''
                ]"
                @click="handleSort(col)"
              >
                <div :class="['flex items-center gap-1', col.align === 'center' ? 'justify-center' : col.align === 'right' ? 'justify-end' : '']">
                  {{ col.title }}
                  <span v-if="col.sorter" class="text-zinc-300 dark:text-zinc-600">
                    <ChevronUp :size="14" v-if="currentSortField === (col.key || col.dataIndex) && currentSortOrder === 'ascend'" class="text-zinc-900 dark:text-zinc-100" />
                    <ChevronDown :size="14" v-else-if="currentSortField === (col.key || col.dataIndex) && currentSortOrder === 'descend'" class="text-zinc-900 dark:text-zinc-100" />
                    <ArrowDownUp :size="14" v-else class="opacity-0 group-hover:opacity-100" />
                  </span>
                </div>
              </th>
            </tr>
          </thead>
          <tbody class="divide-y divide-zinc-100 dark:divide-zinc-800">
            <tr v-if="loading">
              <td :colspan="columns.length" class="py-20 text-center">
                <Loader :size="16" class="animate-spin text-2xl text-zinc-400" />
              </td>
            </tr>
            <tr v-else-if="sortedData.length === 0">
              <td :colspan="columns.length" class="py-20 text-center text-zinc-400 dark:text-zinc-500">
                {{ emptyText }}
              </td>
            </tr>
            <tr
              v-else
              v-for="(row, index) in sortedData"
              :key="getRowKey(row, index)"
              :class="getRowClassName(row, index)"
              @click="handleRowClick(row, index)"
            >
              <td
                v-for="col in columns"
                :key="col.key || col.dataIndex"
                :class="[
                  currentSize.td,
                  'overflow-hidden text-zinc-700 dark:text-zinc-300',
                  col.align === 'center' ? 'text-center' : col.align === 'right' ? 'text-right' : ''
                ]"
              >
                <template v-if="col.render">
                  {{ col.render(row[col.dataIndex], row, index) }}
                </template>
                <template v-else>
                  <span :class="col.ellipsis ? 'block w-full truncate' : ''">
                    {{ row[col.dataIndex] }}
                  </span>
                </template>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    
    <!-- 分页 -->
    <div v-if="pagination" class="mt-4 flex justify-end">
      <Pagination
        v-model:current="pagination.current"
        :page-size="pagination.pageSize"
        :total="pagination.total"
        @change="pagination.onChange"
        :size="size === 'lg' ? 'md' : 'sm'"
      />
    </div>
  </div>
</template>
