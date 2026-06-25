import type { Course } from "@/types/course";

// 课程汇总统计数据接口
export interface CourseSummary {
  total: number;       // 总课程数
  excellent: number;   // 优秀（>= 85）
  passed: number;      // 及格（>= 60）
  regularPassed: number; // 中等（60-85）
  failed: number;      // 不及格
  average: number;     // 平均分
}

// 纯函数：接收课程数组，返回统计摘要，无副作用
// reduce 聚合求和，toFixed(1) 保留一位小数
export function summarizeCourses(courses: Course[]): CourseSummary {
  const scores = courses.map((course) => course.score ?? 0); // ?? 0：score 可选，缺失时当 0
  const passed = scores.filter((score) => score >= 60).length;
  const excellent = scores.filter((score) => score >= 85).length;

  return {
    total: courses.length,
    excellent,
    passed,
    regularPassed: scores.filter((score) => score >= 60 && score < 85).length,
    failed: courses.length - passed,
    average: courses.length
      ? Number(
          (
            scores.reduce((sum, score) => sum + score, 0) / courses.length
          ).toFixed(1),
        )
      : 0,
  };
}
