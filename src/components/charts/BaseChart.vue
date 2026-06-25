<script setup lang="ts">
/**
 * 图表容器 · 颜色继承自新设计令牌
 * 浅色（不再用深色 #0f172a 暗背景）
 */
import { nextTick, onBeforeUnmount, onMounted, ref, watch } from "vue";
import * as echarts from "echarts/core";
import {
  BarChart,
  HeatmapChart,
  LineChart,
  PieChart,
  RadarChart,
} from "echarts/charts";
import {
  AriaComponent,
  GridComponent,
  LegendComponent,
  MarkLineComponent,
  TitleComponent,
  TooltipComponent,
  VisualMapComponent,
} from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import type { ECharts, EChartsOption } from "echarts";

echarts.use([             // 按需引入（Tree-shaking），只注册用到的图表类型和组件，减小打包体积
  LineChart,
  BarChart,
  PieChart,
  RadarChart,
  HeatmapChart,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  MarkLineComponent,
  VisualMapComponent,
  TitleComponent,
  AriaComponent,
  CanvasRenderer,
]);

// withDefaults + defineProps：Vue 3 声明带默认值的类型安全 props
const props = withDefaults(
  defineProps<{
    option: EChartsOption;   // ECharts 配置项，父组件通过 v-bind:option 传入
    height?: string;         // 图表容器高度
    ariaLabel?: string;      // 无障碍标签
  }>(),
  {
    height: "360px",
    ariaLabel: "数据图表",
  },
);

const chartEl = ref<HTMLDivElement>();
let chart: ECharts | undefined;
let resizeObserver: ResizeObserver | undefined;

function renderChart() {
  if (!chartEl.value) return;
  chart ??= echarts.init(chartEl.value, undefined, { renderer: "canvas" }); // ??= 空值合并赋值：仅在 chart 为 null/undefined 时初始化
  chart.setOption(props.option, { notMerge: true }); // notMerge: true 替换整个 option，而非合并
}

function resizeChart() {
  chart?.resize();
}

onMounted(async () => {
  await nextTick();
  renderChart();
  resizeObserver = new ResizeObserver(resizeChart);
  if (chartEl.value) resizeObserver.observe(chartEl.value);
  window.addEventListener("resize", resizeChart);
  // 横竖屏旋转兜底（部分移动浏览器不触发 window.resize）
  window.addEventListener("orientationchange", () => {
    window.setTimeout(resizeChart, 200);
  });
});

watch(
  () => props.option,
  async () => {
    await nextTick();
    renderChart();
  },
  { deep: true },
);

onBeforeUnmount(() => {
  resizeObserver?.disconnect();
  window.removeEventListener("resize", resizeChart);
  window.removeEventListener("orientationchange", resizeChart);
  chart?.dispose();
  chart = undefined;
});

defineExpose({
  /** 获取 ECharts 实例，供外部按需增量更新 option */
  getChart: (): ECharts | undefined => chart,
  /** 主动触发 resize（外部 layout 变化时调用） */
  resize: resizeChart,
});
</script>

<template>
  <div
    ref="chartEl"
    class="base-chart"
    :style="{ height }"
    role="img"
    :aria-label="ariaLabel"
  ></div>
</template>

<style scoped>
.base-chart {
  width: 100%;
  min-height: 240px;
}
</style>
