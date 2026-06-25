import {
  createRouter,
  createWebHistory,
  type RouteRecordRaw,
} from "vue-router";

// ==================== 路由配置 ====================
// 所有页面组件使用懒加载（动态 import），减少首屏加载体积
const routes: RouteRecordRaw[] = [
  { path: "/",          name: "Home",           component: () => import("@/pages/home/index.vue"),         meta: { title: "学生成绩" } },
  { path: "/practice",  name: "Practice",       component: () => import("@/pages/practice/index.vue"),     meta: { title: "课程管理" } },
  { path: "/dashboard", name: "Dashboard",      component: () => import("@/pages/dashboard/index.vue"),    meta: { title: "数据大屏" } },
  { path: "/charts",    name: "Charts",         component: () => import("@/pages/charts/index.vue"),       meta: { title: "数据图表" } },
  { path: "/warnings",  name: "Warnings",       component: () => import("@/pages/warnings/index.vue"),     meta: { title: "预警面板" } },
  { path: "/rules",     name: "WarningRules",   component: () => import("@/pages/rules/index.vue"),        meta: { title: "预警规则" } },
  { path: "/reports",   name: "Reports",        component: () => import("@/pages/reports/index.vue"),      meta: { title: "干预报告" } },
  { path: "/portrait",  name: "PortraitList",   component: () => import("@/pages/portrait/index.vue"),     meta: { title: "学生画像" } },
  // 画像详情页，通过动态路由 :id 传入学生 ID
  { path: "/portrait/:id", name: "PortraitDetail", component: () => import("@/pages/portrait/detail.vue"), meta: { title: "画像详情" } },
  { path: "/chat",      name: "Chat",           component: () => import("@/pages/chat/index.vue"),         meta: { title: "AI 问答" } },
  { path: "/settings",  name: "Settings",       component: () => import("@/pages/settings/index.vue"),     meta: { title: "AI 配置" } },
  // 404 兜底：未匹配的路径重定向到首页
  { path: "/:pathMatch(.*)*", redirect: "/" },
];

// ==================== 路由实例 ====================
const router = createRouter({
  history: createWebHistory(), // 使用 HTML5 History 模式（URL 无 # 号）
  routes,
  scrollBehavior: () => ({ top: 0 }), // 切换路由时自动滚动到顶部
});

// ==================== 路由加载进度条 ====================
// 通过动态创建 DOM 元素实现顶部蓝色进度条（轻量，无需第三方库）
const progressBar = document.createElement("div");
progressBar.id = "nprogress-bar";
Object.assign(progressBar.style, {
  position: "fixed",
  top: "0",
  left: "0",
  height: "3px",
  background: "linear-gradient(90deg, #5269ed, #7c8cff)",
  borderRadius: "0 2px 2px 0",
  transition: "width 0.3s ease, opacity 0.3s ease",
  zIndex: "9999",
  opacity: "0",
  width: "0",
});
document.body.appendChild(progressBar);

let progressTimer: ReturnType<typeof setTimeout> | undefined;

function setProgress(percent: number) {
  progressBar.style.width = `${percent}%`;
  progressBar.style.opacity = percent > 0 ? "1" : "0";
}

router.beforeEach(() => {
  setProgress(30);
  progressTimer = setTimeout(() => setProgress(60), 100);
});

router.afterEach(() => {
  if (progressTimer) clearTimeout(progressTimer);
  setProgress(100);
  setTimeout(() => setProgress(0), 300);
  document.title = `${String(router.currentRoute.value.meta.title ?? "首页")} - 学生数据分析平台`;
});

// ==================== 路由预加载优化 ====================
// 鼠标悬停侧边栏菜单项时，提前加载目标页面组件
// 用户点击时已经是加载好的，体感无延迟
export function preloadRoute(path: string) {
  const target = routes.find((r) => r.path === path);
  if (target && typeof target.component === "function") {
    (target.component as () => Promise<unknown>)();
  }
}

export default router;
