import type { WarningRule } from "@/types/warning";

// 新建规则时的表单类型（不含自动生成的 id 和 createTime）
export type NewWarningRule = Omit<WarningRule, "id" | "createTime">;

/**
 * 创建预警规则
 * @param form       - 表单数据（不含 id 和时间）
 * @param idFactory  - ID 生成器（默认用时间戳）
 * @param timeFactory - 时间生成器（默认用当前时间）
 */
// 工厂函数模式：通过参数注入 idFactory/timeFactory，便于测试时替换
// 展开运算符 ...form 合并表单字段，再添加 id 和 createTime
export function createRule(
  form: NewWarningRule,
  idFactory: () => string = () => Date.now().toString(),
  timeFactory: () => string = () => new Date().toLocaleString(),
): WarningRule {
  return {
    ...form,
    id: idFactory(),
    createTime: timeFactory(),
  };
}

// 不可变更新：map 返回新数组，不修改原数组（React/Vue 状态更新最佳实践）
/** 切换规则的启用/禁用状态 */
export function toggleRule(rules: WarningRule[], id: string): WarningRule[] {
  return rules.map((rule) =>
    rule.id === id ? { ...rule, enabled: !rule.enabled } : rule,
  );
}

/** 删除指定规则（返回新数组，不修改原数组） */
export function removeRule(rules: WarningRule[], id: string): WarningRule[] {
  return rules.filter((rule) => rule.id !== id);
}
