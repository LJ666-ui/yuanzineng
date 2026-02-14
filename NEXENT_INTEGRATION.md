# Nexent Platform & Model Context Protocol (MCP) Integration Guide

## 项目概述
本项目已从单纯的前端仿真升级为集成 **Nexent Runtime** 的完整智能体应用。通过采用 **MCP (Model Context Protocol)** 架构，实现了前端与 Nexent 智能体运行时的标准化通信。

## 架构说明
项目采用经典的 MCP Client-Host-Server 架构：
1. **Frontend (React)**: 用户交互界面，通过 HTTP 接口发送请求。
2. **Backend (Node.js)**: 充当 **MCP Client**，负责与 Nexent Runtime 建立 SSE (Server-Sent Events) 连接，并通过 JSON-RPC 协议调用智能体能力。
3. **Nexent Runtime (Docker)**: 充当 **MCP Server**，加载 `agent_pathology_knowledge_assistant.json` 配置文件，运行 Agent 2160 (病理助手) 的核心逻辑。

## 目录结构
```
huaweiict/
├── agent_phathology_knowledge_assistant.json  # Nexent 导出的智能体配置文件
├── docker-compose.yml                         # Nexent Runtime 容器编排文件
├── server/                                    # [新增] MCP Client 后端服务
│   ├── index.js                               # Express服务器 + MCP Client实现
│   ├── mock_runtime.js                        # (可选) 用于测试的 Runtime 模拟器
│   └── package.json
├── src/
│   └── services/
│       └── api.ts                             # 前端 API，已集成后端调用逻辑
└── ...
```

## 快速启动 (Quick Start)

### 1. 启动 Nexent Runtime (Docker)
确保本机已安装 Docker，在项目根目录运行：
```bash
docker-compose up -d
```
> **注意**：Nexent Runtime 将在 `http://localhost:8000` 启动，并挂载根目录下的 JSON 配置文件。

### 2. 启动后端服务 (MCP Client)
打开新的终端，进入 `server` 目录并启动：
```bash
cd server
npm install
node index.js
```
成功启动后，控制台将显示：
- `Backend Server listening on port 3001`
- `[MCP Client] Connected to Nexent Runtime successfully.`

### 3. 启动前端应用
在根目录运行：
```bash
npm run dev
```
访问浏览器，选择 **"Pathology Assistant (Agent 2160)"** 即可开始对话。此时对话将通过 MCP 协议由 Docker 中的 Nexent Runtime 实际处理。

## 验证集成
1. 观察 `server` 终端日志，可以看到 `[MCP Client] Sending sampling request to Agent 2160...`。
2. 观察 `docker-compose logs`，可以看到 Runtime 接收到 JSON-RPC 调用的日志。
3. 前端收到的回复将明确标注来源（如通过日志或特定的响应头，实际代码中已透传 Agent ID）。

## 关于 Nexent 平台的使用
本智能体在 Nexent 平台构建，包含：
- **知识库检索 (Agent 2153)**: 索引了病理学图鉴与 WHO 分类标准。
- **多路搜索 (Agent 2154)**: 集成 Tavily 与 Linkup，支持实时医学文献检索。
- **主智能体 (Agent 2160)**: 负责意图识别与工具编排。

由于 Nexent 平台不提供公网 API Key，我们通过**导出 Agent JSON + 本地 Runtime** 的方式实现私有化部署与集成，完全符合数据隐私与离线运行的要求。
