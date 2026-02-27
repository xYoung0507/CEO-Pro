## 项目简介

CEO Pro Resume Vault 是一个基于 React + Vite + TypeScript 构建的 **AI 求职辅导/简历工作台**。  
它聚焦于中文用户的求职场景，结合 Gemini 大模型，帮助你：

- 管理和保存多份简历、投递记录与岗位信息
- 对简历进行 ATS 视角的匹配度诊断与打分
- 基于 JD 自动生成/优化针对性的简历内容（Markdown 格式）
- 在编辑器中选中句子，一键触发 AI 进行「降级去水」「深挖细节」「生成 Case」
- 进行语音驱动的 AI 面试预演、问答与回答评估，并将优秀回答沉淀进“深挖仓库”

前端 UI 采用深色玻璃拟态风格，左侧为求职信息侧边栏，中间为工作区，右侧为 AI 助手聊天与指挥台。

## 主要技术栈

- **框架与构建**
  - React 18
  - TypeScript
  - Vite
- **状态管理**
  - Zustand（含 `persist` 中间件，使用 `localStorage` 做本地数据持久化）
- **AI 能力**
  - `@google/generative-ai`（Gemini 3 Flash / Gemini 2.x 等模型）
- **其他**
  - `marked`：将 Markdown 简历渲染为 HTML
  - `dompurify`：对 AI 生成/Markdown 转 HTML 的内容进行安全过滤
  - `framer-motion`：部分动效与过渡动画

## 功能模块概览

- **全局布局**
  - `App.tsx`：整体布局容器，控制侧边栏开关与当前主视图 `ActiveView`
  - `index.css`：深色主题 + 玻璃拟态风格 + 三列布局（Sidebar / Workspace / AI 助手）

- **类型与数据模型（`src/types/index.ts`）**
  - `Experience` / `Highlight`：经历与亮点（支持 STAR 深挖）
  - `JobDescription`：岗位 JD 文本与结构化要求
  - `InterviewPrep` / `InterviewReview`：面试准备与面试复盘
  - `JobApplication`：具体投递（公司、岗位、定制简历等）
  - `UserProfile`：用户与 AI 教练的基础信息
  - `ActiveView`：工作区当前视图状态（欢迎页、简历列表、深挖页、分析报告、单个投递、面试准备、面试复盘）

- **本地数据仓库（`src/store/vaultStore.ts`）**
  - 使用 Zustand + `persist` 将数据存入 `localStorage`，key 为 `ceo-pro-vault-storage`
  - 维护：
    - 用户画像 `profile`
    - 经验列表 `experiences`
    - 岗位 JD 列表 `jds`
    - 面试准备 `preps`
    - 面试复盘 `reviews`
    - 投递记录 `applications`
  - 提供一系列 Action（`addExperience` / `updateApplication` / `updateApplicationRole` / `clearVault` 等），供侧边栏和工作区调用

- **侧边栏（`src/components/layout/Sidebar.tsx`）**
  - 顶部固定入口：
    - 「我的简历 My Resumes」
    - 「简历深挖 Deep Dive」
  - 中部为「我的求职 My Applications」树状结构：
    - 以岗位角色 `role` 分组为“文件夹”
    - 支持拖拽在同一岗位内排序、拖动到其它岗位文件夹归类
    - 支持新建文件夹/文档、重命名、删除等操作
  - 通过更新 `ActiveView` 切换当前工作区展示的文档/报告

- **工作区（`src/components/layout/Workspace.tsx`）**
  - 根据 `activeView.type` 渲染不同视图：
    - `welcome`：欢迎页 `WelcomeScreen`
    - `resumes`：简历网格视图 `ResumeGridView`
    - `deep_dive`：深挖文档视图 `DeepDiveDocumentView`
    - `analysis_loading` / `analysis_report`：上传简历后，调用 AI 诊断并展示分析报告 `DiagnosticReport`
    - `application`：查看/编辑单个投递文档（含添加 JD / 添加面试复盘入口）
  - 负责富文本编辑区的 DOM 交互：
    - 监听用户文本选择，触发自定义事件 `text-selected`
    - 接收 AI 助手发回的事件（如 `ai-replace-text` / `ai-create-case-block`）对文档进行插入/替换与高亮

