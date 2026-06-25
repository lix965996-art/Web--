<script setup lang="ts">
import { computed, ref } from "vue";
import { useRoute, useRouter } from "vue-router";
import { preloadRoute } from "@/router";
import { profile } from "@/config/profile";
import Icon from "@/components/Icon.vue";

const route = useRoute();
const router = useRouter();
const mobileMenuOpen = ref(false);

interface MenuItem {
  path: string;
  label: string;
  code: string;
  icon:
    | "dashboard"
    | "clipboard"
    | "book"
    | "warning"
    | "user"
    | "document"
    | "chat"
    | "gear";
}

const menuItems: MenuItem[] = [
  { path: "/dashboard", label: "数据大屏", code: "01", icon: "dashboard" },
  { path: "/", label: "学生成绩", code: "02", icon: "clipboard" },
  { path: "/practice", label: "课程管理", code: "03", icon: "book" },
  { path: "/charts", label: "学业图表", code: "04", icon: "dashboard" },
  { path: "/warnings", label: "预警面板", code: "05", icon: "warning" },
  { path: "/portrait", label: "学生画像", code: "06", icon: "user" },
  { path: "/reports", label: "干预报告", code: "07", icon: "document" },
  { path: "/chat", label: "AI 问答", code: "08", icon: "chat" },
  { path: "/settings", label: "AI 配置", code: "09", icon: "gear" },
];

const mobileBottomItems: MenuItem[] = [
  { path: "/", label: "成绩", code: "01", icon: "clipboard" },
  { path: "/practice", label: "课程", code: "02", icon: "book" },
  { path: "/charts", label: "图表", code: "03", icon: "dashboard" },
  { path: "/warnings", label: "预警", code: "04", icon: "warning" },
  { path: "/chat", label: "AI", code: "05", icon: "chat" },
];

function navigate(path: string) {
  void router.push(path);
  mobileMenuOpen.value = false;
}

function isActivePath(path: string) {
  if (path === "/") return route.path === "/";
  return route.path === path || route.path.startsWith(`${path}/`);
}

const initials = computed(() => profile.name.slice(-1));
const semester = computed(() => profile.semester);
</script>

<template>
  <div class="layout">
    <Transition name="fade">
      <div
        v-if="mobileMenuOpen"
        class="overlay"
        aria-label="关闭菜单"
        @click="mobileMenuOpen = false"
      ></div>
    </Transition>

    <aside class="sidebar" :class="{ open: mobileMenuOpen }">
      <div class="brand">
        <span class="brand-mark" aria-hidden="true">
          <svg
            viewBox="0 0 24 24"
            width="20"
            height="20"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M2 9l10-4 10 4-10 4z" />
            <path d="M6 11v5c0 1.5 2.7 3 6 3s6-1.5 6-3v-5" />
            <path d="M22 9v5" />
          </svg>
        </span>
        <div class="brand-text">
          <strong>学业数据工作台</strong>
          <small>ACADEMIC CONSOLE · v1</small>
        </div>
      </div>

      <div class="section-label">工作台 · WORKBENCH</div>

      <nav aria-label="主导航">
        <button
          v-for="item in menuItems"
          :key="item.path"
          type="button"
          class="nav-item"
          :class="{ active: isActivePath(item.path) }"
          @mouseenter="preloadRoute(item.path)"
          @click="navigate(item.path)"
        >
          <span class="nav-code mono">{{ item.code }}</span>
          <span class="nav-icon"><Icon :name="item.icon" :size="16" /></span>
          <span class="nav-label">{{ item.label }}</span>
          <span class="nav-mark" aria-hidden="true"></span>
        </button>
      </nav>

      <div class="sidebar-footer">
        <div class="status-line">
          <span class="status-dot"></span>
          <span class="status-text">系统运行正常</span>
        </div>
        <small>本地演示环境 · 不上传数据</small>
      </div>
    </aside>

    <div class="main">
      <header>
        <div class="title-group">
          <button
            type="button"
            class="menu-button"
            aria-label="打开菜单"
            @click="mobileMenuOpen = true"
          >
            <span></span><span></span><span></span>
          </button>
          <div class="title-text">
            <span class="breadcrumb mono"
              >学业中心 / {{ route.meta.title }}</span
            >
            <h1>{{ route.meta.title }}</h1>
          </div>
        </div>
        <div class="header-meta">
          <div class="meta-cell">
            <span class="meta-key mono">TERM</span>
            <span class="meta-val">{{ semester }}</span>
          </div>
          <span class="meta-divider"></span>
          <div class="profile">
            <span class="avatar">{{ initials }}</span>
            <div class="profile-info">
              <strong>{{ profile.name }}</strong>
              <small class="mono"
                >{{ profile.studentNo }} · {{ profile.major }}</small
              >
            </div>
          </div>
        </div>
      </header>
      <main>
        <router-view />
      </main>

      <nav class="mobile-bottom-nav" aria-label="移动端底部导航">
        <button
          v-for="item in mobileBottomItems"
          :key="item.path"
          type="button"
          class="bottom-nav-item"
          :class="{ active: isActivePath(item.path) }"
          @click="navigate(item.path)"
        >
          <Icon :name="item.icon" :size="17" />
          <span>{{ item.label }}</span>
        </button>
      </nav>
    </div>
  </div>
