<script setup lang="ts">
import { onMounted, onUnmounted, ref, nextTick } from "vue";
import AMapLoader from "@amap/amap-jsapi-loader";
import { getAmapConfig } from "@/services/aiService";
import { campusAreaBaseCounts } from "@/mocks/data/behavior";

/**
 * F1.5 校园行为地图
 * - 有高德地图 API Key 时：使用高德地图展示真实地图 + 标记点
 * - 无 API Key 时：使用纯 CSS Grid 可视化方案
 */

defineOptions({ name: "CampusMap" });

interface CampusArea {
  id: string;
  name: string;
  icon: string;
  baseCount: number;
  color: string;
  gridArea: string;
  description: string;
  // 高德地图坐标（经纬度）
  position?: [number, number];
}

const areas: CampusArea[] = [
  {
    id: "dorm",
    name: "宿舍区",
    icon: "🏠",
    baseCount: campusAreaBaseCounts.dorm ?? 0,
    color: "#3B82F6",
    gridArea: "1 / 1 / 3 / 2",
    description: "学生住宿",
    position: [116.397428, 39.90923],
  },
  {
    id: "teach-a",
    name: "教学楼 A",
    icon: "📖",
    baseCount: campusAreaBaseCounts["teach-a"] ?? 0,
    color: "#10B981",
    gridArea: "1 / 2 / 2 / 3",
    description: "计算机学院",
    position: [116.398428, 39.90973],
  },
  {
    id: "teach-b",
    name: "教学楼 B",
    icon: "📖",
    baseCount: campusAreaBaseCounts["teach-b"] ?? 0,
    color: "#10B981",
    gridArea: "1 / 3 / 2 / 4",
    description: "商学院",
    position: [116.399428, 39.90923],
  },
  {
    id: "library",
    name: "图书馆",
    icon: "📚",
    baseCount: campusAreaBaseCounts.library ?? 0,
    color: "#8B5CF6",
    gridArea: "2 / 2 / 3 / 4",
    description: "自习 · 借阅",
    position: [116.398428, 39.90823],
  },
  {
    id: "canteen-1",
    name: "第一食堂",
    icon: "🍜",
    baseCount: campusAreaBaseCounts["canteen-1"] ?? 0,
    color: "#F59E0B",
    gridArea: "3 / 1 / 4 / 2",
    description: "一楼 · 二楼",
    position: [116.397428, 39.90723],
  },
  {
    id: "canteen-2",
    name: "第二食堂",
    icon: "🍜",
    baseCount: campusAreaBaseCounts["canteen-2"] ?? 0,
    color: "#F59E0B",
    gridArea: "3 / 2 / 4 / 3",
    description: "清真 · 小炒",
    position: [116.398428, 39.90723],
  },
  {
    id: "lab",
    name: "实验楼",
    icon: "🔬",
    baseCount: campusAreaBaseCounts.lab ?? 0,
    color: "#EF4444",
    gridArea: "3 / 3 / 4 / 4",
    description: "实验室 · 工作站",
    position: [116.399428, 39.90723],
  },
  {
    id: "playground",
    name: "操场",
    icon: "🏃",
    baseCount: campusAreaBaseCounts.playground ?? 0,
    color: "#06B6D4",
    gridArea: "1 / 4 / 2 / 5",
    description: "田径场 · 篮球场",
    position: [116.400428, 39.90923],
  },
  {
    id: "admin",
    name: "行政楼",
    icon: "🏢",
    baseCount: campusAreaBaseCounts.admin ?? 0,
    color: "#64748B",
    gridArea: "2 / 4 / 3 / 5",
    description: "教务 · 学工",
    position: [116.400428, 39.90823],
  },
  {
    id: "gym",
    name: "体育馆",
    icon: "🏋️",
    baseCount: campusAreaBaseCounts.gym ?? 0,
    color: "#06B6D4",
    gridArea: "3 / 4 / 4 / 5",
    description: "羽毛球 · 乒乓球",
    position: [116.400428, 39.90723],
  },
];

// 模式判断：是否有高德地图 API Key
const useAmap = ref(false);
const mapContainer = ref<HTMLDivElement>();
let amap: unknown = null;
let markers: unknown[] = [];

// 动态人数
const dynamicCounts = ref<Map<string, number>>(
  new Map(areas.map((a) => [a.id, a.baseCount])),
);
let updateStep = 0;

function updateCounts() {
  const next = new Map<string, number>(
    areas.map((area) => [area.id, area.baseCount]),
  );
  const movableAreas = areas.filter((area) => area.baseCount > 1);
  const fromArea = movableAreas[updateStep % movableAreas.length];
  const toArea = movableAreas[(updateStep + 3) % movableAreas.length];

  if (fromArea && toArea && fromArea.id !== toArea.id) {
    next.set(fromArea.id, Math.max(0, fromArea.baseCount - 1));
    next.set(toArea.id, toArea.baseCount + 1);
  }

  updateStep += 1;
  dynamicCounts.value = next;
  // 更新高德地图标记点
  if (useAmap.value) {
    updateAmapMarkers();
  }
}

