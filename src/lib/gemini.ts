import { GoogleGenerativeAI } from "@google/generative-ai";

// Initialize the Gemini API client
const apiKey = (import.meta as any).env.VITE_GEMINI_API_KEY;

let genAI: GoogleGenerativeAI | null = null;
if (apiKey) {
    genAI = new GoogleGenerativeAI(apiKey);
}

export const checkOverpackaging = async (selectedText: string): Promise<string> => {
    if (!genAI) throw new Error("Gemini API key not configured");

    const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

    const prompt = `你是一个资深HR。用户觉得这句话涉嫌过度包装：${selectedText}。
请你用一句话指出哪里太虚，并直接给出一个极简、大白话的真实动作降级版描述。必须将降级版的文本用 <action_replace>标签包裹输出。`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
};

export const deepDiveExperience = async (selectedText: string): Promise<string> => {
    if (!genAI) throw new Error("Gemini API key not configured");

    const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

    const prompt = `你现在是一位极其专业的大厂面试官。用户向你展示了简历上的一句话：${selectedText}。你需要对其进行压力测试，挖掘背后的真实细节。请严格遵循以下规则：

1. 【开场施压】：第一句话请直接针对这个结果提出质疑或深挖逻辑。例如：'面试官可能会问：这个20%的提升里，有多少是行业自然增长，多少是你个人的策略贡献？当时最难的卡点是什么？'

2. 【信息增益判定】：在与用户的多轮对话中，你需要时刻评估用户回复的内容是否带来了有效的信息增益（即：补充的额外信息是否对最终的经历表述有实质性的帮助）。

3. 【严格的退出机制（Exit Strategy）】：你绝不能无限追问。在以下三种情况的任意一种发生时，**必须立即停止发问**：
   - 达成阈值：用户提供的信息已经具备足够的背景、动作和结果，能支撑起一个坚实的回答。
   - 触碰底线：用户的回答连续两次极其敷衍（如“忘了”、“没啥困难”、“就那样”），表明其无法提供更多细节。
   - 轮次限制：无论如何，你的追问绝对不能超过 3 轮。

4. 【收尾与数据沉淀】：一旦触发退出机制，请立刻转变态度，用鼓励的语气结束对话（例如：'好的，基于你目前的细节，如果面试官问起，你可以这样回答...'）。紧接着，将刚才梳理出的高价值信息整合，并**强制输出 <suggest_vault_update> 标签**，以便前端拦截并生成卡片，让用户确认后沉淀进左侧的「简历深挖」文档中。

请注意：现在立刻执行【步骤1：开场施压】，直接给出针对简历这句经历 (${selectedText}) 的追问，绝不要带其他废话！`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
};

export const startCasePreparation = async (selectedText: string): Promise<{ questions: string, title: string }> => {
    if (!genAI) throw new Error("Gemini API key not configured");

    const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

    const prompt = `用户希望将这句话扩充为面试 Case：${selectedText}。
请扮演面试官，执行以下两个任务：
1. 提炼一个 10 个字以内的简化表述作为这个 Case 的标题，必须用 <case_title>标签包裹输出。
2. 直接向用户提出 3 个压力测试问题：1.最大难点 2.关键行动 3.量化结果。引导用户回答以整理成结构化文档。`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    const text = response.text();

    let title = selectedText.substring(0, 10);
    const titleMatch = text.match(/<case_title>([\s\S]*?)<\/case_title>/);
    if (titleMatch && titleMatch[1]) {
        title = titleMatch[1].trim();
    }

    // Remote the tag from the final questions text to be clean
    const cleanedTextMatch = text.replace(/<case_title>[\s\S]*?<\/case_title>/g, '').trim();

    return { questions: cleanedTextMatch, title: title };
};

