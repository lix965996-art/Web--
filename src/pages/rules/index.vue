<script setup lang="ts">
import { computed, nextTick, reactive, ref, watch } from "vue";
import { ElMessage, ElMessageBox } from "element-plus";
import "element-plus/theme-chalk/el-message.css";
import "element-plus/theme-chalk/el-message-box.css";
import type { FormInstance, FormRules } from "element-plus";
import type {
  LevelConfig,
  MetricKey,
  RuleOperator,
  WarningRule,
  WarningRuleForm,
} from "@/types/warning";
import { createRule, removeRule, toggleRule } from "@/utils/ruleManager";
import DataRibbon from "@/components/DataRibbon.vue";

defineOptions({ name: "WarningRulesPage" });

withDefaults(defineProps<{ embedded?: boolean }>(), {
  embedded: false,
});

const formRef = ref<FormInstance>();
const dialogVisible = ref(false);
const editingRuleId = ref("");
const form = reactive<WarningRuleForm>(createEmptyForm());
const selectedRules = ref<WarningRule[]>([]);
const currentPage = ref(1);
const pageSize = 10;

const validationRules: FormRules<WarningRuleForm> = {
  name: [{ required: true, message: "请输入规则名称", trigger: "blur" }],
  metric: [{ required: true, message: "请选择监控指标", trigger: "change" }],
  threshold: [
    { required: true, message: "请输入阈值", trigger: "blur" },
    { type: "number", min: 0, message: "阈值不能小于 0", trigger: "blur" },
  ],
};

const metricOptions: { label: string; value: MetricKey }[] = [
  { label: "图书馆打卡次数", value: "libraryVisits" },
  { label: "GPA", value: "gpa" },
  { label: "出勤率", value: "attendance" },
  { label: "作业提交率", value: "homeworkRate" },
  { label: "月消费金额", value: "monthlyConsumption" },
];

const operatorOptions: { label: string; value: RuleOperator }[] = [
  { label: "小于", value: "lt" },
  { label: "大于", value: "gt" },
  { label: "小于等于", value: "lte" },
  { label: "大于等于", value: "gte" },
  { label: "等于", value: "eq" },
];

const operatorSymbols: Record<RuleOperator, string> = {
  lt: "<",
  gt: ">",
  lte: "≤",
  gte: "≥",
  eq: "=",
};

const levelConfig: LevelConfig = {
  high: { label: "高风险", color: "#B91C1C", tagType: "danger" },
  medium: { label: "中风险", color: "#B45309", tagType: "warning" },
  low: { label: "低风险", color: "#475569", tagType: "info" },
};

