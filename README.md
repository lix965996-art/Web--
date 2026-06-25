# 学生行为数据可视化与学业分析系统

这是一个基于 Vue 3、TypeScript 和 Vite 构建的学生学业数据分析平台。系统面向教师、辅导员和教务管理人员，提供学生成绩管理、课程分析、学业预警、学生画像、干预报告和 AI 智能问答等功能，适合作为课程设计、实训项目或前端数据可视化项目展示。

## 项目特点

- 使用 Vue 3 Composition API 和 `<script setup>` 组织页面逻辑
- 使用 TypeScript 定义学生、课程、预警、画像等核心数据结构
- 使用 Vue Router 实现多页面路由切换
- 使用 Pinia 管理课程和学生画像相关状态
- 使用 ECharts 展示折线图、柱状图、饼图、雷达图、热力图等图表
- 使用 Element Plus 完成表格、表单、弹窗、标签、分页等后台管理界面组件
- 内置本地 mock 数据，无需后端服务即可直接运行演示
- AI 问答支持 Mock 模式和真实大模型 API 配置模式
- 支持响应式布局，桌面端侧边栏固定，移动端切换为抽屉和底部导航

## 技术栈

| 技术 | 说明 |
| --- | --- |
| Vue 3 | 前端页面和组件开发 |
| TypeScript | 类型约束和业务模型定义 |
| Vite | 开发服务器和生产构建 |
| Vue Router | 页面路由管理 |
| Pinia | 前端状态管理 |
| ECharts | 数据图表可视化 |
| Element Plus | 后台管理类 UI 组件 |
| ESLint | 代码规范检查 |
| Prettier | 代码格式化 |

## 功能模块

### 数据大屏

路径：`/dashboard`

- 展示学生总数、今日活跃人数、平均学习时长、预警人数等核心指标
- 展示学习投入趋势、食堂消费分布、院系多维对比和图书馆使用热力图
- 展示校园区域活动分布，用于模拟学生在宿舍、教学楼、图书馆、食堂等区域的活跃情况
- 支持刷新间隔配置，模拟实时数据变化

### 学生成绩

路径：`/`

- 展示 50 条学生模拟数据
- 支持按姓名、学号、班级筛选
- 统计学生总数、优秀人数、预警人数和平均 GPA
- 根据 GPA 自动判断优秀、良好、一般、预警等状态
- 使用表格和进度条展示学生成绩情况

### 课程管理

路径：`/practice`

- 使用 Pinia 管理课程数据
- 展示课程总数、及格课程数、未及格课程数和平均分
- 支持课程搜索、课程新增、课程删除和成绩更新
- 使用本地浏览器缓存保存课程修改结果

### 数据图表

路径：`/charts`

- 展示 GPA 与班级排名双轴折线图
- 展示课程成绩柱状图
- 展示课程学分环形饼图
- 图表基于 ECharts 封装组件统一渲染

### 预警面板

路径：`/warnings`

- 展示高风险、中风险、低风险预警统计
- 支持预警记录搜索、风险等级筛选和状态筛选
- 支持查看详情、标记处理、标记解决、忽略预警
- 支持导出预警历史数据
- 模拟实时预警通知推送

### 预警规则

路径：`/rules`

- 展示学业预警规则列表
- 支持新增、编辑、删除、启用和禁用规则
- 使用表单校验保证规则配置完整

### 学生画像

路径：`/portrait`、`/portrait/:id`

- 展示学生画像列表和画像详情
- 画像详情包含学生基础信息、GPA 历史趋势、课程掌握度、行为对比和学业事件时间线
- 支持导出学生画像 PDF

### 干预报告

路径：`/reports`

- 支持学业预警报告、学期总结报告、个性化发展建议三类模板
- 支持选择学生后自动带出基础信息
- 支持生成报告、预览报告、删除报告
- 支持导出 PDF、导出 Excel、批量生成报告压缩包

### AI 智能问答

路径：`/chat`

