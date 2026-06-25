<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import type { EChartsOption } from "echarts";
import BaseChart from "@/components/charts/BaseChart.vue";
import CampusMap from "@/components/CampusMap.vue";
import Icon from "@/components/Icon.vue";
import DataRibbon from "@/components/DataRibbon.vue";
import { useChartResponsive } from "@/composables/useChartResponsive";
import { mockStudents } from "@/mocks/data/students";
import { behaviorSummary, dailyStudyTrend } from "@/mocks/data/behavior";

defineOptions({ name: "DashboardPage" });

const { isCompact, axisFontSize, gridPadding } = useChartResponsive();

// F1.9 深色主题
const isDark = ref(false);

function toggleTheme() {
  isDark.value = !isDark.value;
  document.documentElement.setAttribute('data-theme', isDark.value ? 'dark' : 'light');
}

// 深色主题下图表颜色适配
const chartTextColor = computed(() => isDark.value ? '#b0b5bc' : '#3A3F4B');
const chartAxisColor = computed(() => isDark.value ? '#3a3f48' : '#E2E4E9');
const chartSplitColor = computed(() => isDark.value ? '#2c3038' : '#F1F2F5');

const totalStudents = behaviorSummary.totalStudents;
const activeToday = behaviorSummary.activeToday;
const avgStudyHours = behaviorSummary.averageStudyHours;
const warningCount = mockStudents.filter((student) => student.gpa < 2).length;
const selectedGrade = ref("全部年级");
const selectedMajor = ref("全部专业");
const gradeOptions = ["全部年级", "2023级", "2024级", "2025级"];
const majorOptions = ["全部专业", "软件工程", "计算机科学", "数据科学"];

const filterFactor = computed(() => {
  const gradeFactor =
    selectedGrade.value === "2023级" ? 1.08 : selectedGrade.value === "2025级" ? 0.92 : 1;
  const majorFactor =
    selectedMajor.value === "软件工程"
      ? 1.04
      : selectedMajor.value === "数据科学"
        ? 1.12
        : selectedMajor.value === "计算机科学"
          ? 1.02
          : 1;
  return gradeFactor * majorFactor;
});

const filteredStudyTrendData = computed(() =>
  studyTrendData.map((item, index) => ({
    date: item.date,
    hours: +(item.hours * filterFactor.value + ((index % 3) - 1) * 0.08).toFixed(1),
  })),
);

const studyTrendData = dailyStudyTrend;

const cafeteriaData = [
  { name: "第一食堂", value: 86, amount: 1320 },
  { name: "第二食堂", value: 72, amount: 1085 },
  { name: "第三食堂", value: 41, amount: 630 },
  { name: "教工食堂", value: 19, amount: 285 },
];

const departmentData = ["计算机学院", "商学院", "文学院", "理学院", "工学院"];
const radarValues = [
  [88, 75, 82, 90, 70],
  [82, 80, 78, 85, 75],
  [70, 65, 88, 72, 80],
  [78, 72, 75, 80, 68],
  [85, 78, 70, 88, 72],
];

const heatmapHours = Array.from(
  { length: 24 },
  (_, i) => `${String(i).padStart(2, "0")}:00`,
);
const heatmapDays = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"];

// 真实图书馆使用模式：开门爬坡 → 上午爬升 → 午餐略减 → 下午高峰 → 晚餐回落 → 晚间自习高峰 → 闭馆
// 周末整体上调 ~30%；周一略冷（刚收心）
function realisticLibraryUsage(hour: number, day: number): number {
  // 用确定性 hash 让每次刷新数据稳定，便于观察模式
  const noise = ((hour * 31 + day * 7) % 11) / 10 - 0.5; // ±5 抖动
  if (hour < 7 || hour >= 23) return 0;
  let base: number;
  if (hour < 8) {
    base = 8 + noise * 2; // 7-8 刚开门，少量晨读者
  } else if (hour < 11) {
    const t = (hour - 8) / 3; // 8-11 爬坡
    base = 22 + t * 26 + noise * 3;
  } else if (hour < 13) {
    // 11-13 午餐时段，略有回落
    base = 40 + noise * 4;
  } else if (hour < 17) {
    // 13-17 下午黄金时段，高峰
    base = 68 + noise * 5;
  } else if (hour < 19) {
    // 17-19 晚餐时段，回落
    base = 50 + noise * 4;
  } else if (hour < 22) {
    // 19-22 晚间自习高峰，最高峰
    base = 78 + noise * 4;
  } else {
    // 22-23 临近闭馆
    base = 28 + noise * 3;
  }
  // 周末更活跃
  if (day === 5 || day === 6) base = Math.min(100, base * 1.3);
  // 周一略冷
  if (day === 0) base = base * 0.85;
  return Math.max(0, Math.round(base));
}

