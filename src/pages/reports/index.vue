<script setup lang="ts">
import { nextTick, onMounted, ref, reactive, watch } from "vue";
import { ElMessage } from "element-plus";
import ExcelJS from "exceljs";
import html2canvas from "html2canvas";
import JSZip from "jszip";
import jsPDF from "jspdf";
import DataRibbon from "@/components/DataRibbon.vue";
import { getStudentPortrait, portraitStudents } from "@/mocks/data/portrait";

defineOptions({ name: "ReportsPage" });

const REPORT_HISTORY_KEY = "report_history";

interface ReportTemplate {
  id: string;
  name: string;
  description: string;
  meta: string;
}

interface GeneratedReport {
  id: string;
  templateName: string;
  studentName: string;
  studentNo: string;
  className: string;
  generatedAt: string;
  status: "ready" | "generating";
  content: string;
}

const templates: ReportTemplate[] = [
  {
    id: "warning",
    name: "学业预警报告",
    description: "包含学情分析、风险诊断、干预建议",
    meta: "TPL-01",
  },
  {
    id: "semester",
    name: "学期总结报告",
    description: "本学期成绩趋势、行为分析、综合评价",
    meta: "TPL-02",
  },
  {
    id: "development",
    name: "个性化发展建议",
    description: "基于学生特征的定制化成长建议",
    meta: "TPL-03",
  },
];

const selectedTemplate = ref("warning");
const dialogVisible = ref(false);
const previewVisible = ref(false);
const selectedReport = ref<GeneratedReport | null>(null);
const reportExportRef = ref<HTMLElement>();
const exportingReport = ref<GeneratedReport | null>(null);
const reportForm = reactive({
  studentName: "",
  studentNo: "",
  className: "",
  riskLevel: "high",
  riskDescription: "",
  interventionSuggestion: "",
  additionalNotes: "",
});

const reportHistory = ref<GeneratedReport[]>([]);

onMounted(() => {
  loadReportHistory();
});

const studentOptions = portraitStudents;

function loadReportHistory() {
  try {
    const saved = localStorage.getItem(REPORT_HISTORY_KEY);
    if (saved) {
      reportHistory.value = JSON.parse(saved);
      return;
    }
  } catch {
    // 忽略
  }
  // 默认数据
  reportHistory.value = [
    {
      id: "1",
      templateName: "学业预警报告",
      studentName: "唐博",
      studentNo: "202301050",
      className: "软件工程2班",
      generatedAt: "2026-06-20 15:00",
      status: "ready",
      content:
        "该生本学期 GPA 为 1.5，低于预警线 1.6。主要失分科目为高等数学和计算机网络。建议安排学业辅导，每周至少两次答疑。",
    },
    {
      id: "2",
      templateName: "学期总结报告",
      studentName: "赵六",
      studentNo: "202301004",
      className: "数据科学1班",
      generatedAt: "2026-06-19 10:30",
      status: "ready",
      content:
        "本学期 GPA 1.8，较上学期下降 0.2。出勤率 72%，低于班级平均。建议加强课堂纪律管理。",
    },
  ];
}

function saveReportHistory() {
  try {
    localStorage.setItem(REPORT_HISTORY_KEY, JSON.stringify(reportHistory.value));
  } catch {
    // 忽略
  }
}

watch(reportHistory, saveReportHistory, { deep: true });

function openGenerateDialog() {
  reportForm.studentName = "";
  reportForm.studentNo = "";
  reportForm.className = "";
  reportForm.riskLevel = "high";
  reportForm.riskDescription = "";
  reportForm.interventionSuggestion = "";
  reportForm.additionalNotes = "";
  dialogVisible.value = true;
}

