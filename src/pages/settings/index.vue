<script setup lang="ts">
import { onMounted, ref, watch } from "vue";
import { ElMessage } from "element-plus";
import Icon from "@/components/Icon.vue";
import DataRibbon from "@/components/DataRibbon.vue";
import {
  getConfig,
  saveConfig as saveAiConfig,
  clearConfig as clearAiConfig,
  fetchModels,
  testConnection,
  type AiConfig,
  getAmapConfig,
  saveAmapConfig,
  clearAmapConfig,
  type AmapConfig,
} from "@/services/aiService";

defineOptions({ name: "SettingsPage" });

const config = ref<AiConfig>({
  provider: "deepseek",
  apiKey: "",
  baseUrl: "https://api.deepseek.com/v1",
  model: "deepseek-chat",
});

const isTesting = ref(false);
const isLoadingModels = ref(false);
const showKey = ref(false);
const showAmapKey = ref(false);
const testResult = ref<{ success: boolean; message: string } | null>(null);
const availableModels = ref<string[]>([]);

// 高德地图配置
const amapConfig = ref<AmapConfig>({
  apiKey: "",
  securityKey: "",
});

const presets = [
  {
    id: "deepseek",
    name: "DeepSeek",
    icon: "magnify" as const,
    description: "高性能推理模型，性价比高",
    baseUrl: "https://api.deepseek.com/v1",
    models: [],
    applyUrl: "https://platform.deepseek.com/",
  },
  {
    id: "qwen",
    name: "通义千问",
    icon: "brain" as const,
    description: "阿里云出品，国内访问稳定",
    baseUrl: "https://dashscope.aliyuncs.com/compatible-mode/v1",
    models: [],
    applyUrl: "https://dashscope.console.aliyun.com/",
  },
  {
    id: "openai",
    name: "OpenAI",
    icon: "openai" as const,
    description: "GPT 系列模型",
    baseUrl: "https://api.openai.com/v1",
    models: [],
    applyUrl: "https://platform.openai.com/",
  },
  {
    id: "custom",
    name: "自定义",
    icon: "plug" as const,
    description: "兼容 OpenAI 格式的 API",
    baseUrl: "",
    models: [],
    applyUrl: "",
  },
];

watch(
  () => config.value.provider,
  (providerId) => {
    const preset = presets.find((p) => p.id === providerId);
    if (preset && providerId !== "custom") {
      config.value.baseUrl = preset.baseUrl;
      config.value.model = preset.models[0] || "";
      availableModels.value = preset.models;
    } else if (providerId === "custom") {
      config.value.baseUrl = "";
      config.value.model = "";
      availableModels.value = [];
    }
  },
);

onMounted(() => {
  const saved = getConfig();
  if (saved) {
    config.value = { ...config.value, ...saved };
    const preset = presets.find((p) => p.id === saved.provider);
    if (preset) {
      availableModels.value = preset.models;
    }
  }
  
  // 加载高德地图配置
  const savedAmap = getAmapConfig();
  if (savedAmap) {
    amapConfig.value = { ...amapConfig.value, ...savedAmap };
  }
});

function handleSaveConfig() {
  if (!config.value.apiKey.trim()) {
    ElMessage.warning("请输入 API Key");
    return;
  }
  if (!config.value.baseUrl.trim()) {
    ElMessage.warning("请输入 API URL");
    return;
  }
  if (!config.value.model.trim()) {
    ElMessage.warning("请选择或输入模型");
    return;
  }

  saveAiConfig(config.value);
  ElMessage.success("配置已保存");
}

function handleClearConfig() {
  config.value = {
    provider: "deepseek",
    apiKey: "",
    baseUrl: "https://api.deepseek.com/v1",
    model: "deepseek-chat",
  };
  availableModels.value = [];
  testResult.value = null;
  clearAiConfig();
  ElMessage.info("配置已清空");
}

