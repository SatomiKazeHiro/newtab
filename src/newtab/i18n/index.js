import { createI18n } from "vue-i18n";
import zhCN from "./locales/zh-CN.json";
import en from "./locales/en.json";
import { getSettings, saveSettings } from "../../utils/db.js";

/** 支持的语言列表（语言名使用其自身语言，不做翻译） */
export const SUPPORTED_LOCALES = [
  { value: "zh-CN", label: "简体中文" },
  { value: "en", label: "English" },
];

/** 回退语言 */
export const FALLBACK_LOCALE = "zh-CN";

/** IndexedDB 中保存语言偏好的 key */
export const LOCALE_STORAGE_KEY = "locale";

/**
 * 根据浏览器语言推断默认语言：中文环境用 zh-CN，其余用 en
 * @returns {string}
 */
export const detectLocale = () => {
  const lang =
    (typeof navigator !== "undefined" &&
      (navigator.language || navigator.userLanguage)) ||
    "";
  return lang.toLowerCase().startsWith("zh") ? "zh-CN" : "en";
};

export const isSupportedLocale = (locale) =>
  SUPPORTED_LOCALES.some((item) => item.value === locale);

export const i18n = createI18n({
  legacy: false,
  globalInjection: true,
  locale: detectLocale(),
  fallbackLocale: FALLBACK_LOCALE,
  messages: {
    "zh-CN": zhCN,
    en,
  },
});

/** 切换当前语言并同步 <html lang>（不持久化） */
const applyLocale = (locale) => {
  i18n.global.locale.value = locale;
  if (typeof document !== "undefined") {
    document.documentElement.lang = locale;
    document.title = i18n.global.t("page.title");
  }
};

/**
 * 切换语言并持久化到 IndexedDB
 * @param {string} locale
 */
export const changeLocale = async (locale) => {
  if (!isSupportedLocale(locale)) return;
  applyLocale(locale);
  try {
    await saveSettings(locale, LOCALE_STORAGE_KEY);
  } catch (e) {
    console.error("Failed to save locale:", e);
  }
};

/** 启动时读取语言偏好；无有效记录则按浏览器语言回退 */
export const loadLocale = async () => {
  try {
    const saved = await getSettings(LOCALE_STORAGE_KEY);
    applyLocale(isSupportedLocale(saved) ? saved : detectLocale());
  } catch (e) {
    console.error("Failed to load locale:", e);
    applyLocale(detectLocale());
  }
};

/**
 * 内置实体（搜索引擎 / 内置应用）的展示名：按 id 查语言包，未配置则回退存储的 name
 * @param {string} namespace - 'engines' | 'apps'
 * @param {{id: string, name: string, builtin?: boolean}} entity
 * @param {string} fallback
 */
const resolveBuiltinLabel = (namespace, entity, fallback) => {
  const key = `${namespace}.${entity.id}`;
  if (entity.builtin && i18n.global.te(key)) {
    return i18n.global.t(key);
  }
  return fallback;
};

/** 搜索引擎展示名 */
export const engineLabel = (engine) =>
  resolveBuiltinLabel("engines", engine || {}, engine?.name || "");

/** 应用展示名 */
export const appLabel = (app) =>
  resolveBuiltinLabel("apps", app || {}, app?.name || "");
