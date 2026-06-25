<script setup lang="ts">
import { computed, ref, watch } from "vue";
import { useRoute, useRouter } from "vue-router";
import type { EChartsOption } from "echarts";
import "element-plus/theme-chalk/el-loading.css";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import BaseChart from "@/components/charts/BaseChart.vue";
import { useStudentStore } from "@/stores/student";
import type { AcademicEventType, TagCategory } from "@/types/student";
import { useChartResponsive } from "@/composables/useChartResponsive";
import DataRibbon from "@/components/DataRibbon.vue";

defineOptions({ name: "PortraitDetailPage" });

const route = useRoute();
const router = useRouter();
const store = useStudentStore();
const { isCompact, axisFontSize, gridPadding } = useChartResponsive();
const studentId = computed(() => String(route.params.id ?? ""));

const tagTypes: Record<TagCategory, "primary" | "info" | "danger"> = {
  study: "primary",
  behavior: "info",
  warning: "danger",
};

const eventColors: Record<AcademicEventType, string> = {
  course: "#1E3A8A",
  award: "#166534",
  warning: "#B45309",
  fail: "#B91C1C",
};

const ACCENT = "#1E3A8A";

const gpaOption = computed<EChartsOption>(() => ({
  tooltip: { trigger: "axis" },
  grid: { ...gridPadding.value, containLabel: true },
  xAxis: {
    type: "category",
    data: store.gpaHistory.map((item) => item.semester),
    axisLabel: {
      color: "#6B7280",
      fontFamily: "JetBrains Mono, monospace",
      fontSize: axisFontSize.value,
    },
    axisLine: { lineStyle: { color: "#E2E4E9" } },
    axisTick: { show: false },
  },
  yAxis: {
    type: "value",
    min: 0,
    max: 4,
    name: "GPA",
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
      name: "GPA",
      type: "line",
      data: store.gpaHistory.map((item) => item.gpa),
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
  ],
}));

const radarOption = computed<EChartsOption>(() => ({
  tooltip: {},
  legend: {
    data: ["本人", "班级平均"],
    ...(isCompact.value ? { top: 0 } : { bottom: 0 }),
    textStyle: { color: "#3A3F4B", fontSize: axisFontSize.value },
    itemWidth: 10,
    itemHeight: 10,
  },
  color: [ACCENT, "#94A3B8"],
  radar: {
    indicator: store.courseMastery.map((item) => ({
      name: item.courseName,
      max: 100,
    })),
    axisName: { color: "#3A3F4B", fontSize: axisFontSize.value },
    splitArea: { areaStyle: { color: ["#F9FAFB", "#F4F5F7"] } },
    splitLine: { lineStyle: { color: "#E2E4E9" } },
    axisLine: { lineStyle: { color: "#E2E4E9" } },
    radius: isCompact.value ? "52%" : "62%",
  },
  series: [
    {
      type: "radar",
      name: "本人",
      data: [
        { value: store.courseMastery.map((item) => item.score), name: "本人" },
      ],
      lineStyle: { width: 1.6 },
      areaStyle: { opacity: 0.1 },
    },
    {
      type: "radar",
      name: "班级平均",
      data: [
        {
          value: store.courseMastery.map((item) => item.classAvg),
          name: "班级平均",
        },
      ],
      lineStyle: { width: 1.2, type: "dashed" },
      areaStyle: { opacity: 0.05 },
    },
  ],
}));