// 当前总人数
const totalCount = ref(0);
function calcTotal() {
  let sum = 0;
  dynamicCounts.value.forEach((v) => (sum += v));
  totalCount.value = sum;
}

let countTimer: ReturnType<typeof setInterval> | undefined;

// 初始化高德地图
async function initAmap() {
  const amapConfig = getAmapConfig();
  if (!amapConfig?.apiKey) {
    useAmap.value = false;
    return;
  }

  try {
    const AMap = await AMapLoader.load({
      key: amapConfig.apiKey,
      version: "2.0",
      plugins: ["AMap.Scale", "AMap.ToolBar"],
    });

    await nextTick();
    if (!mapContainer.value) return;

    amap = new AMap.Map(mapContainer.value, {
      zoom: 17,
      center: [116.398428, 39.90823],
      viewMode: "2D",
      mapStyle: "amap://styles/whitesmoke",
    });

    useAmap.value = true;
    addAmapMarkers();
  } catch (error) {
    console.error("高德地图加载失败:", error);
    useAmap.value = false;
  }
}

// 添加高德地图标记点
function addAmapMarkers() {
  if (!amap) return;
  const AMap = (window as unknown as Record<string, unknown>).AMap as {
    Marker: new (opts: unknown) => unknown;
    InfoWindow: new (opts: unknown) => unknown;
    Pixel: new (x: number, y: number) => unknown;
  };
  areas.forEach((area) => {
    if (!area.position) return;
    const count = dynamicCounts.value.get(area.id) ?? area.baseCount;
    const marker = new AMap.Marker({
      position: area.position,
      title: `${area.name}: ${count}人`,
      label: {
        content: `<div style="background:${area.color};color:white;padding:4px 8px;font-size:12px;white-space:nowrap;border-radius:4px;">${area.icon} ${area.name} <b>${count}</b>人</div>`,
        direction: "top",
        offset: new AMap.Pixel(0, -30),
      },
    });
    (amap as { add: (obj: unknown) => void }).add(marker);
    markers.push(marker);
  });
}

// 更新高德地图标记点
function updateAmapMarkers() {
  if (!amap || markers.length === 0) return;
  const AMap = (window as unknown as Record<string, unknown>).AMap as {
    Pixel: new (x: number, y: number) => unknown;
  };
  markers.forEach((marker, index) => {
    const area = areas[index];
    if (!area) return;
    const count = dynamicCounts.value.get(area.id) ?? area.baseCount;
    (marker as {
      setTitle: (t: string) => void;
      setLabel: (l: unknown) => void;
    }).setTitle(`${area.name}: ${count}人`);
    (marker as {
      setLabel: (l: unknown) => void;
    }).setLabel({
      content: `<div style="background:${area.color};color:white;padding:4px 8px;font-size:12px;white-space:nowrap;border-radius:4px;">${area.icon} ${area.name} <b>${count}</b>人</div>`,
      direction: "top",
      offset: new AMap.Pixel(0, -30),
    });
  });
}

onMounted(async () => {
  calcTotal();
  countTimer = setInterval(() => {
    updateCounts();
    calcTotal();
  }, 5000);

  // 尝试初始化高德地图
  await initAmap();
});

onUnmounted(() => {
  if (countTimer) clearInterval(countTimer);
  if (amap) {
    (amap as { destroy: () => void }).destroy();
  }
});
</script>

<template>
  <div class="campus-map">
    <!-- 顶部统计栏 -->
    <div class="map-stats">
      <div class="stat-chip">
        <span class="stat-label">实时人数</span>
        <span class="stat-value mono">{{ totalCount.toLocaleString() }}</span>
      </div>
      <div class="stat-chip">
        <span class="stat-label">区域数</span>
        <span class="stat-value mono">{{ areas.length }}</span>
      </div>
      <div class="stat-chip live">
        <span class="pulse-dot"></span>
        <span class="stat-label">实时更新</span>
      </div>
      <div v-if="useAmap" class="stat-chip amap-mode">
        <span class="stat-label">地图模式</span>
        <span class="stat-value">高德地图</span>
      </div>
      <div v-else class="stat-chip css-mode">
        <span class="stat-label">地图模式</span>
        <span class="stat-value">CSS 可视化</span>
      </div>
    </div>

    <!-- 高德地图容器 -->
    <div v-if="useAmap" ref="mapContainer" class="amap-container"></div>

    <!-- 校园地图网格（CSS 模式） -->
    <div v-else class="campus-grid">
      <div
        v-for="area in areas"
        :key="area.id"
        class="area-block"
        :style="{
          gridArea: area.gridArea,
          '--area-color': area.color,
          '--area-color-soft': area.color + '18',
        }"
      >
        <div class="area-header">
          <span class="area-icon">{{ area.icon }}</span>
          <span class="area-name">{{ area.name }}</span>
        </div>
        <div class="area-count">
          <span class="count-num mono">{{ dynamicCounts.get(area.id) }}</span>
          <span class="count-unit">人</span>
        </div>
        <div class="area-desc">{{ area.description }}</div>
        <!-- 热力条 -->
        <div class="heat-bar">
          <div
            class="heat-fill"
            :style="{
              width:
                ((dynamicCounts.get(area.id) ?? 0) /
                  Math.max(1, area.baseCount + 1)) *
                  100 +
                '%',
            }"
          ></div>
        </div>
      </div>
    </div>

    <!-- 底部图例 -->
    <div class="map-legend">
      <span class="legend-title mono">LEGEND</span>
      <div class="legend-items">
        <span class="legend-item"><i style="background: #3B82F6"></i>宿舍</span>
        <span class="legend-item"><i style="background: #10B981"></i>教学</span>
        <span class="legend-item"><i style="background: #8B5CF6"></i>图书</span>
        <span class="legend-item"><i style="background: #F59E0B"></i>食堂</span>
        <span class="legend-item"><i style="background: #EF4444"></i>实验</span>
        <span class="legend-item"><i style="background: #06B6D4"></i>运动</span>
        <span class="legend-item"><i style="background: #64748B"></i>行政</span>
      </div>
    </div>
  </div>
