<script setup>
import { ref, computed, watch, onMounted } from "vue";

const props = defineProps({
  rgba: {
    type: String,
    default: "rgba(0,0,0,1)",
  },
  size: {
    type: String,
    default: 'md',
    validator: (v) => ['sm', 'md'].includes(v)
  }
});
const emit = defineEmits(["update:rgba"]);

const sliderRef = ref(null);
const sliderWidth = ref(0);

const hex = ref("#000000");
const alpha = ref(1);

// 获取初始宽度
onMounted(() => {
  if (sliderRef.value) sliderWidth.value = sliderRef.value.clientWidth;
});

// 监听外部 Prop 同步内部状态
watch(
  () => props.rgba,
  (val) => {
    const parsed = parseRgba(val);
    if (!parsed) return;
    hex.value = rgbToHex(parsed.r, parsed.g, parsed.b);
    alpha.value = parsed.a;
  },
  { immediate: true },
);

// 1. 视觉：左侧不透明(1)，右侧透明(0)
const gradientStyle = computed(() => {
  const { r, g, b } = hexToRgb(hex.value);
  return {
    background: `linear-gradient(to right, rgba(${r},${g},${b},1), rgba(${r},${g},${b},0))`,
  };
});

// 2. 坐标映射：当 Alpha=1 时，滑块应该在最左边 (0px)
const barLeft = computed(() => {
  if (sliderWidth.value === 0) return 0;
  // 计算公式：(1 - Alpha) * Width
  return (1 - alpha.value) * sliderWidth.value;
});

const currentRgba = computed(() => {
  const { r, g, b } = hexToRgb(hex.value);
  return `rgba(${r},${g},${b},${Number(alpha.value.toFixed(2))})`;
});

function emitRgba() {
  emit("update:rgba", currentRgba.value);
}

// 3. 交互修正：点击右侧时 x 很大，计算出的 Alpha 应该很小
function updateAlpha(clientX) {
  if (!sliderRef.value) return;
  const rect = sliderRef.value.getBoundingClientRect();
  sliderWidth.value = rect.width; // 实时更新宽度避免缩放问题

  let x = clientX - rect.left;
  x = Math.max(0, Math.min(x, rect.width));

  // 核心逻辑：x=0 -> alpha=1; x=width -> alpha=0
  alpha.value = 1 - x / rect.width;
  emitRgba();
}

// 事件处理函数保持不变
function startDrag(e) {
  updateAlpha(e.clientX);
  const move = (ev) => updateAlpha(ev.clientX);
  const up = () => {
    window.removeEventListener("mousemove", move);
    window.removeEventListener("mouseup", up);
  };
  window.addEventListener("mousemove", move);
  window.addEventListener("mouseup", up);
}

// 转换工具函数
function parseRgba(str) {
  const m = str.match(
    /rgba?\(\s*(\d+)\s*,\s*(\d+)\s*,\s*(\d+)\s*(?:,\s*([\d.]+)\s*)?\)/,
  );
  if (!m) return null;
  return { r: +m[1], g: +m[2], b: +m[3], a: m[4] !== undefined ? +m[4] : 1 };
}
function hexToRgb(h) {
  const n = parseInt(h.slice(1), 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
function rgbToHex(r, g, b) {
  return "#" + [r, g, b].map((v) => v.toString(16).padStart(2, "0")).join("");
}
</script>

<template>
  <div class="flex items-center gap-2 w-full max-w-lg">
    <input
      type="color"
      :value="hex"
      @input="
        (e) => {
          hex = e.target.value;
          emitRgba();
        }
      "
      :class="[
        'p-0 border-0 rounded-lg cursor-pointer shrink-0',
        props.size === 'sm' ? 'w-7 h-7' : 'w-8 h-8'
      ]"
    />

    <div
      ref="sliderRef"
      :class="['relative flex-1 cursor-pointer group', props.size === 'sm' ? 'h-[28px]' : 'h-8']"
      @mousedown="startDrag"
    >
      <div
        class="relative w-full h-full rounded-lg overflow-hidden shadow-inner"
      >
        <div class="absolute inset-0 checkerboard"></div>
        <div class="absolute inset-0" :style="gradientStyle"></div>
        <div
          class="absolute inset-0 flex items-center justify-center pointer-events-none"
        >
          <span class="text-xs text-white drop-shadow-md">
            {{ currentRgba }}
          </span>
        </div>
      </div>

      <div
        class="absolute -top-px  w-1.5 bg-white shadow-[0_0_0_1px_rgba(0,0,0,0.2)] rounded-xs overflow-hidden border-gray-200 pointer-events-none"
        :style="{ left: `calc(${barLeft}px - 3px)`, height: 'calc(100% + 2px)' }"
      ></div>
    </div>
  </div>
</template>

<style scoped>
.checkerboard {
  background-image:
    linear-gradient(45deg, #ddd 25%, transparent 25%),
    linear-gradient(-45deg, #ddd 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, #ddd 75%),
    linear-gradient(-45deg, transparent 75%, #ddd 75%);
  background-size: 12px 12px;
  background-position:
    0 0,
    0 6px,
    6px -6px,
    -6px 0px;
  background-color: #fff;
}

input[type="color"]::-webkit-color-swatch-wrapper {
  padding: 0;
}

input[type="color"]::-webkit-color-swatch {
  border: none;
  border-radius: 6px; /* 跟外层统一 */
}
</style>
