/**
 * 背景类型枚举
 * @readonly
 * @enum {string}
 */
export const BgType = {
  IMAGE: 'image',
  VIDEO: 'video',
  SLIDESHOW: 'slideshow',
  CSS: 'css',
};

/**
 * 默认 CSS 背景：macOS 风格的多色渐变（橙 → 粉 → 紫 → 蓝的网格渐变）
 * @type {string}
 */
export const DEFAULT_CSS_BG =
  'radial-gradient(at 0% 20%, #00c6ff 0px, transparent 50%), ' +
  'radial-gradient(at 70% 0%, #0072ff 0px, transparent 55%), ' +
  'radial-gradient(at 100% 60%, #3a7bd5 0px, transparent 45%), ' +
  'radial-gradient(at 40% 90%, #00d2ff 0px, transparent 50%), ' +
  'radial-gradient(at 95% 95%, #c084fc 0px, transparent 35%) #020b18';

/**
 * 迁移旧版背景配置：bgFile（image/video 共用）与 bgSlides → 按模式独立字段
 * @param {Object} config - 从存储读取的原始配置
 * @returns {Object} 迁移后的配置（新对象，不修改入参）
 */
export function migrateBgConfig(config) {
  if (!config) return config;
  const next = { ...config };

  // bgFile 旧版被 image/video 两种模式共用，按文件真实类型归属到对应字段
  if (next.bgFile) {
    const file = next.bgFile;
    if (file.type?.startsWith('video/')) {
      if (!next.videoFile) next.videoFile = file;
    } else if (!next.imageFile) {
      next.imageFile = file;
    }
    delete next.bgFile;
  }

  if (next.bgSlides) {
    if (!next.slideFiles?.length) next.slideFiles = next.bgSlides;
    delete next.bgSlides;
  }

  return next;
}

/**
 * 背景配置类
 * 管理背景状态、轮播逻辑和资源生命周期
 */
export class Background {
  // 配置属性（每种背景模式使用独立字段，切换模式互不影响）
  bgType = BgType.CSS;
  imageFile = null;
  videoFile = null;
  slideFiles = [];
  cssBg = DEFAULT_CSS_BG;
  maskColor = 'rgba(0,0,0,0.1)';
  blur = 0;
  slideshowInterval = 10000;

  // 运行时状态（不序列化）
  #currentUrl = '';
  #currentSlideIndex = 0;
  #slideshowTimer = null;
  #isPlaying = false;
  #eventListeners = new Map();

  /**
   * 创建 Background 实例
   * @param {Partial<Background>} [init] - 初始配置
   */
  constructor(init = {}) {
    this.#applyConfig(init);
  }

  // ==================== Getter / Setter ====================

  get currentUrl() {
    return this.#currentUrl;
  }

  get currentSlideIndex() {
    return this.#currentSlideIndex;
  }

  get isSlideshowPlaying() {
    return this.#isPlaying;
  }

  get isVideo() {
    return this.bgType === BgType.VIDEO;
  }