watch(
  () => reportForm.studentNo,
  (studentNo) => {
    const no = studentNo.trim();
    if (!no) return;
    const portrait = getStudentPortrait(no);
    if (!portrait) return;
    reportForm.studentName = portrait.student.name;
    reportForm.className = portrait.student.class;
    reportForm.riskLevel =
      portrait.student.gpa < 2 ? "high" : portrait.student.gpa < 2.5 ? "medium" : "low";
    reportForm.riskDescription =
      `当前 GPA 为 ${portrait.student.gpa.toFixed(1)}，综合评分 ${portrait.student.overallScore}。` +
      `近五学期 GPA 走势为 ${portrait.gpaHistory.map((item) => `${item.semester}:${item.gpa}`).join("、")}。`;
    reportForm.interventionSuggestion = generateSuggestionFromPortrait(no);
  },
);

function generateReport() {
  if (!reportForm.studentName || !reportForm.studentNo) {
    ElMessage.warning("请填写学生基本信息");
    return;
  }

  const tpl = templates.find((t) => t.id === selectedTemplate.value);
  const content = generateReportContent(tpl?.name || "学业预警报告");

  reportHistory.value.unshift({
    id: Date.now().toString(),
    templateName: tpl?.name || "学业预警报告",
    studentName: reportForm.studentName,
    studentNo: reportForm.studentNo,
    className: reportForm.className,
    generatedAt: new Date().toLocaleString(),
    status: "ready",
    content,
  });

  dialogVisible.value = false;
  ElMessage.success("报告生成成功");
}

function generateReportContent(templateName: string): string {
  const levelText =
    reportForm.riskLevel === "high"
      ? "高风险"
      : reportForm.riskLevel === "medium"
        ? "中风险"
        : "低风险";
  return `【${templateName}】

学生姓名：${reportForm.studentName}
学    号：${reportForm.studentNo}
班    级：${reportForm.className}
风险等级：${levelText}
生成时间：${new Date().toLocaleString()}

━━━ 学情分析 ━━━
该生近期学业表现需要关注。${reportForm.riskDescription || "建议进一步了解学生当前学习状态和生活情况，找出学业困难的根本原因。"}

━━━ 干预建议 ━━━
${reportForm.interventionSuggestion || "1. 安排辅导员一对一谈话\n2. 制定个性化学习计划\n3. 定期跟踪学业进展\n4. 必要时联系家长共同关注"}

━━━ 备注 ━━━
${reportForm.additionalNotes || "无"}
`;
}

async function exportPDF(report: GeneratedReport) {
  exportingReport.value = report;
  await nextTick();
  if (!reportExportRef.value) {
    ElMessage.error("报告预览区域未就绪");
    return;
  }
  const canvas = await html2canvas(reportExportRef.value, {
    scale: 2,
    backgroundColor: "#ffffff",
    useCORS: true,
  });
  const imgData = canvas.toDataURL("image/png");
  const pdf = new jsPDF("p", "mm", "a4");
  const pageWidth = pdf.internal.pageSize.getWidth();
  const pageHeight = pdf.internal.pageSize.getHeight();
  const imgHeight = (canvas.height * pageWidth) / canvas.width;
  let heightLeft = imgHeight;
  let position = 0;
  pdf.addImage(imgData, "PNG", 0, position, pageWidth, imgHeight);
  heightLeft -= pageHeight;
  while (heightLeft > 0) {
    position = heightLeft - imgHeight;
    pdf.addPage();
    pdf.addImage(imgData, "PNG", 0, position, pageWidth, imgHeight);
    heightLeft -= pageHeight;
  }
  pdf.save(`${report.studentName}_${report.templateName}.pdf`);
  exportingReport.value = null;
  ElMessage.success("PDF 已导出");
}

function viewReport(report: GeneratedReport) {
  selectedReport.value = report;
  previewVisible.value = true;
}

function deleteReport(id: string) {
  reportHistory.value = reportHistory.value.filter((r) => r.id !== id);
  ElMessage.info("报告已删除");
}

