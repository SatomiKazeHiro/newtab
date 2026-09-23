<script setup>
import { computed, ref, watch, onBeforeUnmount } from "vue";
import { Undo2, Upload, Images } from "@lucide/vue";
import { RadioGroup, Slider, Button } from "../../components/index.js";
import ColorPicker from "../ColorPicker.vue";
import SettingRow from "./SettingRow.vue";
import { DEFAULT_CSS_BG } from "../../../core/newtab/Background.js";

const props = defineProps({
  modelValue: {
    type: Object,
    required: true,
  },
});

const emit = defineEmits(["update:modelValue"]);

// 本地配置
const localConfig = computed({
  get() {
    return props.modelValue;
  },
  set(val) {
    emit("update:modelValue", val);
  },
});

// 背景模式选项
const bgTypeOptions = [
  { label: "CSS 背景", value: "css" },
  { label: "单张图片", value: "image" },
  { label: "单个视频", value: "video" },
  { label: "图片轮播", value: "slideshow" },
];

// CSS 背景预览值（配置缺失时回退到默认渐变）
const cssBgPreview = computed(() => localConfig.value.cssBg || DEFAULT_CSS_BG);

// 重置 CSS 背景为默认渐变
const resetCssBg = () => {
  localConfig.value.cssBg = DEFAULT_CSS_BG;
};

const imageInputRef = ref(null);
const videoInputRef = ref(null);
const slidesInputRef = ref(null);

// 文件大小限制
const SIZE_LIMITS = {
  image: 5 * 1024 * 1024, // 图片 5MB
  video: 30 * 1024 * 1024, // 视频 30MB
};

// 文件校验：类型必须匹配目标模式，且不超过大小限制
const validateFile = (file, kind) => {
  if (!file.type.startsWith(`${kind}/`)) {
    alert(`文件 ${file.name} 不是有效的${kind === "image" ? "图片" : "视频"}文件`);
    return false;
  }
  if (file.size > SIZE_LIMITS[kind]) {
    alert(
      `文件 ${file.name} 太大！${kind === "image" ? "图片不能超过 5MB" : "视频不能超过 30MB"}`,
    );
    return false;
  }
  return true;
};

// 图片变更处理（仅写入 imageFile，不影响其他模式的配置）
const handleImageChange = (e) => {
  const file = e.target.files?.[0];
  if (file && validateFile(file, "image")) {
    localConfig.value.imageFile = file;
  }
  e.target.value = "";
};

// 视频变更处理（仅写入 videoFile，不影响其他模式的配置）
const handleVideoChange = (e) => {
  const file = e.target.files?.[0];
  if (file && validateFile(file, "video")) {
    localConfig.value.videoFile = file;
  }
  e.target.value = "";
};

// 轮播图片变更处理（仅写入 slideFiles）
const handleSlidesChange = (e) => {
  const files = e.target.files;
  if (!files || files.length === 0) return;

  const validFiles = Array.from(files).filter((f) => validateFile(f, "image"));
  if (validFiles.length > 0) {
    localConfig.value.slideFiles = validFiles;
  }
  e.target.value = "";
};

// 文件预览 URL（随文件变化重建，卸载时释放，避免内存泄漏）
const imagePreviewUrl = ref("");
const videoPreviewUrl = ref("");
const slidesPreviewUrls = ref([]);

const revokeUrl = (urlRef) => {
  if (urlRef.value) {
    URL.revokeObjectURL(urlRef.value);
    urlRef.value = "";
  }
};

const revokeSlidesPreview = () => {
  slidesPreviewUrls.value.forEach((u) => URL.revokeObjectURL(u));
  slidesPreviewUrls.value = [];
};

watch(
  () => localConfig.value.imageFile,
  (file) => {
    revokeUrl(imagePreviewUrl);
    if (file) imagePreviewUrl.value = URL.createObjectURL(file);
  },
  { immediate: true },
);

watch(
  () => localConfig.value.videoFile,
  (file) => {
    revokeUrl(videoPreviewUrl);
    if (file) videoPreviewUrl.value = URL.createObjectURL(file);
  },
  { immediate: true },
);

watch(
  () => localConfig.value.slideFiles,
  (slides) => {
    revokeSlidesPreview();
    if (slides?.length) {
      slidesPreviewUrls.value = slides.map((f) => URL.createObjectURL(f));
    }
  },
  { immediate: true },
);

onBeforeUnmount(() => {
  revokeUrl(imagePreviewUrl);
  revokeUrl(videoPreviewUrl);
  revokeSlidesPreview();
});
</script>

