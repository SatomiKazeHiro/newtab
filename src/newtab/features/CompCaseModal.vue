<script setup>
import { ref } from 'vue';
import { X } from '@lucide/vue';
import { demoMap } from '../components/demo.js';

const props = defineProps({
  modelValue: Boolean,
});

const emit = defineEmits(['update:modelValue']);

const close = () => {
  emit('update:modelValue', false);
};

const contentRef = ref(null);
const activeSection = ref('Button');

// 组件列表
const componentList = [
  { id: 'Button', label: 'Button 按钮' },
  { id: 'Card', label: 'Card 卡片' },
  { id: 'Carousel', label: 'Carousel 轮播' },
  { id: 'Checkbox', label: 'Checkbox 复选框' },
  { id: 'Drawer', label: 'Drawer 抽屉' },
  { id: 'Form', label: 'Form 表单' },
  { id: 'Input', label: 'Input 输入框' },
  { id: 'Layout', label: 'Layout 布局' },
  { id: 'List', label: 'List 列表' },
  { id: 'Modal', label: 'Modal 弹窗' },
  { id: 'OverflowableBox', label: 'OverflowableBox' },
  { id: 'Pagination', label: 'Pagination 分页' },
  { id: 'Poster', label: 'Poster 海报' },
  { id: 'Radio', label: 'Radio 单选框' },
  { id: 'Select', label: 'Select 选择器' },
  { id: 'Skeleton', label: 'Skeleton 骨架屏' },
  { id: 'Slider', label: 'Slider 滑块' },
  { id: 'Switch', label: 'Switch 开关' },
  { id: 'Table', label: 'Table 表格' },
  { id: 'Tabs', label: 'Tabs 标签页' },
  { id: 'Tooltip', label: 'Tooltip 提示' },
  { id: 'Tree', label: 'Tree 树形' },
];

// 点击导航滚动到对应位置
const scrollToSection = (id) => {
  activeSection.value = id;
  const el = document.getElementById(`demo-${id}`);
  if (el && contentRef.value) {
    const containerTop = contentRef.value.getBoundingClientRect().top;
    const elTop = el.getBoundingClientRect().top;
    const scrollTop = contentRef.value.scrollTop + elTop - containerTop;
    contentRef.value.scrollTo({ top: scrollTop, behavior: 'smooth' });
  }
};

// 监听滚动更新当前高亮
let scrollTimeout = null;
const handleScroll = () => {
  if (scrollTimeout) clearTimeout(scrollTimeout);
  scrollTimeout = setTimeout(() => {
    const container = contentRef.value;
    if (!container) return;
    
    const containerTop = container.getBoundingClientRect().top;
    let closestId = componentList[0].id;
    let closestDistance = Infinity;
    
    for (const item of componentList) {
      const el = document.getElementById(`demo-${item.id}`);
      if (el) {
        const distance = Math.abs(el.getBoundingClientRect().top - containerTop);
        if (distance < closestDistance) {
          closestDistance = distance;
          closestId = item.id;
        }
      }
    }
    
    if (closestId !== activeSection.value) {
      activeSection.value = closestId;
    }
  }, 50);
};
</script>

<template>
  <div
    v-if="modelValue"
    class="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm"
    @click.self="close"
  >
    <!-- Modal Container -->
    <div class="bg-white dark:bg-zinc-900 rounded-xl shadow-2xl flex flex-col overflow-hidden w-[1000px] h-[700px]">
      <!-- Header -->
      <div class="flex items-center justify-between px-5 py-3 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 shrink-0">
        <h3 class="text-base font-semibold text-zinc-800 dark:text-zinc-100">组件展示</h3>
        <button
          @click="close"
          class="flex items-center justify-center w-8 h-8 rounded-lg text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
          title="关闭"
        >
          <X :size="20" />
        </button>
      </div>

      <!-- Main Content -->
      <div class="flex flex-1 overflow-hidden">
        <!-- Left Sidebar Navigation -->
        <nav class="w-55 border-r border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50 overflow-y-auto">
          <div class="py-2">
            <button
              v-for="item in componentList"
              :key="item.id"
              @click="scrollToSection(item.id)"
              :class="[
                'w-full text-left px-4 py-2 text-sm transition-colors',
                activeSection === item.id
                  ? 'text-zinc-900 dark:text-zinc-100 bg-white dark:bg-zinc-800 border-r-2 border-zinc-900 dark:border-zinc-100 font-medium'
                  : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800/50'
              ]"
            >
              {{ item.label }}
            </button>
          </div>
        </nav>

        <!-- Right Content Area -->
        <div ref="contentRef" class="flex-1 overflow-y-auto overflow-x-hidden p-6" @scroll="handleScroll">
          <div class="space-y-10">
            <section
              v-for="item in componentList"
              :key="item.id"
              :id="`demo-${item.id}`"
            >
              <component :is="demoMap[item.id]" />
            </section>
          </div>
          <!-- Bottom spacer -->
          <div class="h-20"></div>
        </div>
      </div>
    </div>
  </div>
</template>

<style scoped>
/* 隐藏滚动条但保持滚动功能 */
nav::-webkit-scrollbar {
  width: 0;
  height: 0;
}
</style>
