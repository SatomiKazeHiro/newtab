<script setup>
import { onBeforeUnmount, onMounted, reactive, ref, watch, computed } from "vue";
import { useI18n } from "vue-i18n";
import { Search as SearchIcon } from "@lucide/vue";
import debounce from "lodash/debounce";
import { KeyListener } from "@/newtab/utils/key-listener";
import { engineLabel } from "../i18n/index.js";
import {
  currentEngine,
  engines,
  loadEngine,
  resolveEngineIcon,
} from "../composables/useSearchEngine.js";
import { buildSearchUrl } from "../../core/newtab/Search.js";

const { t } = useI18n();

const selectedEngine = computed(() => {
  const engine = engines.value.find((e) => e.id === currentEngine.value);
  return engine || engines.value[0] || { name: "", url: "", icon: "" };
});

// 当前引擎展示名（内置引擎按语言包翻译）
const selectedEngineName = computed(() => engineLabel(selectedEngine.value));

// 当前引擎图标（无图标时回退为首字符）
const selectedIcon = computed(() => resolveEngineIcon(selectedEngine.value.icon));
const searchQuery = ref("");
const inputRef = ref(null);

const suggestions = reactive({
  list: [],
  MAX: 10,
  index: -1,
  lockWatch: false,
});
let keyListener;

