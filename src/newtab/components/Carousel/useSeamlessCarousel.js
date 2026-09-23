import { ref, computed } from 'vue';

/**
 * 无缝轮播逻辑 Composable
 * @param {Object} options - 配置选项
 * @param {number} options.length - 轮播项数量
 * @param {number} options.interval - 自动播放间隔（毫秒）
 * @returns {Object} 轮播控制 API
 */
export function useSeamlessCarousel(options) {
  const { length, interval = 5000 } = options;

  /* ================= 状态 ================= */
  const current = ref(1);
  const isAnimating = ref(false);
  const paused = ref(false);
  let intervalId = null;

  /* ================= 计算属性 ================= */
  const realIndex = computed(() => {
    if (current.value === 0) return length - 1;
    if (current.value === length + 1) return 0;
    return current.value - 1;
  });

  /* ================= 自动播放 ================= */
  const startAutoPlay = () => {
    if (intervalId) clearInterval(intervalId);
    if (interval && length > 1) {
      intervalId = setInterval(() => {
        if (!paused.value) {
          slideTo(current.value + 1);
        }
      }, interval);
    }
  };

  const stopAutoPlay = () => {
    if (intervalId) {
      clearInterval(intervalId);
      intervalId = null;
    }
  };

  /* ================= 切换入口 ================= */
  const slideTo = (next) => {
    if (isAnimating.value || length <= 1) return;
    isAnimating.value = true;
    current.value = next;
  };

  const goNext = () => slideTo(current.value + 1);
  const goPrev = () => slideTo(current.value - 1);
  const goTo = (index) => slideTo(index + 1);

  /* ================= 无缝瞬移 ================= */
  const onTransitionEnd = () => {
    isAnimating.value = false;
    if (current.value === 0) {
      current.value = length;
    } else if (current.value === length + 1) {
      current.value = 1;
    }
  };

  /* ================= 暂停/恢复 ================= */
  const pause = () => {
    paused.value = true;
  };

  const resume = () => {
    paused.value = false;
  };

  // 启动自动播放
  startAutoPlay();

  return {
    current,
    isAnimating,
    realIndex,
    goNext,
    goPrev,
    goTo,
    onTransitionEnd,
    pause,
    resume,
    startAutoPlay,
    stopAutoPlay
  };
}
