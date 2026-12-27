/**
 * 首屏背景预加载：在 Vue 挂载前解码图片/轮播首图，
 * 让首帧直接呈现已就绪的背景，避免「深色底 → 慢速淡入」的闪烁感
 */

/**
 * 创建对象 URL 并完成图片解码
 * @param {Blob} blob
 * @returns {Promise<string|null>} 解码成功返回对象 URL，失败返回 null
 */
const decodeBlob = async (blob) => {
  const url = URL.createObjectURL(blob);
  try {
    const img = new Image();
    await new Promise((resolve, reject) => {
      img.onload = resolve;
      img.onerror = () => reject(new Error("image load failed"));
      img.src = url;
    });
    if (typeof img.decode === "function") {
      await img.decode().catch(() => {});
    }
    return url;
  } catch (e) {
    console.warn("首屏背景预加载失败:", e);
    URL.revokeObjectURL(url);
    return null;
  }
};

/**
 * 预加载首屏背景
 * @param {Object|null} config - 已迁移的背景配置
 * @param {number} [slideIndex=0] - 轮播当前索引
 * @returns {Promise<{bgType: 'image'|'slideshow', url: string, slideIndex?: number}|null>}
 */
export const prepareBootBackground = async (config, slideIndex = 0) => {
  if (!config) return null;

  if (config.bgType === "image" && config.imageFile) {
    const url = await decodeBlob(config.imageFile);
    return url ? { bgType: "image", url } : null;
  }

  if (config.bgType === "slideshow" && config.slideFiles?.length) {
    const index =
      Number.isInteger(slideIndex) &&
      slideIndex >= 0 &&
      slideIndex < config.slideFiles.length
        ? slideIndex
        : 0;
    const url = await decodeBlob(config.slideFiles[index]);
    return url ? { bgType: "slideshow", url, slideIndex: index } : null;
  }

  return null;
};
