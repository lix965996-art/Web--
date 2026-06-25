<script setup lang="ts">
import { computed, nextTick, onBeforeUnmount, onMounted, ref } from "vue";
import { ElMessage } from "element-plus";
import { useRouter } from "vue-router";
import Icon from "@/components/Icon.vue";
import { mockStudents } from "@/mocks/data/students";
import { behaviorSummary, dailyStudyTrend, studentBehaviors } from "@/mocks/data/behavior";
import { chatStream, isConfigValid, getConfig, type ChatMessage as AiChatMessage } from "@/services/aiService";

defineOptions({ name: "ChatPage" });

const router = useRouter();

interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
  feedback?: "up" | "down" | null;
  chart?: "studyTrend" | "riskDistribution" | null;
}

const CHAT_HISTORY_KEY = "ai_chat_history";

const messages = ref<ChatMessage[]>([]);

const inputText = ref("");
const chatContainer = ref<HTMLDivElement>();
const isTyping = ref(false);
const hasConfig = ref(false);
const currentModel = ref("");
const activeAssistantId = ref<number | null>(null);
const isTypewriting = ref(false);
const streamingTextById = ref<Record<number, string>>({});
let msgId = 100;
let saveTimer: ReturnType<typeof setTimeout> | undefined;
let typewriterTimer: ReturnType<typeof setInterval> | undefined;

const quickQuestions = [
  "帮我分析一下软件工程专业的学生成绩",
  "哪些学生需要重点关注？",
  "各班级成绩对比分析",
  "展示最近30天学习趋势图",
  "给出提高班级整体成绩的建议",
];

const visibleMessages = computed(() =>
  messages.value.filter(
    (message) =>
      message.role === "user" ||
      message.content.trim() ||
      streamingTextById.value[message.id] !== undefined,
  ),
);

const activeAssistantHasContent = computed(() =>
  messages.value.some(
    (message) =>
      message.id === activeAssistantId.value &&
      (streamingTextById.value[message.id] !== undefined ||
        message.content.trim()),
  ),
);

onMounted(() => {
  loadConfig();
  loadChatHistory();
});

function loadChatHistory() {
  try {
    const saved = localStorage.getItem(CHAT_HISTORY_KEY);
    if (saved) {
      const parsed = (JSON.parse(saved) as ChatMessage[]).filter(
        (message) => message.role === "user" || message.content.trim(),
      );
      if (parsed.length > 0) {
        messages.value = parsed;
        msgId = Math.max(...parsed.map((m) => m.id), 0) + 1;
        scrollToBottom();
        return;
      }
    }
  } catch {
    // 忽略解析错误
  }
  // 默认欢迎消息
  messages.value = [
    {
      id: 0,
      role: "assistant",
      content:
        "你好，我是学业数据分析助手。\n\n我可以帮你：\n- 查询学生学业数据\n- 分析班级整体表现\n- 解读预警信息\n- 生成分析报告\n\n请直接输入问题，或点击下方快捷提问。",
      timestamp: new Date().toLocaleTimeString(),
    },
  ];
}

function saveChatHistory() {
  try {
    const persistableMessages = messages.value.filter(
      (message) => message.role === "user" || message.content.trim(),
    );
    localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(persistableMessages));
  } catch {
    // 忽略存储错误
  }
}

function scheduleSaveChatHistory() {
  if (saveTimer) return;
  saveTimer = setTimeout(() => {
    saveTimer = undefined;
    saveChatHistory();
  }, 500);
}

onBeforeUnmount(() => {
  if (saveTimer) {
    clearTimeout(saveTimer);
    saveTimer = undefined;
  }
  if (typewriterTimer) {
    clearInterval(typewriterTimer);
    typewriterTimer = undefined;
  }
  saveChatHistory();
});

