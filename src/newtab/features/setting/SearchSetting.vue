<script setup>
import { computed, ref } from "vue";
import { useI18n } from "vue-i18n";
import { Trash2, Plus } from "@lucide/vue";
import { Radio, Button } from "../../components/index.js";
import SettingRow from "./SettingRow.vue";
import { resolveEngineIcon } from "../../composables/useSearchEngine.js";
import { isValidEngineUrl } from "../../../core/newtab/Search.js";
import { engineLabel } from "../../i18n/index.js";

const { t } = useI18n();

const props = defineProps({
  /** 搜索配置：{ currentId: string, engines: Array } */
  modelValue: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(["update:modelValue"]);

// 本地配置
const localConfig = computed({
  get() {
    return props.modelValue;
  },
  set(val) {
    emit("update:modelValue", val);
  },
});

// ==================== 新增引擎表单 ====================

const newEngine = ref({ name: "", url: "", icon: "" });
const iconInputRef = ref(null);

// 图标上传：读取为 dataURL（JSON 可序列化，便于导入导出/同步）
const handleIconUpload = (e) => {
  const file = e.target.files?.[0];
  if (!file) return;

  if (file.size > 1024 * 1024) {
    alert(t("searchSetting.iconTooLarge"));
    e.target.value = "";
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    newEngine.value.icon = reader.result;
  };
  reader.readAsDataURL(file);
  e.target.value = "";
};

// 添加引擎
const addEngine = () => {
  const name = newEngine.value.name.trim();
  const url = newEngine.value.url.trim();

  if (!name) {
    alert(t("searchSetting.nameRequired"));
    return;
  }
  if (!isValidEngineUrl(url)) {
    alert(t("searchSetting.invalidUrl"));
    return;
  }

  const engines = [
    ...localConfig.value.engines,
    {
      id: crypto.randomUUID(),
      name,
      url,
      icon: newEngine.value.icon,
      builtin: false,
    },
  ];
  localConfig.value = { ...localConfig.value, engines };
  newEngine.value = { name: "", url: "", icon: "" };
};

// 删除引擎（仅自定义引擎可删除；删除当前引擎时回退到第一个）
const removeEngine = (engine) => {
  if (engine.builtin) return;
  const engines = localConfig.value.engines.filter((e) => e.id !== engine.id);
  const currentId =
    localConfig.value.currentId === engine.id
      ? engines[0]?.id || ""
      : localConfig.value.currentId;
  localConfig.value = { ...localConfig.value, engines, currentId };
};
</script>

<template>
  <div>
    <!-- 面板标题 -->
    <div class="mb-5">
      <h4 class="text-sm font-medium text-zinc-900">{{ t("searchSetting.title") }}</h4>
      <p class="mt-1 text-xs text-zinc-400">{{ t("searchSetting.description") }}</p>
    </div>

    <div class="space-y-5">
      <SettingRow :label="t('searchSetting.engines')" top>
        <div class="space-y-1">
          <label
            v-for="engine in localConfig.engines"
            :key="engine.id"
            class="flex items-center gap-3 h-9 px-3 cursor-pointer rounded-lg border transition-colors"
            :class="
              localConfig.currentId === engine.id
                ? 'border-zinc-300 bg-zinc-50'
                : 'border-transparent hover:bg-zinc-50'
            "
          >
            <Radio
              :checked="localConfig.currentId === engine.id"
              @change="localConfig.currentId = engine.id"
              size="sm"
            />
            <!-- 图标（无图标时显示首字符） -->
            <span
              class="w-5 h-5 shrink-0 rounded-full overflow-hidden flex items-center justify-center text-[10px] font-bold text-white"
              :class="resolveEngineIcon(engine.icon) ? '' : 'bg-zinc-400'"
            >
              <img
                v-if="resolveEngineIcon(engine.icon)"
                :src="resolveEngineIcon(engine.icon)"
                class="w-full h-full object-cover"
              />
              <span v-else>{{ engineLabel(engine)?.charAt(0) || "?" }}</span>
            </span>
            <span class="text-sm text-zinc-700">{{ engineLabel(engine) }}</span>
            <span class="text-xs text-zinc-400 ml-auto truncate">{{ engine.url }}</span>
            <!-- 删除（仅自定义引擎） -->
            <button
              v-if="!engine.builtin"
              :title="t('common.delete')"
              class="w-6 h-6 shrink-0 flex items-center justify-center rounded-md text-zinc-400 hover:text-red-500 hover:bg-red-50 transition-colors"
              @click.prevent.stop="removeEngine(engine)"
            >
              <Trash2 :size="14" />
            </button>
          </label>
        </div>
      </SettingRow>

      <!-- 新增引擎 -->
      <SettingRow :label="t('searchSetting.addEngine')" top>
        <div class="space-y-2">
          <div class="flex items-center gap-2">
            <!-- 图标 -->
            <div
              :title="t('common.uploadIcon')"
              class="w-7 h-7 shrink-0 rounded-full overflow-hidden cursor-pointer flex items-center justify-center text-[10px] font-bold text-white bg-zinc-400 hover:bg-zinc-500 transition-colors"
              @click="iconInputRef?.click()"
            >
              <img v-if="newEngine.icon" :src="newEngine.icon" class="w-full h-full object-cover" />
              <Plus v-else :size="16" />
            </div>
            <input
              ref="iconInputRef"
              type="file"
              accept="image/*"
              class="hidden"
              @change="handleIconUpload"
            />
            <input
              v-model="newEngine.name"
              type="text"
              :placeholder="t('searchSetting.namePlaceholder')"
              class="flex-1 min-w-0 h-[28px] px-2 text-xs rounded-md border border-zinc-200 bg-white text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-500 focus:border-zinc-500"
            />
          </div>
          <input
            v-model="newEngine.url"
            type="text"
            :placeholder="t('searchSetting.urlPlaceholder')"
            spellcheck="false"
            class="w-full h-[28px] px-2 text-xs font-mono rounded-md border border-zinc-200 bg-white text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-500 focus:border-zinc-500"
          />
          <div class="flex items-center justify-between">
            <span class="text-xs text-zinc-400">{{ t("searchSetting.urlHint") }}</span>
            <Button size="sm" variant="secondary" @click="addEngine">
              <template #icon><Plus :size="14" /></template>
              {{ t("common.add") }}
            </Button>
          </div>
        </div>
      </SettingRow>
    </div>
  </div>
</template>
