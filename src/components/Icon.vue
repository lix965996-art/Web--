<script setup lang="ts">
/**
 * 自制 inline SVG 图标系统
 * 1.5px 描边，圆角端点，与字体同色，便于控制尺寸/颜色
 * 设计原则：去"emoji 化"、去"AI 模板化"、去"通用 icon-font 化"
 */
import { computed } from "vue";

// IconName 联合类型：限定图标名称只能是预定义的值，提供类型安全
// 联合类型（Union Type）：值只能是列出的字符串之一
type IconName =
  | "dashboard"
  | "clipboard"
  | "book"
  | "warning"
  | "user"
  | "document"
  | "chat"
  | "gear"
  | "bell"
  | "search"
  | "eye"
  | "eye-off"
  | "check"
  | "close"
  | "plus"
  | "minus"
  | "chevron-right"
  | "chevron-left"
  | "arrow-right"
  | "arrow-up"
  | "arrow-down"
  | "pulse"
  | "clock"
  | "spark"
  | "cube"
  | "graduation"
  | "flask"
  | "pen"
  | "flag"
  | "trend-up"
  | "trend-down"
  | "pin"
  | "book-open"
  | "menu"
  | "refresh"
  | "send"
  | "export"
  | "eye-open"
  | "shield"
  | "circle"
  | "dot"
  | "edit"
  | "trash"
  | "library"
  | "lab"
  | "classroom"
  | "homework"
  | "meal"
  | "attendance"
  | "brain"
  | "magnify"
  | "openai"
  | "plug"
  | "filter"
  | "download";

// withDefaults(defineProps)：声明 props 并设置默认值
// size 默认 16px，stroke 默认 1.5px
const props = withDefaults(
  defineProps<{
    name: IconName;
    size?: number | string;
    stroke?: number | string;
  }>(),
  {
    size: 16,
    stroke: 1.5,
  },
);

const sizeStr = computed(() => {
  const s = typeof props.size === "number" ? `${props.size}px` : props.size;
  return s;
});

const sw = computed(() => String(props.stroke));
</script>