</template>

<style scoped>
/* ============================================
   侧边栏 · 深色 / 学术黑
   ============================================ */
/* .layout: 整体布局容器，使用 Flexbox 实现左右结构 */
.layout {
  display: flex;              /* 开启 Flex 弹性布局，子元素水平排列 */
  min-height: 100vh;          /* 最小高度为视口高度，保证撑满整个屏幕 */
  background: var(--paper);   /* 使用 CSS 自定义变量设置页面背景色 */
}

/* .sidebar: 左侧导航栏，固定定位在视口左侧 */
.sidebar {
  position: fixed;            /* 固定定位，滚动页面时侧边栏不动 */
  z-index: 20;                /* 层级设为 20，确保侧边栏显示在其他内容之上 */
  display: flex;              /* Flex 布局，子元素（品牌区、导航列表、底部）纵向排列 */
  width: 248px;               /* 侧边栏宽度 248px */
  height: 100vh;              /* 高度撑满整个视口 */
  padding: 22px 14px 18px;    /* 内边距：上22px 左右14px 下18px */
  flex-direction: column;     /* 主轴方向设为纵向，子元素从上到下排列 */
  background: #0e1116;        /* 深色背景，接近纯黑 */
  color: #d6dae2;             /* 默认文字颜色为浅灰色 */
  border-right: 1px solid #000; /* 右侧 1px 实线黑色边框，分隔侧边栏与主内容 */
  transition: transform 0.3s ease; /* 平滑过渡动画，移动端菜单滑入滑出时使用 */
}

/* .brand: 品牌区域，包含图标和文字，水平排列并垂直居中 */
.brand {
  display: flex;              /* Flex 布局 */
  align-items: center;        /* 侧轴（垂直方向）居中对齐 */
  gap: 11px;                  /* 子元素之间间距 11px */
  padding: 0 8px 28px;        /* 内边距：左右8px，底部28px（与下方导航分隔） */
  border-bottom: 1px solid #1b1f29; /* 底部 1px 深色分隔线 */
}

/* .brand-mark: 品牌图标容器 */
.brand-mark {
  display: grid;              /* 使用 Grid 布局，配合 place-items 实现居中 */
  width: 32px;                /* 图标容器宽 32px */
  height: 32px;               /* 图标容器高 32px */
  place-items: center;        /* Grid 居中：水平+垂直方向都居中 */
  background: var(--accent);  /* 使用主题强调色作为背景 */
  color: #fff;                /* 图标颜色为白色 */
  flex-shrink: 0;             /* 禁止该元素在 Flex 布局中被压缩 */
}

/* .brand-text: 品牌文字区域，包含标题和副标题 */
.brand-text {
  display: flex;              /* Flex 布局 */
  min-width: 0;               /* 允许元素宽度缩小到 0，防止文字溢出 */
  flex-direction: column;     /* 主轴方向为纵向：标题在上，副标题在下 */
  gap: 2px;                   /* 标题与副标题之间间距 2px */
}

/* .brand-text strong: 品牌主标题样式 */
.brand-text strong {
  color: #ffffff;             /* 白色文字 */
  font-size: 14px;            /* 字号 14px */
  font-weight: 600;           /* 字重 600（半粗体） */
  letter-spacing: 0.02em;     /* 字间距 0.02em，略微增加字母间距 */
}

