<script setup lang="ts">
/**
 * 学生成绩表格 · 学术表风格
 * hairline 分割线、等宽数字、列头使用小号大写
 */
import type { Student } from "@/mocks/data/students";

defineProps<{ students: Student[] }>();

// Look-up Table（查找表）模式：根据 GPA 返回对应的颜色/标签配置
// 比 if-else 链更清晰，扩展时只需添加新条目
function getGpaMeta(gpa: number) {
  if (gpa >= 3.5)
    return { label: "优秀", color: "var(--good)", bg: "var(--good-soft)" };
  if (gpa >= 2.5)
    return { label: "良好", color: "var(--accent)", bg: "var(--accent-soft)" };
  if (gpa >= 2)
    return { label: "一般", color: "var(--info)", bg: "var(--info-soft)" };
  return { label: "预警", color: "var(--bad)", bg: "var(--bad-soft)" };
}
</script>

<template>
  <div v-if="students.length" class="table-wrap">
    <table class="data-table">
      <thead>
        <tr>
          <th>姓名</th>
          <th>学号</th>
          <th>班级</th>
          <th class="num-col">GPA</th>
          <th>等级</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="student in students" :key="student.studentNo">
          <td>
            <div class="student">
              <span class="avatar">{{ student.name.slice(-1) }}</span>
              <strong>{{ student.name }}</strong>
            </div>
          </td>
          <td class="muted mono">{{ student.studentNo }}</td>
          <td>
            <span class="class-tag">{{ student.class }}</span>
          </td>
          <td class="num-col">
            <div class="gpa-cell">
              <strong
                :style="{ color: getGpaMeta(student.gpa).color }"
                class="mono"
              >
                {{ student.gpa.toFixed(1) }}
              </strong>
              <span class="gpa-track">
                <i
                  :style="{
                    width: `${Math.min(100, (student.gpa / 4) * 100)}%`,
                    background: getGpaMeta(student.gpa).color,
                  }"
                ></i>
              </span>
            </div>
          </td>
          <td>
            <span
              class="badge"
              :style="{
                color: getGpaMeta(student.gpa).color,
                background: getGpaMeta(student.gpa).bg,
              }"
            >
              {{ getGpaMeta(student.gpa).label }}
            </span>
          </td>
        </tr>
      </tbody>
    </table>
  </div>
  <div v-else class="empty-state">
    <strong>未找到匹配的学生</strong>
    <p>请修改筛选条件后重新查询</p>
  </div>
</template>

<style scoped>
.table-wrap {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  min-width: 760px;
  border-collapse: collapse;
}

.data-table th,
.data-table td {
  padding: 14px 22px;
  border-bottom: 1px solid var(--line);
  text-align: left;
  vertical-align: middle;
}

.data-table th {
  background: var(--surface-2);
  color: var(--ink-2);
  font-family: var(--font-mono);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.data-table td {
  color: var(--ink);
  font-size: 13px;
}

.data-table tbody tr:hover {
  background: var(--surface-2);
}

.data-table tbody tr:last-child td {
  border-bottom: 0;
}

.num-col {
  width: 26%;
}

.student {
  display: flex;
  align-items: center;
  gap: 11px;
}

.avatar {
  display: grid;
  width: 30px;
  height: 30px;
  place-items: center;
  background: var(--ink);
  color: var(--surface);
  font-family: var(--font-display);
  font-size: 13px;
  font-weight: 600;
  flex-shrink: 0;
}

.muted {
  color: var(--ink-3);
}

.class-tag,
.badge {
  display: inline-flex;
  align-items: center;
  border: 1px solid var(--line);
  font-size: 11px;
}

.class-tag {
  padding: 3px 8px;
  background: var(--surface-2);
  color: var(--ink-2);
  font-family: var(--font-mono);
  font-size: 10.5px;
  letter-spacing: 0.04em;
}

.badge {
  justify-content: center;
  min-width: 44px;
  padding: 3px 9px;
  font-weight: 500;
  border-color: transparent;
}

.gpa-cell {
  display: flex;
  align-items: center;
  gap: 12px;
}

.gpa-cell strong {
  width: 32px;
  font-size: 14px;
  font-weight: 600;
}

.gpa-track {
  width: 100%;
  max-width: 160px;
  height: 3px;
  overflow: hidden;
  background: var(--surface-3);
}

.gpa-track i {
  display: block;
  height: 100%;
  transition: width 0.25s ease;
}

.empty-state {
  display: grid;
  min-height: 300px;
  place-items: center;
  align-content: center;
  color: var(--ink-3);
}

.empty-state strong {
  color: var(--ink);
  font-family: var(--font-display);
  font-size: 15px;
  font-weight: 600;
}

.empty-state p {
  margin: 8px 0 0;
  font-size: 12px;
}
</style>
