// ==================== 预警相关类型定义 ====================

// 风险等级：高/中/低
export type WarningLevel = "high" | "medium" | "low";
// 预警处理状态：待处理/处理中/已解决/已忽略
export type WarningStatus = "pending" | "processing" | "resolved" | "ignored";
// 比较运算符：小于/大于/小于等于/大于等于/等于
export type RuleOperator = "lt" | "gt" | "lte" | "gte" | "eq";
// 可监控的指标 key（对应后端字段名）
export type MetricKey =
  | "libraryVisits"      // 图书馆到访次数
  | "gpa"                // GPA
  | "attendance"         // 出勤率
  | "homeworkRate"       // 作业提交率
  | "monthlyConsumption"; // 月消费金额

// 预警规则表单（新增/编辑时使用，metric 可为空）
export interface WarningRuleForm {
  name: string;          // 规则名称
  metric: MetricKey | ""; // 监控指标（为空时表示未选择）
  operator: RuleOperator; // 比较运算符
  threshold: number;     // 阈值
  level: WarningLevel;   // 风险等级
  period: number;        // 监控周期（天）
  enabled: boolean;      // 是否启用
  description: string;   // 规则描述
}

// 预警规则：通过 Omit 去掉表单的 metric 字段后，重新添加非空的 metric 和额外字段
// Omit<T, K> 工具类型：从 T 中移除 K 指定的字段，返回新类型
export interface WarningRule extends Omit<WarningRuleForm, "metric"> {
  id: string;            // 规则唯一 ID
  metric: MetricKey;     // 监控指标（非空）
  createTime: string;    // 创建时间
}

// 风险等级配置（颜色/标签类型映射）
// Record<K, V> 映射类型：K 的每个值都对应 V 类型的值
// Record<WarningLevel, LevelConfig> 即 { high: {...}, medium: {...}, low: {...} }
export type LevelConfig = Record<
  WarningLevel,
  { label: string; color: string; tagType: "danger" | "warning" | "info" }
>;