/* .brand-text small: 品牌副标题样式 */
.brand-text small {
  color: #6b7280;             /* 灰色文字，与主标题形成层次 */
  font-family: var(--font-mono); /* 使用等宽字体 */
  font-size: 9.5px;           /* 字号较小，9.5px */
  letter-spacing: 0.14em;     /* 字间距较大，营造装饰效果 */
}

/* .section-label: 侧边栏分组标签，如"工作台 · WORKBENCH" */
.section-label {
  padding: 0 12px 10px;       /* 内边距，底部留白与导航项分隔 */
  color: #4b5260;             /* 暗灰色，不抢视觉焦点 */
  font-family: var(--font-mono); /* 等宽字体 */
  font-size: 10px;            /* 小字号 */
  font-weight: 600;           /* 半粗体 */
  letter-spacing: 0.16em;     /* 大字间距，营造标签装饰感 */
}

/* nav: 导航列表容器 */
nav {
  display: flex;              /* Flex 布局 */
  flex-direction: column;     /* 纵向排列，菜单项从上到下 */
  gap: 1px;                   /* 每个菜单项之间 1px 间距 */
}

/* .nav-item: 单个导航菜单项按钮 */
.nav-item {
  position: relative;         /* 相对定位，用于 ::before 伪元素的绝对定位参考 */
  display: flex;              /* Flex 布局，水平排列：编号 | 图标 | 文字 | 标记 */
  width: 100%;                /* 宽度撑满父容器 */
  align-items: center;        /* 垂直居中对齐 */
  gap: 10px;                  /* 各部分之间间距 10px */
  padding: 9px 10px;          /* 内边距：上下9px 左右10px */
  border: 0;                  /* 移除默认边框 */
  background: transparent;    /* 透明背景 */
  color: #9ca3af;             /* 默认灰色文字 */
  font-size: 13px;            /* 字号 13px */
  text-align: left;           /* 文字左对齐 */
  cursor: pointer;            /* 鼠标悬停时显示手型指针 */
  transition:
    background-color 0.15s ease, /* 背景色变化动画，0.15秒缓动 */
    color 0.15s ease;           /* 文字颜色变化动画，0.15秒缓动 */
}

/* .nav-item:hover: 鼠标悬停时的菜单项样式 */
.nav-item:hover {
  background: #16191f;         /* 悬停背景色加深 */
  color: #ffffff;              /* 文字变为白色 */
}

/* .nav-item.active: 当前选中/激活状态的菜单项 */
.nav-item.active {
  background: #16191f;         /* 与悬停相同的深色背景 */
  color: #ffffff;              /* 白色文字 */
}

/* .nav-item.active::before: 激活菜单项左侧的高亮竖线 */
.nav-item.active::before {
  position: absolute;         /* 绝对定位，相对于 .nav-item */
  top: 0;                     /* 贴顶部 */
  left: 0;                    /* 贴左侧 */
  width: 2px;                 /* 竖线宽度 2px */
  height: 100%;               /* 高度撑满整个菜单项 */
  background: var(--accent);  /* 使用强调色（如蓝色）作为高亮 */
  content: "";                /* 伪元素必须有 content 属性才会渲染 */
}

/* .nav-code: 菜单项编号（如 01、02） */
.nav-code {
  width: 22px;                /* 固定宽度，保证编号对齐 */
  font-size: 10px;            /* 小字号 */
  font-weight: 600;           /* 半粗体 */
  letter-spacing: 0.08em;     /* 字间距 */
  color: #4b5260;             /* 暗灰色 */
  flex-shrink: 0;             /* 禁止被压缩 */
}

/* 激活状态下编号变为强调色 */
.nav-item.active .nav-code {
  color: var(--accent);
}

/* .nav-icon: 菜单项图标容器 */
.nav-icon {
  display: grid;              /* Grid 布局实现居中 */
  width: 18px;                /* 图标区域宽 18px */
  height: 18px;               /* 图标区域高 18px */
  place-items: center;        /* 水平+垂直居中 */
  color: inherit;             /* 继承父元素的文字颜色 */
  flex-shrink: 0;             /* 禁止被压缩 */
}

/* .nav-label: 菜单项文字标签 */
.nav-label {
  flex: 1;                    /* flex: 1 表示占据剩余所有空间 */
  letter-spacing: 0.01em;     /* 微小字间距 */
}