const rulesList = ref<WarningRule[]>([
  {
    id: "1",
    name: "图书馆打卡不足",
    metric: "libraryVisits",
    operator: "lt",
    threshold: 2,
    level: "medium",
    period: 14,
    enabled: true,
    description: "近 14 天图书馆打卡次数少于 2 次触发中等风险",
    createTime: "2026-06-15 10:00",
  },
  {
    id: "2",
    name: "GPA 低于警戒线",
    metric: "gpa",
    operator: "lt",
    threshold: 2,
    level: "high",
    period: 180,
    enabled: true,
    description: "最近学期 GPA 低于 2.0 触发高风险",
    createTime: "2026-06-15 10:30",
  },
  {
    id: "3",
    name: "出勤率偏低",
    metric: "attendance",
    operator: "lt",
    threshold: 80,
    level: "medium",
    period: 30,
    enabled: false,
    description: "近 30 天出勤率低于 80% 触发预警",
    createTime: "2026-06-16 09:20",
  },
  {
    id: "4",
    name: "作业提交率偏低",
    metric: "homeworkRate",
    operator: "lt",
    threshold: 70,
    level: "medium",
    period: 30,
    enabled: true,
    description: "近 30 天作业提交率低于 70% 触发中风险预警",
    createTime: "2026-06-16 14:20",
  },
  {
    id: "5",
    name: "月消费异常偏低",
    metric: "monthlyConsumption",
    operator: "lt",
    threshold: 300,
    level: "low",
    period: 30,
    enabled: true,
    description: "月消费金额低于 300 元时提示生活状态异常",
    createTime: "2026-06-17 09:10",
  },
  {
    id: "6",
    name: "图书馆高频学习",
    metric: "libraryVisits",
    operator: "gte",
    threshold: 12,
    level: "low",
    period: 14,
    enabled: false,
    description: "用于识别高投入学习学生，作为正向关注标签",
    createTime: "2026-06-17 15:30",
  },
  {
    id: "7",
    name: "GPA 连续低位",
    metric: "gpa",
    operator: "lte",
    threshold: 1.8,
    level: "high",
    period: 180,
    enabled: true,
    description: "最近学期 GPA 小于等于 1.8 触发重点预警",
    createTime: "2026-06-18 08:45",
  },
  {
    id: "8",
    name: "出勤优秀",
    metric: "attendance",
    operator: "gte",
    threshold: 95,
    level: "low",
    period: 30,
    enabled: false,
    description: "出勤率高于 95% 时纳入正向表现观察",
    createTime: "2026-06-18 11:00",
  },
  {
    id: "9",
    name: "作业严重缺交",
    metric: "homeworkRate",
    operator: "lt",
    threshold: 50,
    level: "high",
    period: 14,
    enabled: true,
    description: "近 14 天作业提交率低于 50% 触发高风险预警",
    createTime: "2026-06-19 10:00",
  },
  {
    id: "10",
    name: "消费异常偏高",
    metric: "monthlyConsumption",
    operator: "gt",
    threshold: 2200,
    level: "medium",
    period: 30,
    enabled: true,
    description: "月消费金额超过 2200 元时提示消费异常",
    createTime: "2026-06-19 16:00",
  },
  {
    id: "11",
    name: "GPA 达标观察",
    metric: "gpa",
    operator: "gte",
    threshold: 3.5,
    level: "low",
    period: 180,
    enabled: false,
    description: "GPA 高于 3.5 的学生进入优秀表现观察",
    createTime: "2026-06-20 09:30",
  },
  {
    id: "12",
    name: "长期低出勤",
    metric: "attendance",
    operator: "lt",
    threshold: 70,
    level: "high",
    period: 60,
    enabled: true,
    description: "近 60 天出勤率低于 70% 触发长期风险预警",
    createTime: "2026-06-20 13:20",
  },
]);

const dialogTitle = computed(() =>
  editingRuleId.value ? "编辑预警规则" : "新建预警规则",
);
const submitText = computed(() =>
  editingRuleId.value ? "保存修改" : "确认创建",
);
const pagedRules = computed(() => {
  const start = (currentPage.value - 1) * pageSize;
  return rulesList.value.slice(start, start + pageSize);
});

function createEmptyForm(): WarningRuleForm {
  return {
    name: "",
    metric: "",
    operator: "lt",
    threshold: 0,
    level: "medium",
    period: 14,
    enabled: true,
    description: "",
  };
}

function getMetricLabel(metric: MetricKey) {
  return metricOptions.find((item) => item.value === metric)?.label ?? metric;
}

function asWarningRule(row: unknown): WarningRule {
  return row as WarningRule;
}

watch(
  () => rulesList.value.length,
  (total) => {
    const maxPage = Math.max(1, Math.ceil(total / pageSize));
    if (currentPage.value > maxPage) currentPage.value = maxPage;
  },
);

async function openDialog() {
  editingRuleId.value = "";
  Object.assign(form, createEmptyForm());
  dialogVisible.value = true;
  await nextTick();
  formRef.value?.clearValidate();
}

async function openEditDialog(rule: WarningRule) {
  editingRuleId.value = rule.id;
  Object.assign(form, {
    name: rule.name,
    metric: rule.metric,
    operator: rule.operator,
    threshold: rule.threshold,
    level: rule.level,
    period: rule.period,
    enabled: rule.enabled,
    description: rule.description,
  });
  dialogVisible.value = true;
  await nextTick();
  formRef.value?.clearValidate();
}

