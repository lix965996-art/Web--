<script setup lang="ts">
import { computed, onMounted, onUnmounted, ref } from "vue";
import { ElMessage, ElNotification } from "element-plus";
import "element-plus/theme-chalk/el-notification.css";
import type { EChartsOption } from "echarts";
import BaseChart from "@/components/charts/BaseChart.vue";
import Icon from "@/components/Icon.vue";
import DataRibbon from "@/components/DataRibbon.vue";
import WarningRulesPage from "@/pages/rules/index.vue";

defineOptions({ name: "WarningsPage" });

interface WarningRecord {
  id: string;
  studentName: string;
  studentNo: string;
  className: string;
  ruleName: string;
  level: "high" | "medium" | "low";
  status: "pending" | "processing" | "resolved" | "ignored";
  triggerTime: string;
  handler?: string;
  handleTime?: string;
  remark?: string;
}

const warnings = ref<WarningRecord[]>([
  {
    id: "1",
    studentName: "唐博",
    studentNo: "202301050",
    className: "软件工程2班",
    ruleName: "GPA 低于 1.6",
    level: "high",
    status: "pending",
    triggerTime: "2026-06-20 14:30",
  },
  {
    id: "2",
    studentName: "赵六",
    studentNo: "202301004",
    className: "数据科学1班",
    ruleName: "连续两次作业未交",
    level: "medium",
    status: "processing",
    triggerTime: "2026-06-19 10:15",
    handler: "陈老师",
    handleTime: "2026-06-20 09:00",
  },
  {
    id: "3",
    studentName: "周杰",
    studentNo: "202301007",
    className: "计算机科学1班",
    ruleName: "期中考试不及格",
    level: "low",
    status: "resolved",
    triggerTime: "2026-06-18 16:45",
    handler: "王老师",
    handleTime: "2026-06-19 11:30",
    remark: "已安排补考",
  },
  {
    id: "4",
    studentName: "冯雪",
    studentNo: "202301009",
    className: "软件工程1班",
    ruleName: "出勤率低于 80%",
    level: "high",
    status: "pending",
    triggerTime: "2026-06-21 08:20",
  },
  {
    id: "5",
    studentName: "褚阳",
    studentNo: "202301012",
    className: "数据科学1班",
    ruleName: "图书馆打卡不足",
    level: "medium",
    status: "resolved",
    triggerTime: "2026-06-17 11:00",
    handler: "李老师",
    handleTime: "2026-06-18 14:00",
    remark: "已约谈",
  },
  {
    id: "6",
    studentName: "蒋欣",
    studentNo: "202301014",
    className: "计算机科学1班",
    ruleName: "GPA 低于 2.0",
    level: "high",
    status: "processing",
    triggerTime: "2026-06-20 09:30",
    handler: "张老师",
    handleTime: "2026-06-21 10:00",
  },
  {
    id: "7",
    studentName: "韩梅",
    studentNo: "202301016",
    className: "软件工程2班",
    ruleName: "月消费异常偏低",
    level: "low",
    status: "ignored",
    triggerTime: "2026-06-16 13:20",
    handler: "陈老师",
    handleTime: "2026-06-17 09:00",
    remark: "学生已说明原因",
  },
  {
    id: "8",
    studentName: "秦朗",
    studentNo: "202301019",
    className: "数据科学1班",
    ruleName: "连续缺课 3 次",
    level: "high",
    status: "pending",
    triggerTime: "2026-06-22 08:00",
  },
]);

const searchKeyword = ref("");
const filterLevel = ref<string>("");
const filterStatus = ref<string>("");
const activePanel = ref<"records" | "rules">("records");

const filteredWarnings = computed(() =>
  warnings.value.filter((w) => {
    if (
      searchKeyword.value &&
      !w.studentName.includes(searchKeyword.value) &&
      !w.studentNo.includes(searchKeyword.value)
    )
      return false;
    if (filterLevel.value && w.level !== filterLevel.value) return false;
    if (filterStatus.value && w.status !== filterStatus.value) return false;
    return true;
  }),
);

const highCount = computed(
  () => warnings.value.filter((w) => w.level === "high").length,
);
const mediumCount = computed(
  () => warnings.value.filter((w) => w.level === "medium").length,
);
const lowCount = computed(
  () => warnings.value.filter((w) => w.level === "low").length,
);
const pendingCount = computed(
  () => warnings.value.filter((w) => w.status === "pending").length,
);

