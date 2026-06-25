<script setup lang="ts">
import { computed, ref, watch } from "vue";
import SearchBox from "@/components/SearchBox.vue";
import CourseStatCard from "@/components/CourseStatCard.vue";
import WarningCard, {
  type WarningRecord,
} from "@/components/common/WarningCard.vue";
import { useCourseStore } from "@/stores/course";
import DataRibbon from "@/components/DataRibbon.vue";
import type { Course, CourseCategory } from "@/types/course";

defineOptions({ name: "CoursePracticePage" });

const courseStore = useCourseStore();
const handledIds = ref<string[]>(["3"]);
const toastMessage = ref("");
let toastTimer: ReturnType<typeof setTimeout> | undefined;
const selectedCourseId = ref(courseStore.courses[0]?.id ?? "");
const newCourse = ref({
  name: "",
  teacher: "",
  credit: 3,
  score: 80,
  category: "必修" as CourseCategory,
});

const courseColors = ["#1E3A8A", "#475569", "#B91C1C", "#94A3B8", "#B45309"];
const selectedCourse = computed(() =>
  courseStore.courses.find((course) => course.id === selectedCourseId.value),
);
const selectedCourseStatus = computed(() => {
  const score = selectedCourse.value?.score ?? 0;
  if (score >= 85) return "优秀";
  if (score >= 60) return "及格";
  return "未及格";
});
const warnings: WarningRecord[] = [
  {
    id: "1",
    studentName: "唐博",
    studentNo: "202301050",
    className: "软件工程2班",
    ruleName: "GPA 低于 1.6",
    level: "high",
  },
  {
    id: "2",
    studentName: "赵六",
    studentNo: "202301004",
    className: "数据科学1班",
    ruleName: "连续两次作业未交",
    level: "medium",
  },
  {
    id: "3",
    studentName: "周杰",
    studentNo: "202301007",
    className: "计算机科学1班",
    ruleName: "期中考试不及格",
    level: "low",
  },
];

function showToast(message: string) {
  toastMessage.value = message;
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(() => (toastMessage.value = ""), 2600);
}

watch(
  () => courseStore.courses.length,
  () => {
    if (!courseStore.courses.some((course) => course.id === selectedCourseId.value)) {
      selectedCourseId.value = courseStore.courses[0]?.id ?? "";
    }
  },
);

function addCourse() {
  const name = newCourse.value.name.trim();
  const teacher = newCourse.value.teacher.trim();
  if (!name || !teacher) {
    showToast("请填写课程名称和任课教师");
    return;
  }

  const credit = Number(newCourse.value.credit);
  const score = Number(newCourse.value.score);
  if (!Number.isFinite(credit) || credit <= 0) {
    showToast("学分必须大于 0");
    return;
  }
  if (!Number.isFinite(score) || score < 0 || score > 100) {
    showToast("成绩必须在 0 到 100 之间");
    return;
  }

  const course: Course = {
    id: String(Date.now()),
    name,
    teacher,
    credit,
    score,
    semester: "2025-2026-2",
    category: newCourse.value.category,
  };
  courseStore.addCourse(course);
  selectedCourseId.value = course.id;
  newCourse.value = {
    name: "",
    teacher: "",
    credit: 3,
    score: 80,
    category: "必修",
  };
  showToast(`已添加课程：${course.name}`);
}

function deleteCourse(course: Course) {
  courseStore.deleteCourse(course.id);
  showToast(`已删除课程：${course.name}`);
}

function onViewDetail(id: string) {
  const warning = warnings.find((item) => item.id === id);
  if (warning) showToast(`${warning.studentName}：${warning.ruleName}`);
}

function onHandle(id: string) {
  if (!handledIds.value.includes(id)) handledIds.value.push(id);
  const warning = warnings.find((item) => item.id === id);
  showToast(`${warning?.studentName ?? "该学生"}的预警已处理`);
}
</script>