// F2.9 综合素质评估雷达图
const qualityOption = computed<EChartsOption>(() => ({
  tooltip: {},
  radar: {
    indicator: [
      { name: "学业", max: 100 },
      { name: "创新", max: 100 },
      { name: "实践", max: 100 },
      { name: "社交", max: 100 },
      { name: "体育", max: 100 },
      { name: "艺术", max: 100 },
    ],
    axisName: { color: "#3A3F4B", fontSize: axisFontSize.value },
    splitArea: { areaStyle: { color: ["#F9FAFB", "#F4F5F7"] } },
    splitLine: { lineStyle: { color: "#E2E4E9" } },
    axisLine: { lineStyle: { color: "#E2E4E9" } },
    radius: isCompact.value ? "52%" : "60%",
  },
  series: [
    {
      type: "radar",
      data: [
        {
          value: [
            store.currentStudent?.overallScore ?? 75,
            Math.round((store.currentStudent?.overallScore ?? 75) * 0.85 + Math.random() * 10),
            Math.round((store.currentStudent?.overallScore ?? 75) * 0.9 + Math.random() * 8),
            Math.round((store.currentStudent?.overallScore ?? 75) * 0.8 + Math.random() * 15),
            Math.round(60 + Math.random() * 30),
            Math.round(50 + Math.random() * 35),
          ],
          name: "综合素质",
        },
      ],
      lineStyle: { color: ACCENT, width: 1.6 },
      areaStyle: { color: ACCENT, opacity: 0.12 },
      itemStyle: { color: ACCENT },
    },
  ],
}));

