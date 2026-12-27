<script setup>
import { useI18n } from "vue-i18n";
import { Select } from "../../components/index.js";
import SettingRow from "./SettingRow.vue";
import { SUPPORTED_LOCALES, changeLocale } from "../../i18n/index.js";

const { t, locale } = useI18n();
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
    </div>
  </div>
</template>