function handleSaveAmapConfig() {
  if (!amapConfig.value.apiKey.trim()) {
    ElMessage.warning("请输入高德地图 API Key");
    return;
  }
  saveAmapConfig(amapConfig.value);
  ElMessage.success("高德地图配置已保存");
}

function handleClearAmapConfig() {
  amapConfig.value = {
    apiKey: "",
    securityKey: "",
  };
  clearAmapConfig();
  ElMessage.info("高德地图配置已清空");
}

async function handleFetchModels() {
  if (!config.value.apiKey.trim()) {
    ElMessage.warning("请先输入 API Key");
    return;
  }
  if (!config.value.baseUrl.trim()) {
    ElMessage.warning("请先输入 API URL");
    return;
  }

  saveAiConfig(config.value);
  isLoadingModels.value = true;
  testResult.value = null;

  try {
    const models = await fetchModels();
    if (models.length > 0) {
      availableModels.value = models;
      if (!models.includes(config.value.model)) {
        config.value.model = models[0] ?? "";
      }
      ElMessage.success(`获取到 ${models.length} 个模型`);
    } else {
      ElMessage.warning("未获取到模型列表，请检查配置");
    }
  } catch (error) {
    ElMessage.error(
      `获取模型失败：${error instanceof Error ? error.message : "未知错误"}`,
    );
  } finally {
    isLoadingModels.value = false;
  }
}

async function handleTestConnection() {
  if (!config.value.apiKey.trim()) {
    ElMessage.warning("请先输入 API Key");
    return;
  }
  if (!config.value.baseUrl.trim()) {
    ElMessage.warning("请先输入 API URL");
    return;
  }
  if (!config.value.model.trim()) {
    ElMessage.warning("请选择或输入模型");
    return;
  }

  saveAiConfig(config.value);
  isTesting.value = true;
  testResult.value = null;

  try {
    const result = await testConnection();
    testResult.value = result;
    if (result.success) {
      ElMessage.success("测试通过");
    } else {
      ElMessage.error("测试失败");
    }
  } catch (error) {
    testResult.value = {
      success: false,
      message: `测试失败：${error instanceof Error ? error.message : "未知错误"}`,
    };
    ElMessage.error("测试失败");
  } finally {
    isTesting.value = false;
  }
}
</script>

