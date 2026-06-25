/**
 * AI 服务统一封装
 * - 默认使用 Mock 模式
 * - 配置真实 API 后自动切换到真实模式
 * - 通过 Vite 代理插件解决跨域问题
 */

import { mockStudents } from "@/mocks/data/students";
import {
  behaviorSummary,
  campusAreaBaseCounts,
  dailyStudyTrend,
  studentBehaviors,
} from "@/mocks/data/behavior";

// ==================== 类型定义 ====================

export interface AiConfig {
  provider: string;
  apiKey: string;
  baseUrl: string;
  model: string;
}

export interface ChatMessage {
  role: "system" | "user" | "assistant";
  content: string;
}

export interface ChatResponse {
  content: string;
  model: string;
  usage?: {
    prompt_tokens: number;
    completion_tokens: number;
    total_tokens: number;
  };
}

export type StreamCallback = (chunk: string) => void; // 流式回调类型：每收到一块数据就调用一次

// ==================== 配置管理 ====================

const CONFIG_KEY = "ai_config";
const MAP_CONFIG_KEY = "amap_config";

export function getConfig(): AiConfig | null {
  const saved = localStorage.getItem(CONFIG_KEY);
  if (!saved) return null;
  try {
    return JSON.parse(saved);
  } catch {
    return null;
  }
}

export function saveConfig(config: AiConfig): void {
  localStorage.setItem(CONFIG_KEY, JSON.stringify(config));
}

export function clearConfig(): void {
  localStorage.removeItem(CONFIG_KEY);
}

// 高德地图配置
export interface AmapConfig {
  apiKey: string;
  securityKey?: string;
}

export function getAmapConfig(): AmapConfig | null {
  const saved = localStorage.getItem(MAP_CONFIG_KEY);
  if (!saved) return null;
  try {
    return JSON.parse(saved);
  } catch {
    return null;
  }
}

export function saveAmapConfig(config: AmapConfig): void {
  localStorage.setItem(MAP_CONFIG_KEY, JSON.stringify(config));
}

export function clearAmapConfig(): void {
  localStorage.removeItem(MAP_CONFIG_KEY);
}

export function isAmapConfigValid(): boolean {
  const config = getAmapConfig();
  return !!(config?.apiKey);
}

export function isConfigValid(): boolean {
  const config = getConfig();
  return !!(config?.apiKey && config?.baseUrl && config?.model);
}

// ==================== Mock 数据 ====================

const MOCK_RESPONSES: Record<string, string> = {
  帮我分析一下软件工程专业的学生成绩: `软件工程专业成绩分析

根据系统数据分析：

| 班级 | 人数 | 平均 GPA | 最高 GPA | 最低 GPA |
|------|------|----------|----------|----------|
| 软件工程1班 | 13 | 2.85 | 3.8 | 1.6 |
| 软件工程2班 | 12 | 2.72 | 3.5 | 1.8 |

关键发现：
- 软件工程1班整体表现略优于2班
- 两个班都有 GPA 低于 2.0 的预警学生
- 建议重点关注 GPA 低于 2.0 的学生

建议措施：
1. 对预警学生进行一对一辅导
2. 组织学习小组，促进互帮互助
3. 定期跟踪成绩变化趋势`,

  "哪些学生需要重点关注？": `需要重点关注的学生

| 姓名 | 学号 | 班级 | GPA | 风险等级 | 主要问题 |
|------|------|------|-----|----------|----------|
| 唐博 | 202301050 | 软件工程2班 | 1.5 | 高 | GPA 低于 1.6 |
| 冯雪 | 202301009 | 软件工程1班 | 1.6 | 高 | 多门课程不及格 |
| 赵六 | 202301004 | 数据科学1班 | 1.8 | 中 | GPA 呈下降趋势 |

建议：
- 高风险学生：立即安排辅导员谈话
- 中风险学生：加强日常考勤和作业督促
- 建立预警学生跟踪档案`,

  各班级成绩对比分析: `各班级成绩对比

| 班级 | 人数 | 平均 GPA | 优秀率 | 及格率 | 预警率 |
|------|------|----------|--------|--------|--------|
| 软件工程1班 | 13 | 2.85 | 23% | 92% | 8% |
| 软件工程2班 | 12 | 2.72 | 17% | 83% | 17% |
| 计算机科学1班 | 13 | 2.92 | 31% | 92% | 8% |
| 数据科学1班 | 12 | 2.78 | 25% | 92% | 8% |

分析：
- 计算机科学1班表现最佳
- 软件工程2班预警率最高，需要重点关注
- 各班优秀率差异较大，建议分析原因`,

  给出提高班级整体成绩的建议: `提高班级整体成绩的建议

1. 针对预警学生
- 建立"一对一"帮扶机制
- 定期进行学业辅导
- 加强家校沟通

2. 教学方法改进
- 增加课堂互动环节
- 引入项目式学习
- 提供更多实践机会

3. 学习氛围营造
- 组建学习小组
- 开展学习经验分享会
- 设立学习进步奖

4. 跟踪反馈机制
- 每月进行成绩分析
- 及时调整辅导策略
- 建立学业预警档案`,
};

