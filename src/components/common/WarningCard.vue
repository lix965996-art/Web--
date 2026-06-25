<script setup lang="ts">
export interface WarningRecord {
  id: string;
  studentName: string;
  studentNo: string;
  className: string;
  ruleName: string;
  level: "high" | "medium" | "low";
}

defineProps<{ record: WarningRecord; handled?: boolean }>();

const emit = defineEmits<{
  viewDetail: [id: string];
  handle: [id: string, status: string];
}>();

const levelMap = {
  high: { label: "高风险", color: "var(--bad)", bar: "var(--bad)" },
  medium: { label: "中风险", color: "var(--warn)", bar: "var(--warn)" },
  low: { label: "低风险", color: "var(--info)", bar: "var(--info)" },
};
</script>

<template>
  <article class="warning-card" :class="{ handled }">
    <div class="warning-main">
      <span
        class="risk-bar"
        :style="{ background: levelMap[record.level].bar }"
      ></span>
      <div class="warning-body">
        <div class="warning-line">
          <strong>{{ record.studentName }}</strong>
          <span
            class="risk-tag"
            :style="{ color: levelMap[record.level].color }"
          >
            {{ handled ? "已处理" : levelMap[record.level].label }}
          </span>
        </div>
        <p>{{ record.ruleName }}</p>
        <small class="mono"
          >{{ record.studentNo }} · {{ record.className }}</small
        >
      </div>
    </div>
    <div class="actions">
      <button
        type="button"
        class="btn btn-ghost"
        @click="emit('viewDetail', record.id)"
      >
        查看详情
      </button>
      <button
        type="button"
        class="btn btn-primary"
        :disabled="handled"
        @click="emit('handle', record.id, 'processing')"
      >
        {{ handled ? "已处理" : "处理" }}
      </button>
    </div>
  </article>
</template>

<style scoped>
.warning-card {
  display: flex;
  align-items: stretch;
  flex-direction: column;
  gap: 12px;
  padding: 14px 16px;
  border: 1px solid var(--line-2);
  background: var(--surface);
  transition: opacity 0.15s ease;
}

.warning-card.handled {
  background: var(--surface-2);
  opacity: 0.55;
}

.warning-main {
  display: flex;
  align-items: stretch;
  gap: 10px;
}

.risk-bar {
  width: 2px;
  align-self: stretch;
  flex-shrink: 0;
}

.warning-body {
  min-width: 0;
  flex: 1;
}

.warning-line {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

.warning-line strong {
  color: var(--ink);
  font-family: var(--font-display);
  font-size: 14px;
  font-weight: 600;
}

.risk-tag {
  font-family: var(--font-mono);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.warning-body p {
  margin: 4px 0 0;
  color: var(--ink-2);
  font-size: 12px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.warning-body small {
  display: block;
  margin-top: 4px;
  color: var(--ink-3);
  font-size: 10.5px;
  letter-spacing: 0.02em;
}

.actions {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 8px;
}

.btn {
  height: 30px;
  border: 1px solid var(--line-2);
  font-size: 12px;
  font-weight: 500;
  transition:
    background-color 0.15s ease,
    color 0.15s ease,
    border-color 0.15s ease;
}

.btn-ghost {
  background: var(--surface);
  color: var(--ink-2);
}
.btn-ghost:hover {
  border-color: var(--ink-2);
  color: var(--ink);
}

.btn-primary {
  background: var(--ink);
  border-color: var(--ink);
  color: #fff;
}
.btn-primary:hover:not(:disabled) {
  background: var(--accent);
  border-color: var(--accent);
}

.btn-primary:disabled {
  background: var(--surface-3);
  border-color: var(--line);
  color: var(--ink-4);
}
</style>