const heatmapData: [string, string, number][] = [];
for (let day = 0; day < 7; day++) {
  for (let hour = 0; hour < 24; hour++) {
    heatmapData.push([
      heatmapHours[hour]!,
      heatmapDays[day]!,
      realisticLibraryUsage(hour, day),
    ]);
  }
}

const ACCENT = "#1E3A8A";

const studyTrendOption = computed<EChartsOption>(() => ({
  tooltip: { trigger: "axis" },
  grid: { ...gridPadding.value, containLabel: true },
  xAxis: {
    type: "category",
    data: filteredStudyTrendData.value.map((d) => d.date),
    axisLabel: {
      color: chartAxisColor.value,
      fontFamily: "JetBrains Mono, monospace",
      fontSize: axisFontSize.value,
      ...(isCompact.value && { interval: 2 }),
    },
    axisLine: { lineStyle: { color: chartAxisColor.value } },
    axisTick: { show: false },
  },
  yAxis: {
    type: "value",
    name: "小时",
    nameTextStyle: { color: chartAxisColor.value, fontSize: axisFontSize.value },
    axisLabel: {
      color: chartAxisColor.value,
      fontFamily: "JetBrains Mono, monospace",
      fontSize: axisFontSize.value,
    },
    splitLine: { lineStyle: { color: chartSplitColor.value } },
    axisLine: { show: false },
    axisTick: { show: false },
  },
  series: [
    {
      type: "line",
      data: filteredStudyTrendData.value.map((d) => d.hours),
      smooth: false,
      symbol: "circle",
      symbolSize: 4,
      lineStyle: { color: ACCENT, width: 1.6 },
      itemStyle: { color: ACCENT, borderColor: "#fff", borderWidth: 1 },
      areaStyle: {
        color: {
          type: "linear",
          x: 0,
          y: 0,
          x2: 0,
          y2: 1,
          colorStops: [
            { offset: 0, color: "rgba(30,58,138,0.10)" },
            { offset: 1, color: "rgba(30,58,138,0)" },
          ],
        },
      },
    },
  ],
}));

const cafeteriaPieOption = computed<EChartsOption>(() => ({
  tooltip: { trigger: "item" },
  legend: {
    bottom: 0,
    textStyle: { color: chartTextColor.value, fontSize: axisFontSize.value },
    itemWidth: 10,
    itemHeight: 10,
  },
  color: [ACCENT, "#475569", "#94A3B8", "#CBD5E1"],
  series: [
    {
      type: "pie",
      radius: ["52%", "76%"],
      center: ["50%", isCompact.value ? "44%" : "44%"],
      data: cafeteriaData.map((d) => ({ name: d.name, value: d.value })),
      label: {
        color: chartTextColor.value,
        fontSize: axisFontSize.value,
        formatter: "{b}\n{d}%",
      },
      itemStyle: { borderColor: isDark.value ? "#1a1d23" : "#fff", borderWidth: 2 },
      labelLine: { lineStyle: { color: "#9CA3AF" } },
    },
  ],
}));

// F1.4 食堂消费金额柱状图
const cafeteriaBarOption = computed<EChartsOption>(() => ({
  tooltip: { trigger: "axis", formatter: "{b}: ¥{c}" },
  grid: { ...gridPadding.value, containLabel: true },
  xAxis: {
    type: "category",
    data: cafeteriaData.map((d) => d.name),
    axisLabel: { color: chartTextColor.value, fontSize: axisFontSize.value },
    axisLine: { lineStyle: { color: chartAxisColor.value } },
    axisTick: { show: false },
  },
  yAxis: {
    type: "value",
    name: "金额(元)",
    nameTextStyle: { color: chartAxisColor.value, fontSize: axisFontSize.value },
    axisLabel: {
      color: chartAxisColor.value,
      fontFamily: "JetBrains Mono, monospace",
      fontSize: axisFontSize.value,
    },
    splitLine: { lineStyle: { color: chartSplitColor.value } },
    axisLine: { show: false },
    axisTick: { show: false },
  },
  series: [
    {
      type: "bar",
      barWidth: "50%",
      data: cafeteriaData.map((d) => ({
        value: d.amount,
        itemStyle: {
          color: d.name.includes("教工") ? "#94A3B8" : ACCENT,
          borderRadius: [4, 4, 0, 0],
        },
      })),
    },
  ],
}));