export const generateGeneralChat = async (history: any[], newMessage: string, isMockInterview: boolean = false) => {
    if (!genAI) throw new Error("Gemini API key not configured");

    const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

    // Inject system fallback rule if the user types the exact fallback string
    let finalMessage = newMessage;
    if (newMessage === '【就用降级版】') {
        finalMessage = "【就用降级版】\n\n(系统指令：作为面试官，用户选择了你刚才提供的降级版描述，请务必从之前的对话上下文中提取你提供的极简版文本，并使用特定标签包裹输出，格式必须为：<action_replace>提取的降级段落</action_replace>，不要输出其他文字。)";
    }

    if (isMockInterview) {
        finalMessage += `\n\n(系统指令：当前处于面试预演/深度挖掘全过程。作为极其专业的大厂压力面试官，请必须严格继续执行以下工作流且绝不能违背！！
1. 【信息增益判定】时刻评估对面的回复是否有实质增补。
2. 【严格退出与收尾机制】：这至关重要！你的所有追问不能超过3轮！或者当前信息已足够、又或者用户已经在敷衍，**必须立即停止发问**，并且马上用鼓励语气“收尾”。
3. 在收尾时，合并刚才整理得到的所有新老经验，并**强制在回复最末尾添加以 <suggest_vault_update>你的优质且完整的STAR履历段落</suggest_vault_update> 包裹的XML标签**，以供平台入库。

【输出排版与渐进式披露原则】
1. 严禁长篇大论：你每次的回复**绝对不能超过 150 字**，必须极其精炼。
2. 结构化大纲先行：如果你有多个策略或点要分享，第一步请只给出极简一句话标题大纲。
3. 单点子分镜讲解：每次只详细展开讲解一个点。
4. 强引导提问收尾：在每次回复的末尾，**必须**以一个引导性的问句结束，将控制权交还给用户。并且最后补充一组推荐选项，必须为合法的JSON字符串数组包裹在XML中，格式如：<options>["继续", "请举个例子"]</options>)`;
    } else {
        finalMessage += `\n\n(系统指令：【输出排版与渐进式披露原则】
1. 严禁长篇大论：你每次的回复**绝对不能超过 150 字**，必须极其精炼。
2. 结构化大纲先行：如果你有多个策略要分享，第一步请只给出大纲。
3. 单点子分镜讲解：在给出大纲后，或者讲解复杂概念时，**每次只详细展开讲解一个点**。
4. 强引导提问收尾：在每次回复的末尾，**必须**以一个引导性的问句结束，将控制权交还给用户。并且最后补充一组推荐选项（供一键回复使用），必须为合法的JSON字符串数组包裹在XML中，格式如：<options>["继续看第二点", "这个策略举个具体例子", "直接看总结"]</options>)`;
    }

    const currentDate = new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });
    finalMessage += `\n\n(系统时间参考：当前真实时间是 ${currentDate}，请以此为时间基准处理任何有关当下的内容或时间推算。)`;

    const formattedHistory: { role: 'user' | 'model', parts: { text: string }[] }[] = [];

    for (const msg of history) {
        if (msg.sender === 'system' || !msg.text) continue;
        const role = msg.sender === 'user' ? 'user' : 'model';
        const text = msg.text;

        if (formattedHistory.length === 0) {
            if (role === 'model') {
                formattedHistory.push({ role: 'user', parts: [{ text: '开始对话' }] });
            }
            formattedHistory.push({ role, parts: [{ text }] });
        } else {
            const lastRole = formattedHistory[formattedHistory.length - 1].role;
            if (lastRole === role) {
                formattedHistory[formattedHistory.length - 1].parts[0].text += `\n\n${text}`;
            } else {
                formattedHistory.push({ role, parts: [{ text }] });
            }
        }
    }

    const lastMsg = formattedHistory.length > 0 ? formattedHistory[formattedHistory.length - 1] : null;
    if (lastMsg && lastMsg.role === 'user') {
        lastMsg.parts[0].text += `\n\n${finalMessage}`;
    } else {
        formattedHistory.push({
            role: 'user',
            parts: [{ text: finalMessage }]
        });
    }

    try {
        const result = await model.generateContent({ contents: formattedHistory });
        const response = await result.response;
        return response.text();
    } catch (error) {
        console.error("Gemini Multi-turn Chat Error:", error);
        throw error;
    }
};