const levelMap: Record<
  string,
  { label: string; color: string; tag: string }
> = {
  high: { label: "高风险", color: "#B91C1C", tag: "danger" },
  medium: { label: "中风险", color: "#B45309", tag: "warning" },
  low: { label: "低风险", color: "#475569", tag: "info" },
};
const statusMap: Record<string, { label: string; tag: string }> = {
  pending: { label: "待处理", tag: "danger" },
  processing: { label: "处理中", tag: "warning" },
  resolved: { label: "已解决", tag: "success" },
  ignored: { label: "已忽略", tag: "info" },
};

const trendOption = computed<EChartsOption>(() => {
  const days = Array.from({ length: 30 }, (_, i) => {
    const d = new Date(2026, 5, i + 1);
    return `${d.getMonth() + 1}-${String(d.getDate()).padStart(2, "0")}`;
  });
  return {
    tooltip: { trigger: "axis" },
    legend: {
      data: ["高风险", "中风险", "低风险"],
      bottom: 0,
      textStyle: { color: "#3A3F4B", fontSize: 11 },
      itemWidth: 10,
      itemHeight: 10,
    },
    grid: { top: 20, right: 18, bottom: 36, left: 38 },
    xAxis: {
      type: "category",
      data: days,
      axisLabel: {
        interval: 4,
        color: "#6B7280",
        fontFamily: "JetBrains Mono, monospace",
        fontSize: 10,
      },
      axisLine: { lineStyle: { color: "#E2E4E9" } },
      axisTick: { show: false },
    },
    yAxis: {
      type: "value",
      axisLabel: {
        color: "#6B7280",
        fontFamily: "JetBrains Mono, monospace",
        fontSize: 10,
      },
      splitLine: { lineStyle: { color: "#F1F2F5" } },
      axisLine: { show: false },
      axisTick: { show: false },
    },
    series: [
      {
        name: "高风险",
        type: "bar",
        stack: "total",
        barWidth: "62%",
        data: days.map(() => Math.floor(Math.random() * 5)),
        itemStyle: { color: "#B91C1C" },
      },
      {
        name: "中风险",
        type: "bar",
        stack: "total",
        data: days.map(() => Math.floor(Math.random() * 8) + 1),
        itemStyle: { color: "#B45309" },
      },
      {
        name: "低风险",
        type: "bar",
        stack: "total",
        data: days.map(() => Math.floor(Math.random() * 6) + 1),
        itemStyle: { color: "#94A3B8" },
      },
    ],
  };
});

const collegeOption = computed<EChartsOption>(() => ({
  tooltip: { trigger: "axis" },
  grid: { top: 20, right: 18, bottom: 30, left: 50 },
  xAxis: {
    type: "category",
    data: ["计算机学院", "商学院", "文学院", "理学院", "工学院"],
    axisLabel: { color: "#3A3F4B", fontSize: 11 },
    axisLine: { lineStyle: { color: "#E2E4E9" } },
    axisTick: { show: false },
  },
  yAxis: {
    type: "value",
    name: "预警率（%）",
    nameTextStyle: { color: "#6B7280", fontSize: 10 },
    axisLabel: {
      color: "#6B7280",
      fontFamily: "JetBrains Mono, monospace",
      fontSize: 10,
    },
    splitLine: { lineStyle: { color: "#F1F2F5" } },
    axisLine: { show: false },
    axisTick: { show: false },
  },
  series: [
    {
      type: "bar",
      barWidth: "50%",
      data: [
        { value: 8.2, itemStyle: { color: "#B91C1C" } },
        { value: 5.1, itemStyle: { color: "#B45309" } },
        { value: 3.8, itemStyle: { color: "#94A3B8" } },
        { value: 6.5, itemStyle: { color: "#B45309" } },
        { value: 4.3, itemStyle: { color: "#94A3B8" } },
      ],
    },
  ],
}));

interface Notification {
  id: number;
  message: string;
  level: "high" | "medium" | "low";
  time: string;
  read: boolean;
}

const notifications = ref<Notification[]>([]);
const showNotificationPanel = ref(false);
const alertPulse = ref(false);
let notifTimer: ReturnType<typeof setInterval> | undefined;
let pulseTimer: ReturnType<typeof setTimeout> | undefined;
let notifId = 0;

