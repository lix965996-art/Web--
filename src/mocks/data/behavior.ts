import { mockStudents } from "./students";

export interface StudentBehavior {
  studentNo: string;
  name: string;
  activeToday: boolean;
  studyHours: number;
}

const activeStudents = mockStudents.filter(
  (student, index) =>
    (index % 3 !== 0 && index % 5 !== 0) || student.gpa >= 3.5,
);

export const studentBehaviors: StudentBehavior[] = mockStudents.map(
  (student, index) => {
    const activeToday = activeStudents.some(
      (activeStudent) => activeStudent.studentNo === student.studentNo,
    );
    const libraryBonus = index % 4 === 1 || student.gpa >= 3.5 ? 0.55 : 0;
    const classBonus = index % 2 === 0 ? 0.35 : 0;
    const stableOffset = (((index * 17) % 9) - 4) * 0.12;
    const studyHours = activeToday
      ? +Math.max(
          1.2,
          2.35 + student.gpa * 0.85 + libraryBonus + classBonus + stableOffset,
        ).toFixed(1)
      : 0;

    return {
      studentNo: student.studentNo,
      name: student.name,
      activeToday,
      studyHours,
    };
  },
);

const activeBehaviorRecords = studentBehaviors.filter(
  (record) => record.activeToday,
);

const averageStudyHours =
  activeBehaviorRecords.reduce((sum, record) => sum + record.studyHours, 0) /
  Math.max(1, activeBehaviorRecords.length);

export const behaviorSummary = {
  totalStudents: mockStudents.length,
  activeToday: activeBehaviorRecords.length,
  averageStudyHours: +averageStudyHours.toFixed(1),
};

const trendFactors = [
  0.92, 0.98, 0.9, 1.01, 1.06, 1.1, 0.94, 0.99, 1.04, 1.07, 1.0, 0.97, 0.91,
  1.03, 1.09, 0.95, 1.0, 1.12, 1.05, 0.99, 1.08, 0.96,
];

export const dailyStudyTrend = trendFactors.map((factor, index) => ({
  date: `06-${String(index + 1).padStart(2, "0")}`,
  hours: +(
    behaviorSummary.averageStudyHours * factor +
    (((index * 7) % 5) - 2) * 0.04
  ).toFixed(1),
}));

const campusRatios: Record<string, number> = {
  dorm: 0.22,
  "teach-a": 0.18,
  "teach-b": 0.14,
  library: 0.2,
  "canteen-1": 0.06,
  "canteen-2": 0.04,
  lab: 0.08,
  playground: 0.03,
  admin: 0.01,
  gym: 0.04,
};

function distributeCampusCounts(total: number) {
  const entries = Object.entries(campusRatios);
  const counts = Object.fromEntries(
    entries.map(([id, ratio]) => [id, Math.floor(total * ratio)]),
  ) as Record<string, number>;
  let assigned = Object.values(counts).reduce((sum, count) => sum + count, 0);

  entries
    .map(([id, ratio]) => ({
      id,
      fraction: total * ratio - Math.floor(total * ratio),
    }))
    .sort((a, b) => b.fraction - a.fraction)
    .forEach(({ id }) => {
      if (assigned >= total) return;
      counts[id] = (counts[id] ?? 0) + 1;
      assigned += 1;
    });

  return counts;
}

export const campusAreaBaseCounts = distributeCampusCounts(
  behaviorSummary.activeToday,
);