const MOCK_DEFAULT = `我是学业数据分析助手。

我可以帮你：
- 分析学生 GPA 和成绩分布
- 解读学业预警信息
- 提供班级整体表现分析
- 查询今日活跃、学习时长和校园行为地图
- 给出学业改进建议

请告诉我你想了解什么？`;

function getClassStats() {
  const classNames = [...new Set(mockStudents.map((student) => student.class))];
  return classNames.map((className) => {
    const students = mockStudents.filter((student) => student.class === className);
    const averageGpa =
      students.reduce((sum, student) => sum + student.gpa, 0) /
      Math.max(1, students.length);
    const excellentCount = students.filter((student) => student.gpa >= 3.5).length;
    const warningCount = students.filter((student) => student.gpa < 2).length;
    return {
      className,
      count: students.length,
      averageGpa: +averageGpa.toFixed(2),
      excellentRate: Math.round((excellentCount / students.length) * 100),
      warningRate: Math.round((warningCount / students.length) * 100),
      maxGpa: Math.max(...students.map((student) => student.gpa)).toFixed(1),
      minGpa: Math.min(...students.map((student) => student.gpa)).toFixed(1),
    };
  });
}

function getRiskStudents() {
  return mockStudents
    .filter((student) => student.gpa < 2)
    .map((student) => {
      const behavior = studentBehaviors.find(
        (record) => record.studentNo === student.studentNo,
      );
      return {
        ...student,
        activeToday: behavior?.activeToday ?? false,
        studyHours: behavior?.studyHours ?? 0,
      };
    });
}

function formatClassStats(): string {
  return [
    "| 班级 | 人数 | 平均 GPA | 最高 GPA | 最低 GPA | 优秀率 | 预警率 |",
    "|------|------|----------|----------|----------|--------|--------|",
    ...getClassStats().map(
      (stat) =>
        `| ${stat.className} | ${stat.count} | ${stat.averageGpa.toFixed(2)} | ${stat.maxGpa} | ${stat.minGpa} | ${stat.excellentRate}% | ${stat.warningRate}% |`,
    ),
  ].join("\n");
}

function formatRiskStudents(): string {
  const risky = getRiskStudents();
  return [
    "| 姓名 | 学号 | 班级 | GPA | 今日活跃 | 学习时长 |",
    "|------|------|------|-----|----------|----------|",
    ...risky.map(
      (student) =>
        `| ${student.name} | ${student.studentNo} | ${student.class} | ${student.gpa.toFixed(1)} | ${student.activeToday ? "是" : "否"} | ${student.studyHours.toFixed(1)}h |`,
    ),
  ].join("\n");
}

function formatCampusMap(): string {
  const areaNames: Record<string, string> = {
    dorm: "宿舍区",
    "teach-a": "教学楼 A",
    "teach-b": "教学楼 B",
    library: "图书馆",
    "canteen-1": "第一食堂",
    "canteen-2": "第二食堂",
    lab: "实验楼",
    playground: "操场",
    admin: "行政楼",
    gym: "体育馆",
  };
  return Object.entries(campusAreaBaseCounts)
    .map(([id, count]) => `${areaNames[id] ?? id} ${count} 人`)
    .join("，");
}