async function submitForm() {
  if (!formRef.value) return;
  const valid = await formRef.value.validate().catch(() => false);
  if (!valid || !form.metric) return;

  const payload = {
    name: form.name,
    metric: form.metric,
    operator: form.operator,
    threshold: form.threshold,
    level: form.level,
    period: form.period,
    enabled: form.enabled,
    description: form.description,
  };
  if (editingRuleId.value) {
    rulesList.value = rulesList.value.map((rule) =>
      rule.id === editingRuleId.value ? { ...rule, ...payload } : rule,
    );
    ElMessage.success("规则修改成功");
  } else {
    rulesList.value = [...rulesList.value, createRule(payload)];
    currentPage.value = Math.ceil(rulesList.value.length / pageSize);
    ElMessage.success("规则创建成功");
  }
  dialogVisible.value = false;
  editingRuleId.value = "";
}

async function deleteRule(id: string) {
  try {
    await ElMessageBox.confirm(
      "确定删除该规则吗？删除后不可恢复。",
      "删除确认",
      {
        confirmButtonText: "确定删除",
        cancelButtonText: "取消",
        type: "warning",
      },
    );
    rulesList.value = removeRule(rulesList.value, id);
    ElMessage.success("规则已删除");
  } catch {
    // 用户取消时保持数据不变。
  }
}

function handleToggle(id: string) {
  rulesList.value = toggleRule(rulesList.value, id);
  const rule = rulesList.value.find((item) => item.id === id);
  ElMessage.info(rule?.enabled ? "规则已启用" : "规则已禁用");
}

function handleSelectionChange(selection: WarningRule[]) {
  selectedRules.value = selection;
}

function batchSetEnabled(enabled: boolean) {
  if (!selectedRules.value.length) {
    ElMessage.warning("请先选择规则");
    return;
  }
  const selectedIds = new Set(selectedRules.value.map((rule) => rule.id));
  rulesList.value = rulesList.value.map((rule) =>
    selectedIds.has(rule.id) ? { ...rule, enabled } : rule,
  );
  ElMessage.success(
    `已${enabled ? "启用" : "禁用"} ${selectedRules.value.length} 条规则`,
  );
}
</script>