<template>
  <svg
    :width="sizeStr"
    :height="sizeStr"
    viewBox="0 0 24 24"
    fill="none"
    :stroke-width="sw"
    stroke="currentColor"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
    class="icon"
  >
    <!-- 数据大屏：4 宫格 -->
    <template v-if="name === 'dashboard'">
      <rect x="3" y="3" width="8" height="10" rx="0.5" />
      <rect x="13" y="3" width="8" height="6" rx="0.5" />
      <rect x="13" y="11" width="8" height="10" rx="0.5" />
      <rect x="3" y="15" width="8" height="6" rx="0.5" />
    </template>

    <!-- 学生成绩：带勾的剪贴板 -->
    <template v-else-if="name === 'clipboard'">
      <rect x="5" y="4" width="14" height="17" rx="0.5" />
      <rect x="9" y="2.5" width="6" height="3" rx="0.5" />
      <path d="M9 12.5l2 2 4-4" />
    </template>

    <!-- 课程管理：堆叠的书 -->
    <template v-else-if="name === 'book'">
      <path d="M4 5.5a1.5 1.5 0 0 1 1.5-1.5H11v14H5.5A1.5 1.5 0 0 1 4 16.5z" />
      <path
        d="M20 5.5a1.5 1.5 0 0 0-1.5-1.5H13v14h5.5a1.5 1.5 0 0 0 1.5-1.5z"
      />
    </template>

    <!-- 预警：三角警示 -->
    <template v-else-if="name === 'warning'">
      <path d="M12 3.5L21 19.5H3z" />
      <path d="M12 10v5" />
      <circle cx="12" cy="17.5" r="0.5" fill="currentColor" />
    </template>

    <!-- 画像：单人剪影（细线条） -->
    <template v-else-if="name === 'user'">
      <circle cx="12" cy="8" r="3.5" />
      <path d="M4.5 20c0-3.5 3.4-6 7.5-6s7.5 2.5 7.5 6" />
    </template>

    <!-- 干预报告：折角文档 -->
    <template v-else-if="name === 'document'">
      <path d="M6 3h8l4 4v13.5a.5.5 0 0 1-.5.5h-11a.5.5 0 0 1-.5-.5z" />
      <path d="M14 3v4h4" />
      <path d="M8.5 12h7M8.5 15.5h7M8.5 19h4.5" />
    </template>

    <!-- AI 问答：圆角对话气泡 -->
    <template v-else-if="name === 'chat'">
      <path
        d="M4 5.5A1.5 1.5 0 0 1 5.5 4h13A1.5 1.5 0 0 1 20 5.5V14a1.5 1.5 0 0 1-1.5 1.5H10l-4 4v-4H5.5A1.5 1.5 0 0 1 4 14z"
      />
    </template>

    <!-- AI 配置：齿轮 -->
    <template v-else-if="name === 'gear'">
      <circle cx="12" cy="12" r="3" />
      <path
        d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"
      />
    </template>

    <!-- 通知：钟铃 -->
    <template v-else-if="name === 'bell'">
      <path d="M6 8a6 6 0 0 1 12 0c0 5 2 6 2 6H4s2-1 2-6" />
      <path d="M10 19a2 2 0 0 0 4 0" />
    </template>

    <!-- 搜索：放大镜 -->
    <template v-else-if="name === 'search' || name === 'magnify'">
      <circle cx="11" cy="11" r="6.5" />
      <path d="M16 16l4.5 4.5" />
    </template>

    <!-- 眼睛 -->
    <template v-else-if="name === 'eye' || name === 'eye-open'">
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
      <circle cx="12" cy="12" r="3" />
    </template>

    <!-- 闭眼 -->
    <template v-else-if="name === 'eye-off'">
      <path d="M3 3l18 18" />
      <path
        d="M10.6 5.6A9.5 9.5 0 0 1 12 5c6.5 0 10 7 10 7a16.5 16.5 0 0 1-2.7 3.3"
      />
      <path
        d="M6.6 6.6A16.5 16.5 0 0 0 2 12s3.5 7 10 7a9.6 9.6 0 0 0 4.4-1.1"
      />
    </template>

    <!-- 对勾 -->
    <template v-else-if="name === 'check'">
      <path d="M4 12.5l5 5L20 6.5" />
    </template>

    <!-- 关闭 -->
    <template v-else-if="name === 'close'">
      <path d="M6 6l12 12M18 6L6 18" />
    </template>

    <!-- 加号 -->
    <template v-else-if="name === 'plus'">
      <path d="M12 5v14M5 12h14" />
    </template>

    <!-- 减号 -->
    <template v-else-if="name === 'minus'">
      <path d="M5 12h14" />
    </template>

    <!-- 右箭头 -->
    <template v-else-if="name === 'chevron-right'">
      <path d="M9 5l7 7-7 7" />
    </template>

    <!-- 左箭头 -->
    <template v-else-if="name === 'chevron-left'">
      <path d="M15 5l-7 7 7 7" />
    </template>

    <!-- 细箭头 -->
    <template v-else-if="name === 'arrow-right'">
      <path d="M4 12h16" />
      <path d="M14 6l6 6-6 6" />
    </template>

    <!-- 上箭头 -->
    <template v-else-if="name === 'arrow-up'">
      <path d="M12 4v16" />
      <path d="M6 10l6-6 6 6" />
    </template>

    <!-- 下箭头 -->
    <template v-else-if="name === 'arrow-down'">
      <path d="M12 4v16" />
      <path d="M6 14l6 6 6-6" />
    </template>

    <!-- 脉冲 -->
    <template v-else-if="name === 'pulse'">
      <path d="M3 12h4l2-6 4 12 2-6h6" />
    </template>

    <!-- 时钟 -->
    <template v-else-if="name === 'clock'">
      <circle cx="12" cy="12" r="9" />
      <path d="M12 7v5l3 2" />
    </template>

    <!-- AI 星点 -->
    <template v-else-if="name === 'spark' || name === 'brain'">
      <path d="M12 3l1.8 4.7L18.5 9l-4.7 1.3L12 15l-1.8-4.7L5.5 9l4.7-1.3z" />
      <path
        d="M19 16l.7 1.8L21.5 18.5l-1.8.7L19 21l-.7-1.8L16.5 18.5l1.8-.7z"
      />
    </template>

    <!-- 立方体（OpenAI 风） -->
    <template v-else-if="name === 'cube' || name === 'openai'">
      <path d="M12 3l8 4.5v9L12 21l-8-4.5v-9z" />
      <path d="M12 3v9M4 7.5l8 4.5M20 7.5l-8 4.5" />
    </template>

    <!-- 学位帽（替代 🎓） -->
    <template v-else-if="name === 'graduation'">
      <path d="M2 9l10-4 10 4-10 4z" />
      <path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5" />
      <path d="M22 9v5" />
    </template>

    <!-- 烧瓶 -->
    <template v-else-if="name === 'flask' || name === 'lab'">
      <path d="M9 3v6L4 18a2 2 0 0 0 1.7 3h12.6A2 2 0 0 0 20 18L15 9V3" />
      <path d="M8 3h8" />
    </template>

    <!-- 笔 -->
    <template v-else-if="name === 'pen' || name === 'edit'">
      <path d="M4 20l4-1L19 8l-3-3L5 16z" />
      <path d="M14 5l3 3" />
    </template>

    <!-- 旗 -->
    <template v-else-if="name === 'flag'">
      <path d="M5 21V4h12l-2 4 2 4H5" />
    </template>

    <!-- 上升趋势 -->
    <template v-else-if="name === 'trend-up'">
      <path d="M3 17l6-6 4 4 8-8" />
      <path d="M14 7h7v7" />
    </template>

    <!-- 下降趋势 -->
    <template v-else-if="name === 'trend-down'">
      <path d="M3 7l6 6 4-4 8 8" />
      <path d="M14 17h7v-7" />
    </template>

    <!-- 钉 -->
    <template v-else-if="name === 'pin'">
      <path d="M12 2v7l-4 4h8l-4-4V2" />
      <path d="M9 18h6v3H9z" />
    </template>

    <!-- 翻开的书 -->
    <template v-else-if="name === 'book-open'">
      <path d="M3 5h6a2 2 0 0 1 2 2v12a1.5 1.5 0 0 0-1.5-1.5H3z" />
      <path d="M21 5h-6a2 2 0 0 0-2 2v12a1.5 1.5 0 0 1 1.5-1.5H21z" />
    </template>

    <!-- 菜单（三横） -->
    <template v-else-if="name === 'menu'">
      <path d="M4 7h16M4 12h16M4 17h16" />
    </template>

    <!-- 刷新 -->
    <template v-else-if="name === 'refresh'">
      <path d="M20 12a8 8 0 1 1-2.34-5.66" />
      <path d="M20 4v5h-5" />
    </template>

    <!-- 发送 -->
    <template v-else-if="name === 'send'">
      <path d="M3 12l18-8-7 18-3-8z" />
    </template>

    <!-- 导出 -->
    <template v-else-if="name === 'export' || name === 'download'">
      <path d="M12 4v12" />
      <path d="M7 11l5 5 5-5" />
      <path d="M4 20h16" />
    </template>

    <!-- 盾形 -->
    <template v-else-if="name === 'shield'">
      <path d="M12 3l8 3v6c0 4.5-3.4 8.4-8 9-4.6-.6-8-4.5-8-9V6z" />
    </template>

    <!-- 空心圆 -->
    <template v-else-if="name === 'circle'">
      <circle cx="12" cy="12" r="9" />
    </template>

    <!-- 实心点 -->
    <template v-else-if="name === 'dot'">
      <circle cx="12" cy="12" r="3" fill="currentColor" />
    </template>

    <!-- 垃圾桶 -->
    <template v-else-if="name === 'trash'">
      <path d="M4 7h16" />
      <path d="M10 4h4l1 3H9z" />
      <path d="M6 7l1 13a1 1 0 0 0 1 1h8a1 1 0 0 0 1-1l1-13" />
    </template>

    <!-- 图书馆 -->
    <template v-else-if="name === 'library'">
      <rect x="3" y="4" width="3" height="16" />
      <rect x="7.5" y="6" width="3" height="14" />
      <path d="M12 5l5 1-2 14-5-1z" />
    </template>

    <!-- 教室 -->
    <template v-else-if="name === 'classroom'">
      <path d="M3 9l9-4 9 4-9 4z" />
      <path d="M7 11v5c0 1.5 2.2 3 5 3s5-1.5 5-3v-5" />
    </template>

    <!-- 作业 -->
    <template v-else-if="name === 'homework'">
      <rect x="5" y="3" width="14" height="18" rx="0.5" />
      <path d="M8 8h8M8 12h8M8 16h5" />
    </template>

    <!-- 食堂 -->
    <template v-else-if="name === 'meal'">
      <path d="M5 4v8a2 2 0 0 0 2 2v6" />
      <path d="M9 4v10" />
      <path d="M9 4v8a2 2 0 0 1-2 2" />
      <path d="M15 4c-1.5 1-2.5 3-2.5 5s1 3 2.5 3v8" />
    </template>

    <!-- 出勤 -->
    <template v-else-if="name === 'attendance'">
      <rect x="3" y="5" width="18" height="16" rx="0.5" />
      <path d="M3 10h18M8 3v4M16 3v4" />
      <path d="M8 14l2 2 4-4" />
    </template>

    <!-- 插头 -->
    <template v-else-if="name === 'plug'">
      <path d="M9 3v4M15 3v4" />
      <rect x="7" y="7" width="10" height="6" />
      <path d="M12 13v8" />
    </template>

    <!-- 筛选 -->
    <template v-else-if="name === 'filter'">
      <path d="M4 5h16l-6 8v6l-4-2v-4z" />
    </template>
  </svg>
</template>

<style scoped>
.icon {
  display: inline-block;
  vertical-align: -0.18em;
  flex-shrink: 0;
}
</style>