const departmentOption = computed<EChartsOption>(() => ({
  tooltip: {},
  legend: {
    data: departmentData,
    ...(isCompact.value ? { top: 0 } : { bottom: 0 }),
    textStyle: { color: chartTextColor.value, fontSize: axisFontSize.value },
    itemWidth: 10,
    itemHeight: 10,
  },
  color: [ACCENT, "#475569", "#94A3B8", "#B45309", "#166534"],
  radar: {
    indicator: [
      { name: "学习投入", max: 100 },
      { name: "图书借阅", max: 100 },
      { name: "活动参与", max: 100 },
      { name: "出勤率", max: 100 },
      { name: "消费", max: 100 },
    ],
    axisName: { color: chartTextColor.value, fontSize: axisFontSize.value },
    splitArea: { areaStyle: { color: isDark.value ? ['#1a1d23', '#22262d'] : ["#F9FAFB", "#F4F5F7"] } },
    splitLine: { lineStyle: { color: chartAxisColor.value } },
    axisLine: { lineStyle: { color: chartAxisColor.value } },
    radius: isCompact.value ? "52%" : "62%",
  },
  series: departmentData.map((dept, i) => ({
    type: "radar" as const,
    name: dept,
    data: [{ value: radarValues[i], name: dept }],
    lineStyle: { width: 1.4 },
    areaStyle: { opacity: 0.08 },
  })),
}));

const heatmapOption = computed<EChartsOption>(() => ({
  tooltip: {
    formatter: (p) => {
      const params = Array.isArray(p) ? p[0] : p;
      const v = (params as unknown as { value: [number, number, number] }).value;
      return `${heatmapDays[v[1]]!} ${heatmapHours[v[0]]!}<br/>在馆人数：${v[2]}`;
    },
  },
  grid: {
    ...gridPadding.value,
    top: isCompact.value ? 18 : 14,
    containLabel: true,
  },
  xAxis: {
    type: "category",
    data: heatmapHours,
    splitArea: {
      show: true,
      areaStyle: { color: ["transparent", "rgba(0,0,0,0.015)"] },
    },
    axisLabel: {
      color: chartAxisColor.value,
      fontFamily: "JetBrains Mono, monospace",
      fontSize: axisFontSize.value,
      interval: isCompact.value ? 3 : 2,
    },
    axisLine: { show: false },
    axisTick: { show: false },
  },
  yAxis: {
    type: "category",
    data: heatmapDays,
    splitArea: {
      show: true,
      areaStyle: { color: ["transparent", isDark.value ? "rgba(255,255,255,0.02)" : "rgba(0,0,0,0.015)"] },
    },
    axisLabel: { color: chartTextColor.value, fontSize: axisFontSize.value },
    axisLine: { show: false },
    axisTick: { show: false },
  },
  visualMap: {
    min: 0,
    max: 100,
    calculable: false,
    orient: "horizontal",
    left: "center",
    bottom: 0,
    itemWidth: 14,
    itemHeight: 10,
    text: ["多", "少"],
    textStyle: {
      color: chartAxisColor.value,
      fontSize: axisFontSize.value,
      fontFamily: "JetBrains Mono, monospace",
    },
    textGap: 6,
    inRange: { color: ["#F1F2F5", "#D9DEEA", "#A6B5D2", "#5B7BB8", "#1E3A8A"] },
  },
  series: [
    {
      type: "heatmap",
      data: heatmapData,
      itemStyle: { borderColor: isDark.value ? '#1a1d23' : '#fff', borderWidth: 1 },
      emphasis: { itemStyle: { borderColor: isDark.value ? '#e8eaed' : '#0E1116', borderWidth: 1 } },
    },
  ],
}));

interface LiveEvent {
  id: number;
  time: string;
  text: string;
  type:
    | "library"
    | "homework"
    | "classroom"
    | "online"
    | "borrow"
    | "checkin"
    | "excellent"
    | "lab";
}

