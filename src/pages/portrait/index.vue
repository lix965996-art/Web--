<script setup lang="ts">
import { computed, ref } from "vue";
import { useRouter } from "vue-router";
import { useStudentStore } from "@/stores/student";
import DataRibbon from "@/components/DataRibbon.vue";
import SearchBox from "@/components/SearchBox.vue";

defineOptions({ name: "PortraitListPage" });

const router = useRouter();
const store = useStudentStore();
const searchText = ref("");

const filteredStudents = computed(() => {
  if (!searchText.value.trim()) return store.students;
  const q = searchText.value.trim().toLowerCase();
  return store.students.filter(
    (s) =>
      s.name.toLowerCase().includes(q) ||
      s.studentNo.toLowerCase().includes(q) ||
      s.class.toLowerCase().includes(q),
  );
});

function openPortrait(studentId: string) {
  void router.push(`/portrait/${studentId}`);
}
</script>

<template>
  <section class="page">
    <DataRibbon number="PORT" week="第 12 周" />

    <header class="page-heading">
      <div>
        <span class="eyebrow mono">PORTRAIT · 学生画像</span>
        <h2>学生画像</h2>
        <p>选择学生查看学业趋势、课程掌握度、行为对比和学业事件。</p>
      </div>
      <span class="heading-meta mono"
        >{{ filteredStudents.length }} / {{ store.students.length }} 位学生</span
      >
    </header>

    <SearchBox v-model="searchText" placeholder="搜索姓名 / 学号 / 班级..." />

    <div class="student-grid">
      <article
        v-for="student in filteredStudents"
        :key="student.id"
        class="student-card"
      >
        <div class="card-index">
          <span class="index-no mono">{{
            String(store.students.indexOf(student) + 1).padStart(2, "0")
          }}</span>
          <span class="index-id mono">{{ student.id }}</span>
        </div>
        <div class="student-info">
          <div class="student-line">
            <span class="avatar">{{ student.name.slice(-1) }}</span>
            <div>
              <h3>{{ student.name }}</h3>
              <p class="mono">{{ student.studentNo }}</p>
            </div>
          </div>
          <span class="class-tag">{{ student.class }}</span>
        </div>
        <div class="score">
          <span class="score-label mono">OVERALL</span>
          <strong class="mono">{{ student.overallScore }}</strong>
        </div>
        <button class="view-btn" @click="openPortrait(student.id)">
          <span>查看画像</span>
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
            <path d="M5 12h14M13 5l7 7-7 7" />
          </svg>
        </button>
      </article>
    </div>
  </section>
</template>

<style scoped>
.page {
  max-width: 1180px;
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

.heading-meta {
  color: var(--ink-3);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.12em;
  padding: 5px 10px;
  background: var(--surface-3);
  border: 1px solid var(--line);
}

.student-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px;
}

.student-card {
  display: grid;
  align-items: center;
  grid-template-columns: 64px 1fr auto;
  grid-template-areas:
    "index info score"
    "btn   btn  btn";
  gap: 14px 18px;
  padding: 20px 22px;
  border: 1px solid var(--line-2);
  background: var(--surface);
  transition: border-color 0.15s ease;
}

.student-card:hover {
  border-color: var(--ink-2);
}

.card-index {
  grid-area: index;
  display: flex;
  flex-direction: column;
  gap: 4px;
  padding-right: 14px;
  border-right: 1px solid var(--line);
}

.index-no {
  color: var(--ink-3);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.1em;
}

.index-id {
  color: var(--ink);
  font-size: 11px;
  letter-spacing: 0.04em;
}

.student-info {
  grid-area: info;
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-width: 0;
}

.student-line {
  display: flex;
  align-items: center;
  gap: 12px;
}

.avatar {
  display: grid;
  width: 36px;
  height: 36px;
  place-items: center;
  background: var(--ink);
  color: #fff;
  font-family: var(--font-display);
  font-size: 14px;
  font-weight: 600;
  flex-shrink: 0;
}

.student-info h3 {
  margin: 0 0 2px;
  font-family: var(--font-display);
  font-size: 15px;
  font-weight: 600;
  color: var(--ink);
}

.student-info p {
  margin: 0;
  color: var(--ink-3);
  font-size: 11px;
  letter-spacing: 0.04em;
}

.class-tag {
  display: inline-flex;
  align-self: flex-start;
  padding: 3px 8px;
  border: 1px solid var(--line);
  background: var(--surface-2);
  color: var(--ink-2);
  font-family: var(--font-mono);
  font-size: 10.5px;
  letter-spacing: 0.04em;
}

.score {
  grid-area: score;
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: 2px;
}

.score-label {
  color: var(--ink-3);
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.12em;
}

.score strong {
  color: var(--accent);
  font-family: var(--font-display);
  font-size: 28px;
  font-weight: 600;
  line-height: 1;
  letter-spacing: -0.02em;
}

.view-btn {
  grid-area: btn;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  height: 36px;
  padding: 0 14px;
  border-top: 1px solid var(--line);
  background: transparent;
  color: var(--ink-2);
  font-size: 12px;
  font-weight: 500;
  cursor: pointer;
  transition:
    background-color 0.15s ease,
    color 0.15s ease;
}

.view-btn:hover {
  background: var(--surface-2);
  color: var(--accent);
}

@media (max-width: 980px) {
  .student-grid {
    grid-template-columns: 1fr;
  }
}
</style>
