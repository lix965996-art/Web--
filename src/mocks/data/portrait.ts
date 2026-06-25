import type { StudentPortrait } from "@/types/student";
import { mockStudents } from "@/mocks/data/students";

const portraits: StudentPortrait[] = [
  {
    student: {
      id: "202301001",
      name: "张三",
      studentNo: "202301001",
      class: "软件工程1班",
      major: "软件工程",
      department: "计算机学院",
      counselor: "陈老师",
      gpa: 3.8,
      overallScore: 91,
      phone: "13800000001",
      email: "202301001@example.edu.cn",
      address: "学生公寓1栋",
      tags: [
        { label: "成绩稳定", category: "study" },
        { label: "课堂活跃", category: "behavior" },
        { label: "项目实践突出", category: "study" },
      ],
    },
    gpaHistory: [
      { semester: "2023秋", gpa: 3.2, rank: 15 },
      { semester: "2024春", gpa: 3.5, rank: 12 },
      { semester: "2024秋", gpa: 3.1, rank: 18 },
      { semester: "2025春", gpa: 3.6, rank: 10 },
      { semester: "2025秋", gpa: 3.8, rank: 8 },
    ],
    courseMastery: [
      { courseName: "高等数学", score: 88, classAvg: 76 },
      { courseName: "数据结构", score: 92, classAvg: 78 },
      { courseName: "计算机网络", score: 82, classAvg: 75 },
      { courseName: "软件工程", score: 95, classAvg: 81 },
      { courseName: "数据库", score: 90, classAvg: 79 },
    ],
    behaviorComparison: [
      {
        dimension: "出勤率",
        studentValue: 98,
        classAvg: 92,
        gradeAvg: 90,
        unit: "%",
      },
      {
        dimension: "作业提交率",
        studentValue: 100,
        classAvg: 94,
        gradeAvg: 91,
        unit: "%",
      },
      {
        dimension: "图书馆月均到访",
        studentValue: 12,
        classAvg: 7,
        gradeAvg: 6,
        unit: "次",
      },
      {
        dimension: "月均校园消费",
        studentValue: 860,
        classAvg: 920,
        gradeAvg: 900,
        unit: "元",
      },
    ],
    academicEvents: [
      {
        date: "2025-12-20",
        title: "获得校级程序设计竞赛二等奖",
        type: "award",
      },
      { date: "2025-11-08", title: "软件工程课程项目获评优秀", type: "course" },
      { date: "2025-09-15", title: "学期综合测评进入班级前十", type: "award" },
    ],
  },
  {
    student: {
      id: "202301004",
      name: "赵六",
      studentNo: "202301004",
      class: "数据科学1班",
      major: "数据科学与大数据技术",
      department: "计算机学院",
      counselor: "李老师",
      gpa: 1.8,
      overallScore: 62,
      phone: "13800000004",
      email: "202301004@example.edu.cn",
      address: "学生公寓2栋",
      tags: [
        { label: "GPA预警", category: "warning" },
        { label: "出勤率偏低", category: "warning" },
        { label: "实践能力较好", category: "study" },
      ],
    },
    gpaHistory: [
      { semester: "2023秋", gpa: 2.6, rank: 30 },
      { semester: "2024春", gpa: 2.4, rank: 33 },
      { semester: "2024秋", gpa: 2.2, rank: 36 },
      { semester: "2025春", gpa: 1.9, rank: 40 },
      { semester: "2025秋", gpa: 1.8, rank: 42 },
    ],
    courseMastery: [
      { courseName: "高等数学", score: 58, classAvg: 76 },
      { courseName: "数据结构", score: 65, classAvg: 78 },
      { courseName: "计算机网络", score: 55, classAvg: 75 },
      { courseName: "软件工程", score: 72, classAvg: 81 },
      { courseName: "数据库", score: 61, classAvg: 79 },
    ],
    behaviorComparison: [
      {
        dimension: "出勤率",
        studentValue: 72,
        classAvg: 92,
        gradeAvg: 90,
        unit: "%",
      },
      {
        dimension: "作业提交率",
        studentValue: 78,
        classAvg: 94,
        gradeAvg: 91,
        unit: "%",
      },
      {
        dimension: "图书馆月均到访",
        studentValue: 2,
        classAvg: 7,
        gradeAvg: 6,
        unit: "次",
      },
      {
        dimension: "月均校园消费",
        studentValue: 1050,
        classAvg: 920,
        gradeAvg: 900,
        unit: "元",
      },
    ],
    academicEvents: [
      { date: "2025-12-26", title: "计算机网络期末考试不及格", type: "fail" },
      { date: "2025-11-10", title: "连续缺课触发出勤预警", type: "warning" },
      { date: "2025-09-20", title: "辅导员完成首次学业谈话", type: "course" },
    ],
  },
  {
    student: {
      id: "202301007",
      name: "周杰",
      studentNo: "202301007",
      class: "计算机科学1班",
      major: "计算机科学与技术",
      department: "计算机学院",
      counselor: "王老师",
      gpa: 3.9,
      overallScore: 94,
      phone: "13800000007",
      email: "202301007@example.edu.cn",
      address: "学生公寓3栋",
      tags: [
        { label: "专业排名前5%", category: "study" },
        { label: "竞赛积极", category: "behavior" },
        { label: "科研兴趣", category: "study" },
      ],
    },
    gpaHistory: [
      { semester: "2023秋", gpa: 3.5, rank: 10 },
      { semester: "2024春", gpa: 3.7, rank: 7 },
      { semester: "2024秋", gpa: 3.8, rank: 5 },
      { semester: "2025春", gpa: 3.9, rank: 3 },
      { semester: "2025秋", gpa: 3.9, rank: 2 },
    ],
    courseMastery: [
      { courseName: "高等数学", score: 95, classAvg: 76 },
      { courseName: "数据结构", score: 96, classAvg: 78 },
      { courseName: "计算机网络", score: 91, classAvg: 75 },
      { courseName: "软件工程", score: 94, classAvg: 81 },
      { courseName: "数据库", score: 93, classAvg: 79 },
    ],
    behaviorComparison: [
      {
        dimension: "出勤率",
        studentValue: 100,
        classAvg: 92,
        gradeAvg: 90,
        unit: "%",
      },
      {
        dimension: "作业提交率",
        studentValue: 100,
        classAvg: 94,
        gradeAvg: 91,
        unit: "%",
      },
      {
        dimension: "图书馆月均到访",
        studentValue: 15,
        classAvg: 7,
        gradeAvg: 6,
        unit: "次",
      },
      {
        dimension: "月均校园消费",
        studentValue: 780,
        classAvg: 920,
        gradeAvg: 900,
        unit: "元",
      },
    ],
    academicEvents: [
      { date: "2025-12-18", title: "获得国家励志奖学金", type: "award" },
      { date: "2025-10-24", title: "加入学院科研训练项目", type: "course" },
      { date: "2025-09-08", title: "担任算法竞赛小组负责人", type: "award" },
    ],
  },
];