<template>
  <section class="settings-page">
    <DataRibbon number="CONF" week="第 12 周" />

    <header class="settings-header">
      <span class="eyebrow mono">SETTINGS · AI 配置</span>
      <h2>AI 模型配置</h2>
      <p>
        配置 AI 模型的 API Key、URL 和模型名称。配置后即可使用 AI 助手功能。
      </p>
    </header>

    <div class="settings-content">
      <section class="section">
        <header class="section-head">
          <span class="panel-label mono">STEP 01 · 选择平台</span>
          <h3>预设服务商（可选）</h3>
        </header>
        <div class="provider-grid">
          <button
            v-for="preset in presets"
            :key="preset.id"
            class="provider-card"
            :class="{ active: config.provider === preset.id }"
            @click="config.provider = preset.id"
          >
            <span class="provider-icon"
              ><Icon :name="preset.icon" :size="20"
            /></span>
            <strong>{{ preset.name }}</strong>
            <span class="provider-desc">{{ preset.description }}</span>
          </button>
        </div>
      </section>

      <section class="section">
        <header class="section-head">
          <span class="panel-label mono">STEP 02 · 填写凭证</span>
          <h3>API 配置</h3>
        </header>

        <div class="form-group">
          <div class="input-header">
            <label class="form-label">API URL</label>
            <a
              v-if="config.provider !== 'custom'"
              :href="presets.find((p) => p.id === config.provider)?.applyUrl"
              target="_blank"
              class="apply-link"
            >
              前往申请 →
            </a>
          </div>
          <input
            v-model="config.baseUrl"
            type="text"
            placeholder="https://api.example.com/v1"
            class="form-input mono"
          />
          <span class="form-hint">OpenAI 兼容格式的 API 地址</span>
        </div>

        <div class="form-group">
          <label class="form-label">API Key</label>
          <div class="input-wrapper">
            <input
              v-model="config.apiKey"
              :type="showKey ? 'text' : 'password'"
              placeholder="sk-xxxxxxxxxxxxxxxxxxxxxxxx"
              class="form-input mono"
            />
            <button
              type="button"
              class="toggle-visibility"
              :aria-label="showKey ? '隐藏 Key' : '显示 Key'"
              @click="showKey = !showKey"
            >
              <Icon :name="showKey ? 'eye-off' : 'eye'" :size="14" />
            </button>
          </div>
        </div>

        <div class="form-group">
          <div class="input-header">
            <label class="form-label">模型</label>
            <button
              type="button"
              class="fetch-btn"
              :disabled="isLoadingModels"
              @click="handleFetchModels"
            >
              {{ isLoadingModels ? "获取中…" : "获取模型列表" }}
            </button>
          </div>
          <div class="model-input-wrapper">
            <select
              v-if="availableModels.length > 0"
              v-model="config.model"
              class="form-select mono"
            >
              <option
                v-for="model in availableModels"
                :key="model"
                :value="model"
              >
                {{ model }}
              </option>
            </select>
            <input
              v-model="config.model"
              type="text"
              placeholder="输入模型名称，如 gpt-3.5-turbo"
              class="form-input mono"
              :class="{ 'with-select': availableModels.length > 0 }"
            />
          </div>
          <span class="form-hint">点击"获取模型列表"从 API 获取，或直接输入模型名称（如 deepseek-chat）</span>
        </div>
      </section>

      <div
        v-if="testResult"
        class="test-result"
        :class="{ success: testResult.success }"
      >
        <span class="result-mark">
          <Icon :name="testResult.success ? 'check' : 'close'" :size="12" />
        </span>
        <span class="result-text">{{ testResult.message }}</span>
      </div>

      <div class="actions">
        <button class="btn btn-ghost" @click="handleClearConfig">
          清除配置
        </button>
        <button
          class="btn btn-outline"
          :disabled="isTesting"
          @click="handleTestConnection"
        >
          {{ isTesting ? "测试中…" : "测试连接" }}
        </button>
        <button class="btn btn-primary" @click="handleSaveConfig">
          保存配置
        </button>
      </div>

      <section class="section preview-section">
        <header class="section-head">
          <span class="panel-label mono">CURRENT · 当前配置</span>
        </header>
        <div class="preview-grid">
          <div class="preview-item">
            <span class="preview-label mono">PLATFORM</span>
            <span class="preview-value">{{
              presets.find((p) => p.id === config.provider)?.name || "自定义"
            }}</span>
          </div>
          <div class="preview-item">
            <span class="preview-label mono">URL</span>
            <span class="preview-value mono">{{
              config.baseUrl || "未配置"
            }}</span>
          </div>
          <div class="preview-item">
            <span class="preview-label mono">MODEL</span>
            <span class="preview-value mono">{{
              config.model || "未配置"
            }}</span>
          </div>
          <div class="preview-item">
            <span class="preview-label mono">KEY</span>
            <span class="preview-value">{{
              config.apiKey ? "已配置" : "未配置"
            }}</span>
          </div>
        </div>
      </section>

      <!-- 高德地图配置 -->
      <section class="section">
        <header class="section-head">
          <span class="panel-label mono">STEP 03 · 地图配置</span>
          <h3>高德地图 API（可选）</h3>
        </header>

        <div class="form-group">
          <div class="input-header">
            <label class="form-label">API Key</label>
            <a
              href="https://console.amap.com/dev/key/app"
              target="blank"
              class="apply-link"
            >
              前往申请 →
            </a>
          </div>
          <div class="input-wrapper">
            <input
              v-model="amapConfig.apiKey"
              :type="showAmapKey ? 'text' : 'password'"
              placeholder="输入高德地图 API Key"
              class="form-input mono"
            />
            <button
              type="button"
              class="toggle-visibility"
              :aria-label="showAmapKey ? '隐藏 Key' : '显示 Key'"
              @click="showAmapKey = !showAmapKey"
            >
              <Icon :name="showAmapKey ? 'eye-off' : 'eye'" :size="14" />
            </button>
          </div>
          <span class="form-hint">用于校园行为地图的实时展示。未配置时将使用纯 CSS 可视化方案。</span>
        </div>

        <div class="form-group">
          <label class="form-label">安全密钥（可选）</label>
          <input
            v-model="amapConfig.securityKey"
            type="password"
            placeholder="输入安全密钥（JSAPI 2.0 需要）"
            class="form-input mono"
          />
          <span class="form-hint">JSAPI 2.0 安全密钥，可选填写。</span>
        </div>

        <div class="actions">
          <button class="btn btn-ghost" @click="handleClearAmapConfig">
            清除配置
          </button>
          <button class="btn btn-primary" @click="handleSaveAmapConfig">
            保存配置
          </button>
        </div>
      </section>

      <section class="help-section">
        <header class="section-head">
          <span class="panel-label mono">GUIDE · 使用说明</span>
        </header>
        <ol>
          <li>选择一个预设平台，或选择"自定义手动输入 URL</li>
          <li>输入 API Key</li>
          <li>点击"获取模型列表"自动获取可用模型，或手动输入模型名称</li>
          <li>点击"测试连接"验证配置是否正确</li>
          <li>点击"保存配置"</li>
        </ol>
        <p class="info mono">未配置 API 时，AI 助手将使用模拟数据进行演示。</p>
        <p class="warning mono">
          API Key 仅保存在浏览器本地，不会上传到任何服务器。
        </p>
      </section>
    </div>
  </section>