const newAlertTemplates = [
  { student: "马骏", rule: "GPA 低于 2.0", level: "high" as const },
  { student: "苗苗", rule: "连续缺课 2 次", level: "medium" as const },
  { student: "魏然", rule: "图书馆打卡不足", level: "low" as const },
  { student: "陶然", rule: "作业提交率低于 60%", level: "high" as const },
  { student: "姜楠", rule: "出勤率低于 75%", level: "medium" as const },
];

const unreadCount = computed(
  () => notifications.value.filter((n) => !n.read).length,
);

function addNotification() {
  const tpl =
    newAlertTemplates[Math.floor(Math.random() * newAlertTemplates.length)]!;
  const now = new Date();
  const time = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
  const message = `${tpl.student} 触发${tpl.level === "high" ? "高" : tpl.level === "medium" ? "中" : "低"}风险预警：${tpl.rule}`;
  notifications.value.unshift({
    id: notifId++,
    message,
    level: tpl.level,
    time,
    read: false,
  });
  if (notifications.value.length > 30) notifications.value.pop();
  triggerAlertEffects(message, tpl.level);
}

function triggerAlertEffects(
  message: string,
  level: "high" | "medium" | "low",
) {
  ElNotification({
    title: level === "high" ? "高风险告警" : "新预警通知",
    message,
    type: level === "high" ? "error" : level === "medium" ? "warning" : "info",
    duration: level === "high" ? 6000 : 3500,
    position: "top-right",
  });

  alertPulse.value = true;
  if (pulseTimer) clearTimeout(pulseTimer);
  pulseTimer = setTimeout(() => {
    alertPulse.value = false;
  }, 1800);

  try {
    const AudioContextCtor = window.AudioContext;
    const audioContext = new AudioContextCtor();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    oscillator.type = "sine";
    oscillator.frequency.value = level === "high" ? 880 : 660;
    gainNode.gain.value = 0.03;
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    oscillator.start();
    setTimeout(() => {
      oscillator.stop();
      void audioContext.close();
    }, 140);
  } catch {
    // 浏览器可能要求用户交互后才允许播放提示音。
  }
}

function markAllRead() {
  notifications.value.forEach((n) => {
    n.read = true;
  });
}

function markRead(id: number) {
  const n = notifications.value.find((item) => item.id === id);
  if (n) n.read = true;
}

onMounted(() => {
  notifTimer = setInterval(addNotification, 8000);
});

onUnmounted(() => {
  if (notifTimer) clearInterval(notifTimer);
  if (pulseTimer) clearTimeout(pulseTimer);
});

function handleWarning(id: string) {
  const w = warnings.value.find((item) => item.id === id);
  if (w && w.status === "pending") {
    w.status = "processing";
    w.handler = "当前用户";
    w.handleTime = new Date().toLocaleString();
  }
}

function resolveWarning(id: string) {
  const w = warnings.value.find((item) => item.id === id);
  if (w) {
    w.status = "resolved";
    w.handler = w.handler || "当前用户";
    w.handleTime = new Date().toLocaleString();
  }
}

function ignoreWarning(id: string) {
  const w = warnings.value.find((item) => item.id === id);
  if (w) {
    w.status = "ignored";
    w.handler = w.handler || "当前用户";
    w.handleTime = new Date().toLocaleString();
  }
}

// F3.4 预警详情面板
const detailVisible = ref(false);
const selectedWarning = ref<WarningRecord | null>(null);

function viewDetail(warning: WarningRecord) {
  selectedWarning.value = warning;
  detailVisible.value = true;
}

function asWarningRecord(row: unknown): WarningRecord {
  return row as WarningRecord;
}

// F3.10 邮件/短信通知模拟
const notifyDialogVisible = ref(false);
const notifyTarget = ref<WarningRecord | null>(null);
const notifyType = ref<"email" | "sms">("email");
const notifySent = ref(false);

function openNotifyDialog(warning: WarningRecord) {
  notifyTarget.value = warning;
  notifyType.value = "email";
  notifySent.value = false;
  notifyDialogVisible.value = true;
}

function sendNotification() {
  notifySent.value = true;
  ElMessage.success(
    `已模拟发送${notifyType.value === "email" ? "邮件" : "短信"}通知给辅导员`,
  );
}

