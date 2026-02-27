import React, { useState, useEffect, useRef } from 'react';
import { useVaultStore } from '../../store/vaultStore';
import { checkOverpackaging, deepDiveExperience, startCasePreparation, generateGeneralChat, evaluateInterviewAnswer } from '../../lib/gemini';
import { VaultUpdateCard } from './VaultUpdateCard';
import { VaultOverwriteCard } from './VaultOverwriteCard';

interface ChatMessage {
    id: string;
    sender: 'user' | 'ai';
    text: string;
    isTyping?: boolean;
}

export const AIAssistant: React.FC = () => {
    const { profile } = useVaultStore();
    const [messages, setMessages] = useState<ChatMessage[]>([
        {
            id: '1',
            sender: 'ai',
            text: `你好！我是你的专属求职辅导 ${useVaultStore.getState().profile.aiCoachName}。我可以帮你润色经历，或者进行面试预演。`
        }
    ]);
    const [input, setInput] = useState('');
    const [selectedText, setSelectedText] = useState<string | null>(null);
    const [isOpen, setIsOpen] = useState(true);
    const [isMockInterview, setIsMockInterview] = useState(false);

    // Voice-to-text states
    const [isRecording, setIsRecording] = useState(false);
    const [isSpeechSupported] = useState(() => 'SpeechRecognition' in window || 'webkitSpeechRecognition' in window);
    const recognitionRef = useRef<any>(null);
    const textBeforeRecordingRef = useRef<string>('');

    useEffect(() => {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
        if (SpeechRecognition) {
            const recognition = new SpeechRecognition();
            recognition.continuous = true;
            recognition.interimResults = true;
            recognition.lang = 'zh-CN';

            recognition.onstart = () => {
                setIsRecording(true);
            };

            recognition.onresult = (event: any) => {
                let currentInterim = '';
                let currentFinal = '';
                for (let i = event.resultIndex; i < event.results.length; ++i) {
                    if (event.results[i].isFinal) {
                        currentFinal += event.results[i][0].transcript;
                    } else {
                        currentInterim += event.results[i][0].transcript;
                    }
                }

                if (currentFinal) {
                    textBeforeRecordingRef.current += currentFinal;
                }

                setInput(textBeforeRecordingRef.current + currentInterim);
            };

            recognition.onerror = (event: any) => {
                console.error("Speech recognition error", event.error);
                setIsRecording(false);
            };

            recognition.onend = () => {
                setIsRecording(false);
            };

            recognitionRef.current = recognition;
        }
    }, [setInput]);

    const toggleRecording = () => {
        if (!isSpeechSupported) {
            alert('当前浏览器不支持语音输入，请使用 Chrome 或 Edge 浏览器。');
            return;
        }

        if (isRecording) {
            recognitionRef.current?.stop();
        } else {
            textBeforeRecordingRef.current = input; // store current input text
            try {
                recognitionRef.current?.start();
            } catch (e) {
                console.error(e);
            }
        }
    };
    const messagesEndRef = useRef<HTMLDivElement>(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    // Listen for actions dispatched from Workspace
    useEffect(() => {
        const handleAiAction = async (e: Event) => {
            setIsOpen(true);
            const customEvent = e as CustomEvent;
            const { action, text } = customEvent.detail;
            if (action === 'star') {
                setIsMockInterview(true);
            }

            // 1. Add User "intent" message
            const actionTextDisplay = action === 'overpackage' ? '真实性检测' : (action === 'add_case' ? '添加case准备' : '面试预演');
            const userMsgId = Date.now().toString();
            setMessages(prev => [...prev, { id: userMsgId, sender: 'user', text: `[动作: ${actionTextDisplay}] 作用于已选文本\n> ${text}` }]);

            // 2. Add AI "thinking" state
            const aiMsgId = (Date.now() + 1).toString();
            setMessages(prev => [...prev, { id: aiMsgId, sender: 'ai', text: '思考中...', isTyping: true }]);

            try {
                let aiResponse = '';
                if (action === 'overpackage') {
                    aiResponse = await checkOverpackaging(text);
                } else if (action === 'star') {
                    aiResponse = await deepDiveExperience(text);
                } else if (action === 'add_case') {
                    const result = await startCasePreparation(text);
                    aiResponse = `好的，我已经为你新建了 Case 准备区块。\n\n` + result.questions;
                    // Dispatch an event back to Workspace to actually create the block with the title
                    window.dispatchEvent(new CustomEvent('ai-create-case-block', {
                        detail: { titleText: result.title }
                    }));
                }

                setMessages(prev => prev.map(msg =>
                    msg.id === aiMsgId ? { ...msg, text: aiResponse, isTyping: false } : msg
                ));
            } catch (error) {
                console.error("AI Generation Error:", error);
                setMessages(prev => prev.map(msg =>
                    msg.id === aiMsgId ? { ...msg, text: "抱歉，调用 AI 模型失败，请检查网络或 API Key。", isTyping: false } : msg
                ));
            }
        };

        const handleTextSelected = (e: Event) => {
            const customEvent = e as CustomEvent;
            setSelectedText(customEvent.detail.text);
        };
        const handleTextDeselected = () => {
            setSelectedText(null);
        };

        const handleSupplementMessage = async (e: Event) => {
            setIsOpen(true);
            const customEvent = e as CustomEvent;
            const { text } = customEvent.detail;

            const userMsgId = Date.now().toString();
            setMessages(prev => [...prev, { id: userMsgId, sender: 'user', text: `[发起细节补充]\n> ${text}` }]);

            const aiMsgId = (Date.now() + 1).toString();
            setMessages(prev => [...prev, { id: aiMsgId, sender: 'ai', text: '思考中...', isTyping: true }]);

            try {
                // Pass current history (will be outdated inside the closure but it's okay for MVP, or we use a functional approach)
                setMessages(currentMessages => {
                    const historyToPass = currentMessages.filter(m => m.id !== userMsgId && m.id !== aiMsgId);

                    generateGeneralChat(historyToPass, text, isMockInterview).then(replyText => {
                        setMessages(prev2 => prev2.map(msg =>
                            msg.id === aiMsgId ? { ...msg, text: replyText, isTyping: false } : msg
                        ));
                    }).catch(err => {
                        console.error("AI Generation Error:", err);
                        setMessages(prev2 => prev2.map(msg =>
                            msg.id === aiMsgId ? { ...msg, text: "抱歉，API 连接失败或请求有误。", isTyping: false } : msg
                        ));
                    });
                    return currentMessages;
                });
            } catch (error) {
                console.error("AI Generation Error:", error);
            }
        };

        const handleStartMockInterview = () => {
            setIsOpen(true);
            setIsMockInterview(true);
            const aiMsgId = Date.now().toString();
            setMessages(prev => [...prev, {
                id: aiMsgId,
                sender: 'ai',
                text: "我已经为你整理好了面试准备手册！现在，你想针对哪道预测题进行模拟对练？直接回复我，或者让我来随机抽查你。"
            }]);
        };

        const handleEvaluateAnswer = async (e: Event) => {
            setIsOpen(true);
            const customEvent = e as CustomEvent;
            const { question, answer } = customEvent.detail;

            const userMsgId = Date.now().toString();
            setMessages(prev => [...prev, {
                id: userMsgId,
                sender: 'user',
                text: `[单点深度复盘]\n问题：${question}\n我的原回答：${answer}`
            }]);

            const aiMsgId = (Date.now() + 1).toString();
            setMessages(prev => [...prev, { id: aiMsgId, sender: 'ai', text: '正在进行深度复盘与重构...', isTyping: true }]);

            try {
                // Here we can fetch the context from the vault, e.g. active application or just a generic profile snippet.
                const vaultContext = useVaultStore.getState().applications.map(a => `${a.company} ${a.role}`).join(', ');

                const aiResponse = await evaluateInterviewAnswer(question, answer, vaultContext);

                setMessages(prev => prev.map(msg =>
                    msg.id === aiMsgId ? { ...msg, text: aiResponse, isTyping: false } : msg
                ));
            } catch (error) {
                console.error("AI Generation Error:", error);
                setMessages(prev => prev.map(msg =>
                    msg.id === aiMsgId ? { ...msg, text: "抱歉，API 连接失败或请求有误。", isTyping: false } : msg
                ));
            }
        };

        window.addEventListener('ai-action', handleAiAction);
        window.addEventListener('ai-supplement-message', handleSupplementMessage);
        window.addEventListener('text-selected', handleTextSelected);
        window.addEventListener('text-deselected', handleTextDeselected);
        window.addEventListener('ai-start-mock-interview', handleStartMockInterview);
        window.addEventListener('ai-evaluate-answer', handleEvaluateAnswer);

        return () => {
            window.removeEventListener('ai-action', handleAiAction);
            window.removeEventListener('ai-supplement-message', handleSupplementMessage);
            window.removeEventListener('text-selected', handleTextSelected);
            window.removeEventListener('text-deselected', handleTextDeselected);
            window.removeEventListener('ai-start-mock-interview', handleStartMockInterview);
            window.removeEventListener('ai-evaluate-answer', handleEvaluateAnswer);
        };
    }, [isMockInterview]);

    const sendMessage = async (userText: string) => {
        const newUserMsg = { id: Date.now().toString(), sender: 'user' as const, text: userText };
        setMessages(prev => [...prev, newUserMsg]);

        const aiMsgId = (Date.now() + 1).toString();
        setMessages(prev => [...prev, { id: aiMsgId, sender: 'ai', text: '...', isTyping: true }]);

        try {
            // Include passing the newly added user message to the LLM immediately
            const currentMessages = [...messages, newUserMsg];
            const replyText = await generateGeneralChat(currentMessages, userText, isMockInterview);

            setMessages(prev => prev.map(msg =>
                msg.id === aiMsgId ? { ...msg, text: replyText, isTyping: false } : msg
            ));
        } catch (error) {
            console.error("AI Generation Error:", error);
            setMessages(prev => prev.map(msg =>
                msg.id === aiMsgId ? { ...msg, text: "抱歉，API 连接失败或请求有误。", isTyping: false } : msg
            ));
        }
    };

    const handleSend = async () => {
        if (!input.trim()) return;
        const text = input.trim();
        setInput('');
        await sendMessage(text);
    };

    const handleReplace = (newText: string) => {
        window.dispatchEvent(new CustomEvent('ai-replace-text', { detail: { text: newText } }));
        setMessages(prev => [...prev, { id: Date.now().toString(), sender: 'system' as 'ai', text: '✅ 已替换成功' }]);
    };

    const handleCancelReplace = () => {
        window.dispatchEvent(new CustomEvent('ai-cancel-replace'));
        setMessages(prev => [...prev, { id: Date.now().toString(), sender: 'system' as 'ai', text: '❌ 已保留当前内容' }]);
    };

    const handleDeepDive = async (originalText: string) => {
        window.dispatchEvent(new CustomEvent('ai-cancel-replace'));
        setIsMockInterview(true);
        // Automatically send a user message and trigger the STAR flow
        const userMsgId = Date.now().toString();
        setMessages(prev => [...prev, { id: userMsgId, sender: 'user', text: `请对这部分经历进行面试预演：\n> ${originalText}` }]);

        const aiMsgId = (Date.now() + 1).toString();
        setMessages(prev => [...prev, { id: aiMsgId, sender: 'ai', text: '思考中...', isTyping: true }]);

        try {
            const aiResponse = await deepDiveExperience(originalText);
            setMessages(prev => prev.map(msg =>
                msg.id === aiMsgId ? { ...msg, text: aiResponse, isTyping: false } : msg
            ));
        } catch (error) {
            console.error("AI Generation Error:", error);
            setMessages(prev => prev.map(msg =>
                msg.id === aiMsgId ? { ...msg, text: "抱歉，API 连接失败。", isTyping: false } : msg
            ));
        }
    };

    // Helper to render message with potential Action Replace Card or Vault Update Card
    const renderMessageContent = (msgId: string, text: string) => {
        let displayText = text;
        let options: string[] = [];
        const isLastMessage = msgId === messages[messages.length - 1].id;

        const optionsMatch = displayText.match(/<options>([\s\S]*?)<\/options>/);
        if (optionsMatch) {
            displayText = displayText.replace(optionsMatch[0], '').trim();
            try {
                options = JSON.parse(optionsMatch[1].trim());
            } catch (e) {
                console.error("Failed to parse options JSON:", e);
            }
        }

        const replaceMatch = displayText.match(/<action_replace>([\s\S]*?)<\/action_replace>/);
        const vaultMatch = displayText.match(/<suggest_vault_update>([\s\S]*?)<\/suggest_vault_update>/);
        const overwriteMatch = displayText.match(/<suggest_vault_overwrite>([\s\S]*?)<\/suggest_vault_overwrite>/);

        const renderOptionsPills = () => {
            if (!isLastMessage || options.length === 0) return null;
            return (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '12px' }}>
                    {options.map((opt, idx) => (
                        <button
                            key={idx}
                            onClick={() => sendMessage(opt)}
                            className="px-3 py-1.5 text-sm rounded-full transition-colors"
                            style={{
                                backgroundColor: 'rgba(108, 92, 231, 0.15)',
                                color: 'var(--accent-primary)',
                                border: '1px solid rgba(108, 92, 231, 0.3)',
                                cursor: 'pointer'
                            }}
                            onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(108, 92, 231, 0.25)'}
                            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'rgba(108, 92, 231, 0.15)'}
                        >
                            {opt}
                        </button>
                    ))}
                </div>
            );
        };

        if (replaceMatch) {
            const beforeText = displayText.substring(0, replaceMatch.index);
            const afterText = displayText.substring(replaceMatch.index! + replaceMatch[0].length);
            const replacementText = replaceMatch[1].trim();

            return (
                <>
                    {beforeText && <div style={{ whiteSpace: 'pre-wrap' }}>{beforeText}</div>}
                    <div className="confirmation-card glass-panel" style={{ marginTop: '8px', padding: '12px', border: '1px solid var(--accent-primary)', borderRadius: '8px', background: 'rgba(108, 92, 231, 0.1)' }}>
                        <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginBottom: '8px' }}>👇 建议替换为：</div>
                        <div style={{ fontWeight: 500, color: 'var(--text-primary)', marginBottom: '12px', whiteSpace: 'pre-wrap' }}>{replacementText}</div>
                        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                            <button className="btn primary" style={{ padding: '4px 12px', fontSize: '12px' }} onClick={() => handleReplace(replacementText)}>✅ 替换当前内容</button>
                            <button className="btn secondary" style={{ padding: '4px 12px', fontSize: '12px' }} onClick={handleCancelReplace}>❌ 保留当前内容</button>
                            <button className="btn secondary" style={{ padding: '4px 12px', fontSize: '12px' }} onClick={() => handleDeepDive(replacementText)}>⭐ 面试预演</button>
                        </div>
                    </div>
                    {afterText && <div style={{ marginTop: '8px', whiteSpace: 'pre-wrap' }}>{afterText}</div>}
                    {renderOptionsPills()}
                </>
            );
        }

        if (vaultMatch) {
            const beforeText = displayText.substring(0, vaultMatch.index);
            const afterText = displayText.substring(vaultMatch.index! + vaultMatch[0].length);
            const extractedText = vaultMatch[1].trim();

            const handleUpdateComplete = () => {
                // Remove the XML tags from the message once action is taken so the card disappears or turns into success text
                setMessages(prev => prev.map(msg =>
                    msg.id === msgId ? { ...msg, text: displayText.replace(vaultMatch[0], '\n\n*(✅ 细节已归档至 Master Vault)*') } : msg
                ));
            };

            const handleUpdateIgnore = () => {
                setMessages(prev => prev.map(msg =>
                    msg.id === msgId ? { ...msg, text: displayText.replace(vaultMatch[0], '') } : msg
                ));
            }

            return (
                <>
                    {beforeText && <div style={{ whiteSpace: 'pre-wrap' }}>{beforeText}</div>}
                    <VaultUpdateCard
                        extractedText={extractedText}
                        onConfirmed={handleUpdateComplete}
                        onIgnored={handleUpdateIgnore}
                    />
                    {afterText && <div style={{ marginTop: '8px', whiteSpace: 'pre-wrap' }}>{afterText}</div>}
                    {renderOptionsPills()}
                </>
            );
        }

        if (overwriteMatch) {
            const beforeText = displayText.substring(0, overwriteMatch.index);
            const afterText = displayText.substring(overwriteMatch.index! + overwriteMatch[0].length);
            const replacementText = overwriteMatch[1].trim();

            const handleOverwriteComplete = () => {
                setMessages(prev => prev.map(msg =>
                    msg.id === msgId ? { ...msg, text: displayText.replace(overwriteMatch[0], '\n\n*(✅ 优化版本已合并至经历库)*') } : msg
                ));
            };

            const handleOverwriteIgnore = () => {
                setMessages(prev => prev.map(msg =>
                    msg.id === msgId ? { ...msg, text: displayText.replace(overwriteMatch[0], '') } : msg
                ));
            };

            return (
                <>
                    {beforeText && <div style={{ whiteSpace: 'pre-wrap' }}>{beforeText}</div>}
                    <VaultOverwriteCard
                        suggestedText={replacementText}
                        onConfirmed={handleOverwriteComplete}
                        onIgnored={handleOverwriteIgnore}
                    />
                    {afterText && <div style={{ marginTop: '8px', whiteSpace: 'pre-wrap' }}>{afterText}</div>}
                    {renderOptionsPills()}
                </>
            );
        }

        return (
            <>
                <div style={{ whiteSpace: 'pre-wrap' }}>{displayText}</div>
                {renderOptionsPills()}
            </>
        );
    };

    const renderAvatar = (avatarStr: string) => {
        if (avatarStr?.startsWith('data:image') || avatarStr?.startsWith('http') || avatarStr?.startsWith('blob')) {
            return <img src={avatarStr} alt="avatar" style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: '50%' }} />;
        }
        return avatarStr;
    };

    return (
        <>
            {!isOpen && (
                <div style={{ position: 'fixed', top: '16px', right: '20px', zIndex: 100 }}>
                    <button
                        onClick={() => setIsOpen(true)}
                        className="rounded-md px-3 py-2 flex items-center justify-center transition-colors"
                        style={{ color: 'var(--text-secondary)', background: 'var(--bg-primary)', fontSize: '15px', cursor: 'pointer', border: 'none', boxShadow: '0 4px 6px rgba(0,0,0,0.1)' }}
                        onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)'}
                        onMouseLeave={e => e.currentTarget.style.backgroundColor = 'var(--bg-primary)'}
                        title="唤起 AI"
                    >
                        <span style={{ marginRight: '8px', fontSize: '18px' }}>💬</span> 唤起 AI
                    </button>
                </div>
            )}
            <aside
                className="ai-chat glass-panel"
                style={{
                    width: isOpen ? '360px' : '0px',
                    borderLeft: isOpen ? '1px solid var(--glass-border)' : 'none',
                    transition: 'width 0.3s ease',
                    overflow: 'hidden',
                    flexShrink: 0
                }}
            >
                <div style={{ width: '360px', height: '100%', display: 'flex', flexDirection: 'column' }}>
                    <div className="chat-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', position: 'relative' }}>
                        <h3 style={{ display: 'flex', alignItems: 'center', gap: '8px', margin: 0 }}>
                            <div className="avatar" style={{ width: '24px', height: '24px' }}>{renderAvatar(profile.aiCoachAvatar)}</div>
                            {profile.aiCoachName}
                        </h3>
                        <div style={{ position: 'absolute', top: '28px', right: '30px', zIndex: 100, transform: 'translateY(-50%)' }}>
                            <button className="toggle-btn" onClick={() => setIsOpen(false)} title="收起 AI">
                                ▶
                            </button>
                        </div>
                    </div>

                    <div className="chat-history">
                        {messages.map(msg => (
                            <div key={msg.id} className={`message ${msg.sender}`}>
                                {msg.sender === 'ai' && <div className="avatar">{renderAvatar(profile.aiCoachAvatar)}</div>}
                                <div className={`message-bubble ${msg.isTyping ? 'typing' : ''}`}>
                                    {renderMessageContent(msg.id, msg.text)}
                                </div>
                                {msg.sender === 'user' && <div className="avatar user">{renderAvatar(profile.userAvatar)}</div>}
                            </div>
                        ))}
                        <div ref={messagesEndRef} />
                    </div>

                    <div className="chat-input-area" style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingBottom: '24px' }}>
                        {selectedText && (
                            <div className="selection-hint" style={{ marginBottom: 0, alignSelf: 'flex-start' }}>
                                📑 已选中 {selectedText.split(/\s+/).filter(w => w.length > 0).length} 个词
                            </div>
                        )}
                        <div style={{ position: 'relative', display: 'flex', alignItems: 'center', width: '100%' }}>
                            <input
                                type="text"
                                placeholder="问我任何问题..."
                                className="chat-input"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                                style={{ paddingRight: '84px', width: '100%' }}
                            />
                            <div style={{ position: 'absolute', right: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                                <button
                                    onClick={toggleRecording}
                                    title={isSpeechSupported ? "语音输入" : "当前浏览器不支持语音输入"}
                                    style={{
                                        background: 'transparent',
                                        border: 'none',
                                        cursor: isSpeechSupported ? 'pointer' : 'not-allowed',
                                        opacity: isSpeechSupported ? 1 : 0.6,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'center',
                                        width: '28px',
                                        height: '28px',
                                        color: isRecording ? '#ef4444' : 'var(--text-secondary)',
                                        transition: 'all 0.2s',
                                        animation: isRecording ? 'pulse 2s infinite' : 'none'
                                    }}
                                >
                                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        {isRecording ? (
                                            <rect x="6" y="6" width="12" height="12" rx="2" ry="2" fill="currentColor"></rect>
                                        ) : (
                                            <>
                                                <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z"></path>
                                                <path d="M19 10v2a7 7 0 0 1-14 0v-2"></path>
                                                <line x1="12" y1="19" x2="12" y2="22"></line>
                                            </>
                                        )}
                                    </svg>
                                </button>
                                <button className="send-btn" onClick={handleSend} style={{ position: 'static', transform: 'none', background: 'var(--accent-primary)', opacity: input.trim() ? 1 : 0.6 }}>
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <line x1="5" y1="12" x2="19" y2="12"></line>
                                        <polyline points="12 5 19 12 12 19"></polyline>
                                    </svg>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
                <style>{`
                    @keyframes pulse {
                        0%, 100% { opacity: 1; }
                        50% { opacity: 0.5; }
                    }
                `}</style>
            </aside>
        </>
    );
};