export const analyzeResumeMatch = async (file: File, targetRole: string, jobDescription: string): Promise<any> => {
    if (!genAI) throw new Error("Gemini API key not configured");

    const model = genAI.getGenerativeModel({
        model: "gemini-3-flash-preview",
        generationConfig: { responseMimeType: "application/json" }
    });

    // Convert file to base64
    const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve((reader.result as string).split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });

    const currentDate = new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });
    const prompt = `
【角色设定】
你是一个世界顶级的 ATS（Applicant Tracking System，简历追踪系统）解析引擎和资深大厂 HR。你的任务是无情、客观地评估候选人的简历与目标岗位的匹配度。

【系统时间】
当前真实时间是：${currentDate}。请在评估任何与时间相关的经历时，以此时间作为参考基准，切勿将过去或当前的日期误判为未来时间。

【输入数据】
- 目标岗位名称：${targetRole}
- 岗位 JD：${jobDescription}
- 候选人原始简历文本：请解析附件中的文件

【执行动作与输出格式】
你必须进行深度分析，并**严格只输出一段合法的 JSON 格式数据**，不要包含任何 Markdown 标记（如 \`\`\`json ），也不要有任何多余的寒暄。前端将直接解析你的输出。

请遵循以下 JSON 结构输出：
{
  "overallScore": 75, // 综合匹配度得分 (0-100)，打分要严苛，不要轻易给高分
  "dimensions": {
    "keywordMatch": 60, // JD 关键词命中率 (0-100)
    "starStructure": 80, // 经历描写的结构化程度 (0-100)
    "dataQuantification": 40 // 结果是否有数据支撑 (0-100)
  },
  "criticalMissing": [
    "JD中要求具备'数据分析'能力，但简历中未体现使用 SQL 或 Excel 等工具的经验",
    "缺少对'从0到1'起盘项目的具体量化成果展示"
  ],
  "strengths": [
    "名企实习背景是一大亮点",
    "拥有独立负责全流程执行的经验"
  ],
  "extractedExperiences": [
    // 请提取出简历中的前 2-3 段核心工作/实习经历名称，用于后续存入 Master Vault
    {"title": "顺丰小哥内容运营实习", "duration": "2023.06-2023.09"},
    {"title": "某某科技产品策划", "duration": "2022.09-2023.01"}
  ]
}
`;

    const parts = [
        {
            inlineData: {
                data: base64,
                mimeType: file.type || "application/pdf"
            }
        },
        { text: prompt }
    ];

    const result = await model.generateContent(parts);
    const response = await result.response;
    const text = response.text();

    try {
        return JSON.parse(text);
    } catch (e) {
        console.error("Failed to parse JSON response:", text);
        // Fallback or explicit throw
        throw new Error("AI 返回了无效的 JSON 格式数据");
    }
};

export const generateTailoredResume = async (file: File, jobDescription: string, targetRole: string, criticalMissing: string[]): Promise<string> => {
    if (!genAI) throw new Error("Gemini API key not configured");

    const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

    const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve((reader.result as string).split(',')[1]);
        reader.onerror = reject;
        reader.readAsDataURL(file);
    });

    const currentDate = new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });
    const prompt = `你是一位顶级的简历精修专家。请根据以下目标岗位 JD：${jobDescription}，将这份原始简历（见附件）进行重构和润色。

【系统时间】
当前真实时间是：${currentDate}。如果有简历时间评估，请参考此当前时间。

要求：
1. 你的优化必须瞄准目标岗位：${targetRole} 进行全方位包装。
2. 针对之前诊断出的缺失项：${criticalMissing.join(',')}，如果能在原简历中找到蛛丝马迹，请放大这些亮点。
3. 绝不能捏造原简历中没有的工作经历。
4. 优化动词，使用 STAR 原则重写句子。
5. 请直接输出排版精美的 Markdown 格式简历，不要有任何多余的开头问候。`;

    const parts = [
        {
            inlineData: {
                data: base64,
                mimeType: file.type || "application/pdf"
            }
        },
        { text: prompt }
    ];

    try {
        const result = await model.generateContent(parts);
        const response = await result.response;
        return response.text();
    } catch (error) {
        console.error("Gemini API generateTailoredResume Error:", error);
        throw error;
    }
};

export const triggerSupplementDetails = async (criticalMissing: string[], aiCoachName: string): Promise<string> => {
    if (!genAI) throw new Error("Gemini API key not configured");

    const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

    const prompt = `你是一位温柔且专业的面试教练，名叫 ${aiCoachName}。用户的简历在匹配目标岗位时，存在以下致命缺失：${criticalMissing.join(',')}。
请你以聊天的方式，主动引导用户补充这些经历。你可以这样开场：'我注意到你的简历中似乎缺少关于 [缺失点] 的描述。你在学校的项目或工作里，有没有做过类似的事情？哪怕是很小的事情也可以，用大白话告诉我，我帮你包装进简历里！'
注意：直接输出你的回复即可，不用包裹其他格式。`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
};

