# 比赛视频录制脚本：Nexent 智能体集成演示

> 本文档用于指导如何录制展示视频，以证明项目已成功集成 Nexent 平台与 MCP 协议。

## 🎬 录制准备

### 1. 环境复位
- 关闭所有正在运行的终端。
- 确保 Docker Desktop 已启动。
- 清空浏览器缓存或打开隐身窗口。

### 2. 屏幕布局
建议使用 **1920x1080** 分辨率，分屏展示：
- **左侧 (60%)**: 浏览器 (展示前端页面)。
- **右侧 (40%)**: VS Code / 终端 (展示后端日志与 Docker 状态)。

---

## 🎥 录制流程 (建议时长: 2-3分钟)

### 第一部分：启动环境 (展示架构真实性)
**旁白/字幕**：“首先，我们启动基于 Docker 的 Nexent Runtime 和 MCP 后端服务。”

1. **展示 Docker Compose 文件**
   - 在 VS Code 中短暂打开 `docker-compose.yml`，高亮 `agent_pathology_knowledge_assistant.json` 的挂载配置。
   - **动作**: 在终端运行 `docker-compose up -d`。
   - **验证**: 运行 `docker ps`，展示 `nexent_runtime` 容器正在运行。

2. **启动 MCP Client 后端**
   - **动作**: 进入 `server` 目录，运行 `node index.js`。
   - **关键镜头**: 等待控制台输出：
     ```
     [MCP Client] Connected to Nexent Runtime successfully.
     [MCP Client] Initialized: { serverInfo: { name: 'Nexent Runtime' ... } }
     ```
   - **说明**: 这证明后端已成功通过 MCP 协议握手连接到 Nexent 运行时。

3. **启动前端**
   - **动作**: 在根目录运行 `npm run dev`，打开浏览器访问 `http://localhost:5173`。

### 第二部分：功能演示 (展示业务逻辑)
**旁白/字幕**：“接下来，我们使用 Agent 2160 进行病理咨询，请求将通过 MCP 协议流转。”

1. **选择模型**
   - 在页面右上角模型选择器中，明确选择 **"Pathology Assistant (Agent 2160)"**。

2. **发送测试问题**
   - **输入**: “请分析一下肝硬化和肝癌在病理组织学上的主要区别。”
   - **观察**: 
     - 页面出现“思考中...”状态。
     - **关键镜头 (右侧终端)**: 此时迅速切换视线到 `server` 终端，展示滚动的日志：
       ```
       [API] Received chat request: "请分析一下肝硬化..."
       [MCP Client] Sending sampling request to Agent 2160...
       [MCP Client] Received response from Agent.
       ```
     - 页面开始流式输出回答，内容包含“Nexent Runtime Response”字样（证明来自后端）。

3. **展示 MCP 特性**
   - **输入**: “免疫组化 CK7(+) 代表什么？”
   - **观察**: 再次展示后端日志的实时响应，强调**无伪造 API 调用**，所有数据均来自 Docker 容器内的 Runtime。

### 第三部分：代码与配置审查 (展示合规性)
**旁白/字幕**：“最后，我们查看核心集成代码，验证 Nexent 平台的原生支持。”

1. **展示 Agent 配置**
   - 打开 `agent_pathology_knowledge_assistant.json`，快速滚动展示其庞大的配置细节（Prompt、Tools）。
   - 说明这是直接从 Nexent 平台导出的原始文件。

2. **展示 MCP 客户端代码**
   - 打开 `server/index.js`，高亮 `SSEClientTransport` 和 `mcpClient.connect` 代码块。
   - 证明使用了标准的 `@modelcontextprotocol/sdk`。

---

## ✅ 验收标准自查
录制结束前，请确认视频中包含了以下要素：
- [ ] Docker 容器运行状态 (`docker ps`)。
- [ ] 后端控制台的 MCP 连接成功日志。
- [ ] 前端对话时，后端控制台实时的 Request/Response 日志。
- [ ] 页面回复中包含 Agent ID 或 Runtime 标识。
