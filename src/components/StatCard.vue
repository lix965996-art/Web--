<script setup lang="ts">
/**
 * 统计卡片 · 学术报"数表"风
 * 数字采用等宽字体对齐；左侧细色条替代原来的整片彩色背景
 */
defineProps<{
  value: number | string;
  label: string;
  caption?: string;
  tone?: "normal" | "primary" | "danger" | "warn" | "good";
}>();
</script>

<template>
  <div class="stat" :class="`tone-${tone ?? 'normal'}`">
    <span class="stat-label">{{ label }}</span>
    <strong class="stat-value mono">{{ value }}</strong>
    <span v-if="caption" class="stat-caption">{{ caption }}</span>
  </div>
</template>

<style scoped>
.stat {
  display: flex;
  min-width: 0;
  flex: 1;
  flex-direction: column;
  justify-content: center;
  gap: 6px;
  padding: 4px 22px;
  border-right: 1px solid var(--line);
}

.stat:last-child {
  border-right: 0;
}

.stat-label {
  color: var(--ink-3);
  font-family: var(--font-mono);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

.stat-value {
  color: var(--ink);
  font-family: var(--font-display);
  font-size: 30px;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  line-height: 1;
  letter-spacing: -0.02em;
}

.stat-caption {
  color: var(--ink-3);
  font-size: 11px;
}

.tone-primary {
  border-left: 2px solid var(--accent);
  padding-left: 20px;
}
.tone-primary .stat-value {
  color: var(--accent);
}

.tone-danger {
  border-left: 2px solid var(--bad);
  padding-left: 20px;
}
.tone-danger .stat-value {
  color: var(--bad);
}

.tone-warn {
  border-left: 2px solid var(--warn);
  padding-left: 20px;
}
.tone-warn .stat-value {
  color: var(--warn);
}

.tone-good {
  border-left: 2px solid var(--good);
  padding-left: 20px;
}
.tone-good .stat-value {
  color: var(--good);
}

@media (max-width: 620px) {
  .stat {
    flex: 0 0 50%;
    padding: 14px 0;
    border-bottom: 1px solid var(--line);
  }
  .stat-value {
    font-size: 24px;
  }
}
</style>
