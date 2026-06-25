export type CourseCategory = "必修" | "选修" | "实践"; // 联合类型：限定课程分类只能是这三个值

export interface Course {
  id: string;
  name: string;
  teacher: string;
  credit: number;
  score?: number;
  semester: string;
  category: CourseCategory;
}

export interface Enrollment {
  id: string;
  studentId: string;
  courseId: string;
  score?: number;
  attendance: number;
  semester: string;
}

export interface CourseStats {
  courseId: string;
  courseName: string;
  avgScore: number;
  maxScore: number;
  minScore: number;
  passRate: number;
  studentCount: number;
}

export interface ScoreDistribution {
  range: string;
  count: number;
  color: string;
}

// 泛型分页接口：T 为数据项类型，支持任意数据结构的分页返回
export interface PaginatedResponse<T> {
  data: T[];        // 数据列表
  total: number;    // 总条数
  page: number;     // 当前页码
  pageSize: number; // 每页条数
}

// 泛型接口响应：统一的 API 返回格式，T 为业务数据类型
export interface ApiResponse<T> {
  code: number;     // 状态码，0 表示成功
  message: string;  // 提示信息
  data: T;          // 业务数据
}
