import { ref } from "vue";
import { defineStore } from "pinia";
import { getStudentPortrait, portraitStudents } from "@/mocks/data/portrait";
import type {
  AcademicEvent,
  BehaviorComparisonItem,
  CourseMasteryItem,
  GpaHistoryItem,
  StudentFull,
  StudentSummary,
} from "@/types/student";

/**
 * 学生数据 Store（Pinia Setup Store 写法）
 * - 管理学生列表、当前选中学生的完整画像数据
 * - 使用 Setup Store 写法，用 ref 管理状态，更接近 Vue 组合式 API
 * - 数据来源为 Mock，接入真实后端时替换 fetchAllStudentData 内部实现即可
 */
export const useStudentStore = defineStore("student", () => {
  // ==================== 状态 ====================
  const students = ref<StudentSummary[]>(portraitStudents); // 学生摘要列表（列表页用）
  const currentStudent = ref<StudentFull | null>(null);     // 当前选中学生的完整信息
  const gpaHistory = ref<GpaHistoryItem[]>([]);             // 当前学生的 GPA 历史
  const courseMastery = ref<CourseMasteryItem[]>([]);       // 当前学生的课程掌握度
  const behaviorComparison = ref<BehaviorComparisonItem[]>([]); // 行为维度对比
  const academicEvents = ref<AcademicEvent[]>([]);           // 学业事件时间轴
  const loading = ref(false);                               // 加载状态
  const error = ref("");                                    // 错误信息

  // 切换学生时清空之前的数据，避免页面残留旧数据
  function clearCurrentData() {
    currentStudent.value = null;
    gpaHistory.value = [];
    courseMastery.value = [];
    behaviorComparison.value = [];
    academicEvents.value = [];
  }

  /**
   * 根据学生 ID 拉取完整画像数据
   * @returns true=成功，false=未找到
   */
  async function fetchAllStudentData(studentId: string) {
    loading.value = true;
    error.value = "";
    clearCurrentData();

    // 模拟网络延迟（真实场景替换为 API 调用）
    await new Promise((resolve) => setTimeout(resolve, 180));
    const portrait = getStudentPortrait(studentId);

    if (!portrait) {
      error.value = "未找到该学生的画像数据";
      loading.value = false;
      return false;
    }

    // 一次性将所有子数据赋值给响应式状态
    currentStudent.value = portrait.student;
    gpaHistory.value = portrait.gpaHistory;
    courseMastery.value = portrait.courseMastery;
    behaviorComparison.value = portrait.behaviorComparison;
    academicEvents.value = portrait.academicEvents;
    loading.value = false;
    return true;
  }

  return {
    students,
    currentStudent,
    gpaHistory,
    courseMastery,
    behaviorComparison,
    academicEvents,
    loading,
    error,
    fetchAllStudentData,
  };
});