<template>
  <section class="page">
    <DataRibbon v-if="!embedded" number="RULE" week="第 12 周" />

    <header v-if="!embedded" class="page-heading">
      <div>
        <span class="eyebrow mono">RULES · 预警规则</span>
        <h2>预警规则配置</h2>
        <p>配置学业和校园行为指标的自动预警条件。</p>
      </div>
      <el-button type="primary" @click="openDialog">＋ 新建规则</el-button>
    </header>

    <article class="table-card">
      <header class="section-head">
        <span class="panel-label mono">LIST · 规则列表</span>
        <div class="section-actions">
          <span class="panel-meta mono">{{ rulesList.length }} 条</span>
          <el-button
            size="small"
            :disabled="selectedRules.length === 0"
            @click="batchSetEnabled(true)"
          >
            批量启用
          </el-button>
          <el-button
            size="small"
            :disabled="selectedRules.length === 0"
            @click="batchSetEnabled(false)"
          >
            批量禁用
          </el-button>
          <el-button
            v-if="embedded"
            type="primary"
            size="small"
            @click="openDialog"
          >
            ＋ 新建规则
          </el-button>
        </div>
      </header>
      <div class="table-scroll">
        <el-table
          :data="pagedRules"
          @selection-change="handleSelectionChange"
          @row-click="(row: unknown) => openEditDialog(asWarningRule(row))"
        >
          <el-table-column type="selection" width="44" />
          <el-table-column prop="name" label="规则名称" width="180" />
          <el-table-column label="监控指标" width="150">
            <template #default="{ row }">
              {{ getMetricLabel(row.metric) }}
            </template>
          </el-table-column>
          <el-table-column label="触发条件" width="140">
            <template #default="{ row }">
              <span class="mono"
                >{{ operatorSymbols[row.operator as RuleOperator] }}
                {{ row.threshold }}</span
              >
            </template>
          </el-table-column>
          <el-table-column label="风险等级" width="100">
            <template #default="{ row }">
              <el-tag
                :type="levelConfig[row.level as keyof LevelConfig].tagType"
                size="small"
              >
                {{ levelConfig[row.level as keyof LevelConfig].label }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="状态" width="90">
            <template #default="{ row }">
              <span @click.stop>
                <el-switch
                  :model-value="row.enabled"
                  size="small"
                  @change="handleToggle(row.id)"
                />
              </span>
            </template>
          </el-table-column>
          <el-table-column
            prop="description"
            label="规则说明"
            min-width="240"
            show-overflow-tooltip
          />
          <el-table-column prop="createTime" label="创建时间" width="170" />
          <el-table-column label="操作" width="130" fixed="right">
            <template #default="{ row }">
              <el-button
                type="primary"
                size="small"
                link
                @click.stop="openEditDialog(asWarningRule(row))"
              >
                编辑
              </el-button>
              <el-button
                type="danger"
                size="small"
                link
                @click.stop="deleteRule(row.id)"
              >
                删除
              </el-button>
            </template>
          </el-table-column>
        </el-table>
      </div>
      <footer v-if="rulesList.length > pageSize" class="pager-row">
        <el-pagination
          v-model:current-page="currentPage"
          :page-size="pageSize"
          :total="rulesList.length"
          background
          layout="prev, pager, next, total"
        />
      </footer>
    </article>

    <el-dialog v-model="dialogVisible" :title="dialogTitle" width="560px">
      <el-form
        ref="formRef"
        :model="form"
        :rules="validationRules"
        label-width="105px"
      >
        <el-form-item label="规则名称" prop="name">
          <el-input v-model="form.name" placeholder="例如：图书馆打卡不足" />
        </el-form-item>
        <el-form-item label="监控指标" prop="metric">
          <el-select
            v-model="form.metric"
            placeholder="请选择指标"
            style="width: 100%"
          >
            <el-option
              v-for="item in metricOptions"
              :key="item.value"
              :label="item.label"
              :value="item.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="触发条件" prop="threshold">
          <div class="condition-row">
            <el-select v-model="form.operator" style="width: 130px">
              <el-option
                v-for="item in operatorOptions"
                :key="item.value"
                :label="item.label"
                :value="item.value"
              />
            </el-select>
            <el-input-number
              v-model="form.threshold"
              :min="0"
              style="flex: 1"
            />
          </div>
        </el-form-item>
        <el-form-item label="风险等级">
          <el-radio-group v-model="form.level">
            <el-radio value="high">高风险</el-radio>
            <el-radio value="medium">中风险</el-radio>
            <el-radio value="low">低风险</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="统计周期">
          <el-input-number v-model="form.period" :min="1" :max="365" />
          <span class="unit-text">天</span>
        </el-form-item>
        <el-form-item label="是否启用">
          <el-switch v-model="form.enabled" />
        </el-form-item>
        <el-form-item label="规则说明">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="说明该规则的业务含义"
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="submitForm">{{ submitText }}</el-button>
      </template>
    </el-dialog>
  </section>
</template>

<style scoped>
.page {
  max-width: 1320px;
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

.table-card {
  border: 1px solid var(--line-2);
  background: var(--surface);
}

.section-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 12px 18px;
  border-bottom: 1px solid var(--line);
  background: var(--surface-2);
}

.panel-label {
  color: var(--ink-3);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.12em;
}

.panel-meta {
  color: var(--ink-3);
  font-size: 10.5px;
  letter-spacing: 0.06em;
}

.section-actions {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  justify-content: flex-end;
}

.condition-row {
  display: flex;
  width: 100%;
  gap: 10px;
}

.unit-text {
  margin-left: 8px;
  color: var(--ink-3);
  font-size: 13px;
}

.page :deep(.el-table) {
  --el-table-border: 0;
}

.page :deep(.el-table__row) {
  cursor: pointer;
}

.pager-row {
  display: flex;
  justify-content: flex-end;
  padding: 12px 18px;
  border-top: 1px solid var(--line);
  background: var(--surface);
}

@media (max-width: 650px) {
  .page-heading {
    flex-direction: column;
    align-items: flex-start;
  }
}
</style>
