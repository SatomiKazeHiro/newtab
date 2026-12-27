/**
 * 数据备份（导入 / 导出）
 *
 * 备份为 ZIP 包：`backup.json`（清单与全部配置）+ `assets/`（背景图片 / 视频 / 轮播图）。
 * - 媒体文件使用 STORE（不压缩）打包：图片与视频本身已压缩，避免无意义的 CPU 开销
 * - 同时支持「仅配置」：同一份清单 JSON（`includesMedia: false`，媒体字段为空）直接导出为 .json
 * - 导入时严格校验清单、路径与各类资源大小上限，全部通过后再由调用方原子写入 IndexedDB
 *
 * 清单结构（schemaVersion = 1）：
 * ```json
 * {
 *   "format": "newtab-backup",
 *   "schemaVersion": 1,
 *   "exportedAt": "2026-12-27T03:45:00.000Z",
 *   "includesMedia": true,
 *   "data": {
 *     "background": {
 *       "bgType": "image", "cssBg": "...", "maskColor": "...", "blur": 0,
 *       "slideshowInterval": 10000,
 *       "imageFile": { "asset": "assets/bg-image-1-a.png" },
 *       "videoFile": null,
 *       "slideFiles": []
 *     },
 *     "apps": { "rows": 3, "cols": 5, "list": [] },
 *     "searchConfig": { "version": 1, "currentId": "bing", "engines": [] },
 *     "preferences": { "locale": "zh-CN" }
 *   },
 *   "assets": [
 *     { "path": "assets/bg-image-1-a.png", "name": "a.png", "type": "image/png", "size": 123 }
 *   ]
 * }
 * ```
 */

import { zip, unzip } from "fflate";
import { migrateBgConfig, DEFAULT_CSS_BG, BgType } from "./Background.js";
import {
  SEARCH_CONFIG_VERSION,
  isValidEngineUrl,
} from "./Search.js";

/** 备份格式标识 */
export const BACKUP_FORMAT = "newtab-backup";

/** 备份清单结构版本（独立于 searchConfig.version） */
export const BACKUP_SCHEMA_VERSION = 1;

/** ZIP 包内的清单文件名 */
export const BACKUP_JSON_NAME = "backup.json";

const MB = 1024 * 1024;

/** 单个备份文件（zip / json）大小上限 */
export const MAX_BACKUP_BYTES = 256 * MB;

/** 清单 JSON 大小上限（含内嵌的图标 dataURL） */
export const MAX_CONFIG_JSON_BYTES = 16 * MB;

/** 解压后所有条目总大小上限（防 zip 炸弹） */
const MAX_UNCOMPRESSED_BYTES = 256 * MB;

/** 压缩包内条目数量上限 */
const MAX_ARCHIVE_ENTRIES = 600;

const MAX_APP_COUNT = 500;
const MAX_ENGINE_COUNT = 100;
const MAX_SLIDE_COUNT = 300;
const MAX_GRID_SIZE = 20;

/** 媒体类别规则：前缀、大小上限、MIME 前缀 */
const MEDIA_RULES = {
  image: { prefix: "bg-image", maxBytes: 5 * MB, typePrefix: "image/" },
  video: { prefix: "bg-video", maxBytes: 30 * MB, typePrefix: "video/" },
  slide: { prefix: "slide", maxBytes: 5 * MB, typePrefix: "image/" },
};

/** 备份相关错误：code 对应 i18n 文案（plugin.backup.errors.<code>） */
export class BackupError extends Error {
  /**
   * @param {string} code
   * @param {Record<string, string>} [params]
   */
  constructor(code, params = {}) {
    super(code);
    this.name = "BackupError";
    this.code = code;
    this.params = params;
  }
}

const isPlainObject = (val) =>
  val !== null && typeof val === "object" && !Array.isArray(val);

/** 判断字符串是否为 http/https 链接 */
const isHttpUrl = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch {
    return false;
  }
};

/** 图标字段合法：空、内置令牌或内嵌图片 dataURL */
const isSafeIcon = (icon) => {
  if (icon === "") return true;
  if (icon.startsWith("builtin:")) {
    return /^builtin:[A-Za-z0-9_-]+$/.test(icon);
  }
  return /^data:image\/[a-z0-9.+-]+;base64,/i.test(icon);
};