function buildDataContext(): string {
  const allAverageGpa =
    mockStudents.reduce((sum, student) => sum + student.gpa, 0) /
    Math.max(1, mockStudents.length);
  const warningCount = getRiskStudents().length;
  const trendText = dailyStudyTrend
    .map((item) => `${item.date}:${item.hours}h`)
    .join("，");
  const behaviorRows = studentBehaviors
    .map((record) => {
      const student = mockStudents.find((item) => item.studentNo === record.studentNo);
      return `${record.name} ${record.studentNo} ${student?.class ?? ""} GPA ${student?.gpa.toFixed(1) ?? "-"} 活跃 ${record.activeToday ? "是" : "否"} 学习 ${record.studyHours.toFixed(1)}h`;
    })
    .join("\n");

  return [
    "以下是当前前端系统可读取的本地数据快照，请基于这些数据回答，不要编造超出样本的数据。",
    `学生总数：${behaviorSummary.totalStudents}`,
    `今日活跃人数：${behaviorSummary.activeToday}`,
    `今日活跃学生平均学习时长：${behaviorSummary.averageStudyHours}h`,
    `全体平均 GPA：${allAverageGpa.toFixed(2)}`,
    `GPA 低于 2.0 的预警人数：${warningCount}`,
    `校园行为地图分布：${formatCampusMap()}`,
    `近 22 天学习时长趋势：${trendText}`,
    "班级统计：",
    formatClassStats(),
    "学生明细：",
    behaviorRows,
  ].join("\n");
}

function isLowGpaQuery(text: string): boolean {
  return (
    text.includes("gpa") &&
    (text.includes("低于2") ||
      text.includes("小于2") ||
      text.includes("不足2") ||
      text.includes("<2"))
  );
}

function resolveDataResponse(message: string): string | null {
  const text = message.replace(/\s+/g, "").toLowerCase();
  const allAverageGpa =
    mockStudents.reduce((sum, student) => sum + student.gpa, 0) /
    Math.max(1, mockStudents.length);

  if (text.includes("怎么来") || text.includes("来源") || text.includes("怎么来的")) {
    if (text.includes("活跃") || text.includes("学习时长")) {
      return [
        "这两个指标来自当前 50 名学生的本地行为模拟数据，不是固定写死。",
        "",
        `今日活跃人数：从 50 名学生中按活跃规则筛出 ${behaviorSummary.activeToday} 人。`,
        `平均学习时长：只统计这 ${behaviorSummary.activeToday} 名今日活跃学生，按每人的 studyHours 求平均，当前为 ${behaviorSummary.averageStudyHours}h。`,
        "",
        "学习时长的生成会参考学生 GPA、课堂/图书馆学习倾向和固定偏移量，所以同一个学生每次打开页面结果稳定，不会随机乱跳。",
      ].join("\n");
    }
    if (text.includes("地图") || text.includes("校园")) {
      return [
        "校园行为地图来自今日活跃学生分布。",
        "",
        `当前今日活跃学生共 ${behaviorSummary.activeToday} 人，地图把这 ${behaviorSummary.activeToday} 人按区域比例分配到宿舍、教学楼、图书馆、食堂、实验楼等位置。`,
        `当前分布：${formatCampusMap()}。`,
        "",
        "所以地图总人数不会超过 50，也不会再出现一千多人的情况。",
      ].join("\n");
    }
  }

  if (text.includes("地图") || text.includes("校园行为") || text.includes("区域")) {
    return [
      "校园行为地图统计",
      "",
      `当前实时人数：${behaviorSummary.activeToday} 人`,
      `区域分布：${formatCampusMap()}。`,
      "",
      "说明：该数据用于模拟 50 名样本学生的校园活动位置，不是全校定位系统真实采集。",
    ].join("\n");
  }

  if (text.includes("活跃") || text.includes("学习时长")) {
    return [
      "今日学习行为概览",
      "",
      `学生样本总数：${behaviorSummary.totalStudents} 人`,
      `今日活跃人数：${behaviorSummary.activeToday} 人`,
      `今日活跃率：${Math.round((behaviorSummary.activeToday / behaviorSummary.totalStudents) * 100)}%`,
      `活跃学生平均学习时长：${behaviorSummary.averageStudyHours}h`,
      "",
      "近几天学习时长趋势：",
      dailyStudyTrend
        .slice(-7)
        .map((item) => `- ${item.date}：${item.hours}h`)
        .join("\n"),
    ].join("\n");
  }

  if (text.includes("预警") || text.includes("关注") || isLowGpaQuery(text)) {
    const risky = getRiskStudents();
    return [
      "需要重点关注的学生",
      "",
      formatRiskStudents(),
      "",
      `共 ${risky.length} 名学生 GPA 低于 2.0。建议优先关注未活跃且学习时长为 0 的学生，再结合辅导员谈话确认真实原因。`,
    ].join("\n");
  }

  if (text.includes("班级") || text.includes("对比")) {
    const bestClass = [...getClassStats()].sort(
      (a, b) => b.averageGpa - a.averageGpa,
    )[0];
    return [
      "各班级成绩对比",
      "",
      formatClassStats(),
      "",
      `从当前 50 名学生数据看，${bestClass?.className ?? "表现较好的班级"} 的平均 GPA 相对更高。预警率高的班级应优先安排补弱辅导。`,
    ].join("\n");
  }

  if (text.includes("成绩") || text.includes("GPA")) {
    return [
      "学生成绩总体分析",
      "",
      `当前系统读取到 ${mockStudents.length} 名学生。`,
      `全体平均 GPA：${allAverageGpa.toFixed(2)}`,
      `优秀人数：${mockStudents.filter((student) => student.gpa >= 3.5).length}`,
      `预警人数：${getRiskStudents().length}`,
      "",
      formatClassStats(),
      "",
      "结论：当前样本中 GPA 分布有明显分层，GPA 低于 2.0 的学生需要优先干预，GPA 3.5 以上学生可作为学习小组骨干。",
    ].join("\n");
  }

  return null;
}