- 提供类聊天界面，支持输入自然语言问题
- 支持快捷问题、上下文历史、清空对话和生成摘要
- 未配置 API 时使用本地 Mock 模式回答
- 配置真实 API 后可调用 OpenAI 兼容格式的大模型接口
- 支持流式读取和打字机展示效果

## AI 实现说明

AI 能读取的数据不是外部 JSON 文件，也不是后端数据库，而是前端项目中的 TypeScript mock 数据。

核心数据来源：

- `src/mocks/data/students.ts`：学生姓名、学号、邮箱、班级、GPA
- `src/mocks/data/behavior.ts`：今日活跃状态、学习时长、学习趋势、校园区域分布
- `src/mocks/data/portrait.ts`：学生画像、GPA 历史、课程掌握度、行为对比、学业事件
- `src/stores/course.ts`：课程信息、学分、成绩、课程分类

核心服务文件：

- `src/services/aiService.ts`

实现流程：

1. 前端通过 `import` 引入本地 mock 数据。
2. `buildDataContext()` 将学生总数、活跃人数、平均 GPA、预警人数、班级统计、学生明细等数据整理成文本上下文。
3. 未配置 API Key 时，系统根据关键词走本地规则回答，例如 GPA、预警、班级对比、学习趋势等问题。
4. 配置 API Key 后，系统把数据上下文放入 `SYSTEM_PROMPT`，再把用户问题一起发送给真实 AI 模型。
5. 请求通过 Vite 中的 `/api/ai-proxy` 代理转发，避免浏览器跨域问题。

## 流式输出说明

项目中的 AI 回复包含两层效果：

- 底层使用 `ReadableStream` 和 `TextDecoder` 读取 AI 返回的 SSE 流式响应
- 页面层使用打字机效果逐字追加到聊天气泡中

真实 API 调用时，请求体中会设置：

```ts
stream: true
```

前端再通过：

```ts
const reader = response.body?.getReader();
```

逐块读取模型返回内容。

## 项目结构

```text
student-dashboard/
├─ public/
├─ src/
│  ├─ components/           # 公共组件和图表组件
│  ├─ composables/          # 组合式函数
│  ├─ config/               # 个人信息配置
│  ├─ layouts/              # 全局布局
│  ├─ mocks/data/           # 本地模拟数据
│  ├─ pages/                # 页面模块
│  ├─ router/               # 路由配置
│  ├─ services/             # AI 服务封装
│  ├─ stores/               # Pinia 状态管理
│  ├─ styles/               # 样式文件
│  ├─ types/                # TypeScript 类型定义
│  └─ utils/                # 工具函数
├─ index.html
├─ package.json
├─ package-lock.json
├─ tsconfig.json
├─ vite.config.ts
└─ README.md
```

## 运行环境

建议环境：

- Node.js 20 或更高版本
- npm 10 或更高版本

## 安装和运行

```bash
npm install
npm run dev
```

启动后访问：

```text
http://localhost:5173/
```

## 常用命令

```bash
npm run dev           # 启动开发服务器
npm run build         # 生产构建
npm run preview       # 本地预览生产构建结果
npm run type-check    # TypeScript 类型检查
npm run lint:check    # ESLint 检查
npm run lint          # ESLint 自动修复
npm run format        # Prettier 格式化
npm run format:check  # Prettier 格式检查
```

## AI 配置方式

系统默认可以直接使用 Mock 模式演示 AI 问答。如果要调用真实大模型：

1. 打开系统中的 `AI 配置` 页面。
2. 选择 DeepSeek、通义千问、OpenAI 或自定义 OpenAI 兼容接口。
3. 填写 API Key、API URL 和模型名称。
4. 点击测试连接，连接成功后即可在 AI 问答页面使用真实模型。

API Key 只保存在浏览器本地 `localStorage` 中，不会提交到代码仓库。

## 默认端口

开发服务器使用 Vite 默认端口：

```text
5173
```

访问地址：

```text
http://localhost:5173/
```

## 数据说明

本项目使用的是本地模拟数据，主要用于功能演示和课程实训。数据不代表真实学校业务系统数据，也不会上传到服务器。

## 许可证

MIT