/** 资源路径合法：位于 assets/ 下、无目录穿越或非法分隔符 */
const isSafeAssetPath = (path) => {
  if (typeof path !== "string" || path.length > 200) return false;
  if (!path.startsWith("assets/") || path.includes("\\") || /[\x00-\x1f]/.test(path)) {
    return false;
  }
  return path
    .split("/")
    .every((seg) => seg.length > 0 && seg !== "." && seg !== "..");
};

/** 清理文件名，保留可读性，同时避免路径分隔符与非法字符 */
const sanitizeBaseName = (name, fallback) => {
  let base = String(name || "").split(/[\\/]/).pop() || "";
  base = base
    .replace(/[\x00-\x1f<>:"|?*]/g, "_")
    .replace(/^\.+/, "")
    .trim();
  if (!base) base = fallback;
  if (base.length > 64) {
    const dot = base.lastIndexOf(".");
    const ext = dot > 0 && base.length - dot <= 10 ? base.slice(dot) : "";
    base = base.slice(0, 64 - ext.length) + ext;
  }
  return base;
};

const MIME_EXT = {
  "image/png": "png",
  "image/jpeg": "jpg",
  "image/gif": "gif",
  "image/webp": "webp",
  "image/svg+xml": "svg",
  "video/mp4": "mp4",
  "video/webm": "webm",
};

const clampInt = (value, min, max, fallback) => {
  if (!Number.isFinite(value)) return fallback;
  const n = Math.trunc(value);
  if (n < min || n > max) return fallback;
  return n;
};

/**
 * 构建备份清单与资源文件（不打包、不落盘）
 * @param {{background?: Object, apps?: Object, searchConfig?: Object, locale?: string|null}} snapshot
 * @param {{includeMedia?: boolean}} [options]
 * @returns {Promise<{manifest: Object, files: Record<string, Uint8Array>}>}
 */
export async function buildBackup(snapshot, { includeMedia = true } = {}) {
  const files = {};
  const assets = [];
  let assetIndex = 0;

  /** 把 Blob/File 写入 assets/ 并返回清单引用 */
  const addAsset = async (blob, category) => {
    if (!blob || typeof blob.arrayBuffer !== "function") return null;
    const rule = MEDIA_RULES[category];
    if (blob.size > rule.maxBytes) {
      throw new BackupError("tooLarge", { name: blob.name || rule.prefix });
    }
    const type = blob.type || "application/octet-stream";
    if (!type.startsWith(rule.typePrefix)) {
      throw new BackupError("invalidAsset", { name: blob.name || rule.prefix });
    }
    const bytes = new Uint8Array(await blob.arrayBuffer());
    assetIndex += 1;
    const ext = MIME_EXT[type] || "bin";
    const fallback = `${rule.prefix}-${assetIndex}.${ext}`;
    const safeName = sanitizeBaseName(blob.name, fallback);
    const path = `assets/${rule.prefix}-${assetIndex}-${safeName}`;
    files[path] = bytes;
    assets.push({
      path,
      name: blob.name || safeName,
      type,
      size: bytes.length,
    });
    return { asset: path };
  };

  const bgRaw = migrateBgConfig(snapshot?.background || {}) || {};

  let imageFile = null;
  let videoFile = null;
  let slideFiles = [];
  if (includeMedia) {
    imageFile = await addAsset(bgRaw.imageFile, "image");
    videoFile = await addAsset(bgRaw.videoFile, "video");
    if (Array.isArray(bgRaw.slideFiles)) {
      for (const file of bgRaw.slideFiles) {
        const ref = await addAsset(file, "slide");
        if (ref) slideFiles.push(ref);
      }
    }
  }

  const background = {
    bgType: Object.values(BgType).includes(bgRaw.bgType) ? bgRaw.bgType : BgType.CSS,
    cssBg: typeof bgRaw.cssBg === "string" && bgRaw.cssBg ? bgRaw.cssBg : DEFAULT_CSS_BG,
    maskColor:
      typeof bgRaw.maskColor === "string" ? bgRaw.maskColor : "rgba(0,0,0,0.15)",
    blur: Number.isFinite(bgRaw.blur) && bgRaw.blur >= 0 ? bgRaw.blur : 0,
    slideshowInterval:
      Number.isFinite(bgRaw.slideshowInterval) && bgRaw.slideshowInterval > 0
        ? bgRaw.slideshowInterval
        : 10000,
    imageFile,
    videoFile,
    slideFiles,
  };

  // 应用与搜索配置是纯 JSON，深拷贝去掉 Vue Proxy
  const apps = snapshot?.apps
    ? JSON.parse(JSON.stringify(snapshot.apps))
    : { rows: 3, cols: 5, list: [] };
  const searchConfig = snapshot?.searchConfig
    ? JSON.parse(JSON.stringify(snapshot.searchConfig))
    : { version: SEARCH_CONFIG_VERSION, currentId: "bing", engines: [] };

  const manifest = {
    format: BACKUP_FORMAT,
    schemaVersion: BACKUP_SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    includesMedia: includeMedia,
    data: {
      background,
      apps,
      searchConfig,
      preferences: {
        locale: typeof snapshot?.locale === "string" ? snapshot.locale : null,
      },
    },
    assets,
  };

  return { manifest, files };
}

/**
 * 把清单与资源打包为 ZIP（媒体 STORE，清单 deflate）
 * @param {Object} manifest
 * @param {Record<string, Uint8Array>} files
 * @returns {Promise<Uint8Array>}
 */
export function packBackupZip(manifest, files) {
  const encoder = new TextEncoder();
  const jsonBytes = encoder.encode(JSON.stringify(manifest, null, 2));
  /** @type {Record<string, [Uint8Array, Object]>} */
  const entries = {
    [BACKUP_JSON_NAME]: [jsonBytes, { level: 6 }],
  };
  for (const [path, bytes] of Object.entries(files || {})) {
    entries[path] = [bytes, { level: 0 }];
  }
  return new Promise((resolve, reject) => {
    zip(entries, { os: 3 }, (err, data) => {
      if (err) {
        reject(new BackupError("invalidArchive"));
      } else {
        resolve(data);
      }
    });
  });
}

/**
 * 校验清单并还原为可直接写入存储的快照
 * @param {Object} manifest
 * @param {Map<string, Uint8Array>|null} assetFiles - 压缩包内资源内容；纯 JSON 导入时为 null
 * @returns {{background: Object, apps: Object, searchConfig: Object, locale: string|null}}
 */
function validateManifest(manifest, assetFiles) {
  if (!isPlainObject(manifest)) throw new BackupError("invalidFormat");
  if (manifest.format !== BACKUP_FORMAT) throw new BackupError("invalidFormat");
  if (!Number.isInteger(manifest.schemaVersion)) {
    throw new BackupError("invalidFormat");
  }
  if (manifest.schemaVersion > BACKUP_SCHEMA_VERSION) {
    throw new BackupError("unsupportedVersion");
  }
  if (manifest.schemaVersion < 1) throw new BackupError("unsupportedVersion");
  // 目前仅 schemaVersion = 1，后续低版本迁移在此按版本链处理

  const data = manifest.data;
  if (!isPlainObject(data)) throw new BackupError("invalidFormat");

  // ---------- 资源索引 ----------
  if (!Array.isArray(manifest.assets)) throw new BackupError("invalidFormat");
  /** @type {Map<string, {path: string, name: string, type: string, size: number}>} */
  const assetMeta = new Map();
  for (const item of manifest.assets) {
    if (
      !isPlainObject(item) ||
      !isSafeAssetPath(item.path) ||
      typeof item.name !== "string" ||
      typeof item.type !== "string" ||
      !Number.isFinite(item.size) ||
      item.size < 0
    ) {
      throw new BackupError("invalidData", { section: "assets" });
    }
    if (assetMeta.has(item.path)) {
      throw new BackupError("invalidArchive");
    }
    assetMeta.set(item.path, {
      path: item.path,
      name: item.name,
      type: item.type,
      size: item.size,
    });
  }

  const resolveMediaRef = (ref, category) => {
    if (ref === null || ref === undefined) return null;
    if (!isPlainObject(ref) || typeof ref.asset !== "string") {
      throw new BackupError("invalidData", { section: "background" });
    }
    const path = ref.asset;
    const meta = assetMeta.get(path);
    const bytes = assetFiles?.get(path);
    if (!meta || !bytes) {
      throw new BackupError("missingAsset", { path });
    }
    const rule = MEDIA_RULES[category];
    if (!meta.type.startsWith(rule.typePrefix)) {
      throw new BackupError("invalidAsset", { name: meta.name });
    }
    if (bytes.length > rule.maxBytes) {
      throw new BackupError("tooLarge", { name: meta.name });
    }
    if (meta.size !== bytes.length) {
      throw new BackupError("invalidAsset", { name: meta.name });
    }
    const filename = sanitizeBaseName(meta.name, path.split("/").pop());
    return new File([bytes], filename, { type: meta.type });
  };

  // ---------- 背景配置 ----------
  const bgRaw = data.background === undefined ? {} : data.background;
  if (!isPlainObject(bgRaw)) {
    throw new BackupError("invalidData", { section: "background" });
  }
  const bgType = Object.values(BgType).includes(bgRaw.bgType)
    ? bgRaw.bgType
    : BgType.CSS;
  const cssBg =
    typeof bgRaw.cssBg === "string" && bgRaw.cssBg.trim()
      ? bgRaw.cssBg
      : DEFAULT_CSS_BG;
  const maskColor =
    typeof bgRaw.maskColor === "string" ? bgRaw.maskColor : "rgba(0,0,0,0.15)";
  const blur =
    Number.isFinite(bgRaw.blur) && bgRaw.blur >= 0 ? bgRaw.blur : 0;
  const slideshowInterval =
    Number.isFinite(bgRaw.slideshowInterval) && bgRaw.slideshowInterval >= 1000
      ? bgRaw.slideshowInterval
      : 10000;

  const imageFile = resolveMediaRef(bgRaw.imageFile, "image");
  const videoFile = resolveMediaRef(bgRaw.videoFile, "video");
  let slideFiles = [];
  if (bgRaw.slideFiles !== undefined && bgRaw.slideFiles !== null) {
    if (!Array.isArray(bgRaw.slideFiles)) {
      throw new BackupError("invalidData", { section: "background" });
    }
    if (bgRaw.slideFiles.length > MAX_SLIDE_COUNT) {
      throw new BackupError("invalidData", { section: "background" });
    }
    slideFiles = bgRaw.slideFiles.map((ref) => {
      const file = resolveMediaRef(ref, "slide");
      if (!file) throw new BackupError("invalidData", { section: "background" });
      return file;
    });
  }

  const background = {
    bgType,
    cssBg,
    maskColor,
    blur,
    slideshowInterval,
    imageFile,
    videoFile,
    slideFiles,
  };

  // ---------- 应用 ----------
  const appsRaw = data.apps;
  if (!isPlainObject(appsRaw) || !Array.isArray(appsRaw.list)) {
    throw new BackupError("invalidData", { section: "apps" });
  }
  if (appsRaw.list.length > MAX_APP_COUNT) {
    throw new BackupError("invalidData", { section: "apps" });
  }
  const apps = {
    rows: clampInt(appsRaw.rows, 1, MAX_GRID_SIZE, 3),
    cols: clampInt(appsRaw.cols, 1, MAX_GRID_SIZE, 5),
    list: appsRaw.list.map((app) => {
      if (
        !isPlainObject(app) ||
        typeof app.id !== "string" ||
        !app.id ||
        typeof app.name !== "string" ||
        typeof app.url !== "string" ||
        typeof app.icon !== "string" ||
        !isSafeIcon(app.icon)
      ) {
        throw new BackupError("invalidData", { section: "apps" });
      }
      const url = app.url.trim();
      if (url !== "" && !isHttpUrl(url)) {
        throw new BackupError("invalidData", { section: "apps" });
      }
      return {
        id: app.id,
        name: app.name,
        url,
        icon: app.icon,
        builtin: Boolean(app.builtin),
      };
    }),
  };

  // ---------- 搜索引擎 ----------
  const searchRaw = data.searchConfig;
  if (
    !isPlainObject(searchRaw) ||
    !Array.isArray(searchRaw.engines) ||
    searchRaw.engines.length === 0 ||
    searchRaw.engines.length > MAX_ENGINE_COUNT
  ) {
    throw new BackupError("invalidData", { section: "searchConfig" });
  }
  const engineIds = new Set();
  const engines = searchRaw.engines.map((engine) => {
    if (
      !isPlainObject(engine) ||
      typeof engine.id !== "string" ||
      !engine.id ||
      typeof engine.name !== "string" ||
      typeof engine.url !== "string" ||
      !isValidEngineUrl(engine.url) ||
      engineIds.has(engine.id)
    ) {
      throw new BackupError("invalidData", { section: "searchConfig" });
    }
    const icon = typeof engine.icon === "string" ? engine.icon : "";
    if (!isSafeIcon(icon)) {
      throw new BackupError("invalidData", { section: "searchConfig" });
    }
    engineIds.add(engine.id);
    return {
      id: engine.id,
      name: engine.name,
      url: engine.url,
      icon,
      builtin: Boolean(engine.builtin),
    };
  });
  const currentId = engineIds.has(searchRaw.currentId)
    ? searchRaw.currentId
    : engines[0].id;
  const searchConfig = {
    version: SEARCH_CONFIG_VERSION,
    currentId,
    engines,
  };

  // ---------- 偏好 ----------
  const prefs = isPlainObject(data.preferences) ? data.preferences : {};
  const locale = typeof prefs.locale === "string" ? prefs.locale : null;

  return { background, apps, searchConfig, locale };
}

/** 解析纯 JSON 备份（仅配置） */
function parseConfigJson(bytes) {
  if (bytes.length > MAX_CONFIG_JSON_BYTES) {
    throw new BackupError("tooLarge");
  }
  let text;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    throw new BackupError("invalidArchive");
  }
  let manifest;
  try {
    manifest = JSON.parse(text);
  } catch {
    throw new BackupError("invalidArchive");
  }
  return validateManifest(manifest, null);
}

/** 解析 ZIP 备份 */
function parseZip(bytes) {
  return new Promise((resolve, reject) => {
    let violation = null;
    let entryCount = 0;
    let totalUncompressed = 0;

    unzip(
      bytes,
      {
        filter: (info) => {
          entryCount += 1;
          if (entryCount > MAX_ARCHIVE_ENTRIES) {
            violation = "tooLarge";
            return false;
          }
          const name = info.name;
          // 跳过目录条目
          if (name.endsWith("/")) return false;
          if (name === BACKUP_JSON_NAME) {
            if (info.originalSize > MAX_CONFIG_JSON_BYTES) {
              violation = "tooLarge";
              return false;
            }
          } else if (name.startsWith("assets/")) {
            if (!isSafeAssetPath(name)) {
              violation = "invalidArchive";
              return false;
            }
            if (info.originalSize > MEDIA_RULES.video.maxBytes) {
              violation = "tooLarge";
              return false;
            }
          } else {
            // 忽略未知条目（README 等），不参与解压
            return false;
          }
          totalUncompressed += info.originalSize;
          if (totalUncompressed > MAX_UNCOMPRESSED_BYTES) {
            violation = "tooLarge";
            return false;
          }
          return true;
        },
      },
      (err, data) => {
        if (err) {
          reject(new BackupError("invalidArchive"));
          return;
        }
        if (violation) {
          reject(new BackupError(violation));
          return;
        }
        try {
          const jsonBytes = data[BACKUP_JSON_NAME];
          if (!jsonBytes) throw new BackupError("invalidFormat");

          let manifest;
          try {
            const text = new TextDecoder("utf-8", { fatal: true }).decode(jsonBytes);
            manifest = JSON.parse(text);
          } catch {
            throw new BackupError("invalidArchive");
          }

          const assetFiles = new Map();
          for (const [name, content] of Object.entries(data)) {
            if (name === BACKUP_JSON_NAME) continue;
            if (!isSafeAssetPath(name)) continue;
            assetFiles.set(name, content);
          }

          resolve(validateManifest(manifest, assetFiles));
        } catch (e) {
          reject(e instanceof BackupError ? e : new BackupError("invalidArchive"));
        }
      }
    );
  });
}

/**
 * 解析备份文件内容（自动识别 ZIP 完整备份 / 纯 JSON 配置）
 * @param {Uint8Array|ArrayBuffer} input
 * @returns {Promise<{background: Object, apps: Object, searchConfig: Object, locale: string|null}>}
 */
export async function parseBackupBytes(input) {
  const bytes = input instanceof Uint8Array ? input : new Uint8Array(input);
  if (!bytes.length) throw new BackupError("invalidArchive");
  if (bytes.length > MAX_BACKUP_BYTES) throw new BackupError("tooLarge");

  const isZip =
    bytes[0] === 0x50 &&
    bytes[1] === 0x4b &&
    (bytes[2] === 0x03 || bytes[2] === 0x05 || bytes[2] === 0x07);

  if (isZip) return parseZip(bytes);
  return parseConfigJson(bytes);
}
