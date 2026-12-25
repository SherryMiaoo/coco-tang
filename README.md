<h1 align="center">Cowoker</h1>

<p align="center"><strong>AI 原生的项目与工作流工作台 · 飞书（Lark）风格</strong></p>

<p align="center">
  <img src="docs/assets/tang-home.png" alt="Cowoker 首页：飞书配色 + Cowoker 品牌" width="900" />
</p>

---

## 这是什么

Cowoker 是一个 AI 原生的项目与工作流工作台：人和 AI Agent 在同一个 Scrum 看板上协作，任务从计划、执行、检查到复盘全程可见。界面按飞书（Lark）的配色和观感设计，品牌统一为 Cowoker。

## 主要特性

- **人机同板**：AI Agent 作为团队成员参与冲刺，和人在同一张 Scrumban 看板上分派、执行、更新任务
- **飞书风格主题**：浅色 / 深色两套，主色、背景、边框、阴影按飞书取色
- **Cowoker 品牌**：侧边栏 logo、favicon、页面标题、登录页与各处文案
- **多语言**：zh / en / es / fr / ja / ko / vi / pt-BR
- **模型接入**：agent-runner 支持 OpenAI 兼容中转（api.tokenplus.cn），模型清单见 `services/agent-runner/data/llm_models.json`
- **插件扩展**：前后端插件以 WASM 运行，自带权限沙箱

## 本地运行

需要 Docker Desktop。

```bash
# 起整套服务
docker compose -f deploy/docker-compose.dev.yml up -d

# 只起数据库和缓存（其余服务想在宿主机上跑时）
docker compose -f deploy/docker-compose.dev.yml up -d postgres valkey

# 停止
docker compose -f deploy/docker-compose.dev.yml down
```

启动后打开 http://localhost:3000 。首次启动要构建镜像，需要几分钟；之后的迭代走热更新。

## 目录结构

| 路径 | 内容 |
| :-- | :-- |
| `apps/web` | React + TanStack Start + shadcn/ui 前端，主题与品牌改动主要在这里 |
| `services/api` | Go + Gin，核心业务逻辑与 REST API |
| `services/realtime` | Node.js + Socket.IO，实时事件分发 |
| `services/agent-runner` | Go，AI Agent 执行；模型供应商接入在这里 |
| `services/agent-server` | Goose 沙箱镜像，agent-runner 每次会话拉起 |
| `deploy/` | compose、Caddy、Helm 部署配置 |
| `plugins/` | 前后端插件（WASM） |
| `docs/` | 文档与截图 |

## 许可证

Apache-2.0，见 [LICENSE](LICENSE)。