function parseBaiduSuggest(text) {
  const match = text.match(/\((.*)\)/);
  if (!match) return [];
  try {
    const fixed = match[1].replace(/(\w+):/g, '"$1":').replace(/'/g, '"');
    const data = JSON.parse(fixed);
    return data.s || [];
  } catch {
    return [];
  }
}

// 动态占位符，跟随当前搜索引擎
const placeholder = computed(() =>
  t("searchEngine.placeholder", { name: selectedEngineName.value }),
);

// 将建议项按搜索词拆分为片段，用于高亮匹配部分
function highlightParts(item) {
  const q = searchQuery.value.trim();
  const idx = q ? item.toLowerCase().indexOf(q.toLowerCase()) : -1;
  if (idx === -1) return [{ text: item, match: false }];
  return [
    { text: item.slice(0, idx), match: false },
    { text: item.slice(idx, idx + q.length), match: true },
    { text: item.slice(idx + q.length), match: false },
  ].filter((p) => p.text);
}

async function fetchBaiduSuggest(q) {
  if (!q.trim()) {
    suggestions.list = [];
    return;
  }
  try {
    const res = await fetch(
      `https://suggestion.baidu.com/su?p=3&ie=UTF-8&wd=${encodeURIComponent(q)}`,
    );
    const text = await res.text();
    suggestions.list = parseBaiduSuggest(text).slice(0, suggestions.MAX);
  } catch (err) {
    console.error("baidu suggest error:", err);
    suggestions.list = [];
  }
}

const debouncedSuggest = debounce((q) => {
  fetchBaiduSuggest(q);
}, 200);

// 监听搜索词
watch(searchQuery, (val) => {
  if (suggestions.lockWatch) {
    suggestions.lockWatch = false;
    return;
  }
  debouncedSuggest(val);
});

const selectEngine = async (engine) => {
  currentEngine.value = engine.id;
  suggestions.list = [];
  inputRef.value?.focus();
};

const onSearch = (keyword = null) => {
  const q = keyword ?? searchQuery.value;
  if (!q.trim()) return;

  window.open(buildSearchUrl(selectedEngine.value, q), "_blank");

  searchQuery.value = "";
  suggestions.list = [];
  suggestions.index = -1;
};

// 键盘导航处理
const handleKeyNavigation = async (e) => {
  if (!suggestions.list.length) return;

  const { list, index, MAX } = suggestions;
  const listCount = Math.min(list.length, MAX);

  if (e.key === "ArrowDown") {
    e.preventDefault(); // 阻止光标移动
    suggestions.index = (index + 1) % listCount;
    applySuggestion();
  } else if (e.key === "ArrowUp") {
    e.preventDefault(); // 阻止光标移动
    suggestions.index = (index <= 0 ? listCount : index) - 1;
    applySuggestion();
  }
};

const applySuggestion = async () => {
  const targetText = suggestions.list[suggestions.index];
  if (targetText) {
    suggestions.lockWatch = true; // 锁定 watch，避免选词时再次请求接口
    searchQuery.value = targetText;
  }
};

onMounted(async () => {
  keyListener = new KeyListener(handleKeyNavigation);
  // 加载保存的引擎设置
  await loadEngine();
});

onBeforeUnmount(() => {
  keyListener?.destroy();
  debouncedSuggest.cancel();
});
</script>

<template>
  <div class="relative z-20 flex flex-col w-150 max-w-[90%]">
    <!-- 引擎切换：胶囊分段控件 -->
    <div
      class="flex mb-[clamp(8px,1.2vmin,14px)] w-fit self-start rounded-full border border-white/10 bg-black/45 backdrop-blur-xl p-[clamp(2px,0.3vmin,4px)] gap-[2px] shadow-[0_4px_16px_rgba(0,0,0,0.18)]"
    >
      <div
        v-for="engine in engines"
        :key="engine.id"
        class="px-[clamp(9px,1vmin,13px)] py-[clamp(2px,0.4vmin,4px)] cursor-pointer select-none text-white/55 text-[clamp(10px,0.85vmin,12px)] transition-all duration-200 rounded-full hover:text-white"
        :class="{
          'text-white bg-white/15 font-medium shadow-[0_1px_4px_rgba(0,0,0,0.25)]':
            selectedEngine.id === engine.id,
        }"
        @click="selectEngine(engine)"
      >
        <span>{{ engineLabel(engine) }}</span>
      </div>
    </div>

    <!-- 搜索框主体 -->
    <div
      class="group flex items-center w-full rounded-full border border-white/10 bg-black/55 backdrop-blur-xl py-[clamp(6px,0.8vmin,10px)] px-[clamp(8px,1vmin,12px)] shadow-[0_8px_32px_rgba(0,0,0,0.24)] transition-all duration-300 hover:bg-black/65 focus-within:bg-black/70 focus-within:border-white/25 focus-within:shadow-[0_0_0_1px_rgba(255,255,255,0.12),0_12px_40px_rgba(0,0,0,0.35)]"
    >
      <!-- 引擎图标（无图标时显示首字符） -->
      <div
        class="w-[clamp(34px,3vmin,44px)] h-[clamp(34px,3vmin,44px)] min-w-[clamp(34px,3vmin,44px)] mr-[clamp(10px,1.4vmin,18px)] flex items-center justify-center rounded-full bg-white/10 ring-1 ring-white/10 ring-inset group-focus-within:bg-white/15 transition-colors duration-300"
      >
        <img
          v-if="selectedIcon"
          :src="selectedIcon"
          :alt="selectedEngineName"
          class="w-[clamp(18px,1.6vmin,26px)] h-[clamp(18px,1.6vmin,26px)]"
        />
        <span v-else class="text-white/80 text-[clamp(14px,1.2vmin,18px)] font-medium">
          {{ selectedEngineName?.charAt(0) || "?" }}
        </span>
      </div>
      <input
        ref="inputRef"
        autofocus
        type="text"
        v-model="searchQuery"
        class="bg-transparent border-none outline-none text-white caret-white w-full text-[clamp(13px,1vw,16px)] placeholder-white/40 focus:placeholder-white/55 transition-colors duration-300"
        :placeholder="placeholder"
        @input="suggestions.index = -1"
        @keyup.enter="onSearch()"
      />
      <!-- 搜索按钮 -->
      <div
        :title="t('common.search')"
        class="ml-[clamp(6px,0.8vmin,10px)] w-[clamp(34px,3vmin,44px)] h-[clamp(34px,3vmin,44px)] min-w-[clamp(34px,3vmin,44px)] rounded-full flex items-center justify-center text-[clamp(20px,1.8vmin,26px)] text-white/60 hover:text-white hover:bg-white/15 active:scale-90 transition-all duration-200 cursor-pointer"
        @click="onSearch()"
      >
        <SearchIcon :size="18" />
      </div>
    </div>

    <!-- 搜索建议面板 -->
    <Transition name="suggest">
      <div
        v-if="suggestions.list.length"
        class="absolute top-full left-0 mt-[clamp(8px,1.2vmin,14px)] py-[clamp(6px,0.8vmin,10px)] px-[clamp(4px,0.6vmin,8px)] text-[clamp(15px,1.2vw,17px)] text-white/70 bg-black/55 flex flex-col w-full border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.24)] backdrop-blur-xl rounded-[clamp(18px,2.2vmin,26px)]"
        @mouseenter="suggestions.index = -1"
      >
        <div
          v-for="(item, index) in suggestions.list"
          :key="item"
          class="py-[clamp(6px,0.8vmin,10px)] px-[clamp(14px,1.8vmin,22px)] mb-[2px] last:mb-0 hover:text-white hover:bg-white/10 cursor-pointer rounded-full transition-colors duration-150"
          :class="{ 'bg-white/15 text-white': index == suggestions.index }"
          @click="onSearch(item)"
        >
          <span
            v-for="(part, i) in highlightParts(item)"
            :key="i"
            :class="{ 'text-white font-medium': part.match }"
            >{{ part.text }}</span
          >
        </div>
      </div>
    </Transition>
  </div>
</template>

<style scoped>
/* 建议面板的出现/消失过渡 */
.suggest-enter-active,
.suggest-leave-active {
  transition:
    opacity 0.18s ease,
    transform 0.18s ease;
}

.suggest-enter-from,
.suggest-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}
</style>
