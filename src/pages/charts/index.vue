<script setup lang="ts">
import { computed } from "vue";
import type { EChartsOption } from "echarts";
import BaseChart from "@/components/charts/BaseChart.vue";
import { useCourseStore } from "@/stores/course";
import { useChartResponsive } from "@/composables/useChartResponsive";
import DataRibbon from "@/components/DataRibbon.vue";

defineOptions({ name: "ChartsPage" });

const courseStore = useCourseStore();
const { isCompact, axisFontSize, gridPadding } = useChartResponsive();
const gpaData = [
  { semester: "2023 秋", gpa: 3.2, rank: 15 },
  { semester: "2024 春", gpa: 3.5, rank: 12 },
  { semester: "2024 秋", gpa: 3.1, rank: 18 },
  { semester: "2025 春", gpa: 3.6, rank: 10 },
  { semester: "2025 秋", gpa: 3.8, rank: 8 },
];

const ACCENT = "#1E3A8A";
const WARN = "#B45309";

const lineOption = computed<EChartsOption>(() => ({
  tooltip: { trigger: "axis" },
  legend: {
    data: ["GPA", "班级排名"],
    ...(isCompact.value
      ? { orient: "vertical", right: 8, top: "middle" }
      : { bottom: 0 }),
    textStyle: { color: "#3A3F4B", fontSize: axisFontSize.value },
    itemWidth: 10,
    itemHeight: 10,
  },
  grid: { ...gridPadding.value, containLabel: true },
  xAxis: {
    type: "category",
    data: gpaData.map((item) => item.semester),
    axisLabel: {
      color: "#6B7280",
      fontFamily: "JetBrains Mono, monospace",
      fontSize: axisFontSize.value,
    },
    axisLine: { lineStyle: { color: "#E2E4E9" } },
    axisTick: { show: false },
  },
  yAxis: [
    {
      type: "value",
      name: "GPA",
      min: 0,
      max: 4,
      nameTextStyle: { color: "#6B7280", fontSize: axisFontSize.value },
      axisLabel: {
        color: "#6B7280",
        fontFamily: "JetBrains Mono, monospace",
        fontSize: axisFontSize.value,
      },
      splitLine: { lineStyle: { color: "#F1F2F5" } },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    {
      type: "value",
      name: "排名",
      min: 1,
      max: 45,
      inverse: true,
      nameTextStyle: { color: "#6B7280", fontSize: axisFontSize.value },
      axisLabel: {
        color: "#6B7280",
        fontFamily: "JetBrains Mono, monospace",
        fontSize: axisFontSize.value,
      },
      splitLine: { show: false },
      axisLine: { show: false },
      axisTick: { show: false },
    },
  ],
  series: [
    {
      name: "GPA",
      type: "line",
      data: gpaData.map((item) => item.gpa),
      smooth: false,
      symbol: "circle",
      symbolSize: 5,
      lineStyle: { color: ACCENT, width: 1.8 },
      itemStyle: { color: ACCENT, borderColor: "#fff", borderWidth: 1 },
      markLine: {
        symbol: "none",
        data: [
          {
            yAxis: 2,
            label: { formatter: "2.0 警戒线", color: "#B91C1C", fontSize: 10 },
            lineStyle: { color: "#B91C1C", type: "dashed" },
          },
        ],
      },
    },
    {
      name: "班级排名",
      type: "line",
      yAxisIndex: 1,
      data: gpaData.map((item) => item.rank),
      smooth: false,
      lineStyle: { color: WARN, width: 1.4, type: "dashed" },
      itemStyle: { color: WARN },
    },
  ],
}));

const barOption = computed<EChartsOption>(() => ({
  tooltip: { trigger: "axis" },
  grid: { ...gridPadding.value, containLabel: true, bottom: 64 },
  xAxis: {
    type: "category",
    data: courseStore.courses.map((course) => course.name),
    axisLabel: {
      rotate: isCompact.value ? 35 : 22,
      color: "#3A3F4B",
      fontSize: axisFontSize.value,
      interval: 0,
    },
    axisLine: { lineStyle: { color: "#E2E4E9" } },
    axisTick: { show: false },
  },
  yAxis: {
    type: "value",
    name: "成绩",
    max: 100,
    nameTextStyle: { color: "#6B7280", fontSize: axisFontSize.value },
    axisLabel: {
      color: "#6B7280",
      fontFamily: "JetBrains Mono, monospace",
      fontSize: axisFontSize.value,
    },
    splitLine: { lineStyle: { color: "#F1F2F5" } },
    axisLine: { show: false },
    axisTick: { show: false },
  },
  series: [
    {
      type: "bar",
      barWidth: "46%",
      data: courseStore.courses.map((course) => ({
        value: course.score ?? 0,
        itemStyle: {
          color: (course.score ?? 0) >= 60 ? ACCENT : "#B91C1C",
        },
      })),
      markLine: {
        symbol: "none",
        data: [
          {
            yAxis: 60,
            label: { formatter: "60 分及格线", color: "#B91C1C", fontSize: 10 },
            lineStyle: { color: "#B91C1C", type: "dashed" },
          },
        ],
      },
    },
  ],
}));

const pieOption = computed<EChartsOption>(() => ({
  tooltip: { trigger: "item", formatter: "{b}：{c} 学分 ({d}%)" },
  legend: isCompact.value
    ? {
        bottom: 0,
        textStyle: { color: "#3A3F4B", fontSize: axisFontSize.value },
        itemWidth: 10,
        itemHeight: 10,
      }
    : {
        orient: "vertical",
        right: 8,
        top: "middle",
        textStyle: { color: "#3A3F4B", fontSize: axisFontSize.value },
        itemWidth: 10,
        itemHeight: 10,
      },
  color: [ACCENT, "#475569", "#94A3B8", "#B45309", "#166534", "#CBD5E1"],
  series: [
    {
      type: "pie",
      radius: ["46%", "72%"],
      center: isCompact.value ? ["50%", "44%"] : ["38%", "50%"],
      data: courseStore.courses.map((course) => ({
        name: course.name,
        value: course.credit,
      })),
      label: {
        formatter: "{b}\n{d}%",
        color: "#3A3F4B",
        fontSize: axisFontSize.value,
      },
      itemStyle: { borderColor: "#fff", borderWidth: 2 },
    },
  ],
}));
</script>

<template>
  <section class="page">
    <DataRibbon number="CHAR" week="第 12 周" />

    <header class="page-heading">
      <div>
        <span class="eyebrow mono">CHARTS · 数据图表</span>
        <h2>学业数据可视化</h2>
        <p>折线图展示学期变化，柱状图与饼图展示课程成绩与学分结构。</p>
      </div>
      <span class="heading-meta mono">3 个图表</span>
    </header>

    <article class="chart-card chart-card-wide">
      <header class="card-head">
        <span class="card-key mono">FIG. 01</span>
        <h3>GPA 与班级排名趋势</h3>
        <span class="card-meta mono">5 个学期</span>
      </header>
      <BaseChart
        :option="lineOption"
        height="360px"
        aria-label="GPA和班级排名趋势折线图"
      />
    </article>

    <div class="charts-grid">
      <article class="chart-card">
        <header class="card-head">
          <span class="card-key mono">FIG. 02</span>
          <h3>课程成绩</h3>
          <span class="card-meta mono">本学期</span>
        </header>
        <BaseChart
          :option="barOption"
          height="360px"
          aria-label="课程成绩柱状图"
        />
      </article>
      <article class="chart-card">
        <header class="card-head">
          <span class="card-key mono">FIG. 03</span>
          <h3>学分分布</h3>
          <span class="card-meta mono">按课程</span>
        </header>
        <BaseChart
          :option="pieOption"
          height="360px"
          aria-label="课程学分分布饼图"
        />
      </article>
    </div>
  </section>
</template>

<style scoped>
.page {
  display: flex;
  max-width: 1320px;
  margin: 0 auto;
  flex-direction: column;
  gap: 18px;
}

.eyebrow {
  display: block;
  color: var(--ink-3);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.14em;
  margin-bottom: 6px;
}

.page-heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  padding: 6px 2px;
}

.page-heading h2 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 24px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--ink);
}

.page-heading p {
  margin: 6px 0 0;
  color: var(--ink-3);
  font-size: 13px;
}

.heading-meta {
  color: var(--ink-3);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.12em;
  padding: 5px 10px;
  background: var(--surface-3);
  border: 1px solid var(--line);
}

.chart-card {
  border: 1px solid var(--line-2);
  background: var(--surface);
  min-width: 0;
}

.card-head {
  display: flex;
  align-items: baseline;
  gap: 12px;
  padding: 14px 18px;
  border-bottom: 1px solid var(--line);
}

.card-key {
  color: var(--ink-3);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.14em;
}

.card-head h3 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 15px;
  font-weight: 600;
  color: var(--ink);
}

.card-meta {
  margin-left: auto;
  color: var(--ink-3);
  font-size: 10.5px;
  letter-spacing: 0.06em;
}

.charts-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

@media (max-width: 900px) {
  .charts-grid {
    grid-template-columns: 1fr;
  }
}
</style>
