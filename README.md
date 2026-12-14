<h1 align="center">coco-tang</h1>

<p align="center"><strong>AI 原生的项目与工作流工作台 · 飞书（Lark）风格改造版</strong></p>

<p align="center">
  <img src="docs/assets/tang-home.png" alt="coco-tang 首页：飞书配色 + Tang 品牌" width="900" />
</p>

---

## 这是什么

coco-tang 是在开源项目 [Paca](https://github.com/Paca-AI/paca) 基础上做的个人改造版：把界面换成飞书（Lark）那套配色和观感，品牌统一为 Tang，并接入了自用的模型中转服务。功能、数据结构和接口跟上游保持一致，改动集中在视觉、文案和模型配置。

## 相对上游改了什么

| 改动 | 说明 |
| :-- | :-- |
| 飞书配色主题 | 浅色 / 深色两套，主色、背景、边框、阴影按飞书取色 |
| Tang 品牌 | 侧边栏 logo、favicon、页面标题、登录页与各处文案 |
| 多语言文案 | zh / en / es / fr / ja / ko / vi / pt-BR 同步替换品牌名 |
| tokenplus 供应商 | agent-runner 新增 OpenAI 兼容中转（api.tokenplus.cn），模型清单见 `services/agent-runner/data/llm_models.json` |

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
| `apps/web` | React + TanStack Start + shadcn/ui 前端，飞书主题与品牌改动主要在这里 |
| `services/api` | Go + Gin，核心业务逻辑与 REST API |
| `services/realtime` | Node.js + Socket.IO，实时事件分发 |
| `services/agent-runner` | Go，AI Agent 执行；tokenplus 供应商改动在这里 |
| `services/agent-server` | Goose 沙箱镜像，agent-runner 每次会话拉起 |
| `deploy/` | compose、Caddy、Helm 部署配置 |
| `plugins/` | 前后端插件（WASM） |
| `docs/` | 文档与截图 |

## 与上游的关系

- 上游仓库：https://github.com/Paca-AI/paca
- 本仓库保留了完整提交历史，`upstream` 指向上游，需要时可以拉取更新：

  ```bash
  git fetch upstream
  git merge upstream/master
  ```

- 改造只落在 `coco-tang` 分支，`master` 保持与上游一致。

## 许可证

Apache-2.0，见 [LICENSE](LICENSE)。上游版权归 Paca 贡献者所有；Tang 品牌与相关素材仅用于本项目的个人改造，不对外提供任何担保。
