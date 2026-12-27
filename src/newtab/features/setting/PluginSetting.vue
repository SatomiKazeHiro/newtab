<script setup>
import { ref, shallowRef } from "vue";
import { useI18n } from "vue-i18n";
import { Download, Upload } from "@lucide/vue";
import { Select, Button, Modal } from "../../components/index.js";
import SettingRow from "./SettingRow.vue";
import {
  SUPPORTED_LOCALES,
  LOCALE_STORAGE_KEY,
  changeLocale,
  isSupportedLocale,
} from "../../i18n/index.js";
import { getSettings, saveSettingsBatch } from "../../../utils/db.js";
import { migrateBgConfig, DEFAULT_CSS_BG } from "../../../core/newtab/Background.js";
import { migrateSearchConfig } from "../../../core/newtab/Search.js";

const { t, te, locale } = useI18n();

/** 把错误转成界面文案（备份模块按需加载，按错误名识别） */
const errorText = (err) => {
  const code =
    err?.name === "BackupError" && te(`plugin.backup.errors.${err.code}`)
      ? err.code
      : "invalidArchive";
  return t(`plugin.backup.errors.${code}`, err?.params || {});
};

/** 按需加载备份模块（ZIP 压缩逻辑不进入首屏包） */
const loadBackupModule = () => import("../../../core/newtab/Backup.js");

/** 读取当前全部配置，整理成备份快照 */
const readSnapshot = async () => {
  const [rawBg, apps, rawSearch, legacySearch, savedLocale] = await Promise.all([
    getSettings("config"),
    getSettings("apps"),
    getSettings("searchConfig"),
    getSettings("searchEngine"),
    getSettings(LOCALE_STORAGE_KEY),
  ]);

  const background = {
    bgType: "css",
    cssBg: DEFAULT_CSS_BG,
    maskColor: "rgba(0,0,0,0.15)",
    blur: 0,
    slideshowInterval: 10000,
    imageFile: null,
    videoFile: null,
    slideFiles: [],
    ...(migrateBgConfig(rawBg || {}) || {}),
  };

  return {
    background,
    apps: apps || { rows: 3, cols: 5, list: [] },
    searchConfig: migrateSearchConfig(rawSearch || null, legacySearch),
    locale: isSupportedLocale(savedLocale)
      ? savedLocale
      : isSupportedLocale(locale.value)
        ? locale.value
        : "zh-CN",
  };
};