</template>

<style scoped>
.settings-page {
  max-width: 760px;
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

.settings-header h2 {
  margin: 0 0 6px;
  font-family: var(--font-display);
  font-size: 24px;
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--ink);
}

.settings-header p {
  margin: 0;
  color: var(--ink-3);
  font-size: 13px;
}

.settings-content {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.section {
  border: 1px solid var(--line-2);
  background: var(--surface);
}

.section-head {
  padding: 12px 18px;
  border-bottom: 1px solid var(--line);
  background: var(--surface-2);
}

.section-head h3 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 15px;
  font-weight: 600;
  color: var(--ink);
}

.panel-label {
  color: var(--ink-3);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.12em;
}

.provider-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
  padding: 16px 18px;
}

.provider-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  padding: 16px 10px;
  border: 1px solid var(--line-2);
  background: var(--surface);
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    background-color 0.15s ease;
}

.provider-card:hover {
  border-color: var(--ink-2);
}
.provider-card.active {
  border-color: var(--accent);
  background: var(--accent-soft);
}

.provider-icon {
  display: grid;
  width: 32px;
  height: 32px;
  place-items: center;
  color: var(--ink-2);
}

.provider-card.active .provider-icon {
  color: var(--accent);
}

.provider-card strong {
  color: var(--ink);
  font-size: 13px;
  font-weight: 600;
}

.provider-desc {
  color: var(--ink-3);
  font-size: 10.5px;
  text-align: center;
}

.form-group {
  padding: 12px 18px;
}

.input-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 8px;
}

.form-label {
  color: var(--ink-2);
  font-size: 12.5px;
  font-weight: 500;
}

.apply-link {
  color: var(--accent);
  font-size: 12px;
  text-decoration: none;
}

.apply-link:hover {
  text-decoration: underline;
}

.fetch-btn {
  padding: 4px 10px;
  border: 1px solid var(--ink);
  background: transparent;
  color: var(--ink);
  font-family: var(--font-mono);
  font-size: 10.5px;
  letter-spacing: 0.04em;
  cursor: pointer;
}