function generateSuggestionFromPortrait(studentNo: string) {
  const portrait = getStudentPortrait(studentNo);
  if (!portrait) {
    return "1. 安排辅导员一对一谈话\n2. 制定个性化学习计划\n3. 定期跟踪学业进展\n4. 必要时联系家长共同关注";
  }
  const weakCourses = portrait.courseMastery
    .filter((course) => course.score < course.classAvg)
    .map((course) => course.courseName);
  const trend = portrait.gpaHistory.at(-1)?.gpa ?? portrait.student.gpa;
  return [
    "1. 建立一对一跟踪档案，每周记录学习状态。",
    trend < 2.2
      ? "2. 安排核心课程补弱计划，优先处理挂科和低绩点课程。"
      : "2. 维持当前学习节奏，重点关注成绩波动科目。",
    weakCourses.length
      ? `3. 针对 ${weakCourses.join("、")} 安排课程答疑和作业复盘。`
      : "3. 鼓励参与项目实践，提升学习投入转化。",
    "4. 结合出勤、图书馆和消费行为变化，必要时联动辅导员和家长。",
  ].join("\n");
}

function buildReportForStudent(studentNo: string, templateName: string): GeneratedReport | null {
  const portrait = getStudentPortrait(studentNo);
  if (!portrait) return null;
  const latestGpa = portrait.gpaHistory.at(-1)?.gpa ?? portrait.student.gpa;
  const riskLevel = latestGpa < 2 ? "高风险" : latestGpa < 2.5 ? "中风险" : "低风险";
  return {
    id: Date.now().toString() + Math.random().toString(36).slice(2, 7),
    templateName,
    studentName: portrait.student.name,
    studentNo: portrait.student.studentNo,
    className: portrait.student.class,
    generatedAt: new Date().toLocaleString(),
    status: "ready",
    content: `【${templateName}】

学生姓名：${portrait.student.name}
学    号：${portrait.student.studentNo}
班    级：${portrait.student.class}
专业院系：${portrait.student.major} / ${portrait.student.department}
风险等级：${riskLevel}
生成时间：${new Date().toLocaleString()}

━━━ 学情分析 ━━━
当前 GPA 为 ${latestGpa.toFixed(1)}，综合评分 ${portrait.student.overallScore}。GPA 历史：${portrait.gpaHistory.map((item) => `${item.semester} ${item.gpa}`).join("；")}。

━━━ 风险诊断 ━━━
${portrait.student.tags.map((tag) => tag.label).join("、")}。请重点结合课程掌握度和行为对比判断风险来源。

━━━ 干预建议 ━━━
${generateSuggestionFromPortrait(studentNo)}
`,
  };
}

function reportToHtml(report: GeneratedReport) {
  return `<!doctype html><html lang="zh-CN"><head><meta charset="UTF-8"><title>${report.templateName}</title></head><body><pre>${report.content}</pre></body></html>`;
}

