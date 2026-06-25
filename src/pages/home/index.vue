<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import SearchBox from "@/components/SearchBox.vue";
import StatCard from "@/components/StatCard.vue";
import StudentTable from "@/components/StudentTable.vue";
import DataRibbon from "@/components/DataRibbon.vue";
import { mockStudents, type Student } from "@/mocks/data/students";

defineOptions({ name: "StudentHomePage" });

const students = ref<Student[]>(mockStudents);
// 草稿筛选 vs 活跃筛选：输入时修改 draftFilters，点击查询后才同步到 activeFilters
// 这种"查询/重置分离"模式避免每次输入都触发重新筛选
const draftFilters = reactive({ name: "", studentNo: "", className: "" });
const activeFilters = reactive({ name: "", studentNo: "", className: "" });
const pageSize = 10;
const currentPage = ref(1);

// Set 自动去重：提取所有不重复的班级名称
const classes = computed(() => [
  ...new Set(students.value.map((student) => student.class)),
]);
// 多条件筛选：三个条件同时满足（AND 逻辑）
const filteredStudents = computed(() =>
  students.value.filter(
    (student) =>
      student.name.includes(activeFilters.name.trim()) &&
      student.studentNo.includes(activeFilters.studentNo.trim()) &&
      (!activeFilters.className || student.class === activeFilters.className),
  ),
);
const warningCount = computed(
  () => students.value.filter((student) => student.gpa < 2).length,
);
const excellentCount = computed(
  () => students.value.filter((student) => student.gpa >= 3.5).length,
);
const averageGpa = computed(() => {
  const total = students.value.reduce((sum, student) => sum + student.gpa, 0);
  return (total / students.value.length).toFixed(2);
});
const totalPages = computed(() =>
  Math.max(1, Math.ceil(filteredStudents.value.length / pageSize)),
);
// 客户端分页：slice 截取当前页数据
// safePage 防止 currentPage 超出 totalPages
const pagedStudents = computed(() => {
  const safePage = Math.min(currentPage.value, totalPages.value);
  return filteredStudents.value.slice(
    (safePage - 1) * pageSize,
    safePage * pageSize,
  );
});

// Object.assign 批量更新：将 draftFilters 的值复制到 activeFilters
function applyFilters() {
  Object.assign(activeFilters, draftFilters);
  currentPage.value = 1;
}

function resetFilters() {
  Object.assign(draftFilters, { name: "", studentNo: "", className: "" });
  Object.assign(activeFilters, draftFilters);
  currentPage.value = 1;
}
</script>

<template>
  <section class="page">
    <DataRibbon number="STUD" week="第 12 周" />

    <header class="page-heading">
      <div>
        <span class="eyebrow mono">RECORD · 学生名册</span>
        <h2>学生成绩</h2>
        <p>查询本学期学生 GPA、班级分布与预警情况。</p>
      </div>
      <div class="heading-meta mono">
        <span>数据样本</span>
        <strong>{{ students.length }}</strong>
      </div>
    </header>

    <div class="overview" aria-label="学业概览">
      <StatCard
        :value="students.length"
        label="学生总数"
        caption="本学期在册"
      />
      <StatCard
        :value="excellentCount"
        label="优秀人数"
        caption="GPA ≥ 3.5"
        tone="good"
      />
      <StatCard
        :value="warningCount"
        label="预警人数"
        caption="GPA < 2.0"
        tone="danger"
      />
      <StatCard
        :value="averageGpa"
        label="平均 GPA"
        caption="4.0 制"
        tone="primary"
      />
    </div>

    <div class="panel filters-panel">
      <span class="panel-label mono">FILTERS · 筛选条件</span>
      <div class="filters">
        <SearchBox v-model="draftFilters.name" placeholder="姓名" />
        <SearchBox v-model="draftFilters.studentNo" placeholder="学号" />
        <select
          v-model="draftFilters.className"
          aria-label="选择班级"
          class="filter-select"
        >
          <option value="">全部班级</option>
          <option
            v-for="className in classes"
            :key="className"
            :value="className"
          >
            {{ className }}
          </option>
        </select>
        <div class="filter-actions">
          <button type="button" class="btn btn-primary" @click="applyFilters">
            查询
          </button>
          <button type="button" class="btn btn-ghost" @click="resetFilters">
            重置
          </button>
        </div>
      </div>
    </div>

    <div class="panel table-panel">
      <div class="panel-head">
        <span class="panel-label mono">RESULTS · 成绩列表</span>
        <span class="panel-meta mono"
          >命中 {{ filteredStudents.length }} 条</span
        >
      </div>
      <StudentTable :students="pagedStudents" />
      <div v-if="filteredStudents.length" class="pagination">
        <span class="mono">PAGE {{ currentPage }} / {{ totalPages }}</span>
        <div class="page-actions">
          <button
            type="button"
            class="btn btn-ghost btn-sm"
            :disabled="currentPage === 1"
            @click="currentPage--"
          >
            上一页
          </button>
          <strong class="mono page-num">{{ currentPage }}</strong>
          <button
            type="button"
            class="btn btn-ghost btn-sm"
            :disabled="currentPage === totalPages"
            @click="currentPage++"
          >
            下一页
          </button>
        </div>
      </div>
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