/** 文件名时间戳：YYYYMMDD-HHmmss */
const dateStamp = () => {
  const d = new Date();
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}`;
};

/** 通过临时链接触发浏览器下载 */
const triggerDownload = (blob, filename) => {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.style.display = "none";
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
};

// ==================== 导出 ====================

const exporting = ref(null); // null | 'full' | 'config'
const exportMessage = ref("");
const exportError = ref(false);

/**
 * 导出备份
 * @param {boolean} includeMedia - true 完整 ZIP；false 仅配置 JSON
 */
const handleExport = async (includeMedia) => {
  if (exporting.value) return;
  exporting.value = includeMedia ? "full" : "config";
  exportMessage.value = "";
  exportError.value = false;
  try {
    const { buildBackup, packBackupZip } = await loadBackupModule();
    const snapshot = await readSnapshot();
    const { manifest, files } = await buildBackup(snapshot, { includeMedia });
    if (includeMedia) {
      const zipBytes = await packBackupZip(manifest, files);
      triggerDownload(
        new Blob([zipBytes], { type: "application/zip" }),
        `newtab-backup-${dateStamp()}.zip`,
      );
    } else {
      const json = JSON.stringify(manifest, null, 2);
      triggerDownload(
        new Blob([json], { type: "application/json" }),
        `newtab-config-${dateStamp()}.json`,
      );
    }
    exportMessage.value = t("plugin.backup.exportStarted");
  } catch (err) {
    console.error("导出备份失败:", err);
    exportError.value = true;
    exportMessage.value = errorText(err);
  } finally {
    exporting.value = null;
  }
};

// ==================== 导入 ====================

const fileInputRef = ref(null);
const importing = ref(false);
const importError = ref("");
// 用 shallowRef 保存原始对象：避免 Vue 深代理把 File/嵌套对象变成 Proxy，
// 否则写入 IndexedDB 时会抛 DataCloneError
const pendingSnapshot = shallowRef(null);
const confirmOpen = ref(false);

/** 选择文件后先解析校验，再弹出二次确认 */
const handleFilePicked = async (e) => {
  const file = e.target.files?.[0];
  e.target.value = "";
  if (!file) return;
  importError.value = "";
  importing.value = true;
  try {
    const { parseBackupBytes, MAX_BACKUP_BYTES } = await loadBackupModule();
    if (file.size > MAX_BACKUP_BYTES) {
      importError.value = t("plugin.backup.errors.tooLarge");
      return;
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    const snapshot = await parseBackupBytes(bytes);
    pendingSnapshot.value = snapshot;
    confirmOpen.value = true;
  } catch (err) {
    console.error("解析备份失败:", err);
    importError.value = errorText(err);
  } finally {
    importing.value = false;
  }
};

/** 确认后用备份覆盖当前全部数据并刷新页面 */
const confirmImport = async () => {
  const snapshot = pendingSnapshot.value;
  if (!snapshot || importing.value) return;
  importing.value = true;
  importError.value = "";
  try {
    const entries = {
      config: snapshot.background,
      apps: snapshot.apps,
      searchConfig: snapshot.searchConfig,
      currentSlideIndex: 0,
    };
    if (snapshot.locale && isSupportedLocale(snapshot.locale)) {
      entries[LOCALE_STORAGE_KEY] = snapshot.locale;
    }
    await saveSettingsBatch(entries);
    confirmOpen.value = false;
    pendingSnapshot.value = null;
    location.reload();
  } catch (err) {
    console.error("写入备份失败:", err);
    confirmOpen.value = false;
    importError.value = t("plugin.backup.errors.writeFailed");
  } finally {
    importing.value = false;
  }
};

/** 取消导入确认 */
const cancelImport = () => {
  pendingSnapshot.value = null;
  importError.value = "";
};
</script>

<template>
  <div>
    <!-- 面板标题 -->
    <div class="mb-5">
      <h4 class="text-sm font-medium text-zinc-900">{{ t("plugin.title") }}</h4>
      <p class="mt-1 text-xs text-zinc-400">{{ t("plugin.description") }}</p>
    </div>

    <div class="space-y-5">
      <!-- 界面语言 -->
      <SettingRow :label="t('common.language')">
        <div class="w-44">
          <Select
            :model-value="locale"
            :options="SUPPORTED_LOCALES"
            size="sm"
            @update:model-value="changeLocale"
          />
        </div>
      </SettingRow>

      <!-- 数据备份 -->
      <div class="pt-4 border-t border-zinc-200">
        <h5 class="text-sm font-medium text-zinc-900">{{ t("plugin.backup.title") }}</h5>
        <p class="mt-1 text-xs text-zinc-400">{{ t("plugin.backup.description") }}</p>
      </div>

      <!-- 导出 -->
      <SettingRow :label="t('plugin.backup.exportLabel')">
        <div class="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="secondary"
            :loading="exporting === 'full'"
            :disabled="!!exporting"
            @click="handleExport(true)"
          >
            <template #icon><Download :size="14" /></template>
            {{ t("plugin.backup.exportFull") }}
          </Button>
          <Button
            size="sm"
            variant="secondary"
            :loading="exporting === 'config'"
            :disabled="!!exporting"
            @click="handleExport(false)"
          >
            <template #icon><Download :size="14" /></template>
            {{ t("plugin.backup.exportConfig") }}
          </Button>
        </div>
        <p
          v-if="exportMessage"
          class="mt-2 text-xs"
          :class="exportError ? 'text-red-500' : 'text-zinc-400'"
        >
          {{ exportMessage }}
        </p>
        <p v-else class="mt-2 text-xs text-zinc-400">
          {{ t("plugin.backup.exportHint") }}
        </p>
      </SettingRow>

      <!-- 导入 -->
      <SettingRow :label="t('plugin.backup.importLabel')">
        <div class="flex flex-wrap items-center gap-2">
          <Button
            size="sm"
            variant="secondary"
            :loading="importing"
            :disabled="importing"
            @click="fileInputRef?.click()"
          >
            <template #icon><Upload :size="14" /></template>
            {{ t("plugin.backup.importButton") }}
          </Button>
          <span class="text-xs text-zinc-400">{{ t("plugin.backup.importHint") }}</span>
        </div>
        <p v-if="importError" class="mt-2 text-xs text-red-500">{{ importError }}</p>
        <input
          ref="fileInputRef"
          type="file"
          accept=".zip,.json,application/zip,application/json"
          class="hidden"
          @change="handleFilePicked"
        />
      </SettingRow>
    </div>

    <!-- 导入二次确认 -->
    <Modal
      v-model:open="confirmOpen"
      :title="t('plugin.backup.importConfirmTitle')"
      type="warning"
      :ok-text="t('plugin.backup.importConfirmOk')"
      :cancel-text="t('common.cancel')"
      :confirm-loading="importing"
      :z-index="60"
      @ok="confirmImport"
      @cancel="cancelImport"
    >
      <p class="text-sm text-zinc-600">{{ t("plugin.backup.importConfirmMessage") }}</p>
    </Modal>
  </div>
</template>
