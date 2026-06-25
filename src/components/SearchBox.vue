<script setup lang="ts">
/**
 * 搜索框 · 细线 + 等宽图标替代放大镜 emoji
 */
// Vue 3 v-model 双向绑定模式：父组件用 v-model:xxx 传值
// modelValue 是 prop 接收值，update:modelValue 是 emit 回传值
// 搜索框、输入框等表单组件的标准写法
defineProps<{
  modelValue: string;
  placeholder?: string;
}>();

const emit = defineEmits<{
  "update:modelValue": [value: string];
}>();
</script>

<template>
  <label class="search-box">
    <span class="search-icon" aria-hidden="true">
      <svg
        viewBox="0 0 24 24"
        width="16"
        height="16"
        fill="none"
        stroke="currentColor"
        stroke-width="1.6"
        stroke-linecap="round"
        stroke-linejoin="round"
      >
        <circle cx="11" cy="11" r="6.5" />
        <path d="M16 16l4.5 4.5" />
      </svg>
    </span>
    <input
      type="search"
      :value="modelValue"
      :placeholder="placeholder ?? '搜索姓名 / 学号 / 班级...'"
      aria-label="搜索"
      @input="
        emit('update:modelValue', ($event.target as HTMLInputElement).value)
      "
    />
  </label>
</template>

<style scoped>
.search-box {
  display: flex;
  width: min(440px, 100%);
  align-items: center;
  gap: 10px;
  padding: 0 14px;
  border: 1px solid var(--line-2);
  background: var(--surface);
  color: var(--ink-3);
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease;
}

.search-box:focus-within {
  border-color: var(--accent);
  background: var(--surface);
}

.search-icon {
  display: grid;
  width: 18px;
  height: 18px;
  place-items: center;
  color: var(--ink-3);
}

.search-box:focus-within .search-icon {
  color: var(--accent);
}

.search-box input {
  width: 100%;
  height: 40px;
  border: 0;
  outline: 0;
  background: transparent;
  color: var(--ink);
  font-size: 13px;
}

.search-box input::placeholder {
  color: var(--ink-4);
}
</style>