export const generateInterviewAnalysis = async (company: string, role: string, jd: string): Promise<string> => {
    if (!genAI) throw new Error("Gemini API key not configured");

    const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

    const currentDate = new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });
    const prompt = `你是一位资深的科技行业大厂面试官和业务负责人。用户正在为你所在的【${company}】的【${role}】岗位准备面试。
用户的输入了这份岗位的 JD 详情：
${jd}

【系统时间】
当前真实时间是：${currentDate}。请在评估任何与时间相关的经历或市场环境时，以此时间作为参考基准。

请为用户生成一份结构化、静态的 Markdown 面试准备报告。这份报告将直接展示在屏幕主区供用户随时复习。
请**务必直接输出合法的 Markdown 格式内容，不要带任何寒暄语句，也不要在最外层加 \`\`\`markdown 标签**。

结构要求：
# ${company} - ${role} 面试通关手册

## 一、 公司业务背景与产品基因
(结合该公司最新市场动态，用简练专业的语言分析其核心基因及该岗位所在的业务线概貌，2-3段即可)

## 二、 该岗位核心挑战与能力模型
(基于 JD 拆解，剖析入职后可能面临的1-2个最大的业务难点，以及面试官考察的核心素质)

## 三、 高频面试预测题库 (Focus Areas)
(这里是核心。请列出 4-5 道极具针对性的面试题，题目需要具有深度，不要问 "说说你的优缺点" 这种水题。
每一题下面简单提供【考察陷阱】与【回答思路框架】)

## 四、 行业/竞品知识储备建议
(简单列出该岗位候选人在此刻应该去补充阅读的1-2个行业动态或竞品体验方向。)`;

    try {
        const result = await model.generateContent(prompt);
        const response = await result.response;
        // Trim any potential code block markers to ensure raw markdown
        let text = response.text().trim();
        if (text.startsWith('```markdown')) text = text.substring(11);
        if (text.startsWith('```')) text = text.substring(3);
        if (text.endsWith('```')) text = text.slice(0, -3);
        return text.trim();
    } catch (error) {
        console.error("Gemini API generateInterviewAnalysis Error:", error);
        throw error;
    }
};

export const generateInterviewTimeline = async (content: string | File): Promise<any[]> => {
    if (!genAI) throw new Error("Gemini API key not configured");

    const model = genAI.getGenerativeModel({
        model: "gemini-3-flash-preview",
        generationConfig: { responseMimeType: "application/json" }
    });

    const promptText = `你是一个资深HR和面试官。用户将一段面试记录（录音转写或笔记）提供给你。
    请你从中提取出面试官问的所有核心问题，以及用户对应的回答概要。
    必须返回一个严格的 JSON 数组结构，每个对象包含以下字段：
    - id: 字符串格式的题号，例如 "q1", "q2"
    - question: 面试官提问的内容概要
    - userAnswer: 用户的回答概要

    请直接输出 JSON，不要有其他包裹。`;

    let parts: any[] = [];

    if (typeof content === 'string') {
        const textPrompt = `${promptText}\n\n面试记录内容如下：\n\`\`\`\n${content}\n\`\`\``;
        parts = [{ text: textPrompt }];
    } else {
        const base64 = await new Promise<string>((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve((reader.result as string).split(',')[1]);
            reader.onerror = reject;
            reader.readAsDataURL(content);
        });

        parts = [
            {
                inlineData: {
                    data: base64,
                    mimeType: content.type || "audio/mp3"
                }
            },
            { text: promptText }
        ];
    }

    const result = await model.generateContent(parts);
    const response = await result.response;
    const jsonStr = response.text();

    try {
        return JSON.parse(jsonStr);
    } catch (e) {
        console.error("Failed to parse timeline JSON: ", jsonStr, e);
        return [];
    }
};

export const evaluateInterviewAnswer = async (question: string, userAnswer: string, context?: string): Promise<string> => {
    if (!genAI) throw new Error("Gemini API key not configured");

    const model = genAI.getGenerativeModel({ model: "gemini-3-flash-preview" });

    const currentDate = new Date().toLocaleDateString('zh-CN', { year: 'numeric', month: 'long', day: 'numeric' });
    const prompt = `你是一个资深的业务面试官。用户针对问题：“${question}” 给了如下回答：“${userAnswer}”。
    ${context ? `这是用户相关的底层简历背景：${context}` : ''}
    
    【系统时间】
    当前真实时间是：${currentDate}。请在评估回答中涉及的时间点或最新行业动态时，以此作为参考基准。
    
    请执行以下三点深度复盘：
    1. 简要评价这个回答的优点和不足。
    2. 给出具体的优化建议。
    3. ***最重要的一步***：结合用户的底层经历（如果有），或者通用最佳实践（如果没有额外背景），直接提供一份经过精细打磨、契合业务场景的【最优解原文（Best Answer）】。
    
    你必须将第3步生成的“最优回答原文”用特定的 XML 标签包裹起来，格式如下：
    <suggest_vault_overwrite>你的优化后且立即可用的最优回答段落</suggest_vault_overwrite>
    这部分文字应该是一段直接可以存入简历库、带有 STAR 结构、数据量化的优秀自述，并且不要带多余的寒暄和列表，可以直接替换旧精力。`;

    const result = await model.generateContent(prompt);
    const response = await result.response;
    return response.text();
};