// F2.8 消费行为分析
const consumptionOption = computed<EChartsOption>(() => {
  const months = ["1月", "2月", "3月", "4月", "5月", "6月"];
  return {
    tooltip: { trigger: "axis" },
    legend: {
      data: ["餐饮", "学习用品", "其他"],
      bottom: 0,
      textStyle: { color: "#3A3F4B", fontSize: axisFontSize.value },
      itemWidth: 10,
      itemHeight: 10,
    },
    grid: { ...gridPadding.value, bottom: 36, containLabel: true },
    xAxis: {
      type: "category",
      data: months,
      axisLabel: { color: "#6B7280", fontSize: axisFontSize.value },
      axisLine: { lineStyle: { color: "#E2E4E9" } },
      axisTick: { show: false },
    },
    yAxis: {
      type: "value",
      name: "金额(元)",
      nameTextStyle: { color: "#6B7280", fontSize: axisFontSize.value },
      axisLabel: { color: "#6B7280", fontSize: axisFontSize.value },
      splitLine: { lineStyle: { color: "#F1F2F5" } },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    series: [
      {
        name: "餐饮",
        type: "bar",
        stack: "total",
        data: months.map(() => Math.round(600 + Math.random() * 400)),
        itemStyle: { color: ACCENT },
      },
      {
        name: "学习用品",
        type: "bar",
        stack: "total",
        data: months.map(() => Math.round(50 + Math.random() * 150)),
        itemStyle: { color: "#94A3B8" },
      },
      {
        name: "其他",
        type: "bar",
        stack: "total",
        data: months.map(() => Math.round(100 + Math.random() * 200)),
        itemStyle: { color: "#D1D5DB" },
      },
    ],
  };
});

// F2.10 画像导出 (html2canvas + jsPDF)
const exportLoading = ref(false);

async function exportPortrait() {
  const target = document.querySelector('.portrait-detail');
  if (!target) return;
  exportLoading.value = true;
  try {
    const canvas = await html2canvas(target as HTMLElement, {
      scale: 2,
      useCORS: true,
      backgroundColor: null,
    });
    const imgData = canvas.toDataURL('image/png');
    const pdf = new jsPDF('p', 'mm', 'a4');
    const pdfWidth = pdf.internal.pageSize.getWidth();
    const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
    pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
    const studentName = store.currentStudent?.name ?? '学生';
    pdf.save(`${studentName}_画像报告.pdf`);
  } catch (err) {
    console.error('导出失败:', err);
    // 降级使用打印
    window.print();
  } finally {
    exportLoading.value = false;
  }
}

watch(
  studentId,
  (id) => {
    void store.fetchAllStudentData(id);
  },
  { immediate: true },
);
</script>

<template>
  <section v-loading="store.loading" class="portrait-detail">
    <DataRibbon number="PORT" week="第 12 周" />

    <div class="back-row">
      <button class="link-back" @click="router.push('/portrait')">
        <svg
          viewBox="0 0 24 24"
          width="14"
          height="14"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M15 5l-7 7 7 7" />
        </svg>
        <span>返回学生列表</span>
      </button>
      <span class="back-id mono">ID · {{ studentId }}</span>
    </div>

    <el-empty v-if="!store.loading && store.error" :description="store.error">
      <el-button type="primary" @click="router.push('/portrait')"
        >返回列表</el-button
      >
    </el-empty>

    <template v-else-if="store.currentStudent">
      <article class="info-card">
        <div class="info-left">
          <span class="info-avatar">{{
            store.currentStudent.name.slice(-1)
          }}</span>
          <div class="info-text">
            <h2>{{ store.currentStudent.name }}</h2>
            <p class="mono">
              {{ store.currentStudent.studentNo }} ·
              {{ store.currentStudent.class }}
            </p>
            <p>
              {{ store.currentStudent.major }} ·
              {{ store.currentStudent.department }}
            </p>
            <p>辅导员：{{ store.currentStudent.counselor }}</p>
          </div>
        </div>
        <div class="score-block">
          <span class="score-key mono">OVERALL · 综合分</span>
          <strong class="score-num mono">{{
            store.currentStudent.overallScore
          }}</strong>
        </div>
      </article>

      <section class="panel">
        <header class="panel-head">
          <span class="panel-label mono">TAGS · 行为标签</span>
        </header>
        <div class="tags-section">
          <el-tag
            v-for="tag in store.currentStudent.tags"
            :key="tag.label"
            :type="tagTypes[tag.category]"
            effect="plain"
            size="default"
          >
            {{ tag.label }}
          </el-tag>
        </div>
      </section>

      <div class="charts-grid">
        <article class="section-card">
          <header class="card-head">
            <span class="card-key mono">FIG. 01</span>
            <h3>GPA 变化趋势</h3>
            <span class="card-meta mono">4.0 制</span>
          </header>
          <BaseChart
            v-if="store.gpaHistory.length"
            :option="gpaOption"
            height="320px"
            aria-label="学生GPA变化趋势图"
          />
          <el-empty v-else description="暂无 GPA 数据" />
        </article>
        <article class="section-card">
          <header class="card-head">
            <span class="card-key mono">FIG. 02</span>
            <h3>课程掌握度</h3>
            <span class="card-meta mono">本人 vs 班级</span>
          </header>
          <BaseChart
            v-if="store.courseMastery.length"
            :option="radarOption"
            height="320px"
            aria-label="课程掌握度雷达图"
          />
          <el-empty v-else description="暂无课程数据" />
        </article>
      </div>

      <article class="section-card">
        <header class="card-head">
          <span class="card-key mono">FIG. 03</span>
          <h3>行为模式对比</h3>
          <span class="card-meta mono">本人 / 班级 / 年级</span>
        </header>
        <div class="table-scroll">
          <el-table :data="store.behaviorComparison" size="default">
            <el-table-column prop="dimension" label="维度" min-width="150" />
            <el-table-column label="本人">
              <template #default="{ row }"
                >{{ row.studentValue }}{{ row.unit }}</template
              >
            </el-table-column>
            <el-table-column label="班级平均">
              <template #default="{ row }"
                >{{ row.classAvg }}{{ row.unit }}</template
              >
            </el-table-column>
            <el-table-column label="年级平均">
              <template #default="{ row }"
                >{{ row.gradeAvg }}{{ row.unit }}</template
              >
            </el-table-column>
          </el-table>
        </div>
      </article>

      <article class="section-card">
        <header class="card-head">
          <span class="card-key mono">FIG. 04</span>
          <h3>学业事件时间轴</h3>
          <span class="card-meta mono">EVENTS</span>
        </header>
        <el-timeline class="academic-timeline">
          <el-timeline-item
            v-for="event in store.academicEvents"
            :key="`${event.date}-${event.title}`"
            :timestamp="event.date"
            :color="eventColors[event.type]"
          >
            {{ event.title }}
          </el-timeline-item>
        </el-timeline>
      </article>

      <!-- F2.9 综合素质评估 -->
      <div class="charts-grid">
        <article class="section-card">
          <header class="card-head">
            <span class="card-key mono">FIG. 05</span>
            <h3>综合素质评估</h3>
            <span class="card-meta mono">六维评估</span>
          </header>
          <BaseChart
            :option="qualityOption"
            height="320px"
            aria-label="综合素质评估雷达图"
          />
        </article>
        <!-- F2.8 消费行为分析 -->
        <article class="section-card">
          <header class="card-head">
            <span class="card-key mono">FIG. 06</span>
            <h3>消费行为分析</h3>
            <span class="card-meta mono">月度</span>
          </header>
          <BaseChart
            :option="consumptionOption"
            height="320px"
            aria-label="消费行为分析图"
          />
        </article>
      </div>
    </template>

    <!-- F2.10 画像导出 -->
    <div v-if="store.currentStudent" class="export-row">
      <button class="export-btn" :disabled="exportLoading" @click="exportPortrait">
        <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">
          <path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4M7 10l5 5 5-5M12 15V3"/>
        </svg>
        <span>{{ exportLoading ? '导出中...' : '导出 PDF' }}</span>
      </button>
    </div>
  </section>
</template>

<style scoped>
.portrait-detail {
  max-width: 1180px;
  min-height: 500px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.back-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  color: var(--ink-3);
  font-size: 11px;
  letter-spacing: 0.04em;
  padding: 6px 2px 0;
}

.link-back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 0;
  color: var(--ink-2);
  font-size: 12px;
  cursor: pointer;
}