.page-heading {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  gap: 20px;
  padding: 6px 2px 2px;
}

.eyebrow {
  display: block;
  color: var(--ink-3);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.14em;
  margin-bottom: 6px;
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
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
  color: var(--ink-3);
  font-size: 10.5px;
  letter-spacing: 0.12em;
  text-transform: uppercase;
}

.heading-meta strong {
  color: var(--accent);
  font-size: 14px;
  font-weight: 600;
}

.overview {
  display: flex;
  min-height: 96px;
  align-items: stretch;
  padding: 6px 0;
  border-top: 1px solid var(--ink);
  border-bottom: 1px solid var(--line-2);
  background: var(--surface);
}

.panel {
  border: 1px solid var(--line-2);
  background: var(--surface);
}

.panel-label {
  display: block;
  padding: 10px 18px;
  border-bottom: 1px solid var(--line);
  color: var(--ink-3);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.12em;
  background: var(--surface-2);
}

.filters {
  display: grid;
  grid-template-columns: 220px 220px 200px 1fr;
  gap: 12px;
  align-items: center;
  padding: 16px 18px;
}

.filter-select {
  width: 100%;
  height: 40px;
  padding: 0 14px;
  border: 1px solid var(--line-2);
  background: var(--surface);
  color: var(--ink-2);
  font-size: 13px;
  outline: 0;
}

.filter-select:focus {
  border-color: var(--accent);
}

.filter-actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.btn {
  height: 40px;
  padding: 0 20px;
  border: 1px solid transparent;
  font-size: 13px;
  font-weight: 500;
  transition:
    background-color 0.15s ease,
    color 0.15s ease,
    border-color 0.15s ease;
}

.btn-sm {
  height: 32px;
  padding: 0 14px;
  font-size: 12px;
}

.btn-primary {
  background: var(--ink);
  color: #fff;
}

.btn-primary:hover {
  background: var(--accent);
  border-color: var(--accent);
}

.btn-ghost {
  border-color: var(--line-2);
  background: var(--surface);
  color: var(--ink-2);
}

.btn-ghost:hover:not(:disabled) {
  border-color: var(--ink-2);
  color: var(--ink);
}

.btn-ghost:disabled {
  color: var(--ink-4);
  border-color: var(--line);
  background: var(--surface-3);
}

.panel-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 10px 18px;
  border-bottom: 1px solid var(--line);
  background: var(--surface-2);
}

.panel-meta {
  color: var(--ink-3);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.12em;
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 18px;
  border-top: 1px solid var(--line);
  color: var(--ink-2);
  font-size: 11px;
  letter-spacing: 0.08em;
}

.page-actions {
  display: flex;
  align-items: center;
  gap: 10px;
}

.page-num {
  display: grid;
  min-width: 28px;
  height: 28px;
  place-items: center;
  padding: 0 6px;
  background: var(--ink);
  color: #fff;
  font-size: 12px;
  font-weight: 600;
}

@media (max-width: 1000px) {
  .filters {
    grid-template-columns: 1fr 1fr;
  }
}

@media (max-width: 768px) {
  .page {
    gap: 14px;
  }
  .overview {
    min-height: auto;
    flex-wrap: wrap;
    padding: 0;
  }
  .filters {
    grid-template-columns: 1fr;
  }
  .filter-actions {
    justify-content: stretch;
  }
  .filter-actions .btn {
    flex: 1;
  }
  .pagination {
    flex-direction: column;
    gap: 10px;
  }
}
</style>
