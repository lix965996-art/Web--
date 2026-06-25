import { computed, ref, watch } from "vue";
import { defineStore } from "pinia";
import type { Course } from "@/types/course";
import { summarizeCourses } from "@/utils/courseAnalytics";

const COURSE_STORAGE_KEY = "student_dashboard_courses";

const defaultCourses: Course[] = [
  {
    id: "1",
    name: "高等数学",
    teacher: "李教授",
    credit: 4,
    score: 85,
    semester: "2025-2026-2",
    category: "必修",
  },
  {
    id: "2",
    name: "数据结构",
    teacher: "王教授",
    credit: 3,
    score: 72,
    semester: "2025-2026-2",
    category: "必修",
  },
  {
    id: "3",
    name: "计算机网络",
    teacher: "张教授",
    credit: 3,
    score: 58,
    semester: "2025-2026-2",
    category: "必修",
  },
  {
    id: "4",
    name: "软件工程",
    teacher: "赵教授",
    credit: 2,
    score: 91,
    semester: "2025-2026-2",
    category: "实践",
  },
  {
    id: "5",
    name: "数据库原理",
    teacher: "陈教授",
    credit: 3,
    score: 66,
    semester: "2025-2026-2",
    category: "必修",
  },
];

function loadCourses(): Course[] {
  const saved = localStorage.getItem(COURSE_STORAGE_KEY);
  if (!saved) return [...defaultCourses];
  try {
    const parsed = JSON.parse(saved) as Course[];
    return Array.isArray(parsed) && parsed.length ? parsed : [...defaultCourses];
  } catch {
    return [...defaultCourses];
  }
}

// Pinia Setup Store 写法：用组合式 API 风格管理状态，比 Options Store 更灵活
export const useCourseStore = defineStore("course", () => {
  const courses = ref<Course[]>(loadCourses());
  const filterKeyword = ref("");

  watch(
    courses,
    (value) => {
      localStorage.setItem(COURSE_STORAGE_KEY, JSON.stringify(value));
    },
    { deep: true },
  );

  const filteredCourses = computed(() => { // computed 自动追踪依赖，keyword 变化时自动重新计算
    const keyword = filterKeyword.value.trim();
    if (!keyword) return courses.value;
    return courses.value.filter(
      (course) =>
        course.name.includes(keyword) || course.teacher.includes(keyword),
    );
  });
  const summary = computed(() => summarizeCourses(courses.value)); // 调用工具函数聚合统计
  // ?? 0 表示 score 为 undefined/null 时当作 0 处理（可选链+空值合并）
  const passedCourses = computed(() =>
    courses.value.filter((course) => (course.score ?? 0) >= 60),
  );
  const failedCourses = computed(() =>
    courses.value.filter((course) => (course.score ?? 0) < 60),
  );
  const excellentCourses = computed(() =>
    courses.value.filter((course) => (course.score ?? 0) >= 85),
  );
  const regularPassedCourses = computed(() =>
    courses.value.filter(
      (course) => (course.score ?? 0) >= 60 && (course.score ?? 0) < 85,
    ),
  );
  const avgScore = computed(() => summary.value.average);

  function setFilter(keyword: string) {
    filterKeyword.value = keyword;
  }

  function addCourse(course: Course) {
    courses.value.push(course);
  }

  function deleteCourse(courseId: string) {
    courses.value = courses.value.filter((course) => course.id !== courseId);
  }

  function updateScore(courseId: string, score: number) {
    const course = courses.value.find((item) => item.id === courseId);
    if (course) course.score = score;
  }

  return {
    courses,
    filterKeyword,
    filteredCourses,
    passedCourses,
    failedCourses,
    excellentCourses,
    regularPassedCourses,
    avgScore,
    setFilter,
    addCourse,
    deleteCourse,
    updateScore,
  };
});