.fetch-btn:hover:not(:disabled) {
  background: var(--ink);
  color: #fff;
}
.fetch-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.form-input {
  width: 100%;
  padding: 9px 12px;
  border: 1px solid var(--line-2);
  background: var(--surface);
  color: var(--ink);
  font-size: 13px;
  outline: 0;
  transition: border-color 0.15s ease;
}

.form-input:focus {
  border-color: var(--accent);
}

.form-input.with-select {
  border-top-left-radius: 0;
  border-bottom-left-radius: 0;
  border-left: 0;
}

.form-select {
  padding: 9px 12px;
  border: 1px solid var(--line-2);
  border-right: 0;
  background: var(--surface-2);
  color: var(--ink);
  font-size: 12.5px;
  outline: 0;
  cursor: pointer;
}

.model-input-wrapper {
  display: flex;
}
.model-input-wrapper .form-select + .form-input {
  flex: 1;
}

.form-hint {
  display: block;
  margin-top: 6px;
  color: var(--ink-3);
  font-size: 11px;
}

.input-wrapper {
  display: flex;
  gap: 8px;
}

.input-wrapper .form-input {
  flex: 1;
}

.toggle-visibility {
  display: grid;
  width: 38px;
  place-items: center;
  border: 1px solid var(--line-2);
  background: var(--surface);
  color: var(--ink-3);
  cursor: pointer;
}

.toggle-visibility:hover {
  color: var(--ink);
  border-color: var(--ink-2);
}

.test-result {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 12px 14px;
  border: 1px solid var(--bad-line);
  background: var(--bad-soft);
  color: var(--bad);
  font-size: 13px;
}

.test-result.success {
  border-color: var(--good-line);
  background: var(--good-soft);
  color: var(--good);
}

.result-mark {
  display: grid;
  width: 20px;
  height: 20px;
  place-items: center;
  border: 1px solid currentColor;
  flex-shrink: 0;
}

.actions {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 0 4px;
}

.btn {
  padding: 9px 20px;
  font-size: 13px;
  font-weight: 500;
  transition:
    background-color 0.15s ease,
    color 0.15s ease,
    border-color 0.15s ease;
}

.btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.btn-primary {
  background: var(--ink);
  color: #fff;
  border: 1px solid var(--ink);
}

.btn-primary:hover:not(:disabled) {
  background: var(--accent);
  border-color: var(--accent);
}

.btn-outline {
  border: 1px solid var(--ink-2);
  background: transparent;
  color: var(--ink);
}

.btn-outline:hover:not(:disabled) {
  background: var(--ink);
  color: #fff;
}

.btn-ghost {
  border: 1px solid var(--line-2);
  background: transparent;
  color: var(--ink-2);
}

.btn-ghost:hover {
  color: var(--ink);
  border-color: var(--ink-2);
}

.preview-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 14px 18px;
  padding: 16px 18px;
}

.preview-item {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.preview-label {
  color: var(--ink-3);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.12em;
}

.preview-value {
  color: var(--ink);
  font-size: 12.5px;
  word-break: break-all;
}

.help-section ol {
  margin: 0 0 12px;
  padding: 0 0 0 20px;
  color: var(--ink-2);
  font-size: 13px;
  line-height: 1.85;
}

.help-section .info,
.help-section .warning {
  margin: 8px 18px 12px;
  padding: 10px 12px;
  font-size: 11.5px;
  letter-spacing: 0.02em;
}

.help-section .info {
  background: var(--accent-soft);
  color: var(--accent);
  border: 1px solid var(--accent-line);
}

.help-section .warning {
  background: var(--warn-soft);
  color: var(--warn);
  border: 1px solid var(--warn-line);
  margin-bottom: 16px;
}

@media (max-width: 768px) {
  .settings-page {
    max-width: 100%;
  }
  .provider-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  .actions {
    flex-wrap: wrap;
  }
  .btn {
    flex: 1;
    min-width: 100px;
  }
  .preview-grid {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 480px) {
  .provider-card {
    padding: 12px 6px;
  }
  .provider-desc {
    display: none;
  }
}
</style>
