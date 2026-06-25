import { onBeforeUnmount, onMounted, readonly, ref } from "vue";

/**
 * 图表响应式 composable
 *
 * 根据视口宽度切换紧凑模式（≤768px），并跟随横竖屏旋转。
 * 暴露 `isCompact` + 一组常用的紧凑值，让业务 computed option 直接读取，
 * 避免每个图表各自写一遍 matchMedia 监听。
 *
 * 注意：本组合式只暴露布尔/数值，不直接改 option —— 业务侧在 computed
 * 里读 `isCompact` 然后改 legend 位置、字号、grid padding。这样保持
 * ECharts option 的纯函数特性，便于在桌面端严格还原既有样式。
 */
export interface ChartResponsive {
  /** 是否处于紧凑模式（≤768px 或横屏窄屏） */
  isCompact: Readonly<ReturnType<typeof ref<boolean>>>;
  /** 紧凑模式下推荐的轴字号 */
  axisFontSize: Readonly<ReturnType<typeof ref<number>>>;
  /** 紧凑模式下推荐的 legend 位置 */
  legendPos: Readonly<ReturnType<typeof ref<"bottom" | "right">>>;
  /** 紧凑模式下推荐的 grid 边距 */
  gridPadding: Readonly<
    ReturnType<
      typeof ref<{
        top: number;
        right: number;
        bottom: number;
        left: number;
      }>
    >
  >;
}

export function useChartResponsive(breakpoint = 768): ChartResponsive {
  const isCompact = ref(false);
  const axisFontSize = ref(11);
  const legendPos = ref<"bottom" | "right">("bottom");
  const gridPadding = ref({ top: 24, right: 20, bottom: 32, left: 48 });

  let mql: MediaQueryList | null = null;
  let mqlHandler: ((e: MediaQueryListEvent) => void) | null = null;

  function apply(): void {
    const compact = isCompact.value;
    axisFontSize.value = compact ? 10 : 11;
    legendPos.value = compact ? "right" : "bottom";
    gridPadding.value = compact
      ? { top: 20, right: 16, bottom: 28, left: 40 }
      : { top: 24, right: 20, bottom: 32, left: 48 };
  }

  function handleOrientationChange(): void {
    // 横竖屏旋转后强制重算（部分浏览器不触发 matchMedia）
    window.requestAnimationFrame(() => {
      isCompact.value = window.innerWidth <= breakpoint;
      apply();
    });
  }

  onMounted(() => {
    if (typeof window === "undefined") return;
    isCompact.value = window.innerWidth <= breakpoint;
    apply();

    mql = window.matchMedia(`(max-width: ${breakpoint}px)`);
    mqlHandler = (e: MediaQueryListEvent): void => {
      isCompact.value = e.matches;
      apply();
    };
    // Safari 14 之前只支持 addListener
    if (mql.addEventListener) {
      mql.addEventListener("change", mqlHandler);
    } else {
      mql.addListener(mqlHandler);
    }
    window.addEventListener("orientationchange", handleOrientationChange);
    window.addEventListener("resize", handleOrientationChange);
  });

  onBeforeUnmount(() => {
    if (mql && mqlHandler) {
      if (mql.removeEventListener) {
        mql.removeEventListener("change", mqlHandler);
      } else {
        mql.removeListener(mqlHandler);
      }
    }
    if (typeof window !== "undefined") {
      window.removeEventListener("orientationchange", handleOrientationChange);
      window.removeEventListener("resize", handleOrientationChange);
    }
    mql = null;
    mqlHandler = null;
  });

  return {
    isCompact: readonly(isCompact) as ChartResponsive["isCompact"],
    axisFontSize: readonly(axisFontSize) as ChartResponsive["axisFontSize"],
    legendPos: readonly(legendPos) as ChartResponsive["legendPos"],
    gridPadding: readonly(gridPadding) as ChartResponsive["gridPadding"],
  };
}
