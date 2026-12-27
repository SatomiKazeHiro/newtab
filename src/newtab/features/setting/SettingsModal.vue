<script setup>
import { ref, watch, computed, toRaw, markRaw } from "vue";
import { useI18n } from "vue-i18n";
import { X, Image as ImageIcon, Search as SearchIcon, AppWindow, Settings as CogIcon, Puzzle } from "@lucide/vue";
import { Setting, Background } from "../../../core/newtab/Setting.js";
import { DEFAULT_CSS_BG } from "../../../core/newtab/Background.js";
import { migrateSearchConfig } from "../../../core/newtab/Search.js";
import { Button } from "../../components/index.js";
import { saveSearchConfig } from "../../composables/useSearchEngine.js";
import BackgroundSetting from "./BackgroundSetting.vue";
import SearchSetting from "./SearchSetting.vue";
import AppSetting from "./AppSetting.vue";
import PluginSetting from "./PluginSetting.vue";

const props = defineProps({
  modelValue: Boolean,
  config: Object,
});

const emit = defineEmits(["update:modelValue", "save", "save-apps"]);

// 获取所有已注册的配置模块（registry 已包含 background 和 search）
const { t } = useI18n();

// 模块的显示名称与图标组件
const getModuleMeta = () => ({
  background: { name: t("nav.background"), icon: markRaw(ImageIcon) },
  search: { name: t("nav.search"), icon: markRaw(SearchIcon) },
  app: { name: t("nav.app"), icon: markRaw(AppWindow) },
  plugin: { name: t("nav.plugin"), icon: markRaw(Puzzle) },
});

const settingModules = computed(() => {
  const moduleMeta = getModuleMeta();
  const modules = [];
  const registry = Setting.getRegistry?.() || new Map([['background', Background]]);
  for (const [key] of registry) {
    modules.push({
      key,
      name: moduleMeta[key]?.name || key,
      icon: moduleMeta[key]?.icon || markRaw(CogIcon),
    });
  }
  // 插件级配置（不依赖配置类注册表，固定放在导航末尾）
  modules.push({
    key: "plugin",
    name: moduleMeta.plugin.name,
    icon: moduleMeta.plugin.icon,
  });
  return modules;
});

// 当前激活的配置项
const activeModuleKey = ref("background");

// 本地配置状态（用于暂存修改，点击保存后才生效）
const localConfig = ref({
  background: {},
  search: {},
  app: { rows: 3, cols: 4, list: [] },
});

// 从 db 加载搜索配置（新结构 'searchConfig'，兼容迁移旧版 'searchEngine'）
const loadSearchConfig = async () => {
  const { getSettings } = await import("../../../utils/db.js");
  const raw = await getSettings("searchConfig");
  const legacy = await getSettings("searchEngine");
  // 深拷贝，避免弹窗内的增删直接改动全局状态
  return migrateSearchConfig(JSON.parse(JSON.stringify(raw || null)), legacy);
};

// 加载应用配置
const loadAppConfig = async () => {
  const { getSettings } = await import("../../../utils/db.js");
  const saved = await getSettings("apps");
  return saved || { rows: 3, cols: 4, list: [] };
};
// 初始化本地配置（深拷贝，避免直接修改父组件数据）
const initLocalConfig = async () => {
  localConfig.value.background = props.config ? { ...props.config } : {};
  const bg = localConfig.value.background;
  if (!bg.bgType) bg.bgType = "css";
  if (!bg.cssBg) bg.cssBg = DEFAULT_CSS_BG;
  if (!bg.maskColor) bg.maskColor = "rgba(0,0,0,0.4)";
  if (bg.blur === undefined) bg.blur = 0;
  if (bg.slideshowInterval === undefined) bg.slideshowInterval = 10000;

  localConfig.value.search = await loadSearchConfig();
  localConfig.value.app = await loadAppConfig();
};

// 监听弹窗打开，重新初始化数据
watch(
  () => props.modelValue,
  async (isOpen) => {
    if (isOpen) {
      await initLocalConfig();
      activeModuleKey.value = "background";
    }
  }
);