<template>
  <section class="page">
    <DataRibbon number="CRSE" week="第 12 周" />

    <header class="page-heading">
      <div>
        <span class="eyebrow mono">COURSES · 课程管理</span>
        <h2>课程成绩</h2>
        <p>本学期开设课程、任课教师与成绩分布。</p>
      </div>
    </header>

    <div class="page-grid">
      <div class="course-column">
        <CourseStatCard />

        <div class="panel course-detail-panel">
          <header class="panel-head">
            <span class="panel-label mono">SELECT · 课程查看</span>
            <select v-model="selectedCourseId" class="course-select">
              <option
                v-for="course in courseStore.courses"
                :key="course.id"
                :value="course.id"
              >
                {{ course.name }}
              </option>
            </select>
          </header>
          <div v-if="selectedCourse" class="course-detail">
            <div>
              <span class="detail-label mono">COURSE</span>
              <strong>{{ selectedCourse.name }}</strong>
              <small>{{ selectedCourse.teacher }} · {{ selectedCourse.category }}</small>
            </div>
            <div>
              <span class="detail-label mono">CREDIT</span>
              <strong class="mono">{{ selectedCourse.credit }}</strong>
              <small>学分</small>
            </div>
            <div>
              <span class="detail-label mono">AVG SCORE · 课程平均分</span>
              <strong
                class="mono"
                :class="{ failed: (selectedCourse.score ?? 0) < 60 }"
              >
                {{ selectedCourse.score ?? "—" }}
              </strong>
              <small>{{ selectedCourseStatus }} · 该课程均分，60 分及格</small>
            </div>
          </div>
          <p v-else class="empty compact">暂无课程可查看</p>
        </div>

        <div class="panel">
          <header class="panel-head">
            <span class="panel-label mono">ADD · 添加课程</span>
            <span class="panel-meta mono">即时加入课程列表</span>
          </header>
          <form class="course-form" @submit.prevent="addCourse">
            <label>
              <span>课程名称</span>
              <input v-model="newCourse.name" type="text" placeholder="如：操作系统" />
            </label>
            <label>
              <span>任课教师</span>
              <input v-model="newCourse.teacher" type="text" placeholder="如：刘教授" />
            </label>
            <label>
              <span>学分</span>
              <input v-model.number="newCourse.credit" type="number" min="0.5" step="0.5" />
            </label>
            <label>
              <span>课程平均分</span>
              <input v-model.number="newCourse.score" type="number" min="0" max="100" />
            </label>
            <label>
              <span>类别</span>
              <select v-model="newCourse.category">
                <option value="必修">必修</option>
                <option value="选修">选修</option>
                <option value="实践">实践</option>
              </select>
            </label>
            <button type="submit" class="primary-btn">添加课程</button>
          </form>
        </div>

        <div class="panel">
          <header class="panel-head">
            <span class="panel-label mono">LIST · 课程列表</span>
            <SearchBox
              v-model="courseStore.filterKeyword"
              placeholder="搜索课程或教师..."
            />
          </header>
          <div
            v-if="courseStore.filteredCourses.length"
            class="course-table-wrap"
          >
            <table class="data-table">
              <thead>
                <tr>
                  <th>课程名称</th>
                  <th>任课教师</th>
                  <th class="num-col">学分</th>
                  <th class="num-col">课程平均分</th>
                  <th class="action-col">操作</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="(course, index) in courseStore.filteredCourses"
                  :key="course.id"
                >
                  <td>
                    <span class="course-name">
                      <i
                        :style="{
                          background: courseColors[index % courseColors.length],
                        }"
                      ></i>
                      {{ course.name }}
                    </span>
                  </td>
                  <td class="muted">{{ course.teacher }}</td>
                  <td class="num-col mono muted">{{ course.credit }}</td>
                  <td
                    class="num-col course-score"
                    :class="{ failed: (course.score ?? 0) < 60 }"
                  >
                    <span class="mono">{{ course.score ?? "—" }}</span>
                  </td>
                  <td class="action-col">
                    <button type="button" class="delete-btn" @click="deleteCourse(course)">
                      删除
                    </button>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
          <p v-else class="empty">未找到匹配的课程</p>
        </div>

        <div class="panel">
          <header class="panel-head">
            <span class="panel-label mono">SUMMARY · 成绩分布</span>
            <span class="panel-meta mono">按 60 分及格线</span>
          </header>
          <div class="distribution">
            <div>
              <span class="dist-item">
                <span class="dist-label">优秀课程</span>
                <strong class="mono">{{
                  courseStore.excellentCourses.length
                }}</strong>
                <span class="dist-unit">门</span>
              </span>
              <span class="dist-item">
                <span class="dist-label">及格课程</span>
                <strong class="mono">{{
                  courseStore.regularPassedCourses.length
                }}</strong>
                <span class="dist-unit">门</span>
              </span>
              <span class="dist-item">
                <span class="dist-label">未及格</span>
                <strong class="mono dist-bad">{{
                  courseStore.failedCourses.length
                }}</strong>
                <span class="dist-unit">门</span>
              </span>
            </div>
          </div>
        </div>
      </div>

      <aside class="warning-column">
        <header class="warning-head">
          <div>
            <span class="panel-label mono">ALERT · 学业预警</span>
            <h3>待处理事项</h3>
          </div>
          <span class="warning-pill mono"
            >{{ warnings.length - handledIds.length }} 项</span
          >
        </header>
        <div class="warnings">
          <WarningCard
            v-for="warning in warnings"
            :key="warning.id"
            :record="warning"
            :handled="handledIds.includes(warning.id)"
            @view-detail="onViewDetail"
            @handle="onHandle"
          />
        </div>
      </aside>
    </div>

    <Transition name="toast">
      <div v-if="toastMessage" class="toast" role="status">
        {{ toastMessage }}
      </div>
    </Transition>
  </section>
