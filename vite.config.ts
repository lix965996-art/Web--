import { defineConfig, type Plugin } from "vite";
import vue from "@vitejs/plugin-vue";
import { fileURLToPath, URL } from "node:url";
import AutoImport from "unplugin-auto-import/vite";
import Components from "unplugin-vue-components/vite";
import { ElementPlusResolver } from "unplugin-vue-components/resolvers";
import http from "node:http";
import https from "node:https";

/**
 * AI API 代理插件
 * 解决浏览器直接调用 AI API 的 CORS 跨域问题
 */
function aiProxyPlugin(): Plugin {
  return {
    name: "ai-proxy",
    configureServer(server) {
      server.middlewares.use("/api/ai-proxy", async (req, res) => {
        // 设置 CORS 头
        res.setHeader("Access-Control-Allow-Origin", "*");
        res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
        res.setHeader(
          "Access-Control-Allow-Headers",
          "Content-Type, Authorization, X-Target-Url",
        );

        // 处理 OPTIONS 预检请求
        if (req.method === "OPTIONS") {
          res.statusCode = 200;
          res.end();
          return;
        }

        // 只允许 POST 和 OPTIONS
        if (req.method !== "POST" && req.method !== "OPTIONS") {
          res.statusCode = 405;
          res.end(JSON.stringify({ error: "Method not allowed" }));
          return;
        }

        try {
          // 从请求头获取目标 URL
          const targetUrl = req.headers["x-target-url"] as string;
          if (!targetUrl) {
            res.statusCode = 400;
            res.end(JSON.stringify({ error: "Missing X-Target-Url header" }));
            return;
          }

          // 读取请求体
          const chunks: Buffer[] = [];
          for await (const chunk of req) {
            chunks.push(chunk);
          }
          const body = Buffer.concat(chunks).toString();

          // 解析目标 URL
          const url = new URL(targetUrl);

          // 检查是否需要使用不同的 HTTP 方法（用于 /models 端点）
          const httpMethod = (req.headers["x-http-method"] as string) || "POST";

          // 转发请求到目标 API
          const isHttps = url.protocol === "https:";
          const httpModule = isHttps ? https : http;

          const headers: Record<string, string> = {
            "Content-Type": "application/json",
          };

          // 转发 Authorization 头
          if (req.headers.authorization) {
            headers["Authorization"] = req.headers.authorization;
          }

          const proxyReq = httpModule.request(
            {
              hostname: url.hostname,
              port: url.port || (isHttps ? 443 : 80),
              path: url.pathname + url.search,
              method: httpMethod,
              headers,
            },
            (proxyRes) => {
              // 设置 CORS 头
              res.setHeader("Access-Control-Allow-Origin", "*");
              res.setHeader(
                "Content-Type",
                proxyRes.headers["content-type"] || "application/json",
              );

              // 转发响应
              res.statusCode = proxyRes.statusCode || 500;
              proxyRes.pipe(res);
            },
          );

          proxyReq.on("error", (error) => {
            console.error("Proxy error:", error);
            res.statusCode = 502;
            res.end(JSON.stringify({ error: error.message }));
          });

          // 写入请求体并发送
          proxyReq.write(body);
          proxyReq.end();
        } catch (error) {
          console.error("Proxy error:", error);
          res.statusCode = 500;
          res.end(JSON.stringify({ error: "Internal server error" }));
        }
      });
    },
  };
}

export default defineConfig({
  plugins: [
    vue(),
    AutoImport({
      resolvers: [ElementPlusResolver()],
      dts: "src/auto-imports.d.ts",
    }),
    Components({
      resolvers: [ElementPlusResolver()],
      dts: "src/components.d.ts",
    }),
    aiProxyPlugin(),
  ],
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
  },
});