// 保存（只有点击保存时才更新父组件）
const handleSave = async () => {
  // 保存背景配置
  const config = { ...toRaw(localConfig.value.background) };
  config.slideFiles = toRaw(config.slideFiles);
  emit("save", config);

  // 保存搜索配置（清洗、持久化并同步全局响应式状态）
  await saveSearchConfig(localConfig.value.search);

  // 保存应用配置（深拷贝去除 Vue Proxy，避免 IndexedDB DataCloneError）
  const { saveSettings } = await import("../../../utils/db.js");
  const appConfig = JSON.parse(JSON.stringify(localConfig.value.app));
  await saveSettings(appConfig, "apps");
  emit("save-apps", appConfig);

  emit("update:modelValue", false);
};

// 取消/关闭（不保存修改）
const handleCancel = () => {
  emit("update:modelValue", false);
};
</script>

<template>
  <Teleport to="body">
    <Transition name="modal">
      <div
        v-if="modelValue"
        class="fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/40 backdrop-blur-sm"
      >
        <div
          class="settings-panel relative w-[720px] h-[520px] bg-white rounded-xl border border-zinc-200 shadow-[0_8px_30px_rgb(0,0,0,0.08)] flex flex-col overflow-hidden"
        >
          <!-- 标题栏 -->
          <div class="flex items-center justify-between px-5 py-3.5 border-b border-zinc-200">
            <h3 class="text-sm font-medium text-zinc-900">{{ t("common.settings") }}</h3>
            <button
              @click="handleCancel"
              class="w-7 h-7 flex items-center justify-center rounded-md text-zinc-400 hover:text-zinc-600 hover:bg-zinc-100 transition-colors"
            >
              <X :size="20" />
            </button>
          </div>

          <!-- 内容区 -->
          <div class="flex flex-1 overflow-hidden">
            <!-- 左侧导航 -->
            <nav class="w-[150px] shrink-0 border-r border-zinc-200 bg-zinc-50/80 p-2.5 flex flex-col gap-0.5">
              <button
                v-for="m in settingModules"
                :key="m.key"
                class="flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all duration-150 select-none"
                :class="
                  activeModuleKey === m.key
                    ? 'bg-white text-zinc-900 font-medium border border-zinc-200 shadow-[0_1px_2px_rgb(0,0,0,0.05)]'
                    : 'text-zinc-500 border border-transparent hover:text-zinc-900 hover:bg-zinc-100'
                "
                @click="activeModuleKey = m.key"
              >
                <component :is="m.icon" :size="16" />
                <span>{{ m.name }}</span>
              </button>
            </nav>

            <!-- 右侧内容 -->
            <div class="flex-1 overflow-y-auto px-6 py-5 bg-white">
              <BackgroundSetting
                v-if="activeModuleKey === 'background'"
                v-model="localConfig.background"
              />
              <SearchSetting
                v-else-if="activeModuleKey === 'search'"
                v-model="localConfig.search"
              />
              <AppSetting
                v-else-if="activeModuleKey === 'app'"
                v-model="localConfig.app"
              />
              <PluginSetting v-else-if="activeModuleKey === 'plugin'" />
            </div>
          </div>

          <!-- 底部按钮 -->
          <div class="flex justify-end gap-2 px-5 py-3 border-t border-zinc-200 bg-zinc-50/80">
            <Button variant="secondary" size="sm" @click="handleCancel">
              {{ t("common.cancel") }}
            </Button>
            <Button variant="primary" size="sm" @click="handleSave">
              {{ t("common.save") }}
            </Button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<style scoped>
/* 弹窗打开/关闭过渡：遮罩淡入淡出 + 面板轻微上浮缩放 */
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.2s ease;
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-active .settings-panel,
.modal-leave-active .settings-panel {
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
}

.modal-enter-from .settings-panel,
.modal-leave-to .settings-panel {
  opacity: 0;
  transform: translateY(8px) scale(0.98);
}
</style>
