<script setup lang="ts">
/**
 * 数据条带 · 页面顶部的"研究简报刊头"
 * 等宽字体，hairline 分割线，把上下文信息组织成档案信息条
 */
import { computed } from "vue";
import { useRoute } from "vue-router";

const route = useRoute();

const props = withDefaults(
  defineProps<{
    term?: string;
    week?: string;
    updatedAt?: string;
    number?: string;
  }>(),
  {
    term: "2026—2027 · 第二学期",
    week: "第 12 周",
    updatedAt: undefined,
    number: undefined,
  },
);

const now = computed(() => {
  const d = new Date();
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}.${pad(d.getMonth() + 1)}.${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
});

const stamp = computed(() => props.updatedAt ?? now.value);
const folio = computed(
  () => props.number ?? route.meta.title?.toString().slice(0, 4) ?? "STUD",
);
</script>

<template>
  <div class="ribbon" role="note" aria-label="数据上下文">
    <div class="ribbon-cell ribbon-id">
      <span class="ribbon-key">FOLIO</span>
      <span class="ribbon-val mono">{{ folio }}</span>
    </div>
    <div class="ribbon-cell">
      <span class="ribbon-key">TERM</span>
      <span class="ribbon-val">{{ term }}</span>
    </div>
    <div class="ribbon-cell">
      <span class="ribbon-key">WEEK</span>
      <span class="ribbon-val">{{ week }}</span>
    </div>
    <div class="ribbon-spacer" />
    <div class="ribbon-cell ribbon-time">
      <span class="ribbon-key">UPDATED</span>
      <span class="ribbon-val mono">{{ stamp }}</span>
    </div>
  </div>
</template>

<style scoped>
.ribbon {
  display: flex;
  align-items: center;
  gap: 0;
  border-top: 1px solid var(--ink);
  border-bottom: 1px solid var(--line-2);
  background: var(--surface);
  font-size: 11px;
  color: var(--ink-2);
}

.ribbon-cell {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 7px 16px;
  border-right: 1px solid var(--line);
  white-space: nowrap;
}

.ribbon-cell:last-of-type {
  border-right: 0;
}

.ribbon-key {
  font-family: var(--font-mono);
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.12em;
  color: var(--ink-3);
}

.ribbon-val {
  color: var(--ink);
  font-size: 12px;
}

.ribbon-spacer {
  flex: 1;
  border-right: 1px solid var(--line);
}

.ribbon-time {
  margin-left: auto;
  border-right: 0;
  border-left: 1px solid var(--line);
}

.ribbon-id .ribbon-val {
  letter-spacing: 0.08em;
  color: var(--accent);
}

@media (max-width: 768px) {
  .ribbon-cell:nth-child(2),
  .ribbon-spacer {
    display: none;
  }
}
</style>