<template>
  <div>
    <!-- 面板标题 -->
    <div class="mb-5">
      <h4 class="text-sm font-medium text-zinc-900">背景设置</h4>
      <p class="mt-1 text-xs text-zinc-400">自定义新标签页的背景、遮罩与模糊效果</p>
    </div>

    <div class="space-y-5">
      <!-- 遮罩颜色 -->
      <SettingRow label="遮罩颜色">
        <ColorPicker v-model:rgba="localConfig.maskColor" size="sm" />
      </SettingRow>

      <!-- 模糊度 -->
      <SettingRow label="模糊度">
        <div class="flex items-center gap-3">
          <Slider
            v-model:value="localConfig.blur"
            :min="0"
            :max="50"
            :step="1"
            className="flex-1"
          />
          <span class="text-xs text-zinc-500 w-10 text-right tabular-nums">{{ localConfig.blur }}px</span>
        </div>
      </SettingRow>

      <!-- 背景模式 -->
      <SettingRow label="背景模式">
        <RadioGroup
          v-model:value="localConfig.bgType"
          :options="bgTypeOptions"
          option-type="button"
          size="sm"
        />
      </SettingRow>

      <!-- CSS 背景预览 -->
      <SettingRow v-if="localConfig.bgType === 'css'" label="背景预览" top>
        <div
          class="h-28 rounded-lg border border-zinc-200"
          :style="{ background: cssBgPreview }"
        ></div>
      </SettingRow>

      <!-- CSS 背景自定义 -->
      <SettingRow v-if="localConfig.bgType === 'css'" label="自定义样式" top>
        <textarea
          v-model="localConfig.cssBg"
          rows="3"
          spellcheck="false"
          placeholder="CSS background 值，如 linear-gradient(...)"
          class="w-full px-2 py-1.5 text-xs font-mono leading-relaxed rounded-md border border-zinc-200 bg-white text-zinc-900 placeholder-zinc-400 focus:outline-none focus:ring-1 focus:ring-zinc-500 focus:border-zinc-500 resize-y"
        ></textarea>
        <div class="mt-2 flex justify-end">
          <Button size="sm" variant="secondary" @click="resetCssBg">
            <template #icon><Undo2 :size="14" /></template>
            重置默认
          </Button>
        </div>
      </SettingRow>

      <!-- 单张图片 -->
      <SettingRow v-if="localConfig.bgType === 'image'" label="上传图片" top>
        <input
          ref="imageInputRef"
          type="file"
          class="hidden"
          accept="image/*"
          @change="handleImageChange"
        />
        <Button size="sm" variant="secondary" @click="imageInputRef?.click()">
          <template #icon><Upload :size="14" /></template>
          选择图片
        </Button>
        <div v-if="localConfig.imageFile" class="mt-2 text-xs text-zinc-500">
          已选择: {{ localConfig.imageFile.name }}
        </div>
        <div v-else class="mt-2 text-xs text-zinc-400">未选择任何文件</div>
        <!-- 图片预览 -->
        <div
          v-if="imagePreviewUrl"
          class="mt-2 h-28 w-fit max-w-full overflow-hidden rounded-lg border border-zinc-200"
        >
          <img :src="imagePreviewUrl" class="h-full object-cover" />
        </div>
      </SettingRow>

      <!-- 单个视频 -->
      <SettingRow v-if="localConfig.bgType === 'video'" label="上传视频" top>
        <input
          ref="videoInputRef"
          type="file"
          class="hidden"
          accept="video/*"
          @change="handleVideoChange"
        />
        <Button size="sm" variant="secondary" @click="videoInputRef?.click()">
          <template #icon><Upload :size="14" /></template>
          选择视频
        </Button>
        <div v-if="localConfig.videoFile" class="mt-2 text-xs text-zinc-500">
          已选择: {{ localConfig.videoFile.name }}
        </div>
        <div v-else class="mt-2 text-xs text-zinc-400">未选择任何文件</div>
        <!-- 视频预览 -->
        <div
          v-if="videoPreviewUrl"
          class="mt-2 h-28 w-fit max-w-full overflow-hidden rounded-lg border border-zinc-200"
        >
          <video :src="videoPreviewUrl" muted autoplay loop class="h-full"></video>
        </div>
      </SettingRow>

      <!-- 轮播设置 -->
      <template v-if="localConfig.bgType === 'slideshow'">
        <SettingRow label="轮播图片" top>
          <input
            ref="slidesInputRef"
            type="file"
            multiple
            class="hidden"
            accept="image/*"
            @change="handleSlidesChange"
          />
          <Button size="sm" variant="secondary" @click="slidesInputRef?.click()">
            <template #icon><Images :size="14" /></template>
            选择图片
          </Button>
          <div v-if="localConfig.slideFiles?.length" class="mt-2 text-xs text-zinc-500">
            已选择 {{ localConfig.slideFiles.length }} 张图片
          </div>
          <div v-else class="mt-2 text-xs text-zinc-400">未选择任何文件</div>
          <!-- 轮播图片缩略图 -->
          <div v-if="slidesPreviewUrls.length" class="mt-2 grid grid-cols-4 gap-2">
            <img
              v-for="url in slidesPreviewUrls"
              :key="url"
              :src="url"
              class="h-14 w-full object-cover rounded-md border border-zinc-200"
            />
          </div>
        </SettingRow>

        <SettingRow label="轮播间隔">
          <div class="flex items-center gap-2">
            <input
              type="number"
              v-model.number="localConfig.slideshowInterval"
              step="1000"
              min="1000"
              class="w-20 h-[28px] px-2 text-xs rounded-md border border-zinc-200 bg-white text-zinc-900 focus:outline-none focus:ring-1 focus:ring-zinc-500 focus:border-zinc-500 tabular-nums"
            />
            <span class="text-xs text-zinc-400">ms</span>
          </div>
        </SettingRow>
      </template>
    </div>
  </div>
</template>
