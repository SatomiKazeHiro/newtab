<script setup>
import { computed, ref, watch } from 'vue';
import { resolveAppIcon } from './setting/defaultApps.js';
import { appLabel } from '../i18n/index.js';

const props = defineProps({
  appsConfig: {
    type: Object,
    default: () => ({ rows: 3, cols: 4, list: [] }),
  },
});

const currentPage = ref(0);
const slideName = ref('slide-next');

const rows = computed(() => props.appsConfig.rows || 3);
const cols = computed(() => props.appsConfig.cols || 4);
const list = computed(() => props.appsConfig.list || []);

const pageSize = computed(() => rows.value * cols.value);
const totalPages = computed(() => Math.ceil(list.value.length / pageSize.value));

// 当列表或行列变化时，重置到第一页
watch([() => props.appsConfig.list?.length, pageSize], () => {
  currentPage.value = 0;
});

// 当前页的应用
const currentPageApps = computed(() => {
  const start = currentPage.value * pageSize.value;
  return list.value.slice(start, start + pageSize.value);
});

// 网格样式
const gridStyle = computed(() => ({
  gridTemplateColumns: `repeat(${cols.value}, minmax(0, 1fr))`,
  gridTemplateRows: `repeat(${rows.value}, minmax(0, 1fr))`,
}));

// 点击打开
const openApp = (url) => {
  if (!url) return;
  window.open(url, '_blank');
};

// 获取首字
const getFirstChar = (name) => {
  return name?.trim()?.charAt(0)?.toUpperCase() || '?';
};

// 切换页面（带方向判断）
const goToPage = (page) => {
  if (page < 0) page = 0;
  if (page >= totalPages.value) page = totalPages.value - 1;
  if (page === currentPage.value) return;
  slideName.value = page > currentPage.value ? 'slide-next' : 'slide-prev';
  currentPage.value = page;
};

// 滚轮切换
const handleWheel = (e) => {
  if (totalPages.value <= 1) return;
  e.preventDefault();
  if (e.deltaY > 0) {
    goToPage(currentPage.value + 1);
  } else {
    goToPage(currentPage.value - 1);
  }
};
</script>

<template>
  <div
    v-if="list.length"
    class="w-full flex flex-col items-center gap-[clamp(20px,4vmin,40px)] select-none"
    @wheel="handleWheel"
  >
    <!-- 应用网格容器（相对定位，给绝对定位的离开元素做基准） -->
    <!-- minHeight 由单元格各部分（图标/内距/名称/行距）的 clamp 表达式合成，随视口缩放 -->
    <div
      class="relative w-full"
      :style="{
        minHeight: `calc(${rows} * (clamp(80px,10vmin,130px) + clamp(10px,1.5vmin,18px) + 27px) + (${rows} - 1) * clamp(32px,5vh,64px))`,
      }"
    >
      <Transition :name="slideName">
        <div
          :key="currentPage"
          class="grid gap-x-[clamp(24px,4vmin,48px)] gap-y-[clamp(32px,5vh,64px)] w-full"
          :style="gridStyle"
        >
          <div
            v-for="app in currentPageApps"
            :key="app.id"
            class="flex flex-col items-center gap-[clamp(10px,1.5vmin,18px)] cursor-pointer group"
            draggable="false"
            @click="openApp(app.url)"
          >
            <!-- 图标 -->
            <div
              class="w-[clamp(80px,10vmin,130px)] h-[clamp(80px,10vmin,130px)] rounded-[50%] overflow-hidden flex items-center justify-center text-[clamp(28px,3.5vmin,48px)] font-bold text-white shadow-[0_2px_8px_rgba(0,0,0,0.15)] transition-transform duration-200 group-hover:scale-110"
              :class="app.icon ? '' : 'bg-zinc-500 dark:bg-zinc-400'"
              draggable="false"
            >
              <img v-if="app.icon" :src="resolveAppIcon(app.icon)" class="w-full h-full object-cover" draggable="false" />
              <span v-else>{{ getFirstChar(appLabel(app)) }}</span>
            </div>
            <!-- 名称 -->
            <span :title="appLabel(app)" class="text-[clamp(14px,1.8vmin,18px)] text-white/90 text-center max-w-[clamp(90px,12vmin,150px)] truncate group-hover:text-white transition-colors font-medium">
              {{ appLabel(app) }}
            </span>
          </div>
        </div>
      </Transition>
    </div>

    <!-- 分页指示器 -->
    <div v-if="totalPages > 1" class="flex items-center gap-[clamp(8px,1.2vmin,14px)]">
      <button
        v-for="page in totalPages"
        :key="page"
        @click="goToPage(page - 1)"
        class="rounded-full transition-all duration-200"
        :class="currentPage === page - 1
          ? 'bg-white w-[clamp(24px,3vmin,36px)] h-[clamp(8px,1vmin,12px)]'
          : 'bg-white/40 hover:bg-white/60 w-[clamp(8px,1vmin,12px)] h-[clamp(8px,1vmin,12px)]'"
      />
    </div>
  </div>
</template>

<style scoped>
/* 下一页：旧内容左移出去，新内容从右移入 */
.slide-next-enter-active,
.slide-next-leave-active,
.slide-prev-enter-active,
.slide-prev-leave-active {
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.slide-next-leave-active,
.slide-prev-leave-active {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
}

.slide-next-enter-from {
  opacity: 0;
  transform: translateX(40px);
}
.slide-next-leave-to {
  opacity: 0;
  transform: translateX(-40px);
}

/* 上一页：旧内容右移出去，新内容从左移入 */
.slide-prev-enter-from {
  opacity: 0;
  transform: translateX(-40px);
}
.slide-prev-leave-to {
  opacity: 0;
  transform: translateX(40px);
}
</style>