// ===== F5.10 数据脱敏 =====
function maskSensitiveData(text: string): string {
  return text
    .replace(/\b\d{9,10}\b/g, (match) => match.slice(0, 3) + "***")
    .replace(/(软件工程\d班|计算机科学\d班|数据科学\d班)/g, (m) => m.replace(/\d班/, "*班"));
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isMarkdownTableLine(line: string): boolean {
  const trimmed = line.trim();
  return trimmed.startsWith("|") && trimmed.endsWith("|") && trimmed.split("|").length > 3;
}

function isMarkdownTableSeparator(line: string): boolean {
  return /^\|?\s*:?-{3,}:?\s*(\|\s*:?-{3,}:?\s*)+\|?$/.test(line.trim());
}

function splitMarkdownTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function formatChatContent(msg: ChatMessage): string {
  const displayContent = streamingTextById.value[msg.id] ?? msg.content;
  const raw =
    msg.role === "assistant" && hasConfig.value
      ? maskSensitiveData(displayContent)
      : displayContent;
  const lines = raw.replace(/\r\n/g, "\n").split("\n");
  const blocks: string[] = [];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i] ?? "";
    const trimmed = line.trim();

    if (!trimmed) {
      blocks.push("<br/>");
      continue;
    }

    if (/^-{3,}$/.test(trimmed)) {
      continue;
    }

    if (isMarkdownTableLine(line)) {
      const tableLines: string[] = [];
      while (i < lines.length && isMarkdownTableLine(lines[i] ?? "")) {
        tableLines.push(lines[i] ?? "");
        i++;
      }
      i--;

      const hasHeader =
        tableLines.length > 1 && isMarkdownTableSeparator(tableLines[1] ?? "");
      const rows = tableLines
        .filter((tableLine) => !isMarkdownTableSeparator(tableLine))
        .map(splitMarkdownTableRow);

      const htmlRows = rows
        .map((row, rowIndex) => {
          const tag = hasHeader && rowIndex === 0 ? "th" : "td";
          const cells = row
            .map((cell) => `<${tag}>${escapeHtml(cell)}</${tag}>`)
            .join("");
          return `<tr>${cells}</tr>`;
        })
        .join("");
      blocks.push(`<div class="answer-table-wrap"><table>${htmlRows}</table></div>`);
      continue;
    }

    const headingMatch = trimmed.match(/^#{1,6}\s*(.+)$/);
    if (headingMatch) {
      blocks.push(
        `<p class="answer-title">${escapeHtml(headingMatch[1] ?? "")}</p>`,
      );
      continue;
    }

    const bulletMatch = trimmed.match(/^[-*]\s+(.+)$/);
    if (bulletMatch) {
      blocks.push(`<p class="answer-line">• ${escapeHtml(bulletMatch[1] ?? "")}</p>`);
      continue;
    }

    const cleaned = trimmed
      .replace(/\*\*(.*?)\*\*/g, "$1")
      .replace(/`([^`]+)`/g, "$1");
    blocks.push(`<p class="answer-line">${escapeHtml(cleaned)}</p>`);
  }

  return blocks.join("");
}

function loadConfig() {
  hasConfig.value = isConfigValid();
  const config = getConfig();
  if (config) {
    currentModel.value = config.model;
  }
}

function getNow() {
  return new Date().toLocaleTimeString();
}

function scrollToBottom() {
  nextTick(() => {
    if (chatContainer.value) {
      chatContainer.value.scrollTop = chatContainer.value.scrollHeight;
    }
  });
}

async function appendTypewriter(
  assistantMsg: ChatMessage,
  text: string,
  delay = 45,
) {
  if (!text) return;
  if (typewriterTimer) {
    clearInterval(typewriterTimer);
    typewriterTimer = undefined;
  }

  isTypewriting.value = true;
  assistantMsg.content = text;
  streamingTextById.value = {
    ...streamingTextById.value,
    [assistantMsg.id]: "",
  };
  await new Promise<void>((resolve) => {
    const chars = Array.from(text);
    let index = 0;

    typewriterTimer = setInterval(() => {
      const char = chars[index];
      if (char !== undefined) {
        streamingTextById.value = {
          ...streamingTextById.value,
          [assistantMsg.id]: `${streamingTextById.value[assistantMsg.id] ?? ""}${char}`,
        };
        index += 1;
        scheduleSaveChatHistory();
        scrollToBottom();
        return;
      }

      if (typewriterTimer) {
        clearInterval(typewriterTimer);
        typewriterTimer = undefined;
      }
      isTypewriting.value = false;
      const rest = { ...streamingTextById.value };
      delete rest[assistantMsg.id];
      streamingTextById.value = rest;
      saveChatHistory();
      resolve();
    }, delay);
  });
}

async function sendMessage(text?: string) {
  const content = text || inputText.value.trim();
  if (!content || isTyping.value) return;

  messages.value.push({
    id: msgId++,
    role: "user",
    content,
    timestamp: getNow(),
  });
  saveChatHistory();
  inputText.value = "";
  scrollToBottom();

  const assistantMsg: ChatMessage = {
    id: msgId++,
    role: "assistant",
    content: "",
    timestamp: getNow(),
    chart: detectChartIntent(content),
  };
  messages.value.push(assistantMsg);
  activeAssistantId.value = assistantMsg.id;
  isTyping.value = true;
  scrollToBottom();

  try {
    const localAnswer = resolveLocalDataQuery(content);
    if (localAnswer) {
      await appendTypewriter(assistantMsg, localAnswer);
      return;
    }
    // F5.3 构建上下文历史（最近10轮）
    const contextHistory: AiChatMessage[] = [];
    const recentMessages = messages.value.slice(-20);
    for (const msg of recentMessages) {
      if (msg.role === "user" || (msg.role === "assistant" && msg.content)) {
        contextHistory.push({
          role: msg.role === "user" ? "user" : "assistant",
          content: msg.content,
        });
      }
    }
    // 移除最后一条（即将发送的重复用户消息）
    if (contextHistory.length > 0 && contextHistory[contextHistory.length - 1]?.role === "user") {
      contextHistory.pop();
    }

    let apiAnswer = "";
    await chatStream(content, (chunk) => {
      apiAnswer += chunk;
    }, contextHistory);
    await appendTypewriter(assistantMsg, apiAnswer);
  } catch (error) {
    if (typewriterTimer) {
      clearInterval(typewriterTimer);
      typewriterTimer = undefined;
    }
    isTypewriting.value = false;
    const rest = { ...streamingTextById.value };
    delete rest[assistantMsg.id];
    streamingTextById.value = rest;
    assistantMsg.content = `请求失败：${error instanceof Error ? error.message : "未知错误"}\n\n请检查：\n1. 已在 "AI 配置" 页面配置正确的 API\n2. 网络连接正常`;
    ElMessage.error("AI 请求失败");
  } finally {
    isTyping.value = false;
    isTypewriting.value = false;
    activeAssistantId.value = null;
    saveChatHistory();
    scrollToBottom();
  }
}

function handleKeydown(e: KeyboardEvent) {
  if (e.key === "Enter" && !e.shiftKey) {
    e.preventDefault();
    sendMessage();
  }
}

function clearChat() {
  messages.value = [
    {
      id: 0,
      role: "assistant",
      content: "对话已清空。有什么我可以帮你的吗？",
      timestamp: getNow(),
    },
  ];
  localStorage.removeItem(CHAT_HISTORY_KEY);
}

function detectChartIntent(text: string): ChatMessage["chart"] {
  if (text.includes("趋势") || text.includes("图表") || text.includes("折线")) {
    return "studyTrend";
  }
  if (text.includes("预警分布") || text.includes("风险分布")) {
    return "riskDistribution";
  }
  return null;
}

function resolveLocalDataQuery(text: string): string | null {
  const normalizedText = text.replace(/\s+/g, "").toLowerCase();
  const isLowGpaQuery =
    normalizedText.includes("gpa") &&
    (normalizedText.includes("低于2") ||
      normalizedText.includes("小于2") ||
      normalizedText.includes("不足2") ||
      normalizedText.includes("<2"));

  if (isLowGpaQuery) {
    const risky = mockStudents.filter((student) => student.gpa < 2);
    return [
      "已识别为本地数据查询，结果如下：",
      "",
      "| 姓名 | 学号 | 班级 | GPA | 今日活跃 | 学习时长 |",
      "|------|------|------|-----|----------|----------|",
      ...risky.map(
        (student) => {
          const behavior = studentBehaviors.find(
            (record) => record.studentNo === student.studentNo,
          );
          return `| ${student.name} | ${student.studentNo} | ${student.class} | ${student.gpa.toFixed(1)} | ${behavior?.activeToday ? "是" : "否"} | ${(behavior?.studyHours ?? 0).toFixed(1)}h |`;
        },
      ),
      "",
      `共 ${risky.length} 名学生 GPA 低于 2.0，建议优先安排一对一学业干预。`,
    ].join("\n");
  }
  if (text.includes("趋势") || text.includes("图表")) {
    return [
      "以下是当前样本的学习投入趋势回复。",
      "",
      `今日活跃人数：${behaviorSummary.activeToday} / ${behaviorSummary.totalStudents}`,
      `活跃学生平均学习时长：${behaviorSummary.averageStudyHours}h`,
      "",
      "最近 7 天趋势：",
      ...dailyStudyTrend
        .slice(-7)
        .map((item) => `- ${item.date}：${item.hours}h`),
      "",
      "整体判断：学习时长有小幅波动，建议结合课程安排、作业提交和低 GPA 学生名单继续跟踪。",
    ].join("\n");
  }
  return null;
}

function generateAnalysisSummary() {
  const userQuestions = messages.value
    .filter((message) => message.role === "user")
    .slice(-5)
    .map((message) => message.content);
  const assistantAnswers = messages.value
    .filter((message) => message.role === "assistant")
    .slice(-5)
    .map((message) => message.content.replace(/\s+/g, " ").slice(0, 80));
  messages.value.push({
    id: msgId++,
    role: "assistant",
    timestamp: getNow(),
    content: [
      "对话分析摘要",
      "",
      `最近关注问题：${userQuestions.join("；") || "暂无"}`,
      "",
      "核心结论：",
      "- 重点关注 GPA 低于 2.0、出勤率偏低、作业提交不足的学生。",
      "- 已有回答主要围绕成绩分布、风险学生识别和干预建议展开。",
      "- 后续可以把预警规则、学生画像和干预报告联动形成闭环。",
      "",
      `可追溯回答摘要：${assistantAnswers.join(" / ")}`,
    ].join("\n"),
  });
  scrollToBottom();
}

function toggleFeedback(msgId: number, type: "up" | "down") {
  const msg = messages.value.find((m) => m.id === msgId);
  if (msg) {
    msg.feedback = msg.feedback === type ? null : type;
  }
}

function goToSettings() {
  router.push("/settings");
}

function refreshConfig() {
  loadConfig();
}
</script>

<template>
  <section class="chat-page">
    <aside class="chat-sidebar">
      <div class="sidebar-head">
        <div>
          <span class="eyebrow mono">SECTION</span>
          <h3>学业助手</h3>
        </div>
        <div class="header-actions">
          <button
            class="icon-btn"
            @click="refreshConfig"
            title="刷新配置"
            aria-label="刷新配置"
          >
            <Icon name="refresh" :size="14" />
          </button>
          <button class="link-btn" @click="clearChat">清空对话</button>
          <button class="link-btn" @click="generateAnalysisSummary">
            生成摘要
          </button>
        </div>
      </div>

      <div class="config-status" :class="{ configured: hasConfig }">
        <span class="status-mark" :class="{ ok: hasConfig }">
          <Icon :name="hasConfig ? 'check' : 'spark'" :size="12" />
        </span>
        <div class="status-info">
          <strong>{{
            hasConfig ? `AI 已配置 · ${currentModel}` : "Mock 模式"
          }}</strong>
          <small>{{
            hasConfig ? "使用真实 AI 模型" : "使用模拟数据演示"
          }}</small>
        </div>
        <button class="status-btn" @click="goToSettings">
          {{ hasConfig ? "修改" : "配置" }}
        </button>
      </div>

      <div class="quick-section">
        <span class="section-label mono">QUICK · 快捷提问</span>
        <div class="quick-list">
          <button
            v-for="(q, i) in quickQuestions"
            :key="i"
            class="quick-btn"
            :disabled="isTyping"
            @click="sendMessage(q)"
          >
            <span class="quick-no mono">{{
              String(i + 1).padStart(2, "0")
            }}</span>
            <span class="quick-text">{{ q }}</span>
          </button>
        </div>
      </div>

      <div class="sidebar-info">
        <span v-if="!hasConfig">当前为 Mock 模式，回答基于模拟数据。</span>
        <span v-else>已配置真实 AI 模型，回答由 AI 生成。</span>
      </div>
    </aside>

    <div class="chat-main">
      <div ref="chatContainer" class="messages">
        <div
          v-for="msg in visibleMessages"
          :key="msg.id"
          class="message"
          :class="msg.role"
        >
          <div class="avatar">
            <Icon v-if="msg.role === 'assistant'" name="spark" :size="16" />
            <Icon v-else name="user" :size="16" />
          </div>
          <div class="bubble">
            <div
              class="content"
              v-html="formatChatContent(msg)"
            ></div>
            <span
              v-if="msg.id === activeAssistantId && isTypewriting"
              class="typing-cursor"
              aria-hidden="true"
            ></span>
            <div v-if="msg.chart" class="embedded-chart" :class="msg.chart">
              <div class="chart-head">
                <span class="mono">CHART</span>
                <strong>{{
                  msg.chart === "studyTrend" ? "学习投入趋势" : "风险分布"
                }}</strong>
              </div>
              <div class="mini-bars">
                <span style="height: 40%"></span>
                <span style="height: 52%"></span>
                <span style="height: 48%"></span>
                <span style="height: 66%"></span>
                <span style="height: 72%"></span>
                <span style="height: 58%"></span>
                <span style="height: 81%"></span>
                <span style="height: 74%"></span>
              </div>
            </div>
            <div class="bubble-footer">
              <span class="time mono">{{ msg.timestamp }}</span>
              <div v-if="msg.role === 'assistant' && msg.content && !isTyping" class="feedback-btns">
                <button
                  class="feedback-btn"
                  :class="{ active: msg.feedback === 'up' }"
                  title="有帮助"
                  @click="toggleFeedback(msg.id, 'up')"
                >👍</button>
                <button
                  class="feedback-btn"
                  :class="{ active: msg.feedback === 'down' }"
                  title="没帮助"
                  @click="toggleFeedback(msg.id, 'down')"
                >👎</button>
              </div>
            </div>
          </div>
        </div>
        <div v-if="isTyping && !activeAssistantHasContent" class="message assistant">
          <div class="avatar"><Icon name="spark" :size="16" /></div>
          <div class="bubble typing">
            <span class="dot"></span><span class="dot"></span
            ><span class="dot"></span>
          </div>
        </div>
      </div>

      <form class="input-area" @submit.prevent="sendMessage()">
        <textarea
          v-model="inputText"
          placeholder="输入你的问题（Enter 发送，Shift+Enter 换行）"
          rows="1"
          :disabled="isTyping"
          @keydown="handleKeydown"
        ></textarea>
        <button
          type="submit"
          class="send-btn"
          :disabled="!inputText.trim() || isTyping"
        >
          <Icon name="send" :size="14" />
          <span>发送</span>
        </button>
      </form>
    </div>
  </section>
</template>

<style scoped>
.chat-page {
  display: grid;
  grid-template-columns: 280px 1fr;
  height: calc(100vh - 178px);
  border: 1px solid var(--line-2);
  background: var(--surface);
}

.chat-sidebar {
  display: flex;
  flex-direction: column;
  border-right: 1px solid var(--line-2);
  background: var(--surface-2);
}

.eyebrow {
  display: block;
  color: var(--ink-3);
  font-size: 10px;
  font-weight: 600;
  letter-spacing: 0.14em;
  margin-bottom: 4px;
}

.sidebar-head {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  padding: 18px 20px;
  border-bottom: 1px solid var(--line);
}

.sidebar-head h3 {
  margin: 0;
  font-family: var(--font-display);
  font-size: 18px;
  font-weight: 600;
  color: var(--ink);
  letter-spacing: -0.01em;
}

.header-actions {
  display: flex;
  align-items: center;
  gap: 8px;
}

.icon-btn {
  display: grid;
  width: 26px;
  height: 26px;
  place-items: center;
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--ink-2);
  cursor: pointer;
}

.icon-btn:hover {
  border-color: var(--ink-2);
  color: var(--ink);
}

.link-btn {
  padding: 4px 8px;
  color: var(--ink-2);
  font-size: 12px;
  cursor: pointer;
}

.link-btn:hover {
  color: var(--accent);
}

.config-status {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 16px 20px 0;
  padding: 12px 14px;
  background: var(--surface);
  border: 1px solid var(--line-2);
}

.config-status.configured {
  background: var(--good-soft);
  border-color: var(--good-line);
}

.status-mark {
  display: grid;
  width: 22px;
  height: 22px;
  place-items: center;
  background: var(--warn-soft);
  color: var(--warn);
  border: 1px solid var(--warn-line);
  flex-shrink: 0;
}

.status-mark.ok {
  background: var(--good-soft);
  color: var(--good);
  border-color: var(--good-line);
}

.status-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.status-info strong {
  color: var(--ink);
  font-size: 12px;
  font-weight: 600;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.status-info small {
  color: var(--ink-3);
  font-size: 11px;
}

.status-btn {
  padding: 4px 10px;
  border: 1px solid var(--ink);
  background: transparent;
  color: var(--ink);
  font-size: 11px;
  font-weight: 500;
  cursor: pointer;
}

.status-btn:hover {
  background: var(--ink);
  color: #fff;
}

.quick-section {
  padding: 20px 20px 0;
}

.section-label {
  display: block;
  margin-bottom: 10px;
  color: var(--ink-3);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.12em;
}

.quick-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.quick-btn {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: 1px solid var(--line);
  background: var(--surface);
  color: var(--ink-2);
  font-size: 12px;
  text-align: left;
  cursor: pointer;
  transition:
    border-color 0.15s ease,
    color 0.15s ease,
    background-color 0.15s ease;
}

.quick-btn:hover:not(:disabled) {
  border-color: var(--accent);
  color: var(--accent);
  background: var(--accent-soft);
}

.quick-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.quick-no {
  color: var(--ink-3);
  font-size: 10.5px;
  font-weight: 600;
  letter-spacing: 0.08em;
  flex-shrink: 0;
}

.quick-text {
  line-height: 1.5;
}

.sidebar-info {
  margin-top: auto;
  padding: 14px 20px;
  border-top: 1px solid var(--line);
  color: var(--ink-3);
  font-size: 11px;
  line-height: 1.6;
}

.chat-main {
  display: flex;
  flex-direction: column;
  min-width: 0;
  min-height: 0;
}

.messages {
  flex: 1;
  min-height: 0;
  overflow-y: auto;
  padding: 24px 28px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}

.message {
  display: flex;
  gap: 12px;
  max-width: 78%;
}

.message.user {
  align-self: flex-end;
  flex-direction: row-reverse;
}

.message.assistant {
  align-self: flex-start;
}

.avatar {
  display: grid;
  width: 32px;
  height: 32px;
  place-items: center;
  background: var(--ink);
  color: #fff;
  flex-shrink: 0;
}

.message.user .avatar {
  background: var(--accent);
}

.bubble {
  padding: 12px 16px;
  background: var(--surface-2);
  border: 1px solid var(--line);
  font-size: 13px;
  line-height: 1.7;
  color: var(--ink);
}

.message.assistant .bubble {
  background: var(--surface-2);
  border-top-left-radius: 0;
}

.message.user .bubble {
  background: var(--ink);
  border-color: var(--ink);
  color: #fff;
  border-top-right-radius: 0;
}

.bubble .content :deep(.answer-title) {
  margin: 10px 0 6px;
  font-size: 14px;
  font-weight: 700;
  line-height: 1.5;
}

.bubble .content :deep(.answer-line) {
  margin: 3px 0;
}

.typing-cursor {
  display: inline-block;
  width: 7px;
  height: 1.2em;
  margin-left: 2px;
  vertical-align: -0.18em;
  background: var(--ink);
  animation: cursor-blink 0.8s steps(1) infinite;
}

@keyframes cursor-blink {
  0%,
  45% {
    opacity: 1;
  }
  46%,
  100% {
    opacity: 0;
  }
}

.bubble .content :deep(.answer-table-wrap) {
  max-width: 100%;
  margin: 10px 0;
  overflow-x: auto;
  border: 1px solid var(--line);
  background: var(--surface);
}

.bubble .content :deep(table) {
  width: 100%;
  border-collapse: collapse;
  font-size: 12px;
  line-height: 1.55;
}

.bubble .content :deep(th),
.bubble .content :deep(td) {
  padding: 7px 9px;
  border-bottom: 1px solid var(--line);
  border-right: 1px solid var(--line);
  text-align: left;
  vertical-align: top;
}

.bubble .content :deep(th) {
  background: #f3f5f8;
  font-weight: 700;
}

.bubble .content :deep(tr:last-child td) {
  border-bottom: 0;
}

.bubble .content :deep(th:last-child),
.bubble .content :deep(td:last-child) {
  border-right: 0;
}

.time {
  color: var(--ink-3);
  font-size: 10.5px;
  letter-spacing: 0.04em;
}

.message.user .time {
  color: rgba(255, 255, 255, 0.55);
}

.bubble-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  margin-top: 6px;
}

.feedback-btns {
  display: flex;
  gap: 2px;
}

.feedback-btn {
  display: grid;
  width: 24px;
  height: 24px;
  place-items: center;
  border: 1px solid transparent;
  background: transparent;
  font-size: 12px;
  cursor: pointer;
  opacity: 0.4;
  transition: all 0.15s ease;
}

.feedback-btn:hover {
  opacity: 1;
  border-color: var(--line-2);
}

.feedback-btn.active {
  opacity: 1;
  background: var(--accent-soft);
  border-color: var(--accent-line);
}

.embedded-chart {
  margin-top: 12px;
  padding: 12px 14px;
  border: 1px solid var(--line);
  background: var(--surface);
}

.chart-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  margin-bottom: 10px;
}

.chart-head span {
  color: var(--ink-3);
  font-size: 10px;
  letter-spacing: 0.12em;
}

.chart-head strong {
  color: var(--ink);
  font-size: 12px;
}

.mini-bars {
  display: flex;
  align-items: flex-end;
  gap: 7px;
  height: 92px;
  padding-top: 8px;
  border-bottom: 1px solid var(--line-2);
}

.mini-bars span {
  flex: 1;
  min-width: 16px;
  background: var(--accent);
}

.typing {
  display: flex;
  gap: 5px;
  padding: 14px 18px;
}

.dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--ink-3);
  animation: bounce 1.2s ease-in-out infinite;
}

.dot:nth-child(2) {
  animation-delay: 0.18s;
}
.dot:nth-child(3) {
  animation-delay: 0.36s;
}

@keyframes bounce {
  0%,
  60%,
  100% {
    transform: translateY(0);
    opacity: 0.4;
  }
  30% {
    transform: translateY(-4px);
    opacity: 1;
  }
}

.input-area {
  display: flex;
  gap: 12px;
  padding: 16px 24px;
  border-top: 1px solid var(--line);
  background: var(--surface);
  flex-shrink: 0;
}

.input-area textarea {
  flex: 1;
  resize: none;
  padding: 10px 14px;
  border: 1px solid var(--line-2);
  background: var(--surface-2);
  font-size: 13px;
  font-family: inherit;
  outline: 0;
  min-height: 42px;
  max-height: 140px;
  transition: border-color 0.15s ease;
}

.input-area textarea:focus {
  border-color: var(--accent);
}

.input-area textarea:disabled {
  background: var(--surface-3);
  cursor: not-allowed;
}

.send-btn {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 0 18px;
  height: 42px;
  background: var(--ink);
  color: #fff;
  font-size: 13px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.send-btn:hover:not(:disabled) {
  background: var(--accent);
}
.send-btn:disabled {
  background: var(--surface-3);
  color: var(--ink-4);
  cursor: default;
}

@media (max-width: 1024px) {
  .chat-page {
    grid-template-columns: 240px 1fr;
  }
  .chat-sidebar {
    padding: 0;
  }
}

@media (max-width: 768px) {
  .chat-page {
    grid-template-columns: 1fr;
    height: calc(100dvh - 168px);
    min-height: 420px;
    overflow: hidden;
  }
  .chat-sidebar {
    display: none;
  }
  .messages {
    padding: 16px;
  }
  .message {
    max-width: 92%;
  }
  .input-area {
    padding: 12px 16px;
    gap: 8px;
  }
  .input-area textarea {
    min-height: 46px;
    max-height: 96px;
    padding: 9px 12px;
  }
  .send-btn {
    width: 72px;
    padding: 0;
    justify-content: center;
  }
}

@media (max-width: 480px) {
  .chat-page {
    height: calc(100dvh - 156px);
    min-height: 390px;
  }
}
</style>