/* .nav-mark: 菜单项右侧的小圆点标记 */
.nav-mark {
  width: 4px;                 /* 直径 4px */
  height: 4px;
  border-radius: 50%;         /* 50% 圆角使其变成正圆形 */
  background: transparent;    /* 默认透明（不可见） */
  flex-shrink: 0;             /* 禁止被压缩 */
}

/* 激活状态下小圆点变为强调色 */
.nav-item.active .nav-mark {
  background: var(--accent);
}

/* .sidebar-footer: 侧边栏底部区域，包含系统状态信息 */
.sidebar-footer {
  display: flex;              /* Flex 布局 */
  flex-direction: column;     /* 纵向排列 */
  gap: 4px;                   /* 子元素间距 4px */
  margin-top: auto;           /* 关键：auto 让此区域自动推到底部 */
  padding: 12px 14px;         /* 内边距 */
  border-top: 1px solid #1b1f29; /* 顶部 1px 分隔线 */
  font-size: 11px;            /* 小字号 */
}

/* .status-line: 系统状态行，包含状态圆点和文字 */
.status-line {
  display: flex;              /* Flex 布局 */
  align-items: center;        /* 垂直居中 */
  gap: 8px;                   /* 圆点与文字间距 8px */
  color: #d6dae2;             /* 浅灰色文字 */
}

/* .status-dot: 状态指示圆点（绿色表示正常） */
.status-dot {
  width: 6px;                 /* 直径 6px */
  height: 6px;
  border-radius: 50%;         /* 圆形 */
  background: var(--good);    /* 使用绿色变量（正常状态） */
  box-shadow: 0 0 0 3px rgba(22, 101, 52, 0.18); /* 外发光效果，模拟呼吸灯 */
  flex-shrink: 0;             /* 禁止被压缩 */
}

/* .status-text: 状态文字样式 */
.status-text {
  font-size: 12px;
}

/* 侧边栏底部的补充说明文字 */
.sidebar-footer small {
  color: #4b5260;             /* 暗灰色 */
  font-family: var(--font-mono); /* 等宽字体 */
  font-size: 10px;            /* 小字号 */
  letter-spacing: 0.04em;     /* 字间距 */
}

/* .overlay: 移动端菜单遮罩层，点击可关闭菜单 */
.overlay {
  display: none;              /* 默认隐藏，仅在移动端菜单打开时显示 */
}

/* Vue <Transition> 过渡动画：淡入淡出 */
.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.3s ease; /* 透明度过渡，0.3秒缓动 */
}
.fade-enter-from,
.fade-leave-to {
  opacity: 0;                 /* 进入前和离开后透明度为 0（不可见） */
}

/* ============================================
   主区域
   ============================================ */
/* .main: 右侧主内容区域 */
.main {
  width: calc(100% - 248px);  /* 宽度 = 100% - 侧边栏宽度248px */
  min-width: 0;               /* 允许缩小，防止内容溢出 */
  margin-left: 248px;         /* 左边距 = 侧边栏宽度，避免被侧边栏遮挡 */
}

/* header: 顶部导航栏 */
header {
  display: flex;              /* Flex 布局，左右两端分布 */
  min-height: 76px;           /* 最小高度 76px */
  align-items: center;        /* 垂直居中 */
  justify-content: space-between; /* 主轴两端对齐：左侧标题，右侧用户信息 */
  gap: 20px;                  /* 左右区域间距 20px */
  padding: 0 32px;            /* 左右内边距 32px */
  border-bottom: 1px solid var(--line); /* 底部分隔线 */
  background: var(--surface); /* 表面背景色 */
}

/* .title-group: 顶部栏左侧区域，包含汉堡菜单按钮和标题 */
.title-group {
  display: flex;              /* Flex 布局，水平排列 */
  align-items: center;        /* 垂直居中 */
  gap: 14px;                  /* 按钮与标题间距 14px */
}

/* .title-text: 标题文字区域，包含面包屑和页面标题 */
.title-text {
  display: flex;              /* Flex 布局 */
  flex-direction: column;     /* 纵向排列：面包屑在上，标题在下 */
  gap: 2px;                   /* 间距 2px */
}

/* .breadcrumb: 面包屑导航文字 */
.breadcrumb {
  color: var(--ink-3);         /* 较浅的文字颜色 */
  font-size: 10.5px;          /* 小字号 */
  letter-spacing: 0.08em;     /* 字间距 */
  text-transform: uppercase;  /* 文字全部转为大写 */
}

