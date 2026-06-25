// ==================== 学生相关类型定义 ====================

// 学生标签分类：学习类 / 行为类 / 预警类
export type TagCategory = "study" | "behavior" | "warning";
// 学业事件类型：课程相关 / 获奖 / 预警 / 挂科
export type AcademicEventType = "course" | "award" | "warning" | "fail";

// 学生标签（如："成绩稳定"、"GPA预警"）
export interface StudentTag {
  label: string;        // 标签名称
  category: TagCategory; // 标签所属分类
}

// 学生完整信息（画像详情页使用）
export interface StudentFull {
  id: string;           // 唯一标识
  name: string;         // 姓名
  studentNo: string;    // 学号
  class: string;        // 班级
  major: string;        // 专业
  department: string;   // 学院
  counselor: string;    // 辅导员
  gpa: number;          // 当前 GPA
  overallScore: number; // 综合评分
  phone: string;        // 联系电话
  email: string;        // 邮箱
  address: string;      // 宿舍地址
  tags: StudentTag[];   // 行为标签列表
}

// ==================== 类型工具（Pick/Omit/Partial）====================

// 学生摘要（列表页只展示核心字段，减少数据量）
export type StudentSummary = Pick<
  StudentFull,
  "id" | "name" | "studentNo" | "class" | "gpa" | "overallScore"
>;
// 学生公开信息（脱敏后，去掉手机号/邮箱/地址）
export type StudentPublic = Omit<StudentFull, "phone" | "email" | "address">;
// 学生更新参数（所有字段可选，用于局部更新）
export type StudentUpdate = Partial<StudentFull>;

// GPA 历史记录（每个学期一条）
export interface GpaHistoryItem {
  semester: string; // 学期，如 "2024秋"
  gpa: number;      // 该学期 GPA
  rank: number;     // 班级排名
}

// 课程掌握度（用于雷达图展示）
export interface CourseMasteryItem {
  courseName: string; // 课程名称
  score: number;      // 学生得分
  classAvg: number;   // 班级平均分（对比用）
}

// 行为维度对比（学生 vs 班级 vs 年级）
export interface BehaviorComparisonItem {
  dimension: string;   // 维度名称，如 "出勤率"
  studentValue: number; // 学生值
  classAvg: number;     // 班级平均值
  gradeAvg: number;     // 年级平均值
  unit: string;         // 单位，如 "%"、"次"、"元"
}

// 学业事件（时间轴展示）
export interface AcademicEvent {
  date: string;          // 事件日期
  title: string;         // 事件描述
  type: AcademicEventType; // 事件类型
}

// ==================== 学生画像（聚合所有子数据）====================
export interface StudentPortrait {
  student: StudentFull;                  // 基本信息
  gpaHistory: GpaHistoryItem[];          // GPA 历史
  courseMastery: CourseMasteryItem[];    // 课程掌握度
  behaviorComparison: BehaviorComparisonItem[]; // 行为对比
  academicEvents: AcademicEvent[];       // 学业事件时间轴
}
