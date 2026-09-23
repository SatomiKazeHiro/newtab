import { Background, BgType } from './Background';
import { Search } from './Search';

/**
 * 应用配置类
 */
export class App {
  rows = 3;
  cols = 5;
  list = [];
}

/**
 * 配置变更回调类型
 * @callback ConfigChangeCallback
 * @param {string} key - 变更的配置键
 * @param {*} value - 新值
 * @param {*} oldValue - 旧值
 */

/**
 * 统一管理所有配置的类
 * 支持持久化、变更监听和模块化管理
 */
export class Setting {
  // 配置模块注册表
  static #registry = new Map([
    ['background', Background],
    ['search', Search],
    ['app', App],
  ]);

  // 实例属性
  #configs = new Map();
  #storage = null;
  #storageKey = 'app-settings';
  #listeners = new Map();
  #isLoaded = false;

  /**
   * @param {Object} options
   * @param {Storage} [options.storage=localStorage] - 存储后端
   * @param {string} [options.storageKey='app-settings'] - 存储键名
   */
  constructor(options = {}) {
    this.#storage = options.storage || localStorage;
    this.#storageKey = options.storageKey || 'app-settings';
    this.#initConfigs();
  }

  // ==================== 静态方法 ====================

  /**
   * 注册新的配置模块
   * @param {string} key - 模块标识
   * @param {Function} ConfigClass - 配置类
   */
  static register(key, ConfigClass) {
    Setting.#registry.set(key, ConfigClass);
  }

  /**
   * 获取已注册的模块类
   * @param {string} key
   * @returns {Function|undefined}
   */
  static getRegistered(key) {
    return Setting.#registry.get(key);
  }

  /**
   * 获取所有已注册的模块
   * @returns {Map<string, Function>}
   */
  static getRegistry() {
    return Setting.#registry;
  }

  // ==================== Getter ====================

  get background() {
    return this.#configs.get('background');
  }

  get search() {
    return this.#configs.get('search');
  }

  get isLoaded() {
    return this.#isLoaded;
  }

  // ==================== 配置管理 ====================

  /**
   * 获取指定配置模块
   * @param {string} key - 模块名，如 'background'
   * @returns {*|undefined}
   */
  get(key) {
    return this.#configs.get(key);
  }

  /**
   * 更新指定配置
   * @param {string} key - 模块名
   * @param {Object} config - 新的配置值
   * @param {boolean} [apply=true] - 是否立即应用
   */
  set(key, config, apply = true) {
    const module = this.#configs.get(key);
    if (!module) {
      console.warn(`Unknown config module: ${key}`);
      return false;
    }

    const oldValue = module.toJSON?.() || { ...module };

    if (apply && module.applyConfig) {
      module.applyConfig(config);
    } else {
      Object.assign(module, config);
    }

    this.#emitChange(key, module, oldValue);
    return true;
  }

  /**
   * 重置指定模块到默认值
   * @param {string} key
   */
  reset(key) {
    const ConfigClass = Setting.#registry.get(key);
    if (ConfigClass) {
      const oldValue = this.#configs.get(key);
      this.#configs.set(key, new ConfigClass());
      this.#emitChange(key, this.#configs.get(key), oldValue);
    }
  }

  /**
   * 重置所有配置
   */
  resetAll() {
    for (const key of this.#configs.keys()) {
      this.reset(key);
    }
  }

  // ==================== 持久化 ====================

  /**
   * 从存储加载所有配置
   * @returns {boolean}
   */
  loadConfig() {
    try {
      const raw = this.#storage.getItem(this.#storageKey);
      if (raw) {
        const data = JSON.parse(raw);
        for (const [key, value] of Object.entries(data)) {
          if (this.#configs.has(key) && value) {
            const module = this.#configs.get(key);
            if (module.loadConfig) {
              // 如果模块有自己的加载方法，传入子存储
              module.loadConfig(this.#storage, `${this.#storageKey}-${key}`);
            } else if (module.applyConfig) {
              module.applyConfig(value);
            } else {
              Object.assign(module, value);
            }
          }
        }
      }
      this.#isLoaded = true;
      this.#emitChange('loaded', true, false);
      return true;
    } catch (e) {
      console.error('Failed to load settings:', e);
      return false;
    }
  }

  /**
   * 保存所有配置到存储
   * @returns {boolean}
   */
  saveConfig() {
    try {
      const data = this.toJSON();
      this.#storage.setItem(this.#storageKey, JSON.stringify(data));
      
      // 同时让各模块保存自己的特殊数据（如 Blob）
      for (const [key, module] of this.#configs) {
        if (module.saveConfig) {
          module.saveConfig(this.#storage, `${this.#storageKey}-${key}`);
        }
      }
      
      this.#emitChange('saved', Date.now(), null);
      return true;
    } catch (e) {
      console.error('Failed to save settings:', e);
      return false;
    }
  }

  /**
   * 异步保存（防抖动）
   * @param {number} [delay=300] - 延迟毫秒
   * @returns {Promise<boolean>}
   */
  saveConfigDebounced(delay = 300) {
    clearTimeout(this._saveTimer);
    return new Promise((resolve) => {
      this._saveTimer = setTimeout(() => {
        resolve(this.saveConfig());
      }, delay);
    });
  }

  // ==================== 事件监听 ====================

  /**
   * 监听配置变更
   * @param {string} key - 模块名或 'loaded' | 'saved' | '*'
   * @param {ConfigChangeCallback} callback
   * @returns {Function} 取消订阅函数
   */
  on(key, callback) {
    if (!this.#listeners.has(key)) {
      this.#listeners.set(key, new Set());
    }
    this.#listeners.get(key).add(callback);
    return () => this.off(key, callback);
  }

  off(key, callback) {
    this.#listeners.get(key)?.delete(callback);
  }

  #emitChange(key, value, oldValue) {
    const data = { key, value, oldValue, timestamp: Date.now() };
    
    // 触发特定监听
    this.#listeners.get(key)?.forEach(cb => {
      try {
        cb(key, value, oldValue);
      } catch (e) {
        console.error(`Setting listener error for ${key}:`, e);
      }
    });

    // 触发通配符监听
    this.#listeners.get('*')?.forEach(cb => {
      try {
        cb(key, value, oldValue);
      } catch (e) {
        console.error('Setting wildcard listener error:', e);
      }
    });
  }

  // ==================== 序列化 ====================

  /**
   * 转换为纯对象
   * @returns {Object}
   */
  toJSON() {
    const result = {};
    for (const [key, module] of this.#configs) {
      result[key] = module.toJSON ? module.toJSON() : { ...module };
    }
    return result;
  }

  /**
   * @deprecated 使用 toJSON()
   */
  toString() {
    return JSON.stringify(this.toJSON());
  }

  // ==================== 私有方法 ====================

  #initConfigs() {
    for (const [key, ConfigClass] of Setting.#registry) {
      this.#configs.set(key, new ConfigClass());
    }
  }
}

// 导出便捷函数

/**
 * 创建并加载设置的快捷函数
 * @param {Object} options
 * @returns {Setting}
 */
export function createSetting(options = {}) {
  const setting = new Setting(options);
  setting.loadConfig();
  return setting;
}

// 重新导出配置模块
export { Background, BgType };
export { Search };
