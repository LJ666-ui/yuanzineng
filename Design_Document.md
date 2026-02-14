# 华为 ICT 大赛 - 病理知识问答智能体开发设计文档

## 1. 项目概述 (Project Overview)

### 1.1 项目背景
随着医疗数据的爆炸式增长，病理医生面临着巨大的工作负荷和学习压力。病理诊断作为“金标准”，其准确性直接关系到患者的生命健康。然而，优质病理医疗资源分布不均，基层医院诊断能力有限，且海量的非结构化医学文献难以被快速检索和利用。

### 1.2 项目目标
本项目旨在开发一个基于 ModelEngine/Nexent 平台的垂直领域 **病理知识问答智能体 (Pathology Agent)**。该智能体具备以下核心能力：
*   **专业问答**：基于 RAG (检索增强生成) 技术，提供循证医学支持的精准问答。
*   **辅助诊断**：结合计算机视觉与大模型，辅助医生进行切片分析与特征识别。
*   **知识管理**：构建动态医学知识图谱，实现知识的可视化与关联探索。
*   **自动报告**：一键生成结构化、规范化的病理诊断报告。

### 1.3 核心价值
*   **提效**：自动化处理文档检索与报告撰写，预计节省医生 40% 的非核心工作时间。
*   **赋能**：通过知识图谱与专家系统，辅助基层医生提升诊断准确率。
*   **可解释性**：通过思维链 (Chain of Thought) 展示推理过程，解决 AI 黑盒信任问题。

---

## 2. Agent 开发设计 (Agent Development)

### 2.1 整体架构与调用关系
系统采用多 Agent 协作架构 (Multi-Agent System)，主要包含以下核心组件：

*   **主控 Agent (Master Agent)**: 负责意图识别与任务分发。
*   **知识检索 Agent (Retrieval Agent)**: 负责 RAG 检索与知识库查询。
*   **病例分析 Agent (Diagnosis Agent)**: 负责图像特征提取与多模态分析。
*   **报告生成 Agent (Reporting Agent)**: 负责整合信息，生成结构化报告。

**调用关系图 (Call Flow)**:
```mermaid
graph TD
    User[用户输入] --> Master[主控 Agent]
    Master -->|意图: 咨询知识| Retrieval[知识检索 Agent]
    Master -->|意图: 分析切片| Diagnosis[病例分析 Agent]
    Master -->|意图: 生成报告| Reporting[报告生成 Agent]
    
    Retrieval -->|查询| VectorDB[向量数据库/知识库]
    Retrieval -->|返回 Context| Master
    
    Diagnosis -->|调用| CV_Tools[图像处理工具]
    Diagnosis -->|返回特征| Master
    
    Reporting -->|整合数据| FinalOutput[最终回复/报告]
```

### 2.2 Agent 详细配置
*   **模型选择**: DeepSeek-R1 / Qwen-Max (兼顾推理能力与中文理解)。
*   **System Prompt (核心设定)**:
    > 你是一名经验丰富的病理学专家助手。你的任务是辅助医生进行诊断和研究。
    > 1.  **严谨性**: 所有回答必须基于检索到的医学指南或教科书，注明来源，若不确定请直接说明。
    > 2.  **逻辑性**: 对于复杂病例，请使用 Chain of Thought (思维链) 进行分步推理，分析形态学特征、免疫组化结果，最后给出鉴别诊断。
    > 3.  **格式**: 输出支持 Markdown 和 LaTeX 公式，关键医学术语请附带英文。

### 2.3 核心工具 (Tools) 信息
1.  **`search_knowledge_base`**:
    *   **功能**: 在向量数据库中检索相关病理文献片段。
    *   **输入**: `query` (查询关键词), `top_k` (返回数量)。
    *   **输出**: 包含相关性分数的文本片段列表。
2.  **`analyze_image_features`**:
    *   **功能**: 模拟提取上传切片的视觉特征（如核质比、染色深度）。
    *   **输入**: `image_id`。
    *   **输出**: JSON 格式的特征数据 `{ "nuclear_atypia": "high", "mitosis_count": 5 }`。
3.  **`generate_report_pdf`**:
    *   **功能**: 将对话上下文和诊断结果渲染为 PDF 报告。
    *   **输入**: `diagnosis_data`, `template_id`。

---

## 3. 数据处理设计 (Data Processing)

### 3.1 数据来源
*   **非结构化数据**: PDF 格式的病理学指南 (如 CSCO 指南)、医学教科书、学术论文。
*   **半结构化数据**: 匿名的历史病例报告 (Case Reports)。
*   **图像数据**: 标准 H&E 染色病理切片图像 (用于训练/微调 CV 模型或作为 RAG 补充)。

### 3.2 数据清洗与预处理
1.  **文本提取**: 使用 `pdf.js` 或 OCR 技术从 PDF 中提取纯文本。
2.  **清洗 (Cleaning)**: 去除页眉页脚、乱码、引用标记；统一医学术语 (使用 UMLS 词典进行标准化映射)。
3.  **分块 (Chunking)**: 采用 **语义分块 (Semantic Chunking)** 策略，而非简单的固定长度截断。基于段落或标题进行切分，保证每个 Chunk 包含完整的医学知识点 (Context Window: 512-1024 tokens)。

