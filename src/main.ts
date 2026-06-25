import { createApp } from "vue";          // 从 vue 创建应用实例
import { createPinia } from "pinia";        // Pinia 状态管理库
import App from "./App.vue";
import router from "./router";
import "./style.css";                        // 全局样式（设计令牌 + Element Plus 覆盖）
import "./styles/safe-area.css";             // iOS 刘海屏安全区适配

const app = createApp(App);                  // 创建 Vue 应用实例

app.use(createPinia());                      // 注册 Pinia 状态管理
app.use(router);                             // 注册 Vue Router
app.mount("#app");                           // 挂载到 index.html 的 #app 节点