const liveEvents = ref<LiveEvent[]>([]);
const eventTemplates: { text: string; type: LiveEvent["type"] }[] = [
  { text: "张三 进入图书馆", type: "library" },
  { text: "李四 完成作业提交", type: "homework" },
  { text: "王五 刷卡进入教学楼", type: "classroom" },
  { text: "赵六 在线学习 2 小时", type: "online" },
  { text: "周杰 图书馆借书 3 本", type: "borrow" },
  { text: "吴越 完成课程签到", type: "checkin" },
  { text: "郑凯 课堂表现优秀", type: "excellent" },
  { text: "冯雪 实验室使用 3 小时", type: "lab" },
];
let eventTimer: ReturnType<typeof setInterval> | undefined;
let eventIdCounter = 0;

function addLiveEvent() {
  const template =
    eventTemplates[Math.floor(Math.random() * eventTemplates.length)]!;
  const now = new Date();
  const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}:${String(now.getSeconds()).padStart(2, "0")}`;
  liveEvents.value.unshift({ id: eventIdCounter++, time, ...template });
  if (liveEvents.value.length > 20) liveEvents.value.pop();
}

const refreshInterval = ref(60);
const isAutoRefresh = ref(true);
let refreshTimer: ReturnType<typeof setInterval> | undefined;

function refreshData() {
  totalStudentsRef.value = totalStudents;
  activeTodayRef.value = activeToday;
  avgStudyHoursRef.value = avgStudyHours;
  warningCountRef.value = warningCount;
}

function startRefreshTimer() {
  stopRefreshTimer();
  if (isAutoRefresh.value) {
    refreshTimer = setInterval(refreshData, refreshInterval.value * 1000);
  }
}
function stopRefreshTimer() {
  if (refreshTimer) { clearInterval(refreshTimer); refreshTimer = undefined; }
}

watch(isAutoRefresh, (enabled) => {
  if (enabled) {
    startRefreshTimer();
  } else {
    stopRefreshTimer();
  }
});
watch(refreshInterval, () => {
  if (isAutoRefresh.value) startRefreshTimer();
});

onMounted(() => {
  for (let i = 0; i < 6; i++) addLiveEvent();
  eventTimer = setInterval(addLiveEvent, 4000);
  startRefreshTimer();
});

onUnmounted(() => {
  if (eventTimer) clearInterval(eventTimer);
  stopRefreshTimer();
});

const totalStudentsRef = ref(totalStudents);
const activeTodayRef = ref(activeToday);
const avgStudyHoursRef = ref(avgStudyHours);
const warningCountRef = ref(warningCount);

const eventTypeMap: Record<
  LiveEvent["type"],
  {
    label: string;
    icon:
      | "library"
      | "homework"
      | "classroom"
      | "book"
      | "check"
      | "spark"
      | "lab"
      | "pulse";
  }
> = {
  library: { label: "图书馆", icon: "library" },
  homework: { label: "作业", icon: "homework" },
  classroom: { label: "教室", icon: "classroom" },
  online: { label: "在线", icon: "pulse" },
  borrow: { label: "借阅", icon: "book" },
  checkin: { label: "签到", icon: "check" },
  excellent: { label: "表扬", icon: "spark" },
  lab: { label: "实验室", icon: "lab" },
};
</script>

<template>
  <section class="dashboard">
    <DataRibbon number="DB01" week="第 12 周" />

    <header class="dash-header">
      <div>
        <span class="eyebrow mono">DASHBOARD · 行为可视化</span>
        <h2>学生行为数据大屏</h2>
        <p>实时监控学生学习行为与校园活动数据，每 60 秒刷新。</p>
      </div>
      <div class="header-controls">
        <select
          v-model="selectedGrade"
          class="refresh-select"
          aria-label="年级筛选"
        >
          <option v-for="grade in gradeOptions" :key="grade" :value="grade">
            {{ grade }}
          </option>
        </select>
        <select
          v-model="selectedMajor"
          class="refresh-select"
          aria-label="专业筛选"
        >
          <option v-for="major in majorOptions" :key="major" :value="major">
            {{ major }}
          </option>
        </select>
        <button class="toggle-btn" @click="toggleTheme">
          {{ isDark ? '☀ 浅色' : '☾ 深色' }}
        </button>
        <span class="live-badge">
          <span class="pulse"></span>
          LIVE
        </span>
        <select
          v-model="refreshInterval"
          class="refresh-select"
          aria-label="刷新频率"
        >
          <option :value="30">30 s 刷新</option>
          <option :value="60">60 s 刷新</option>
          <option :value="120">120 s 刷新</option>
        </select>
        <button class="toggle-btn" @click="isAutoRefresh = !isAutoRefresh">
          {{ isAutoRefresh ? "暂停" : "继续" }}
        </button>
      </div>
    </header>

    <div class="overview">
      <article class="dash-stat">
        <span class="stat-key mono">TOTAL · 在校生</span>
        <strong class="stat-num mono">{{
          totalStudentsRef.toLocaleString()
        }}</strong>
        <span class="stat-foot mono">较上学期 +12</span>
      </article>
      <article class="dash-stat">
        <span class="stat-key mono">ACTIVE · 今日活跃</span>
        <strong class="stat-num mono">{{ activeTodayRef }}</strong>
        <span class="stat-foot mono">活跃率 65.6%</span>
      </article>
      <article class="dash-stat">
        <span class="stat-key mono">STUDY · 平均学习时长</span>
        <strong class="stat-num mono">{{ avgStudyHoursRef }} h</strong>
        <span class="stat-foot mono">较昨日 +0.3 h</span>
      </article>
      <article class="dash-stat dash-stat-warn">
        <span class="stat-key mono">WARNING · 预警人数</span>
        <strong class="stat-num mono">{{ warningCountRef }}</strong>
        <span class="stat-foot mono">高风险 12</span>
      </article>
    </div>

    <div class="charts-row">
      <article class="dash-card wide">
        <header class="card-head">
          <span class="card-key mono">FIG. 01</span>
          <h3>近 30 天学习投入趋势</h3>
          <span class="card-meta mono">单位：小时 / 每日</span>
        </header>
        <BaseChart
          :option="studyTrendOption"
          height="280px"
          aria-label="近30天学习投入趋势图"
        />
      </article>
      <article class="dash-card">
        <header class="card-head">
          <span class="card-key mono">FIG. 02a</span>
          <h3>食堂消费人次</h3>
          <span class="card-meta mono">本周</span>
        </header>
        <BaseChart
          :option="cafeteriaPieOption"
          height="280px"
          aria-label="食堂消费人次饼图"
        />
      </article>
    </div>

    <div class="charts-row">
      <article class="dash-card">
        <header class="card-head">
          <span class="card-key mono">FIG. 02b</span>
          <h3>食堂消费金额</h3>
          <span class="card-meta mono">本周</span>
        </header>
        <BaseChart
          :option="cafeteriaBarOption"
          height="280px"
          aria-label="食堂消费金额柱状图"
        />
      </article>
      <article class="dash-card">
        <header class="card-head">
          <span class="card-key mono">FIG. 03</span>
          <h3>院系五维对比</h3>
          <span class="card-meta mono">0 – 100</span>
        </header>
        <BaseChart
          :option="departmentOption"
          height="320px"
          aria-label="院系五维对比雷达图"
        />
      </article>
    </div>

    <div class="charts-row">
      <article class="dash-card wide">
        <header class="card-head">
          <span class="card-key mono">FIG. 04</span>
          <h3>图书馆使用热力图</h3>
          <span class="card-meta mono">本周 · 时段 × 日</span>
        </header>
        <BaseChart
          :option="heatmapOption"
          height="320px"
          aria-label="图书馆使用热力图"
        />
      </article>
      <article class="dash-card">
        <header class="card-head">
          <span class="card-key mono">FIG. 05</span>
          <h3>校园行为地图</h3>
          <span class="card-meta mono">实时人数</span>
        </header>
        <CampusMap />
      </article>
    </div>

    <article class="dash-card live-feed">
      <header class="card-head">
        <span class="card-key mono">FEED</span>
        <h3>实时数据滚动</h3>
        <span class="card-meta mono">EVENT LOG</span>
      </header>
      <div class="feed-list">
        <TransitionGroup name="feed">
          <div v-for="event in liveEvents" :key="event.id" class="feed-item">
            <span class="feed-time mono">{{ event.time }}</span>
            <span class="feed-tag mono">{{
              eventTypeMap[event.type].label
            }}</span>
            <span class="feed-icon"
              ><Icon :name="eventTypeMap[event.type].icon" :size="14"
            /></span>
            <span class="feed-text">{{ event.text }}</span>
          </div>
        </TransitionGroup>
      </div>
    </article>
  </section>
</template>

<style scoped>
.dashboard {
  display: flex;
  flex-direction: column;
  gap: 18px;
  max-width: 1400px;
  margin: 0 auto;
}

.eyebrow {
  display: block;
  color: var(--ink-3);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.14em;
  margin-bottom: 6px;
}

.dash-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  padding: 6px 2px;
}

.dash-header h2 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 24px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--ink);
}

.dash-header p {
  margin: 6px 0 0;
  color: var(--ink-3);
  font-size: 13px;
}

.header-controls {
  display: flex;
  align-items: center;
  gap: 10px;
}

.live-badge {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 5px 10px;
  background: var(--bad-soft);
  color: var(--bad);
  font-family: var(--font-mono);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.1em;
  border: 1px solid var(--bad-line);
}

.pulse {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--bad);
  animation: pulse 1.6s ease-in-out infinite;
}

@keyframes pulse {
  0%,
  100% {
    opacity: 1;
  }
  50% {
    opacity: 0.3;
  }
}

.refresh-select,
.toggle-btn {
  height: 32px;
  padding: 0 12px;
  border: 1px solid var(--line-2);
  background: var(--surface);
  color: var(--ink-2);
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.04em;
  cursor: pointer;
}

.refresh-select:hover,
.toggle-btn:hover {
  border-color: var(--ink-2);
  color: var(--ink);
}

.overview {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 0;
  border-top: 1px solid var(--ink);
  border-bottom: 1px solid var(--line-2);
  background: var(--surface);
}

.dash-stat {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 18px 22px;
  border-right: 1px solid var(--line);
}

.dash-stat:last-child {
  border-right: 0;
}

.stat-key {
  color: var(--ink-3);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.12em;
}

.stat-num {
  color: var(--ink);
  font-family: var(--font-display);
  font-size: 30px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.02em;
  font-variant-numeric: tabular-nums;
}

.stat-foot {
  color: var(--ink-3);
  font-size: 10.5px;
  letter-spacing: 0.04em;
}

.dash-stat-warn {
  background: var(--bad-soft);
}
.dash-stat-warn .stat-num {
  color: var(--bad);
}

.charts-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}

.dash-card {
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

.dash-card.wide {
  grid-column: span 1;
}

.live-feed {
  max-height: 380px;
}

.feed-list {
  display: flex;
  flex-direction: column;
  max-height: 300px;
  overflow-y: auto;
}

.feed-item {
  display: grid;
  grid-template-columns: 78px 64px 24px 1fr;
  align-items: center;
  gap: 12px;
  padding: 10px 18px;
  border-bottom: 1px solid var(--line);
  font-size: 13px;
  transition: background-color 0.15s ease;
}

.feed-item:hover {
  background: var(--surface-2);
}
.feed-item:last-child {
  border-bottom: 0;
}

.feed-time {
  color: var(--ink-3);
  font-size: 11px;
  letter-spacing: 0.04em;
}

.feed-tag {
  color: var(--ink-2);
  font-size: 10.5px;
  letter-spacing: 0.06em;
  padding: 2px 6px;
  background: var(--surface-3);
  text-align: center;
}

.feed-icon {
  color: var(--accent);
  display: grid;
  place-items: center;
}

.feed-text {
  color: var(--ink);
}

.feed-enter-active {
  transition: all 0.3s ease;
}
.feed-leave-active {
  transition: all 0.2s ease;
}
.feed-enter-from {
  opacity: 0;
  background: var(--accent-soft);
}
.feed-leave-to {
  opacity: 0;
}

@media (max-width: 900px) {
  .overview {
    grid-template-columns: repeat(2, 1fr);
  }
  .dash-stat:nth-child(2) {
    border-right: 0;
  }
  .dash-stat:nth-child(1),
  .dash-stat:nth-child(2) {
    border-bottom: 1px solid var(--line);
  }
  .charts-row {
    grid-template-columns: 1fr;
  }
  .dash-card.wide {
    grid-column: span 1;
  }
}

@media (max-width: 600px) {
  .dash-header {
    flex-direction: column;
    align-items: flex-start;
  }
  .header-controls {
    flex-wrap: wrap;
  }
  .feed-item {
    grid-template-columns: 60px 56px 20px 1fr;
    gap: 8px;
  }
}
</style>