/* header h1: 页面主标题 */
header h1 {
  margin: 0;                  /* 移除默认外边距 */
  font-family: var(--font-display); /* 使用展示字体 */
  font-size: 20px;            /* 字号 20px */
  font-weight: 600;           /* 半粗体 */
  letter-spacing: -0.01em;    /* 微小的负字间距，让标题更紧凑 */
  color: var(--ink);          /* 主文字色 */
}

/* .header-meta: 顶部栏右侧区域，包含学期信息和用户头像 */
.header-meta {
  display: flex;              /* Flex 布局 */
  align-items: center;        /* 垂直居中 */
  gap: 18px;                  /* 各信息块间距 18px */
  color: var(--ink-3);         /* 较浅的文字颜色 */
  font-size: 12px;            /* 字号 12px */
  white-space: nowrap;        /* 防止文字换行 */
}

/* .meta-cell: 学期信息单元格 */
.meta-cell {
  display: flex;              /* Flex 布局 */
  flex-direction: column;     /* 纵向排列：标签在上，值在下 */
  align-items: flex-end;      /* 右对齐 */
  gap: 2px;                   /* 间距 2px */
}

/* .meta-key: 学期标签文字（如 TERM） */
.meta-key {
  font-size: 9.5px;           /* 小字号 */
  font-weight: 600;           /* 半粗体 */
  letter-spacing: 0.12em;     /* 大字间距，装饰效果 */
  color: var(--ink-3);         /* 浅色 */
}

/* .meta-val: 学期值文字 */
.meta-val {
  color: var(--ink);          /* 深色文字 */
  font-size: 12px;
}

/* .meta-divider: 学期与用户头像之间的竖线分隔符 */
.meta-divider {
  width: 1px;                 /* 宽度 1px */
  height: 30px;               /* 高度 30px */
  background: var(--line-2);  /* 使用分割线颜色变量 */
}

/* .profile: 用户头像和信息区域 */
.profile {
  display: flex;              /* Flex 布局，水平排列 */
  align-items: center;        /* 垂直居中 */
  gap: 10px;                  /* 头像与文字间距 10px */
}

/* .profile-info: 用户信息文字区域 */
.profile-info {
  display: flex;              /* Flex 布局 */
  flex-direction: column;     /* 纵向排列：姓名在上，学号在下 */
  gap: 2px;                   /* 间距 2px */
}

/* 用户姓名 */
.profile-info strong {
  color: var(--ink);
  font-size: 13px;
  font-weight: 600;
}

/* 用户学号和专业信息 */
.profile-info small {
  color: var(--ink-3);         /* 浅色 */
  font-size: 11px;
  letter-spacing: 0.02em;
}

/* .avatar: 用户头像（显示姓名首字） */
.avatar {
  display: grid;              /* Grid 布局实现居中 */
  width: 36px;                /* 头像宽 36px */
  height: 36px;               /* 头像高 36px */
  place-items: center;        /* 水平+垂直居中 */
  background: var(--ink);     /* 深色背景 */
  color: var(--surface);      /* 白色文字 */
  font-family: var(--font-display); /* 展示字体 */
  font-size: 15px;            /* 字号 15px */
  font-weight: 600;           /* 半粗体 */
  flex-shrink: 0;             /* 禁止被压缩 */
}

/* main: 主内容区域 */
main {
  padding: 22px 32px 44px;    /* 内边距：上22px 左右32px 下44px */
}

.mobile-bottom-nav {
  display: none;
}

/* .menu-button: 移动端汉堡菜单按钮，默认隐藏 */
.menu-button {
  display: none;              /* 桌面端隐藏，仅在小屏设备显示 */
}

/* ============================================
   响应式设计：根据不同屏幕宽度调整布局
   ============================================ */

/* 中等屏幕（宽度 <= 1024px）：隐藏次要信息 */
@media (max-width: 1024px) {
  .meta-cell,
  .meta-divider {
    display: none;            /* 隐藏学期信息和分隔线，节省空间 */
  }
  header {
    padding: 0 22px;          /* 减小顶部栏内边距 */
  }
  main {
    padding: 22px 22px 36px;  /* 减小主内容区域内边距 */
  }
}