function exportWarningHistory() {
  const headers = [
    "学生姓名",
    "学号",
    "班级",
    "触发规则",
    "风险等级",
    "处理状态",
    "触发时间",
    "处理人",
    "备注",
  ];
  const rows = filteredWarnings.value.map((warning) => [
    warning.studentName,
    warning.studentNo,
    warning.className,
    warning.ruleName,
    levelMap[warning.level]?.label ?? warning.level,
    statusMap[warning.status]?.label ?? warning.status,
    warning.triggerTime,
    warning.handler ?? "",
    warning.remark ?? "",
  ]);
  const escapeCsv = (value: string) => `"${value.replaceAll('"', '""')}"`;
  const csv = [headers, ...rows]
    .map((row) => row.map((cell) => escapeCsv(String(cell))).join(","))
    .join("\n");
  const blob = new Blob(["\uFEFF" + csv], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `预警历史_${new Date().toLocaleDateString()}.csv`;
  link.click();
  URL.revokeObjectURL(url);
  ElMessage.success("预警历史已导出");
}
</script>

<template>
  <section class="page" :class="{ 'alert-pulse': alertPulse }">
    <DataRibbon number="WARN" week="第 12 周" />

    <header class="page-heading">
      <div>
        <span class="eyebrow mono">WARNINGS · 风险预警</span>
        <h2>学业风险预警面板</h2>
        <p>实时监控学生学业风险，支持预警处理与历史查询。</p>
      </div>
      <div class="heading-actions">
        <span class="notif-count mono" v-if="unreadCount > 0"
          >{{ unreadCount }} 条未读</span
        >
        <el-button @click="showNotificationPanel = !showNotificationPanel">
          <Icon name="bell" :size="14" />
          <span>告警通知</span>
        </el-button>
      </div>
    </header>

    <div class="panel-tabs" role="tablist" aria-label="预警面板视图">
      <button
        type="button"
        :class="{ active: activePanel === 'records' }"
        @click="activePanel = 'records'"
      >
        预警记录
      </button>
      <button
        type="button"
        :class="{ active: activePanel === 'rules' }"
        @click="activePanel = 'rules'"
      >
        规则配置
      </button>
    </div>

    <template v-if="activePanel === 'records'">
      <Transition name="slide">
        <div v-if="showNotificationPanel" class="notification-panel">
          <div class="notif-head">
            <div>
              <span class="panel-label mono">FEED · 实时告警</span>
              <strong>通知列表</strong>
            </div>
            <el-button size="small" link @click="markAllRead">全部已读</el-button>
          </div>
          <div class="notif-list">
            <div
              v-for="n in notifications"
              :key="n.id"
              class="notif-item"
              :class="{ unread: !n.read }"
              @click="markRead(n.id)"
            >
              <span class="notif-bar" :class="n.level"></span>
              <span class="notif-msg">{{ n.message }}</span>
              <span class="notif-time mono">{{ n.time }}</span>
            </div>
            <p v-if="notifications.length === 0" class="notif-empty">暂无通知</p>
          </div>
        </div>
      </Transition>

      <div class="overview">
        <article class="warn-stat tone-danger">
          <span class="stat-key mono">HIGH · 高风险</span>
          <strong class="stat-num mono">{{ highCount }}</strong>
          <span class="stat-foot mono">需立即关注</span>
        </article>
        <article class="warn-stat tone-warn">
          <span class="stat-key mono">MEDIUM · 中风险</span>
          <strong class="stat-num mono">{{ mediumCount }}</strong>
          <span class="stat-foot mono">建议安排辅导</span>
        </article>
        <article class="warn-stat tone-info">
          <span class="stat-key mono">LOW · 低风险</span>
          <strong class="stat-num mono">{{ lowCount }}</strong>
          <span class="stat-foot mono">持续观察</span>
        </article>
        <article class="warn-stat tone-accent">
          <span class="stat-key mono">PENDING · 待处理</span>
          <strong class="stat-num mono">{{ pendingCount }}</strong>
          <span class="stat-foot mono">尚未分派</span>
        </article>
      </div>

      <div class="charts-row">
        <article class="dash-card">
          <header class="card-head">
            <span class="card-key mono">FIG. 01</span>
            <h3>近 30 天预警趋势</h3>
            <span class="card-meta mono">按等级</span>
          </header>
          <BaseChart :option="trendOption" height="280px" />
        </article>
        <article class="dash-card">
          <header class="card-head">
            <span class="card-key mono">FIG. 02</span>
            <h3>各学院预警率对比</h3>
            <span class="card-meta mono">百分比</span>
          </header>
          <BaseChart :option="collegeOption" height="280px" />
        </article>
      </div>

      <div class="table-section">
        <header class="section-head">
          <div>
            <span class="panel-label mono">RECORDS · 历史记录</span>
            <h3>预警历史</h3>
          </div>
          <div class="filters">
            <el-input
              v-model="searchKeyword"
              placeholder="搜索姓名/学号"
              clearable
              style="width: 180px"
            />
            <el-select
              v-model="filterLevel"
              placeholder="风险等级"
              clearable
              style="width: 120px"
            >
              <el-option label="高风险" value="high" />
              <el-option label="中风险" value="medium" />
              <el-option label="低风险" value="low" />
            </el-select>
            <el-select
              v-model="filterStatus"
              placeholder="处理状态"
              clearable
              style="width: 120px"
            >
              <el-option label="待处理" value="pending" />
              <el-option label="处理中" value="processing" />
              <el-option label="已解决" value="resolved" />
              <el-option label="已忽略" value="ignored" />
            </el-select>
            <el-button @click="exportWarningHistory">导出历史</el-button>
          </div>
        </header>
        <div class="table-scroll">
          <el-table :data="filteredWarnings" stripe>
            <el-table-column prop="studentName" label="学生姓名" width="100" />
            <el-table-column prop="studentNo" label="学号" width="120" />
            <el-table-column prop="className" label="班级" width="140" />
            <el-table-column prop="ruleName" label="触发规则" min-width="160" />
            <el-table-column label="风险等级" width="100">
              <template #default="{ row }">
                <el-tag
                  :type="(levelMap[row.level]?.tag ?? 'info') as 'danger' | 'warning' | 'info'"
                  size="small"
                >
                  {{ levelMap[row.level]?.label }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column label="状态" width="100">
              <template #default="{ row }">
                <el-tag
                  :type="
                    (statusMap[row.status]?.tag ?? 'info') as
                      | 'danger'
                      | 'warning'
                      | 'success'
                      | 'info'
                  "
                  size="small"
                >
                  {{ statusMap[row.status]?.label }}
                </el-tag>
              </template>
            </el-table-column>
            <el-table-column prop="triggerTime" label="触发时间" width="160" />
            <el-table-column prop="handler" label="处理人" width="90" />
            <el-table-column
              prop="remark"
              label="备注"
              min-width="120"
              show-overflow-tooltip
            />
            <el-table-column label="操作" width="240" fixed="right">
              <template #default="{ row }">
                <el-button
                  type="primary"
                  size="small"
                  link
                  @click="viewDetail(asWarningRecord(row))"
                  >详情</el-button
                >
                <el-button
                  v-if="row.status === 'pending'"
                  type="primary"
                  size="small"
                  link
                  @click="handleWarning(row.id)"
                  >处理</el-button
                >
                <el-button
                  v-if="row.status === 'pending' || row.status === 'processing'"
                  type="success"
                  size="small"
                  link
                  @click="resolveWarning(row.id)"
                  >解决</el-button
                >
                <el-button
                  v-if="row.status === 'pending'"
                  type="info"
                  size="small"
                  link
                  @click="ignoreWarning(row.id)"
                  >忽略</el-button
                >
                <el-button
                  type="warning"
                  size="small"
                  link
                  @click="openNotifyDialog(asWarningRecord(row))"
                  >通知</el-button
                >
              </template>
            </el-table-column>
          </el-table>
        </div>
      </div>
    </template>

    <WarningRulesPage v-else embedded />

    <!-- F3.4 预警详情弹窗 -->
    <el-dialog v-model="detailVisible" title="预警详情" width="560px">
      <template v-if="selectedWarning">
        <div class="detail-grid">
          <div class="detail-item">
            <span class="detail-label">学生姓名</span>
            <span class="detail-value">{{ selectedWarning.studentName }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">学号</span>
            <span class="detail-value mono">{{ selectedWarning.studentNo }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">班级</span>
            <span class="detail-value">{{ selectedWarning.className }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">触发规则</span>
            <span class="detail-value">{{ selectedWarning.ruleName }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">风险等级</span>
            <el-tag :type="(levelMap[selectedWarning.level]?.tag ?? 'info') as any" size="small">
              {{ levelMap[selectedWarning.level]?.label }}
            </el-tag>
          </div>
          <div class="detail-item">
            <span class="detail-label">处理状态</span>
            <el-tag :type="(statusMap[selectedWarning.status]?.tag ?? 'info') as any" size="small">
              {{ statusMap[selectedWarning.status]?.label }}
            </el-tag>
          </div>
          <div class="detail-item">
            <span class="detail-label">触发时间</span>
            <span class="detail-value">{{ selectedWarning.triggerTime }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">处理人</span>
            <span class="detail-value">{{ selectedWarning.handler || '未分派' }}</span>
          </div>
          <div class="detail-item">
            <span class="detail-label">处理时间</span>
            <span class="detail-value">{{ selectedWarning.handleTime || '-' }}</span>
          </div>
          <div class="detail-item detail-full">
            <span class="detail-label">备注</span>
            <span class="detail-value">{{ selectedWarning.remark || '暂无备注' }}</span>
          </div>
        </div>
        <div class="detail-suggestion">
          <span class="detail-label">建议干预措施</span>
          <ul>
            <li>安排辅导员一对一谈话，了解学生当前状况</li>
            <li>制定个性化学习计划，定期跟踪进展</li>
            <li>必要时联系家长共同关注</li>
            <li>建立预警学生跟踪档案</li>
          </ul>
        </div>
      </template>
    </el-dialog>

    <!-- F3.10 邮件/短信通知模拟弹窗 -->
    <el-dialog v-model="notifyDialogVisible" title="发送通知" width="440px">
      <template v-if="notifyTarget && !notifySent">
        <p style="margin: 0 0 16px; color: var(--ink-2); font-size: 13px;">
          向辅导员发送 {{ notifyTarget.studentName }} 的预警通知：
        </p>
        <el-radio-group v-model="notifyType" style="margin-bottom: 16px;">
          <el-radio value="email">📧 邮件通知</el-radio>
          <el-radio value="sms">📱 短信通知</el-radio>
        </el-radio-group>
        <div class="notify-preview">
          <p><strong>收件人：</strong>{{ notifyTarget.handler || '辅导员' }}</p>
          <p><strong>内容：</strong>学生 {{ notifyTarget.studentName }}（{{ notifyTarget.studentNo }}）触发{{ levelMap[notifyTarget.level]?.label }}预警：{{ notifyTarget.ruleName }}，请及时处理。</p>
        </div>
      </template>
      <template v-if="notifySent">
        <el-result icon="success" title="通知已发送" sub-title="已成功模拟发送通知给辅导员" />
      </template>
      <template #footer>
        <el-button @click="notifyDialogVisible = false">关闭</el-button>
        <el-button v-if="!notifySent" type="primary" @click="sendNotification">发送通知</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<style scoped>
.page {
  max-width: 1400px;
  margin: 0 auto;
  display: flex;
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
  padding: 6px 2px 2px;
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

.heading-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.heading-actions .el-button {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 32px;
  padding: 0 12px;
  font-family: var(--font-mono);
  font-size: 11px;
  letter-spacing: 0.04em;
}

.panel-tabs {
  display: inline-flex;
  width: fit-content;
  border: 1px solid var(--line-2);
  background: var(--surface);
}

.panel-tabs button {
  min-width: 104px;
  height: 34px;
  border: 0;
  border-right: 1px solid var(--line);
  background: transparent;
  color: var(--ink-2);
  cursor: pointer;
  font-size: 13px;
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
}

.panel-tabs button:last-child {
  border-right: 0;
}

.panel-tabs button:hover,
.panel-tabs button.active {
  background: var(--ink);
  color: var(--surface);
}

.notif-count {
  color: var(--bad);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.1em;
}

.alert-pulse .page-heading {
  animation: alertFlash 0.9s ease-in-out 2;
}

@keyframes alertFlash {
  0%,
  100% {
    box-shadow: none;
  }
  45% {
    box-shadow: inset 4px 0 0 var(--bad);
    background: rgba(185, 28, 28, 0.08);
  }
}

.notification-panel {
  padding: 0;
  border: 1px solid var(--line-2);
  background: var(--surface);
  max-height: 320px;
  display: flex;
  flex-direction: column;
}

.notif-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 18px;
  border-bottom: 1px solid var(--line);
  background: var(--surface-2);
}

.panel-label {
  display: block;
  color: var(--ink-3);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.12em;
  margin-bottom: 2px;
}

.notif-head strong {
  font-family: var(--font-display);
  font-size: 15px;
  font-weight: 600;
  color: var(--ink);
}

.notif-list {
  display: flex;
  flex-direction: column;
  max-height: 240px;
  overflow-y: auto;
}

.notif-item {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 18px;
  border-bottom: 1px solid var(--line);
  font-size: 13px;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.notif-item:last-child {
  border-bottom: 0;
}
.notif-item:hover {
  background: var(--surface-2);
}
.notif-item.unread {
  background: var(--accent-soft);
}

.notif-bar {
  width: 2px;
  height: 18px;
  flex-shrink: 0;
}
.notif-bar.high {
  background: var(--bad);
}
.notif-bar.medium {
  background: var(--warn);
}
.notif-bar.low {
  background: var(--info);
}

.notif-msg {
  flex: 1;
  color: var(--ink);
}
.notif-time {
  color: var(--ink-3);
  font-size: 10.5px;
  letter-spacing: 0.04em;
}
.notif-empty {
  text-align: center;
  color: var(--ink-3);
  padding: 28px;
  font-size: 13px;
}

.slide-enter-active,
.slide-leave-active {
  transition: all 0.25s ease;
}
.slide-enter-from,
.slide-leave-to {
  opacity: 0;
  transform: translateY(-6px);
}

.overview {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  border-top: 1px solid var(--ink);
  border-bottom: 1px solid var(--line-2);
  background: var(--surface);
}

.warn-stat {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 18px 22px;
  border-right: 1px solid var(--line);
  background: var(--surface);
}

.warn-stat:last-child {
  border-right: 0;
}

.stat-key {
  color: var(--ink-3);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.12em;
}

.stat-num {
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

.tone-danger .stat-num {
  color: var(--bad);
}
.tone-warn .stat-num {
  color: var(--warn);
}
.tone-info .stat-num {
  color: var(--info);
}
.tone-accent .stat-num {
  color: var(--accent);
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

.table-section {
  border: 1px solid var(--line-2);
  background: var(--surface);
}

.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 14px 18px;
  border-bottom: 1px solid var(--line);
  background: var(--surface-2);
}

.section-head h3 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 15px;
  font-weight: 600;
  color: var(--ink);
}

.filters {
  display: flex;
  gap: 10px;
}

.detail-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px 20px;
  margin-bottom: 18px;
}

.detail-item {
  display: flex;
  flex-direction: column;
  gap: 3px;
}

.detail-full {
  grid-column: 1 / -1;
}

.detail-label {
  color: var(--ink-3);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.08em;
}

.detail-value {
  color: var(--ink);
  font-size: 13px;
}

.detail-suggestion {
  padding: 14px 16px;
  border: 1px solid var(--line-2);
  background: var(--surface-2);
}

.detail-suggestion .detail-label {
  display: block;
  margin-bottom: 8px;
}

.detail-suggestion ul {
  margin: 0;
  padding: 0 0 0 18px;
  color: var(--ink-2);
  font-size: 12.5px;
  line-height: 1.8;
}

.notify-preview {
  padding: 12px 14px;
  border: 1px solid var(--line-2);
  background: var(--surface-2);
  font-size: 12.5px;
  line-height: 1.7;
  color: var(--ink-2);
}

.notify-preview p {
  margin: 4px 0;
}

.page :deep(.el-table) {
  --el-table-border: 0;
  --el-table-border-color: var(--line);
  border: 0;
}

.page :deep(.el-table tr:last-child td) {
  border-bottom: 0;
}

@media (max-width: 900px) {
  .overview {
    grid-template-columns: repeat(2, 1fr);
  }
  .warn-stat:nth-child(2) {
    border-right: 0;
  }
  .warn-stat:nth-child(1),
  .warn-stat:nth-child(2) {
    border-bottom: 1px solid var(--line);
  }
  .charts-row {
    grid-template-columns: 1fr;
  }
  .section-head {
    flex-direction: column;
    align-items: flex-start;
    gap: 12px;
  }
  .filters {
    flex-wrap: wrap;
  }
}
</style>