</template>

<style scoped>
.page {
  max-width: 1320px;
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

.page-grid {
  display: grid;
  grid-template-columns: minmax(0, 7fr) minmax(300px, 3fr);
  gap: 18px;
}

.course-column,
.warning-column {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 14px;
}

.panel {
  border: 1px solid var(--line-2);
  background: var(--surface);
}

.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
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

.panel-meta {
  color: var(--ink-3);
  font-size: 10.5px;
  letter-spacing: 0.06em;
}

.course-select,
.course-form input,
.course-form select {
  height: 36px;
  border: 1px solid var(--line-2);
  background: var(--surface);
  color: var(--ink);
  font-size: 13px;
  outline: none;
}

.course-select {
  min-width: 180px;
  padding: 0 12px;
}

.course-detail {
  display: grid;
  grid-template-columns: 2fr 1fr 1fr;
  gap: 16px;
  padding: 16px 18px;
}

.course-detail > div {
  padding-right: 16px;
  border-right: 1px solid var(--line);
}

.course-detail > div:last-child {
  border-right: 0;
}

.detail-label {
  display: block;
  margin-bottom: 6px;
  color: var(--ink-3);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.12em;
}

.course-detail strong {
  display: block;
  color: var(--ink);
  font-family: var(--font-display);
  font-size: 20px;
  font-weight: 600;
}

.course-detail small {
  display: block;
  margin-top: 4px;
  color: var(--ink-3);
  font-size: 12px;
}

.course-detail .failed {
  color: var(--bad);
}

.course-form {
  display: grid;
  grid-template-columns: minmax(150px, 1.4fr) minmax(130px, 1fr) 90px 90px 100px auto;
  gap: 10px;
  align-items: end;
  padding: 16px 18px;
}

.course-form label {
  display: flex;
  min-width: 0;
  flex-direction: column;
  gap: 6px;
}

.course-form label span {
  color: var(--ink-3);
  font-size: 11px;
}

.course-form input,
.course-form select {
  width: 100%;
  padding: 0 10px;
}

.primary-btn,
.delete-btn {
  height: 36px;
  border: 1px solid var(--ink);
  cursor: pointer;
  font-size: 12px;
}

.primary-btn {
  padding: 0 16px;
  background: var(--ink);
  color: #fff;
}

.delete-btn {
  padding: 0 12px;
  background: var(--surface);
  color: var(--bad);
  border-color: var(--bad-line);
}

.delete-btn:hover {
  background: var(--bad-soft);
}

.course-table-wrap {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  min-width: 680px;
  border-collapse: collapse;
}

.data-table th,
.data-table td {
  padding: 13px 18px;
  border-bottom: 1px solid var(--line);
  color: var(--ink-2);
  font-size: 13px;
  text-align: left;
}

.data-table th {
  background: var(--surface);
  color: var(--ink-2);
  font-family: var(--font-mono);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.data-table tbody tr:hover {
  background: var(--surface-2);
}
.data-table tbody tr:last-child td {
  border-bottom: 0;
}

.num-col {
  text-align: right;
}

.action-col {
  width: 92px;
  text-align: right !important;
}

.course-name {
  display: flex;
  align-items: center;
  gap: 10px;
  color: var(--ink);
  font-weight: 500;
}

.course-name i {
  width: 3px;
  height: 18px;
  flex-shrink: 0;
}

.muted {
  color: var(--ink-3);
}

.course-score {
  font-weight: 600;
}
.course-score.failed {
  color: var(--bad);
}
.course-score span {
  font-size: 14px;
}

.distribution {
  padding: 16px 18px;
}

.distribution > div {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
}

.dist-item {
  display: flex;
  align-items: baseline;
  gap: 8px;
}

.dist-label {
  color: var(--ink-3);
  font-size: 12px;
}

.dist-item strong {
  color: var(--ink);
  font-family: var(--font-display);
  font-size: 22px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.02em;
}

.dist-bad {
  color: var(--bad);
}

.dist-unit {
  color: var(--ink-3);
  font-size: 12px;
}

.warning-head {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  padding-bottom: 4px;
  border-bottom: 1px solid var(--line);
}

.warning-head h3 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 17px;
  font-weight: 600;
  color: var(--ink);
  letter-spacing: -0.01em;
}

.warning-pill {
  padding: 4px 8px;
  background: var(--bad-soft);
  color: var(--bad);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.08em;
  border: 1px solid var(--bad-line);
}

.warnings {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.empty {
  padding: 40px;
  color: var(--ink-3);
  text-align: center;
  font-size: 13px;
}

.empty.compact {
  padding: 18px;
}

.toast {
  position: fixed;
  z-index: 50;
  right: 28px;
  bottom: 28px;
  padding: 12px 18px;
  background: var(--ink);
  color: #fff;
  font-size: 13px;
  border: 1px solid var(--ink);
}

.toast-enter-active,
.toast-leave-active {
  transition: 0.2s;
}
.toast-enter-from,
.toast-leave-to {
  opacity: 0;
  transform: translateY(8px);
}

@media (max-width: 1050px) {
  .page-grid {
    grid-template-columns: 1fr;
  }
  .warning-column {
    order: 2;
  }
  .course-form {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@media (max-width: 680px) {
  .panel-head {
    flex-direction: column;
    align-items: flex-start;
    gap: 10px;
  }
  .course-select {
    width: 100%;
  }
  .course-detail {
    grid-template-columns: 1fr;
  }
  .course-detail > div {
    padding-right: 0;
    padding-bottom: 12px;
    border-right: 0;
    border-bottom: 1px solid var(--line);
  }
  .course-detail > div:last-child {
    padding-bottom: 0;
    border-bottom: 0;
  }
  .course-form {
    grid-template-columns: 1fr;
  }
  .distribution > div {
    flex-direction: column;
    gap: 10px;
  }
}
</style>