- **AI 助手（`src/components/layout/AIAssistant.tsx`）**
  - 固定在右侧，包含：
    - 文本对话
    - 选中文本后的快捷操作（降级、深挖、Case 准备）
    - 语音输入（浏览器 SpeechRecognition）
    - 面试预演模式（严格的多轮问答与退出机制）
    - 对用户面试回答进行评估 (`evaluateInterviewAnswer`)
  - 通过监听以下自定义事件与 Workspace 联动：
    - `ai-action`：对选中文本执行降级/深挖/Case
    - `ai-supplement-message`：发起细节补充对话
    - `ai-start-mock-interview`：进入模拟面试模式
    - `ai-evaluate-answer`：对具体问答进行打分与重构建议

- **Gemini 集成（`src/lib/gemini.ts`）**
  - 核心依赖：`@google/generative-ai`
  - 通过 `import.meta.env.VITE_GEMINI_API_KEY` 读取 API Key（运行前需在 `.env` 中配置）
  - 主要导出方法：
    - `checkOverpackaging(selectedText)`：检测句子是否“过度包装”，并给出 `<action_replace>` 包裹的降级版描述
    - `deepDiveExperience(selectedText)`：面试官视角深挖一句经历，按流程输出，并用 `<suggest_vault_update>` 标签提醒前端沉淀到“深挖仓库”
    - `startCasePreparation(selectedText)`：为选中的经历生成 Case 标题（`<case_title>`）与 3 个压力测试问题
    - `generateGeneralChat(history, newMessage, isMockInterview)`：通用多轮对话 + 面试模式控制（含字数限制、结构约束与 `<options>` 建议项）
    - `analyzeResumeMatch(file, targetRole, jobDescription)`：对上传简历做 ATS 视角分析，返回结构化 JSON（匹配度得分、维度拆解、关键缺失点、优势列表、抽取的核心经历）
    - `generateTailoredResume(file, jobDescription, targetRole, criticalMissing)`：基于原始简历 + JD + 缺失点，生成针对性的 Markdown 格式定制简历

## 运行与开发

### 环境要求

- Node.js 18+（建议使用 18 或 20）
- npm 或 pnpm / yarn（项目当前自带 `package-lock.json`，推荐使用 npm）
- 一个可用的 **Gemini API Key**

### 安装依赖

在 `CEO-Pro` 目录下执行：

```bash
npm install
```

### 配置环境变量

在项目根目录创建 `.env` 文件（或 `.env.local`），内容类似：

```bash
VITE_GEMINI_API_KEY=你的_Gemini_API_Key
```

> **注意**：不要把 `.env` 提交到版本库，`.gitignore` 已经默认忽略。

### 启动开发环境

```bash
npm run dev
```

默认会使用 Vite 在本地开启开发服务器（通常是 `http://localhost:5173`），打开浏览器即可访问。

### 构建与预览

```bash
npm run build   # 进行生产构建
npm run preview # 本地预览构建产物
```

## 项目结构（简要）

```text
CEO-Pro/
  ├─ index.html               # 应用入口 HTML（挂载 React，语言为 zh）
  ├─ package.json             # 依赖与脚本
  ├─ tsconfig*.json           # TypeScript 配置
  ├─ vite.config.ts           # Vite 配置
  ├─ models.json              # Gemini / Gemma 等模型元信息
  └─ src/
      ├─ main.tsx             # React 根节点挂载
      ├─ App.tsx              # 三列布局 + 视图切换
      ├─ index.css            # 全局样式 & 玻璃拟态 UI
      ├─ types/               # 业务领域类型定义
      ├─ store/               # Zustand 状态与本地持久化
      └─ components/
          └─ layout/          # Sidebar / Workspace / AI 助手 等主要界面组件
```

## 部署建议

- 默认是一个纯前端 SPA，可直接部署到任意支持静态文件的服务：
  - Vercel / Netlify / Cloudflare Pages
  - GitHub Pages / 自建 Nginx 静态站点 等
- 由于依赖浏览器访问 Gemini API，请确保：
  - 已正确配置 `VITE_GEMINI_API_KEY`
  - 部署域名在 Google AI Studio 控制台中允许调用（如有相关限制）

## 注意事项

- 所有求职数据默认存储在浏览器 `localStorage` 中，**清理浏览器数据会导致本地“简历仓库/面试记录”丢失**，如需长期保存建议定期导出。
- AI 输出的建议与改写仅供参考，实际投递与面试前请自行审阅，确保内容真实、符合个人情况和求职要求。