/* 小屏设备（宽度 <= 768px）：侧边栏变为抽屉式菜单 */
@media (max-width: 768px) {
  .sidebar {
    transform: translateX(-100%); /* 向左平移 100%，默认隐藏在屏幕外 */
    width: 280px;                  /* 移动端侧边栏稍宽，便于手指操作 */
    padding-bottom: max(env(safe-area-inset-bottom), 18px); /* 底部安全区域适配（刘海屏） */
  }
  .sidebar.open {
    transform: translateX(0);      /* 菜单打开时平移回原位 */
  }
  /* 遮罩层：半透明黑色背景，点击可关闭菜单 */
  .overlay {
    display: block;            /* 显示遮罩层 */
    position: fixed;           /* 固定定位，覆盖全屏 */
    z-index: 15;               /* 层级 15，低于侧边栏的 20 */
    inset: 0;                  /* 等同于 top:0; right:0; bottom:0; left:0 */
    background: rgba(0, 0, 0, 0.5); /* 半透明黑色背景 */
  }
  .main {
    width: 100%;               /* 主内容撑满全宽 */
    margin-left: 0;            /* 取消左边距 */
  }
  header {
    min-height: 64px;          /* 顶部栏高度降低 */
    padding: 0 16px;
  }
  /* 汉堡菜单按钮：在小屏设备上显示 */
  .menu-button {
    display: flex;             /* 从 display:none 变为可见 */
    width: 36px;               /* 按钮宽 36px */
    height: 36px;              /* 按钮高 36px */
    align-items: center;       /* Flex 垂直居中 */
    flex-direction: column;    /* 三条横线纵向排列 */
    justify-content: center;   /* Flex 主轴居中 */
    gap: 4px;                  /* 三条横线间距 4px */
    border: 1px solid var(--line-2); /* 边框 */
    background: var(--surface);
    cursor: pointer;           /* 手型指针 */
  }
  /* 汉堡按钮的三条横线 */
  .menu-button span {
    width: 18px;               /* 横线宽 18px */
    height: 1.5px;             /* 横线高 1.5px */
    background: var(--ink);
  }
  .breadcrumb {
    display: none;             /* 隐藏面包屑导航 */
  }
  header h1 {
    font-size: 17px;           /* 标题字号缩小 */
  }
  .header-meta {
    gap: 10px;                 /* 缩小间距 */
  }
  .profile-info {
    display: none;             /* 隐藏用户姓名和学号，只保留头像 */
  }
  .avatar {
    width: 32px;               /* 头像缩小 */
    height: 32px;
    font-size: 13px;
  }
  main {
    padding: 16px 16px calc(88px + env(safe-area-inset-bottom, 0px)); /* 为底部导航和安全区域留出空间 */
  }
  .mobile-bottom-nav {
    position: fixed;
    right: 0;
    bottom: 0;
    left: 0;
    z-index: 14;
    display: grid;
    grid-template-columns: repeat(5, 1fr);
    padding: 6px 8px calc(6px + env(safe-area-inset-bottom, 0px));
    border-top: 1px solid var(--line-2);
    background: rgba(255, 255, 255, 0.96);
    box-shadow: 0 -8px 22px rgba(15, 23, 42, 0.08);
    backdrop-filter: blur(12px);
  }
  .bottom-nav-item {
    display: flex;
    min-width: 0;
    height: 52px;
    align-items: center;
    justify-content: center;
    flex-direction: column;
    gap: 4px;
    border: 0;
    background: transparent;
    color: var(--ink-3);
    font-size: 11px;
    cursor: pointer;
  }
  .bottom-nav-item svg {
    flex-shrink: 0;
  }
  .bottom-nav-item.active {
    color: var(--accent);
    background: var(--accent-soft);
  }
  .bottom-nav-item.active span {
    font-weight: 600;
  }
}

/* 超小屏设备（宽度 <= 480px）：进一步压缩间距 */
@media (max-width: 480px) {
  header {
    min-height: 56px;          /* 顶部栏高度进一步降低 */
    padding: 0 14px;
  }
  header h1 {
    font-size: 16px;           /* 标题字号再缩小 */
  }
  .avatar {
    width: 30px;               /* 头像继续缩小 */
    height: 30px;
    font-size: 12px;
  }
  main {
    padding: 14px 14px calc(84px + env(safe-area-inset-bottom, 0px));   /* 主内容区内边距最小化，并避开底部导航 */
  }
}
</style>