// 策略模式：无配置时用 Mock，有真实 API Key 时自动切换到真实 API
// getMockResponse 通过关键词模糊匹配返回预设回答
function getMockResponse(message: string): string {
  const dataResponse = resolveDataResponse(message);
  if (dataResponse) return dataResponse;

  if (MOCK_RESPONSES[message]) {
    return MOCK_RESPONSES[message];
  }
  for (const [key, value] of Object.entries(MOCK_RESPONSES)) {
    if (message.includes(key) || key.includes(message)) {
      return value;
    }
  }
  if (message.includes("成绩") || message.includes("GPA")) {
    return MOCK_RESPONSES["帮我分析一下软件工程专业的学生成绩"] ?? MOCK_DEFAULT;
  }
  if (message.includes("预警") || message.includes("关注")) {
    return MOCK_RESPONSES["哪些学生需要重点关注？"] ?? MOCK_DEFAULT;
  }
  if (message.includes("班级") || message.includes("对比")) {
    return MOCK_RESPONSES["各班级成绩对比分析"] ?? MOCK_DEFAULT;
  }
  if (message.includes("建议") || message.includes("提高")) {
    return MOCK_RESPONSES["给出提高班级整体成绩的建议"] ?? MOCK_DEFAULT;
  }
  return MOCK_DEFAULT;
}

// ==================== 系统提示词 ====================

const SYSTEM_PROMPT = `你是一个专业的学业数据分析助手。你的职责是帮助老师和教务人员分析学生学业数据。

你可以：
- 分析学生 GPA、成绩分布
- 解读学业预警信息
- 提供班级整体表现分析
- 给出学业改进建议

回答要求：
1. 使用中文回答
2. 数据要具体，尽量用清晰的分段和短句展示
3. 给出可操作的建议
4. 保持专业友好的语气
5. 不要使用 Markdown 标题符号，例如 #、##、###
6. 不要使用 --- 分隔线
7. 如果需要列数据，可以用普通文本列表，避免输出复杂 Markdown 表格

当前系统中有：
- 50 名学生数据
- 4 个班级（软件工程1班、软件工程2班、计算机科学1班、数据科学1班）
- 5 门课程（高等数学、数据结构、计算机网络、软件工程、数据库原理）

${buildDataContext()}`;

// ==================== AI API 调用 ====================