// F4.9 批量生成并打包下载
async function batchGenerate() {
  const warningStudents = portraitStudents
    .filter((student) => student.gpa < 2.6)
    .slice(0, 6);
  const tpl = templates.find((t) => t.id === selectedTemplate.value);
  const generated = warningStudents
    .map((student) => buildReportForStudent(student.studentNo, tpl?.name || "学业预警报告"))
    .filter((report): report is GeneratedReport => Boolean(report));
  reportHistory.value.unshift(...generated);

  const zip = new JSZip();
  for (const report of generated) {
    zip.file(`${report.studentNo}_${report.studentName}_${report.templateName}.html`, reportToHtml(report));
  }
  zip.file(
    "报告清单.csv",
    "\uFEFF" +
      ["报告类型,学生姓名,学号,班级,生成时间"]
        .concat(
          generated.map(
            (report) =>
              `${report.templateName},${report.studentName},${report.studentNo},${report.className},${report.generatedAt}`,
          ),
        )
        .join("\n"),
  );
  const blob = await zip.generateAsync({ type: "blob" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `批量干预报告_${new Date().toLocaleDateString()}.zip`;
  link.click();
  URL.revokeObjectURL(url);
  ElMessage.success(`已批量生成并打包 ${generated.length} 份报告`);
}

// F4.7 ExcelJS 导出
async function exportExcel() {
  const workbook = new ExcelJS.Workbook();
  const sheet = workbook.addWorksheet("报告历史");
  sheet.columns = [
    { header: "报告类型", key: "templateName", width: 18 },
    { header: "学生姓名", key: "studentName", width: 12 },
    { header: "学号", key: "studentNo", width: 14 },
    { header: "班级", key: "className", width: 18 },
    { header: "生成时间", key: "generatedAt", width: 22 },
    { header: "状态", key: "status", width: 10 },
    { header: "内容摘要", key: "content", width: 50 },
  ];
  reportHistory.value.forEach((report) => {
    sheet.addRow({
      ...report,
      status: report.status === "ready" ? "就绪" : "生成中",
      content: report.content.replace(/\s+/g, " ").slice(0, 120),
    });
  });
  sheet.getRow(1).font = { bold: true };
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `预警报告列表_${new Date().toLocaleDateString()}.xlsx`;
  a.click();
  URL.revokeObjectURL(url);
  ElMessage.success("已导出 Excel 文件");
}
</script>

<template>
  <section class="page">
    <DataRibbon number="REPT" week="第 12 周" />

    <header class="page-heading">
      <div>
        <span class="eyebrow mono">REPORTS · 干预报告</span>
        <h2>干预报告生成</h2>
        <p>根据学生数据自动生成干预报告，支持导出为 PDF。</p>
      </div>
      <el-button type="primary" @click="openGenerateDialog">
        <span>＋ 生成报告</span>
      </el-button>
      <el-button @click="batchGenerate">批量生成</el-button>
      <el-button @click="exportExcel">导出 Excel</el-button>
    </header>

    <div class="templates-grid">
      <article
        v-for="tpl in templates"
        :key="tpl.id"
        class="template-card"
        :class="{ active: selectedTemplate === tpl.id }"
        @click="selectedTemplate = tpl.id"
      >
        <header class="card-head">
          <span class="card-key mono">{{ tpl.meta }}</span>
          <h3>{{ tpl.name }}</h3>
        </header>
        <p>{{ tpl.description }}</p>
        <footer>
          <span class="card-meta mono">点击选中此模板</span>
        </footer>
      </article>
    </div>

    <div class="history-section">
      <header class="section-head">
        <div>
          <span class="panel-label mono">HISTORY · 历史报告</span>
          <h3>报告列表</h3>
        </div>
        <span class="section-meta mono">共 {{ reportHistory.length }} 份</span>
      </header>
      <div class="table-scroll">
        <el-table :data="reportHistory" stripe>
          <el-table-column prop="templateName" label="报告类型" width="160" />
          <el-table-column prop="studentName" label="学生姓名" width="100" />
          <el-table-column prop="studentNo" label="学号" width="120" />
          <el-table-column prop="className" label="班级" width="140" />
          <el-table-column prop="generatedAt" label="生成时间" width="170" />
          <el-table-column label="状态" width="90">
            <template #default="{ row }">
              <el-tag
                :type="row.status === 'ready' ? 'success' : 'warning'"
                size="small"
              >
                {{ row.status === "ready" ? "就绪" : "生成中" }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="260" fixed="right">
            <template #default="{ row }">
              <el-button
                type="primary"
                size="small"
                link
                @click="viewReport(row as GeneratedReport)"
                >查看</el-button
              >
              <el-button
                type="success"
                size="small"
                link
                @click="exportPDF(row as GeneratedReport)"
                >导出 PDF</el-button
              >
              <el-button
                type="danger"
                size="small"
                link
                @click="deleteReport(row.id)"
                >删除</el-button
              >
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <el-dialog v-model="dialogVisible" title="生成干预报告" width="640px">
      <div class="dialog-templates">
        <span
          v-for="tpl in templates"
          :key="tpl.id"
          class="dialog-tpl"
          :class="{ active: selectedTemplate === tpl.id }"
          @click="selectedTemplate = tpl.id"
        >
          <span class="dialog-tpl-meta mono">{{ tpl.meta }}</span>
          <span class="dialog-tpl-name">{{ tpl.name }}</span>
        </span>
      </div>

      <el-form label-width="100px">
        <el-form-item label="学生姓名">
          <el-input
            v-model="reportForm.studentName"
            placeholder="请输入学生姓名"
          />
        </el-form-item>
        <el-form-item label="学号">
          <el-select
            v-model="reportForm.studentNo"
            filterable
            allow-create
            placeholder="输入或选择学号自动填充"
            style="width: 100%"
          >
            <el-option
              v-for="student in studentOptions"
              :key="student.studentNo"
              :label="student.studentNo"
              :value="student.studentNo"
            >
              <span class="student-option-no mono">{{ student.studentNo }}</span>
              <span class="student-option-name"> · {{ student.name }}</span>
            </el-option>
          </el-select>
        </el-form-item>
        <el-form-item label="班级">
          <el-input v-model="reportForm.className" placeholder="请输入班级" />
        </el-form-item>
        <el-form-item label="风险等级">
          <el-radio-group v-model="reportForm.riskLevel">
            <el-radio value="high">高风险</el-radio>
            <el-radio value="medium">中风险</el-radio>
            <el-radio value="low">低风险</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="风险描述">
          <el-input
            v-model="reportForm.riskDescription"
            type="textarea"
            :rows="3"
            placeholder="描述学生面临的学业风险"
          />
        </el-form-item>
        <el-form-item label="干预建议">
          <el-input
            v-model="reportForm.interventionSuggestion"
            type="textarea"
            :rows="3"
            placeholder="填写干预建议（留空则自动生成）"
          />
        </el-form-item>
        <el-form-item label="备注">
          <el-input
            v-model="reportForm.additionalNotes"
            type="textarea"
            :rows="2"
            placeholder="其他备注信息"
          />
        </el-form-item>
      </el-form>

      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="generateReport">生成报告</el-button>
      </template>
    </el-dialog>

    <el-dialog v-model="previewVisible" title="报告预览" width="760px">
      <div v-if="selectedReport" class="report-preview">
        <h1>{{ selectedReport.templateName }}</h1>
        <div class="report-meta">
          <span>学生姓名：<strong>{{ selectedReport.studentName }}</strong></span>
          <span>学号：<strong>{{ selectedReport.studentNo }}</strong></span>
          <span>班级：<strong>{{ selectedReport.className }}</strong></span>
          <span>生成时间：<strong>{{ selectedReport.generatedAt }}</strong></span>
        </div>
        <div class="report-chart">
          <span class="chart-title mono">GPA / COURSE SNAPSHOT</span>
          <div class="chart-bars">
            <span style="height: 68%"></span>
            <span style="height: 52%"></span>
            <span style="height: 76%"></span>
            <span style="height: 60%"></span>
            <span style="height: 82%"></span>
          </div>
        </div>
        <pre>{{ selectedReport.content }}</pre>
      </div>
      <template #footer>
        <el-button @click="previewVisible = false">关闭</el-button>
        <el-button
          v-if="selectedReport"
          type="primary"
          @click="exportPDF(selectedReport)"
        >
          导出 PDF
        </el-button>
      </template>
    </el-dialog>

    <div class="export-stage" aria-hidden="true">
      <div v-if="exportingReport" ref="reportExportRef" class="report-preview printable">
        <h1>{{ exportingReport.templateName }}</h1>
        <div class="report-meta">
          <span>学生姓名：<strong>{{ exportingReport.studentName }}</strong></span>
          <span>学号：<strong>{{ exportingReport.studentNo }}</strong></span>
          <span>班级：<strong>{{ exportingReport.className }}</strong></span>
          <span>生成时间：<strong>{{ exportingReport.generatedAt }}</strong></span>
        </div>
        <div class="report-chart">
          <span class="chart-title mono">GPA / COURSE SNAPSHOT</span>
          <div class="chart-bars">
            <span style="height: 68%"></span>
            <span style="height: 52%"></span>
            <span style="height: 76%"></span>
            <span style="height: 60%"></span>
            <span style="height: 82%"></span>
          </div>
        </div>
        <pre>{{ exportingReport.content }}</pre>
      </div>
    </div>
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

.templates-grid {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 16px;
}

.template-card {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 18px 20px;
  border: 1px solid var(--line-2);
  background: var(--surface);
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease;
}

.template-card:hover {
  border-color: var(--ink-2);
}

.template-card.active {
  border-color: var(--accent);
  background: var(--accent-soft);
}

.card-head {
  display: flex;
  align-items: baseline;
  gap: 10px;
  padding: 0;
  border: 0;
  background: transparent;
}

.card-key {
  color: var(--ink-3);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.14em;
}

.template-card.active .card-key {
  color: var(--accent);
}

.card-head h3 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 17px;
  font-weight: 600;
  color: var(--ink);
  letter-spacing: -0.01em;
}

.template-card p {
  margin: 0;
  color: var(--ink-2);
  font-size: 12.5px;
  line-height: 1.65;
  flex: 1;
}

.template-card footer {
  padding-top: 10px;
  border-top: 1px solid var(--line);
}

.card-meta {
  color: var(--ink-3);
  font-size: 10.5px;
  letter-spacing: 0.06em;
}

.template-card.active .card-meta {
  color: var(--accent);
}

.report-preview {
  padding: 30px 34px;
  background: #fff;
  color: #0e1116;
  border: 1px solid var(--line-2);
}

.report-preview h1 {
  margin: 0 0 18px;
  padding-bottom: 12px;
  border-bottom: 1px solid #0e1116;
  text-align: center;
  font-family: var(--font-display);
  font-size: 22px;
}

.report-meta {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px 20px;
  padding: 14px 16px;
  border: 1px solid #d1d5db;
  font-size: 12.5px;
}

.report-chart {
  margin: 18px 0;
  padding: 14px 16px;
  border: 1px solid #e2e4e9;
  background: #f8fafc;
}

.chart-title {
  display: block;
  color: #6b7280;
  font-size: 10px;
  margin-bottom: 12px;
}

.chart-bars {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  align-items: end;
  gap: 18px;
  height: 110px;
  width: 100%;
}

.chart-bars span {
  width: 100%;
  background: #1e3a8a;
}

.report-preview pre {
  white-space: pre-wrap;
  margin: 0;
  font-family: "Source Serif Pro", "Noto Serif SC", "Songti SC", serif;
  font-size: 14px;
  line-height: 1.85;
}

.export-stage {
  position: fixed;
  left: -9999px;
  top: 0;
  width: 760px;
}

.printable {
  width: 720px;
}

.history-section {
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

.panel-label {
  display: block;
  color: var(--ink-3);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.12em;
  margin-bottom: 2px;
}

.section-meta {
  color: var(--ink-3);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.1em;
}

.dialog-templates {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 8px;
  margin-bottom: 18px;
}

.dialog-tpl {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: 10px 14px;
  border: 1px solid var(--line-2);
  background: var(--surface);
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease;
}

.dialog-tpl:hover {
  border-color: var(--ink-2);
}
.dialog-tpl.active {
  border-color: var(--accent);
  background: var(--accent-soft);
}

.dialog-tpl-meta {
  color: var(--ink-3);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.1em;
}

.dialog-tpl-name {
  color: var(--ink);
  font-size: 13px;
  font-weight: 500;
}

.dialog-tpl.active .dialog-tpl-meta {
  color: var(--accent);
}

.student-option-no {
  color: var(--ink);
  font-weight: 600;
}

.student-option-name {
  color: var(--ink-3);
}

.page :deep(.el-table) {
  --el-table-border: 0;
}

.page :deep(.el-table tr:last-child td) {
  border-bottom: 0;
}

@media (max-width: 900px) {
  .templates-grid {
    grid-template-columns: 1fr;
  }
  .dialog-templates {
    grid-template-columns: 1fr;
  }
}
</style>
