<script setup>
import { computed, ref, onMounted, nextTick } from 'vue';
import { useI18n } from 'vue-i18n';
import Sortable from 'sortablejs';
import { Trash2, GripVertical, Plus } from '@lucide/vue';
import { Button } from '../../components/index.js';
import SettingRow from './SettingRow.vue';
import { resolveAppIcon } from './defaultApps.js';

const props = defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(['update:modelValue']);

const { t } = useI18n();

const localConfig = computed({
  get() {
    return props.modelValue;
  },
  set(val) {
    emit('update:modelValue', val);
  },
});

const listRef = ref(null);
const fileInputRefs = ref({});

// 初始化拖拽排序
onMounted(() => {
  if (listRef.value) {
    Sortable.create(listRef.value, {
      handle: '.drag-handle',
      animation: 150,
      onEnd: (evt) => {
        const list = [...localConfig.value.list];
        const [moved] = list.splice(evt.oldIndex, 1);
        list.splice(evt.newIndex, 0, moved);
        localConfig.value = { ...localConfig.value, list };
      },
    });
  }
});

// 添加应用
const addApp = () => {
  const list = [...localConfig.value.list];
  list.push({
    id: crypto.randomUUID(),
    name: '',
    url: '',
    icon: '',
  });
  localConfig.value = { ...localConfig.value, list };
};

// 删除应用
const removeApp = (index) => {
  const list = [...localConfig.value.list];
  list.splice(index, 1);
  localConfig.value = { ...localConfig.value, list };
};

// 处理图标上传
const handleIconUpload = async (e, index) => {
  const file = e.target.files?.[0];
  if (!file) return;

  if (file.size > 1024 * 1024) {
    alert(t('appSetting.iconTooLarge'));
    e.target.value = '';
    return;
  }

  const reader = new FileReader();
  reader.onload = () => {
    const list = [...localConfig.value.list];
    list[index] = { ...list[index], icon: reader.result };
    localConfig.value = { ...localConfig.value, list };
  };
  reader.readAsDataURL(file);
  e.target.value = '';
};

// 触发文件选择
const triggerUpload = (index) => {
  fileInputRefs.value[index]?.click();
};

// 获取首字
const getFirstChar = (name) => {
  return name?.trim()?.charAt(0)?.toUpperCase() || '?';
};

// 链接校验失败的 id 集合（按 id 记录，避免拖拽排序后错位）
const invalidUrlIds = ref(new Set());

// 校验单个链接：空值不校验，仅接受 http/https 协议
const validateUrl = (app) => {
  const next = new Set(invalidUrlIds.value);
  const url = app.url?.trim();
  if (!url) {
    next.delete(app.id);
  } else {
    try {
      const u = new URL(url);
      if (u.protocol === 'http:' || u.protocol === 'https:') {
        next.delete(app.id);
      } else {
        next.add(app.id);
      }
    } catch {
      next.add(app.id);
    }
  }
  invalidUrlIds.value = next;
};

// 失焦时自动补全 https:// 协议头，然后再校验
const handleUrlBlur = (app, index) => {
  let url = app.url?.trim() || '';
  if (url && !/^[a-zA-Z][\w+.-]*:/.test(url)) {
    url = `https://${url}`;
    const list = [...localConfig.value.list];
    list[index] = { ...list[index], url };
    localConfig.value = { ...localConfig.value, list };
  }
  validateUrl({ ...app, url });
};
</script>

