import { ref, computed } from 'vue';
import { getSettings, saveSettings } from '../../utils/db.js';
import {
  SEARCH_CONFIG_VERSION,
  createDefaultSearchConfig,
  migrateSearchConfig,
} from '../../core/newtab/Search.js';

import baiduIcon from '../assets/icon/baidu.svg';
import googleIcon from '../assets/icon/google.svg';
import bingIcon from '../assets/icon/bing.svg';

// 内置图标令牌 → 打包资源映射
const BUILTIN_ICONS = {
  google: googleIcon,
  bing: bingIcon,
  baidu: baiduIcon,
};

/**
 * 解析引擎图标：'builtin:<key>' 令牌解析为打包资源，dataURL 原样返回
 * @param {string} icon
 * @returns {string} 可用于 <img src> 的地址
 */
export const resolveEngineIcon = (icon) => {
  if (icon?.startsWith('builtin:')) {
    return BUILTIN_ICONS[icon.slice('builtin:'.length)] || '';
  }
  return icon || '';
};

// 初始值使用默认引擎作为兜底：正常情况下 main.js 挂载前会通过 loadEngine() 覆盖为持久化配置
const _engines = ref(createDefaultSearchConfig().engines);

/** 全部搜索引擎（响应式，只读） */
export const engines = computed(() => _engines.value);

const _currentId = ref('bing');

/** 当前选中引擎的 id；写入时校验并持久化整个搜索配置 */
export const currentEngine = computed({
  get() {
    return _currentId.value;
  },
  set(val) {
    if (_engines.value.some((e) => e.id === val)) {
      _currentId.value = val;
      persist();
    }
  },
});

// 将当前状态写入 IndexedDB（深拷贝去除响应式代理）
const persist = () => {
  const config = JSON.parse(
    JSON.stringify({
      version: SEARCH_CONFIG_VERSION,
      currentId: _currentId.value,
      engines: _engines.value,
    }),
  );
  return saveSettings(config, 'searchConfig');
};

/**
 * 加载搜索配置：读取 'searchConfig'，兼容迁移旧版 'searchEngine'（字符串）
 * 首次运行时播种默认引擎并写入存储
 */
export const loadEngine = async () => {
  const raw = await getSettings('searchConfig');
  const legacy = await getSettings('searchEngine');
  const config = migrateSearchConfig(raw, legacy);
  _engines.value = config.engines;
  _currentId.value = config.currentId;
  if (!raw) await persist();
};

/**
 * 全量保存搜索配置（设置面板使用），保存前清洗并同步响应式状态
 * @param {{currentId: string, engines: Array}} config
 * @returns {Promise<Object>} 规范化后的配置
 */
export const saveSearchConfig = async (config) => {
  const normalized = migrateSearchConfig(JSON.parse(JSON.stringify(config)));
  _engines.value = normalized.engines;
  _currentId.value = normalized.currentId;
  await persist();
  return normalized;
};

export { createDefaultSearchConfig };