.link-back:hover {
  color: var(--accent);
}

.back-id {
  color: var(--ink-3);
  font-size: 10.5px;
  letter-spacing: 0.06em;
}

.info-card {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
  padding: 24px 28px;
  border: 1px solid var(--line-2);
  background: var(--surface);
}

.info-left {
  display: flex;
  align-items: center;
  gap: 18px;
}

.info-avatar {
  display: grid;
  width: 64px;
  height: 64px;
  place-items: center;
  background: var(--ink);
  color: #fff;
  font-family: var(--font-display);
  font-size: 24px;
  font-weight: 600;
  flex-shrink: 0;
}

.info-text h2 {
  margin: 0 0 6px;
  font-family: var(--font-display);
  font-size: 22px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: var(--ink);
}

.info-text p {
  margin: 3px 0 0;
  color: var(--ink-2);
  font-size: 12.5px;
}

.info-text p.mono {
  color: var(--ink-3);
  font-size: 11px;
  letter-spacing: 0.04em;
}

.score-block {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 4px;
  padding-left: 24px;
  border-left: 1px solid var(--line);
}

.score-key {
  color: var(--ink-3);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.12em;
}

.score-num {
  color: var(--accent);
  font-family: var(--font-display);
  font-size: 36px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.02em;
}

.panel {
  border: 1px solid var(--line-2);
  background: var(--surface);
}

.panel-head {
  padding: 12px 18px;
  border-bottom: 1px solid var(--line);
  background: var(--surface-2);
}

.panel-label {
  color: var(--ink-3);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.12em;
}

.tags-section {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 8px;
  padding: 14px 18px;
}

.charts-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
}

.section-card {
  border: 1px solid var(--line-2);
  background: var(--surface);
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

.academic-timeline {
  padding: 22px 18px 18px 30px;
}

.academic-timeline :deep(.el-timeline-item:first-child) {
  padding-top: 4px;
}

.portrait-detail :deep(.el-table) {
  --el-table-border: 0;
}

.export-row {
  display: flex;
  justify-content: flex-end;
  padding: 4px 0;
}

.export-btn {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 16px;
  border: 1px solid var(--ink);
  background: var(--ink);
  color: #fff;
  font-size: 12.5px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.export-btn:hover:not(:disabled) {
  background: var(--accent);
  border-color: var(--accent);
}

.export-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

@media (max-width: 900px) {
  .charts-grid {
    grid-template-columns: 1fr;
  }
  .info-card {
    flex-direction: column;
    align-items: flex-start;
    gap: 18px;
  }
  .score-block {
    border-left: 0;
    padding-left: 0;
    align-items: flex-start;
  }
}
</style>
