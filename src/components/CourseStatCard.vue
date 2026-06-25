<script setup lang="ts">
import StatCard from "@/components/StatCard.vue";
import { useCourseStore } from "@/stores/course";

const courseStore = useCourseStore();
</script>

<template>
  <div class="course-overview">
    <div class="overview-head">
      <div class="head-block">
        <span class="head-eyebrow mono">SECTION</span>
        <strong class="head-title">课程总览</strong>
      </div>
      <p class="head-desc">统计当前列表内各课程平均分，不是个人成绩。</p>
    </div>
    <div class="overview-stats">
      <StatCard :value="courseStore.courses.length" label="课程总数" />
      <StatCard
        :value="courseStore.passedCourses.length"
        label="已及格"
        tone="good"
      />
      <StatCard
        :value="courseStore.failedCourses.length"
        label="未及格"
        tone="danger"
      />
      <StatCard :value="courseStore.avgScore" label="全部课程平均分" tone="primary" />
    </div>
  </div>
</template>

<style scoped>
.course-overview {
  display: flex;
  align-items: stretch;
  justify-content: space-between;
  gap: 24px;
  padding: 18px 4px 18px 22px;
  border: 1px solid var(--line-2);
  background: var(--surface);
}

.overview-head {
  display: flex;
  flex: 0 0 auto;
  flex-direction: column;
  justify-content: center;
  gap: 6px;
  padding-right: 22px;
  border-right: 1px solid var(--line);
}

.head-block {
  display: flex;
  align-items: baseline;
  gap: 10px;
}

.head-eyebrow {
  color: var(--ink-3);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.14em;
}

.head-title {
  font-family: var(--font-display);
  font-size: 17px;
  font-weight: 600;
  color: var(--ink);
  letter-spacing: -0.01em;
}

.head-desc {
  margin: 0;
  color: var(--ink-3);
  font-size: 12px;
  max-width: 22ch;
}

.overview-stats {
  display: flex;
  min-width: 0;
  flex: 1;
}

@media (max-width: 860px) {
  .course-overview {
    flex-direction: column;
    padding: 18px;
    gap: 14px;
  }
  .overview-head {
    padding-right: 0;
    padding-bottom: 12px;
    border-right: 0;
    border-bottom: 1px solid var(--line);
  }
}
</style>