<template>
  <div>
    <!-- 面板标题 -->
    <div class="mb-5">
      <h4 class="text-sm font-medium text-zinc-900">{{ t('appSetting.title') }}</h4>
      <p class="mt-1 text-xs text-zinc-400">{{ t('appSetting.description') }}</p>
    </div>

    <div class="space-y-5">
      <!-- 行/列配置 -->
      <SettingRow :label="t('appSetting.gridLayout')">
        <div class="flex items-center gap-3">
          <div class="flex items-center gap-1.5">
            <span class="text-xs text-zinc-400">{{ t('appSetting.rows') }}</span>
            <input
              type="number"
              v-model.number="localConfig.rows"
              min="1"
              max="10"
              class="w-14 h-[28px] px-2 text-xs rounded-md border border-zinc-200 bg-white text-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-500 focus:border-zinc-500 text-center tabular-nums"
            />
          </div>
          <span class="text-zinc-300">×</span>
          <div class="flex items-center gap-1.5">
            <span class="text-xs text-zinc-400">{{ t('appSetting.cols') }}</span>
            <input
              type="number"
              v-model.number="localConfig.cols"
              min="1"
              max="10"
              class="w-14 h-[28px] px-2 text-xs rounded-md border border-zinc-200 bg-white text-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-500 focus:border-zinc-500 text-center tabular-nums"
            />
          </div>
        </div>
      </SettingRow>

      <!-- 应用列表 -->
      <SettingRow :label="t('appSetting.appList')" top>
        <div class="space-y-2">
          <div ref="listRef" class="space-y-2">
            <div
              v-for="(app, index) in localConfig.list"
              :key="app.id"
              class="flex items-center gap-2.5 p-2 rounded-lg border border-zinc-200 bg-white group"
            >
              <!-- 拖拽手柄 -->
              <div class="drag-handle cursor-grab active:cursor-grabbing text-zinc-300 hover:text-zinc-500 px-1">
                <GripVertical :size="14" />
              </div>

              <!-- 图标 -->
              <div
                class="w-8 h-8 rounded-full shrink-0 overflow-hidden cursor-pointer flex items-center justify-center text-xs font-bold text-white"
                :class="app.icon ? 'bg-white' : 'bg-zinc-400'"
                @click="triggerUpload(index)"
              >
                <img v-if="app.icon" :src="resolveAppIcon(app.icon)" class="w-full h-full object-cover" />
                <span v-else>{{ getFirstChar(app.name) }}</span>
              </div>
              <input
                :ref="(el) => { if (el) fileInputRefs[index] = el; }"
                type="file"
                accept="image/*"
                class="hidden"
                @change="(e) => handleIconUpload(e, index)"
              />

              <!-- 名称 -->
              <input
                v-model="app.name"
                type="text"
                :placeholder="t('appSetting.namePlaceholder')"
                class="flex-1 min-w-0 h-[28px] px-2 text-xs rounded-md border border-zinc-200 bg-white text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-500 focus:border-zinc-500"
              />

              <!-- 地址 -->
              <div class="flex-[1.5] min-w-0">
                <input
                  v-model="app.url"
                  type="text"
                  placeholder="https://"
                  @input="validateUrl(app)"
                  @blur="handleUrlBlur(app, index)"
                  class="w-full h-[28px] px-2 text-xs rounded-md border bg-white text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-1"
                  :class="
                    invalidUrlIds.has(app.id)
                      ? 'border-red-300 focus:ring-red-500 focus:border-red-500'
                      : 'border-zinc-200 focus:ring-zinc-500 focus:border-zinc-500'
                  "
                />
                <div v-if="invalidUrlIds.has(app.id)" class="mt-1 text-xs text-red-500">
                  {{ t('appSetting.invalidUrl') }}
                </div>
              </div>

              <!-- 删除 -->
              <button
                @click="removeApp(index)"
                class="w-7 h-7 flex items-center justify-center rounded-md text-zinc-400 hover:text-red-500 hover:bg-red-50 transition-colors shrink-0"
              >
                <Trash2 :size="14" />
              </button>
            </div>
          </div>

          <!-- 添加按钮 -->
          <Button size="sm" variant="secondary" @click="addApp">
            <template #icon><Plus :size="14" /></template>
            {{ t('common.addApp') }}
          </Button>
        </div>
      </SettingRow>
    </div>
  </div>
</template>