// 通过 Vite 代理转发请求，解决浏览器跨域（CORS）限制
// X-Target-Url 自定义头告知代理目标地址
async function callAiApi(
  baseUrl: string,
  apiKey: string,
  model: string,
  messages: ChatMessage[],
  stream = false,
): Promise<Response> {
  const targetUrl = `${baseUrl}/chat/completions`;
  const response = await fetch("/api/ai-proxy", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${apiKey}`,
      "X-Target-Url": targetUrl,
    },
    body: JSON.stringify({
      model,
      messages,
      max_tokens: 2000,
      temperature: 0.7,
      stream,
    }),
  });
  if (!response.ok) {
    const error = await response.json().catch(() => ({}));
    throw new Error(
      error.error?.message ||
        error.message ||
        `API 请求失败: ${response.status}`,
    );
  }
  return response;
}

// ==================== 公开方法 ====================

export async function chat(
  message: string,
  history?: ChatMessage[],
): Promise<ChatResponse> {
  const config = getConfig();
  if (!config || !config.apiKey) {
    await new Promise((resolve) =>
      setTimeout(resolve, 500 + Math.random() * 500),
    );
    return {
      content: getMockResponse(message),
      model: "mock",
    };
  }
  const messages: ChatMessage[] = [
    { role: "system", content: SYSTEM_PROMPT },
    ...(history ?? []),
    { role: "user", content: message },
  ];
  const response = await callAiApi(
    config.baseUrl,
    config.apiKey,
    config.model,
    messages,
    false,
  );
  const data = await response.json();
  return {
    content: data.choices[0].message.content,
    model: config.model,
    usage: data.usage,
  };
}

// SSE（Server-Sent Events）流式解析：逐块读取响应体
// data: 前缀是 SSE 协议格式，[DONE] 表示流结束
// ReadableStream + TextDecoder 实现增量解码
export async function chatStream(
  message: string,
  onChunk: StreamCallback,
  history?: ChatMessage[],
): Promise<void> {
  const config = getConfig();
  if (!config || !config.apiKey) {
    const content = getMockResponse(message);
    const chars = content.split("");
    for (let i = 0; i < chars.length; i++) {
      onChunk(chars[i] ?? "");
      await new Promise((resolve) =>
        setTimeout(resolve, 15 + Math.random() * 25),
      );
    }
    return;
  }
  const messages: ChatMessage[] = [
    { role: "system", content: SYSTEM_PROMPT },
    ...(history ?? []),
    { role: "user", content: message },
  ];
  const response = await callAiApi(
    config.baseUrl,
    config.apiKey,
    config.model,
    messages,
    true,
  );
  const reader = response.body?.getReader();
  const decoder = new TextDecoder();
  if (!reader) throw new Error("无法读取响应流");
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    const chunk = decoder.decode(value, { stream: true });
    const lines = chunk.split("\n");
    for (const line of lines) {
      if (line.startsWith("data: ")) {
        const data = line.slice(6);
        if (data === "[DONE]") return;
        try {
          const parsed = JSON.parse(data);
          const content = parsed.choices?.[0]?.delta?.content;
          if (content) {
            onChunk(content);
          }
        } catch {
          // 忽略解析错误
        }
      }
    }
  }
}

export async function testConnection(): Promise<{
  success: boolean;
  message: string;
  model?: string;
}> {
  const config = getConfig();
  if (!config || !config.apiKey) {
    return { success: false, message: "未配置 API Key" };
  }
  try {
    await callAiApi(
      config.baseUrl,
      config.apiKey,
      config.model,
      [{ role: "user", content: '你好，请回复"连接成功"' }],
      false,
    );
    return {
      success: true,
      message: `连接成功！模型：${config.model}`,
      model: config.model,
    };
  } catch (error) {
    return {
      success: false,
      message: `连接失败：${error instanceof Error ? error.message : "未知错误"}`,
    };
  }
}

export async function fetchModels(): Promise<string[]> {
  const config = getConfig();
  if (!config || !config.apiKey || !config.baseUrl) {
    return [];
  }

  try {
    // 优先尝试直接调用 API（如果浏览器支持 CORS）
    const response = await fetch(`${config.baseUrl}/models`, {
      method: "GET",
      headers: {
        Authorization: `Bearer ${config.apiKey}`,
      },
    });

    if (response.ok) {
      const data = await response.json();
      const models = data.data?.map((m: { id: string }) => m.id) || [];
      if (models.length > 0) {
        return models;
      }
    }
  } catch {
    // CORS 错误，尝试使用代理
    console.log("直接调用失败，尝试使用代理...");
  }

  try {
    // 使用代理重试
    const targetUrl = `${config.baseUrl}/models`;
    const response = await fetch("/api/ai-proxy", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${config.apiKey}`,
        "X-Target-Url": targetUrl,
        "X-HTTP-Method": "GET",
      },
      body: JSON.stringify({}),
    });

    if (response.ok) {
      const data = await response.json();
      const models = data.data?.map((m: { id: string }) => m.id) || [];
      if (models.length > 0) {
        return models;
      }
    }
  } catch (error) {
    console.error("通过代理获取模型列表失败:", error);
  }

  // 返回空数组，让用户手动输入
  return [];
}