  get hasBackground() {
    return Boolean(this.#currentUrl);
  }

  // ==================== 事件系统 ====================

  /**
   * 监听背景变化事件
   * @param {string} event - 事件名: 'change' | 'slideChange' | 'playStateChange'
   * @param {Function} callback
   * @returns {Function} 取消订阅函数
   */
  on(event, callback) {
    if (!this.#eventListeners.has(event)) {
      this.#eventListeners.set(event, new Set());
    }
    this.#eventListeners.get(event).add(callback);
    return () => this.off(event, callback);
  }

  off(event, callback) {
    this.#eventListeners.get(event)?.delete(callback);
  }

  #emit(event, data) {
    this.#eventListeners.get(event)?.forEach(cb => {
      try {
        cb(data);
      } catch (e) {
        console.error(`Background event handler error:`, e);
      }
    });
  }

  // ==================== 核心逻辑 ====================

  /**
   * 应用背景配置
   * @param {Partial<Background>} config
   */
  applyConfig(config) {
    this.stopSlideshow();
    this.#revokeCurrentUrl();
    this.#applyConfig(config);
    this.#activateBackground();
  }

  /**
   * 从持久化存储加载配置
   * @param {Storage} [storage=localStorage]
   * @param {string} [key='bg-config']
   */
  loadConfig(storage = localStorage, key = 'bg-config') {
    try {
      const raw = storage.getItem(key);
      if (raw) {
        const parsed = JSON.parse(raw);
        // 注意: File/Blob 对象无法从 JSON 恢复，需要外部处理
        this.#applyConfig(parsed);
        return true;
      }
    } catch (e) {
      console.error('Failed to load background config:', e);
    }
    return false;
  }

  /**
   * 保存配置到持久化存储
   * @param {Storage} [storage=localStorage]
   * @param {string} [key='bg-config']
   */
  saveConfig(storage = localStorage, key = 'bg-config') {
    try {
      const data = this.toJSON();
      storage.setItem(key, JSON.stringify(data));
      return true;
    } catch (e) {
      console.error('Failed to save background config:', e);
    }
    return false;
  }

  /**
   * 启动轮播
   * @param {number} [startIndex] - 起始索引
   */
  startSlideshow(startIndex) {
    if (this.bgType !== BgType.SLIDESHOW) return;
    if (!this.slideFiles?.length) return;

    this.stopSlideshow();

    if (typeof startIndex === 'number') {
      this.#currentSlideIndex = Math.max(0, Math.min(startIndex, this.slideFiles.length - 1));
    }

    this.#isPlaying = true;
    this.#showCurrentSlide();
    this.#slideshowTimer = setInterval(() => {
      this.nextSlide();
    }, this.slideshowInterval);

    this.#emit('playStateChange', { playing: true });
  }

  /**
   * 停止轮播
   */
  stopSlideshow() {
    if (this.#slideshowTimer) {
      clearInterval(this.#slideshowTimer);
      this.#slideshowTimer = null;
    }
    if (this.#isPlaying) {
      this.#isPlaying = false;
      this.#emit('playStateChange', { playing: false });
    }
  }

  /**
   * 切换到下一张
   */
  nextSlide() {
    if (!this.slideFiles?.length) return;
    this.#currentSlideIndex = (this.#currentSlideIndex + 1) % this.slideFiles.length;
    this.#showCurrentSlide();
  }

  /**
   * 切换到上一张
   */
  prevSlide() {
    if (!this.slideFiles?.length) return;
    this.#currentSlideIndex = (this.#currentSlideIndex - 1 + this.slideFiles.length) % this.slideFiles.length;
    this.#showCurrentSlide();
  }

  /**
   * 跳转到指定幻灯片
   * @param {number} index
   */
  goToSlide(index) {
    if (!this.slideFiles?.length) return;
    if (index < 0 || index >= this.slideFiles.length) return;
    this.#currentSlideIndex = index;
    this.#showCurrentSlide();
  }

  /**
   * 销毁实例，清理资源
   */
  destroy() {
    this.stopSlideshow();
    this.#revokeCurrentUrl();
    this.#eventListeners.clear();
  }

  // ==================== 序列化 ====================

  /**
   * 转换为纯对象（用于序列化）
   * @returns {Object}
   */
  toJSON() {
    return {
      bgType: this.bgType,
      cssBg: this.cssBg,
      maskColor: this.maskColor,
      blur: this.blur,
      slideshowInterval: this.slideshowInterval,
      currentSlideIndex: this.#currentSlideIndex,
      // 注意: imageFile / videoFile / slideFiles 是 Blob/File 对象，无法直接序列化
      // 需要外部处理（如保存到 IndexedDB 或转换为 DataURL）
    };
  }

  /**
   * @deprecated 使用 toJSON()
   */
  toString() {
    return JSON.stringify(this.toJSON());
  }

  // ==================== 私有方法 ====================

  #applyConfig(config) {
    if (config.bgType !== undefined) this.bgType = config.bgType;
    if (config.imageFile !== undefined) this.imageFile = config.imageFile;
    if (config.videoFile !== undefined) this.videoFile = config.videoFile;
    if (config.slideFiles !== undefined) this.slideFiles = config.slideFiles;
    if (config.cssBg !== undefined) this.cssBg = config.cssBg;
    if (config.maskColor !== undefined) this.maskColor = config.maskColor;
    if (config.blur !== undefined) this.blur = config.blur;
    if (config.slideshowInterval !== undefined) this.slideshowInterval = config.slideshowInterval;
    if (config.currentSlideIndex !== undefined) {
      this.#currentSlideIndex = config.currentSlideIndex;
    }
  }

  #activateBackground() {
    switch (this.bgType) {
      case BgType.CSS:
        // CSS 背景无需加载资源，由渲染层直接使用 cssBg
        break;
      case BgType.SLIDESHOW:
        if (this.slideFiles?.length > 0) {
          this.startSlideshow();
        }
        break;
      case BgType.VIDEO:
        if (this.videoFile) {
          this.#currentUrl = URL.createObjectURL(this.videoFile);
        }
        break;
      case BgType.IMAGE:
      default:
        if (this.imageFile) {
          this.#currentUrl = URL.createObjectURL(this.imageFile);
        }
        break;
    }
    this.#emit('change', { type: this.bgType, url: this.#currentUrl });
  }

  #showCurrentSlide() {
    this.#revokeCurrentUrl();
    const blob = this.slideFiles[this.#currentSlideIndex];
    if (blob) {
      this.#currentUrl = URL.createObjectURL(blob);
      this.#emit('slideChange', {
        index: this.#currentSlideIndex,
        url: this.#currentUrl,
        total: this.slideFiles.length,
      });
      this.#emit('change', { type: BgType.SLIDESHOW, url: this.#currentUrl });
    }
  }

  #revokeCurrentUrl() {
    if (this.#currentUrl) {
      URL.revokeObjectURL(this.#currentUrl);
      this.#currentUrl = '';
    }
  }
}
