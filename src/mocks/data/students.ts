export interface Student {
  name: string;
  studentNo: string;
  email: string;
  class: string;
  gpa: number;
}

const names = [
  "张三",
  "李四",
  "王五",
  "赵六",
  "钱七",
  "孙八",
  "周杰",
  "吴越",
  "郑凯",
  "冯雪",
  "陈晨",
  "褚阳",
  "卫宁",
  "蒋欣",
  "沈清",
  "韩梅",
  "杨帆",
  "朱琳",
  "秦朗",
  "尤佳",
  "许诺",
  "何安",
  "吕辰",
  "施悦",
  "孔明",
  "曹宇",
  "严希",
  "华星",
  "金铭",
  "魏然",
  "陶然",
  "姜楠",
  "戚薇",
  "谢雨",
  "邹航",
  "喻文",
  "柏林",
  "水清",
  "窦云",
  "章程",
  "苏睿",
  "潘月",
  "葛青",
  "范晓",
  "彭程",
  "鲁艺",
  "韦嘉",
  "马骏",
  "苗苗",
  "唐博",
];

const classes = ["软件工程1班", "软件工程2班", "计算机科学1班", "数据科学1班"];
const gpaValues = [3.8, 2.1, 3.5, 1.8, 3.2, 2.9, 3.9, 2.4, 3.1, 1.6];

// 数据工厂模式：用 names.map() 批量生成学生数据
// index % classes.length 循环分配班级，padStart 补零生成学号
export const mockStudents: Student[] = names.map((name, index) => ({
  name,
  studentNo: `202301${String(index + 1).padStart(3, "0")}`,
  email: `202301${String(index + 1).padStart(3, "0")}@example.edu.cn`,
  class: classes[index % classes.length] ?? "软件工程1班",
  gpa: gpaValues[index % gpaValues.length] ?? 3,
}));
