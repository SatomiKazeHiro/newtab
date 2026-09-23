/**
 * 搜索引擎数据模型
 *
 * 持久化结构（IndexedDB key: 'searchConfig'，全量 JSON 可序列化，
 * 便于将来导入导出或同步到服务器）：
 *
 * ```js
 * {
 *   version: 1,            // 结构版本号，用于将来迁移
 *   currentId: 'bing',     // 当前选中引擎的 id
 *   engines: [
 *     {
 *       id: 'google',                           // 内置引擎用稳定 id；自定义引擎用 uuid
 *       name: '谷歌',
 *       url: 'https://www.google.com/search?q=%s', // %s 为搜索词占位符
 *       icon: 'builtin:google',                 // 内置图标令牌；自定义为 dataURL 字符串
 *       builtin: true,                          // 内置引擎不可删除
 *     },
 *   ],
 * }
 * ```
 */

/** 当前搜索配置结构版本号 @type {number} */
export const SEARCH_CONFIG_VERSION = 1;

/** 搜索词占位符（与 Chrome 自定义搜索引擎约定一致） @type {string} */
export const QUERY_PLACEHOLDER = '%s';

/**
 * 内置搜索引擎列表
 * @readonly
 * @type {ReadonlyArray<{id: string, name: string, url: string, icon: string, builtin: true}>}
 */
export const DEFAULT_SEARCH_ENGINES = Object.freeze([
  {
    id: 'google',
    name: '谷歌',
    url: 'https://www.google.com/search?q=%s',
    icon: 'builtin:google',
    builtin: true,
  },
  {
    id: 'bing',
    name: '必应',
    url: 'https://www.bing.com/search?q=%s',
    icon: 'builtin:bing',
    builtin: true,
  },
  {
    id: 'baidu',
    name: '百度',
    url: 'https://www.baidu.com/s?wd=%s',
    icon: 'builtin:baidu',
    builtin: true,
  },
]);

/**
 * 创建默认搜索配置（首次安装播种用）
 * @param {string} [currentId='bing'] - 初始选中的引擎 id
 * @returns {{version: number, currentId: string, engines: Array}}
 */
export function createDefaultSearchConfig(currentId = 'bing') {
  return {
    version: SEARCH_CONFIG_VERSION,
    currentId,
    engines: DEFAULT_SEARCH_ENGINES.map((e) => ({ ...e })),
  };
}

/**
 * 迁移/清洗搜索配置
 * - 无新结构数据时播种默认引擎；旧版 'searchEngine'（字符串）映射为 currentId
 * - 有新结构数据时过滤非法项、补齐字段，并保证 currentId 指向存在的引擎
 * @param {Object|null|undefined} raw - 从 'searchConfig' 读取的原始数据
 * @param {string|null|undefined} legacyCurrentId - 旧版 'searchEngine' key 保存的引擎值
 * @returns {{version: number, currentId: string, engines: Array}} 规范化后的配置
 */
export function migrateSearchConfig(raw, legacyCurrentId) {
  if (!raw || !Array.isArray(raw.engines) || raw.engines.length === 0) {
    const config = createDefaultSearchConfig();
    if (legacyCurrentId && config.engines.some((e) => e.id === legacyCurrentId)) {
      config.currentId = legacyCurrentId;
    }
    return config;
  }

  const engines = raw.engines
    .filter((e) => e && e.id && e.name && typeof e.url === 'string')
    .map((e) => ({
      id: String(e.id),
      name: String(e.name),
      url: e.url,
      icon: typeof e.icon === 'string' ? e.icon : '',
      builtin: Boolean(e.builtin),
    }));

  if (engines.length === 0) return createDefaultSearchConfig();

  const currentId = engines.some((e) => e.id === raw.currentId)
    ? raw.currentId
    : engines[0].id;

  return { version: SEARCH_CONFIG_VERSION, currentId, engines };
}

/**
 * 校验引擎 URL 是否合法：http(s) 协议且包含 %s 占位符
 * @param {string} url
 * @returns {boolean}
 */
export function isValidEngineUrl(url) {
  if (typeof url !== 'string' || !url.includes(QUERY_PLACEHOLDER)) return false;
  try {
    const u = new URL(url.replace(QUERY_PLACEHOLDER, 'test'));
    return u.protocol === 'http:' || u.protocol === 'https:';
  } catch {
    return false;
  }
}

/**
 * 用引擎 URL 模板拼接搜索地址
 * @param {{url: string}} engine
 * @param {string} query - 搜索词（内部会做 encodeURIComponent）
 * @returns {string}
 */
export function buildSearchUrl(engine, query) {
  const encoded = encodeURIComponent(query);
  if (engine.url.includes(QUERY_PLACEHOLDER)) {
    return engine.url.split(QUERY_PLACEHOLDER).join(encoded);
  }
  // 兜底：无占位符时按旧版前缀方式拼接
  return engine.url + encoded;
}

/**
 * 搜索引擎配置类
 * 管理搜索引擎列表和当前选中项
 */
export class Search {
  /** 当前选中引擎的 id @type {string} */
  currentId = 'bing';

  /** 引擎列表 @type {Array} */
  engines = createDefaultSearchConfig().engines;

  /**
   * 创建 Search 实例
   * @param {Partial<Search>} [init] - 初始配置
   */
  constructor(init = {}) {
    this.applyConfig(init);
  }

  // ==================== 配置管理 ====================

  /**
   * 应用配置
   * @param {Object} config
   */
  applyConfig(config = {}) {
    if (config.currentId !== undefined) this.currentId = config.currentId;
    // 兼容旧字段名 currentEngine
    if (config.currentEngine !== undefined) this.currentId = config.currentEngine;
    if (Array.isArray(config.engines)) this.engines = config.engines;
  }

  /**
   * 设置当前引擎
   * @param {string} engineId
   */
  setEngine(engineId) {
    this.currentId = engineId;
  }

  /**
   * 获取当前引擎 id
   * @returns {string}
   */
  getEngine() {
    return this.currentId;
  }

  // ==================== 持久化 ====================

  /**
   * 从存储加载配置
   * @param {Storage} storage
   * @param {string} key
   */
  loadConfig(storage, key) {
    try {
      const raw = storage.getItem(key);
      if (raw) {
        this.applyConfig(migrateSearchConfig(JSON.parse(raw)));
      }
    } catch (e) {
      console.error('Failed to load search config:', e);
    }
  }

  /**
   * 保存配置到存储
   * @param {Storage} storage
   * @param {string} key
   */
  saveConfig(storage, key) {
    try {
      storage.setItem(key, JSON.stringify(this.toJSON()));
    } catch (e) {
      console.error('Failed to save search config:', e);
    }
  }

  // ==================== 序列化 ====================

  /**
   * 转换为纯对象
   * @returns {Object}
   */
  toJSON() {
    return {
      version: SEARCH_CONFIG_VERSION,
      currentId: this.currentId,
      engines: this.engines,
    };
  }
}