</template>

<style scoped>
.campus-map {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 0 0 8px;
}

/* 高德地图容器 */
.amap-container {
  width: 100%;
  height: 360px;
  border: 1px solid var(--line, #E5E7EB);
}

/* 顶部统计栏 */
.map-stats {
  display: flex;
  gap: 12px;
  flex-wrap: wrap;
}

.stat-chip {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: var(--surface-3, #F4F5F7);
  border: 1px solid var(--line, #E5E7EB);
  font-size: 11px;
}

.stat-chip.live {
  background: rgba(16, 185, 129, 0.08);
  border-color: rgba(16, 185, 129, 0.2);
}

.stat-chip.amap-mode {
  background: rgba(59, 130, 246, 0.08);
  border-color: rgba(59, 130, 246, 0.2);
}

.stat-chip.css-mode {
  background: rgba(139, 92, 246, 0.08);
  border-color: rgba(139, 92, 246, 0.2);
}

.stat-label {
  color: var(--ink-3, #9CA3AF);
  letter-spacing: 0.04em;
}

.stat-value {
  color: var(--ink, #1F2937);
  font-weight: 600;
  font-size: 13px;
}

.pulse-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: #10B981;
  animation: mapPulse 1.6s ease-in-out infinite;
}

@keyframes mapPulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50% { opacity: 0.4; transform: scale(0.8); }
}

/* 校园网格 */
.campus-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  grid-template-rows: repeat(3, 1fr);
  gap: 8px;
  min-height: 320px;
}

/* 区域块 */
.area-block {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding: 12px;
  background: var(--area-color-soft);
  border: 1px solid var(--area-color);
  border-left: 3px solid var(--area-color);
  transition: transform 0.2s ease, box-shadow 0.2s ease;
  cursor: default;
}

.area-block:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.area-header {
  display: flex;
  align-items: center;
  gap: 6px;
}

.area-icon {
  font-size: 14px;
  line-height: 1;
}

.area-name {
  font-size: 12px;
  font-weight: 600;
  color: var(--ink, #1F2937);
  letter-spacing: 0.02em;
}

.area-count {
  display: flex;
  align-items: baseline;
  gap: 3px;
}

.count-num {
  font-size: 24px;
  font-weight: 700;
  color: var(--area-color);
  line-height: 1;
  font-variant-numeric: tabular-nums;
}

.count-unit {
  font-size: 11px;
  color: var(--ink-3, #9CA3AF);
}

.area-desc {
  font-size: 10.5px;
  color: var(--ink-3, #9CA3AF);
  letter-spacing: 0.02em;
}

/* 热力条 */
.heat-bar {
  height: 3px;
  background: rgba(0, 0, 0, 0.06);
  border-radius: 2px;
  margin-top: auto;
  overflow: hidden;
}

.heat-fill {
  height: 100%;
  background: var(--area-color);
  border-radius: 2px;
  transition: width 0.6s ease;
  opacity: 0.7;
}

/* 图例 */
.map-legend {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 8px 12px;
  background: var(--surface-3, #F4F5F7);
  border: 1px solid var(--line, #E5E7EB);
}

.legend-title {
  color: var(--ink-3, #9CA3AF);
  font-size: 9.5px;
  font-weight: 600;
  letter-spacing: 0.12em;
}

.legend-items {
  display: flex;
  flex-wrap: wrap;
  gap: 6px 14px;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 5px;
  color: var(--ink-2, #6B7280);
  font-size: 11px;
}

.legend-item i {
  display: inline-block;
  width: 8px;
  height: 8px;
  border-radius: 2px;
}

/* 响应式 */
@media (max-width: 900px) {
  .campus-grid {
    grid-template-columns: repeat(2, 1fr);
    grid-template-rows: auto;
  }
  .area-block {
    grid-area: auto !important;
  }
  .amap-container {
    height: 280px;
  }
}

@media (max-width: 600px) {
  .campus-grid {
    grid-template-columns: 1fr;
  }
  .map-stats {
    flex-direction: column;
  }
  .stat-chip {
    justify-content: center;
  }
  .amap-container {
    height: 240px;
  }
}
</style>