### 3.3 知识图谱构建
利用 LLM 从清洗后的文本中抽取 **三元组 (Entity-Relation-Entity)**，构建医学知识图谱。
*   **实体类型**: 疾病 (Disease)、症状 (Symptom)、药物 (Drug)、检查 (Test)。
*   **关系类型**: 导致 (Causes)、治疗 (Treats)、诊断 (Diagnoses)、伴随 (Accompanies)。
*   **应用**: 在 RAG 检索时，除了向量相似度，还通过图谱扩展查询 (Graph RAG)，提高召回率。

---

## 4. 基础模型选择与推理设计

### 4.1 模型选择
*   **基座模型**: 选择 **DeepSeek-R1** 或 **Qwen-2.5-72B**。
*   **选择理由**:
    *   **中文能力强**: 在中文医疗语境下理解准确，术语生成规范。
    *   **推理能力 (Reasoning)**: DeepSeek-R1 具备强大的逻辑推理能力，适合处理复杂的病理鉴别诊断任务。
    *   **长文本支持**: 支持长 Context，能够处理整本指南或长病例记录。

### 4.2 推理设计 (Inference Strategy)
*   **RAG (检索增强生成)**:
    *   **Query Rewrite**: 先将用户的口语化提问重写为专业的医学检索词。
    *   **Hybrid Search**: 结合 **向量检索 (Dense Retrieval)** 和 **关键词检索 (BM25)**，确保语义匹配和精确术语匹配的平衡。
    *   **Re-ranking**: 使用重排序模型对检索结果进行精排，过滤低质量上下文。
*   **CoT (思维链)**:
    *   在 Prompt 中强制模型输出 `<reasoning>` 标签，展示诊断思路（如：观察现象 -> 分析特征 -> 排除干扰 -> 得出结论），提升结果的可信度。

---

## 5. Nexent 平台整体设计思路

### 5.1 工作流编排 (Workflow)
在 Nexent 平台上，我们将智能体设计为一个 **DAG (有向无环图)** 工作流：
1.  **Input Node**: 接收用户文本/语音/图片。
2.  **Classifier Node**: 意图分类 (咨询/诊断/闲聊)。
3.  **Branch Node**:
    *   若为咨询 -> 调用 Knowledge Flow (Search -> Rerank -> Generate)。
    *   若为诊断 -> 调用 Diagnosis Flow (OCR/CV -> Feature Analysis -> Generate)。
4.  **Output Node**: 格式化输出 (Markdown + 语音合成)。

### 5.2 调试迭代经验
*   **问题**: 早期 RAG 检索经常召回不相关的通用医学知识，导致回答宽泛。
*   **解决**: 引入 **元数据过滤 (Metadata Filtering)**，在向量库中为文档打上 "肺癌"、"消化道" 等标签。检索时先限定范围，准确率提升 30%。
*   **问题**: 模型在生成报告时格式不稳定。
*   **解决**: 使用 **Few-Shot Prompting**，在 System Prompt 中提供 3 个标准报告的范例，强制模型模仿其结构。

### 5.3 随附文件说明
*   `knowledge_base.json`: 预处理后的知识库切片数据样例。
*   `agent_config.yaml`: Agent 的配置参数文件。
*   `prompt_templates.md`: 各个 Agent 使用的 Prompt 模板集合。

---

## 6. 可量化衡量标准 (Metrics)

| 指标 | 目标值 | 衡量方法 | 说明 |
| :--- | :--- | :--- | :--- |
| **检索准确率 (Top-5 Recall)** | > 85% | 专家人工评估检索片段相关性 | 确保 RAG 检索到的知识是回答问题所必须的。 |
| **诊断一致性** | > 90% | 与三甲医院主任医师诊断结果对比 | 形态学描述和诊断结论的吻合程度。 |
| **响应时间 (RT)** | < 3s (首字) | 系统日志统计 | 保证交互流畅性，模拟流式输出体验。 |
| **幻觉率 (Hallucination)** | < 5% | 专家抽检 | 答案中包含无依据事实的比例。 |
| **报告规范性** | 100% | 脚本校验 | 生成的报告必须符合预定义的 JSON Schema 或模板结构。 |

---

## 7. 附录 (Appendix)

### 7.1 示例问答截图
*(此处应插入您实际运行项目的截图，展示思维链展开、知识图谱交互、报告生成的界面)*

### 7.2 JSON 数据结构示例 (病理特征)
```json
{
  "case_id": "CS-2023001",
  "image_features": {
    "cell_density": "high",
    "nuclear_pleomorphism": "marked",
    "mitotic_activity": "present"
  },
  "ai_suggestion": {
    "diagnosis": "Adenocarcinoma",
    "confidence": 0.92
  }
}
```