function getMajor(className: string) {
  if (className.includes("软件工程")) return "软件工程";
  if (className.includes("计算机科学")) return "计算机科学与技术";
  if (className.includes("数据科学")) return "数据科学与大数据技术";
  return "计算机类";
}

function getCounselor(className: string) {
  if (className.includes("软件工程1班")) return "陈老师";
  if (className.includes("软件工程2班")) return "刘老师";
  if (className.includes("计算机科学")) return "王老师";
  return "李老师";
}

function clamp(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function buildTags(gpa: number) {
  if (gpa < 2) {
    return [
      { label: "GPA预警", category: "warning" as const },
      { label: "需重点帮扶", category: "warning" as const },
      { label: "学习投入不足", category: "behavior" as const },
    ];
  }
  if (gpa >= 3.5) {
    return [
      { label: "成绩优秀", category: "study" as const },
      { label: "课堂活跃", category: "behavior" as const },
      { label: "可担任学习组长", category: "study" as const },
    ];
  }
  return [
    { label: "成绩稳定", category: "study" as const },
    { label: "常规关注", category: "behavior" as const },
    { label: "提升空间", category: "study" as const },
  ];
}

function buildGeneratedPortrait(student: (typeof mockStudents)[number], index: number): StudentPortrait {
  const gpa = student.gpa;
  const scoreBase = Math.round(clamp(gpa * 22 + 10 + (index % 5), 45, 96));
  const rankBase = Math.round(clamp(48 - gpa * 10 + (index % 6), 1, 50));
  const isRisk = gpa < 2;
  const isExcellent = gpa >= 3.5;

  return {
    student: {
      id: student.studentNo,
      name: student.name,
      studentNo: student.studentNo,
      class: student.class,
      major: getMajor(student.class),
      department: "计算机学院",
      counselor: getCounselor(student.class),
      gpa,
      overallScore: scoreBase,
      phone: `138${String(index + 1).padStart(8, "0")}`,
      email: student.email,
      address: `学生公寓${(index % 6) + 1}栋`,
      tags: buildTags(gpa),
    },
    gpaHistory: [
      { semester: "2023秋", gpa: +clamp(gpa - 0.4 + (index % 3) * 0.08, 1, 4).toFixed(1), rank: rankBase + 6 },
      { semester: "2024春", gpa: +clamp(gpa - 0.3 + (index % 4) * 0.06, 1, 4).toFixed(1), rank: rankBase + 4 },
      { semester: "2024秋", gpa: +clamp(gpa - 0.2 + (index % 2) * 0.08, 1, 4).toFixed(1), rank: rankBase + 3 },
      { semester: "2025春", gpa: +clamp(gpa - 0.1 + (index % 5) * 0.04, 1, 4).toFixed(1), rank: rankBase + 1 },
      { semester: "2025秋", gpa, rank: rankBase },
    ],
    courseMastery: [
      { courseName: "高等数学", score: clamp(scoreBase + ((index % 7) - 3), 45, 98), classAvg: 76 },
      { courseName: "数据结构", score: clamp(scoreBase + ((index % 5) - 2), 45, 98), classAvg: 78 },
      { courseName: "计算机网络", score: clamp(scoreBase - 4 + (index % 6), 42, 96), classAvg: 75 },
      { courseName: "软件工程", score: clamp(scoreBase + 3 - (index % 4), 45, 99), classAvg: 81 },
      { courseName: "数据库", score: clamp(scoreBase - 2 + (index % 3), 45, 97), classAvg: 79 },
    ],
    behaviorComparison: [
      {
        dimension: "出勤率",
        studentValue: isRisk ? 72 + (index % 8) : isExcellent ? 96 + (index % 4) : 86 + (index % 8),
        classAvg: 92,
        gradeAvg: 90,
        unit: "%",
      },
      {
        dimension: "作业提交率",
        studentValue: isRisk ? 68 + (index % 10) : isExcellent ? 96 + (index % 4) : 84 + (index % 10),
        classAvg: 94,
        gradeAvg: 91,
        unit: "%",
      },
      {
        dimension: "图书馆月均到访",
        studentValue: isRisk ? 2 + (index % 3) : isExcellent ? 10 + (index % 6) : 5 + (index % 5),
        classAvg: 7,
        gradeAvg: 6,
        unit: "次",
      },
      {
        dimension: "月均校园消费",
        studentValue: 760 + (index % 8) * 45,
        classAvg: 920,
        gradeAvg: 900,
        unit: "元",
      },
    ],
    academicEvents: isRisk
      ? [
          { date: "2025-12-12", title: "触发 GPA 学业预警", type: "warning" },
          { date: "2025-11-18", title: "辅导员完成学业谈话", type: "course" },
          { date: "2025-09-20", title: "制定补弱学习计划", type: "course" },
        ]
      : isExcellent
        ? [
            { date: "2025-12-16", title: "获得班级学习标兵称号", type: "award" },
            { date: "2025-11-05", title: "课程项目获评优秀", type: "course" },
            { date: "2025-09-12", title: "加入学习互助小组", type: "award" },
          ]
        : [
            { date: "2025-12-10", title: "完成阶段学习评估", type: "course" },
            { date: "2025-10-28", title: "参加课程实践训练", type: "course" },
            { date: "2025-09-10", title: "学期初画像数据更新", type: "course" },
          ],
  };
}

const generatedPortraits = mockStudents
  .filter(
    (student) =>
      !portraits.some((portrait) => portrait.student.id === student.studentNo),
  )
  .map(buildGeneratedPortrait);

const allPortraits = [...portraits, ...generatedPortraits];

// find 查询函数：根据学生 ID 查找对应画像数据
export function getStudentPortrait(
  studentId: string,
): StudentPortrait | undefined {
  return allPortraits.find((portrait) => portrait.student.id === studentId);
}

// map 映射：从完整画像中提取学生基本信息列表
export const portraitStudents = allPortraits.map((portrait) => portrait.student);
