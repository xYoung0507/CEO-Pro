import React, { useState, useEffect, useRef } from 'react';
import { marked } from 'marked';
import { useVaultStore } from '../../store/vaultStore';
import { ActiveView } from '../../types';
import { FloatingToC } from './FloatingToC';
import { WelcomeScreen } from './WelcomeScreen';
import { LoadingScreen } from './LoadingScreen';
import { DiagnosticReport } from './DiagnosticReport';
import { ResumeGridView } from './ResumeGridView';
import { DeepDiveDocumentView } from './DeepDiveDocumentView';
import { generateTailoredResume, triggerSupplementDetails } from '../../lib/gemini';
import { InterviewPrepModal } from './InterviewPrepModal';
import { InterviewPrepView } from './InterviewPrepView';
import { InterviewReviewModal } from './InterviewReviewModal';
import { InterviewReviewView } from './InterviewReviewView';

interface WorkspaceProps {
    activeView: ActiveView;
    setActiveView: (view: ActiveView) => void;
}

export const Workspace: React.FC<WorkspaceProps> = ({ activeView, setActiveView }) => {
    const [menuPosition, setMenuPosition] = useState({ x: 0, y: 0 });
    const [showMenu, setShowMenu] = useState(false);
    const [showPrepModal, setShowPrepModal] = useState(false);
    const [showReviewModal, setShowReviewModal] = useState(false);
    const [showAddMenu, setShowAddMenu] = useState(false);
    const editorRef = useRef<HTMLDivElement>(null);
    const savedRangeRef = useRef<Range | null>(null);

    // Handle text selection
    useEffect(() => {
        const handleSelection = () => {
            const selection = window.getSelection();

            if (selection && selection.toString().trim().length > 0 && editorRef.current?.contains(selection.anchorNode)) {
                const range = selection.getRangeAt(0);
                const rect = range.getBoundingClientRect();

                // Position menu above the selection
                setMenuPosition({
                    x: rect.left + window.scrollX + (rect.width / 2),
                    y: rect.top + window.scrollY - 10
                });
                savedRangeRef.current = range.cloneRange();
                setShowMenu(true);
                window.dispatchEvent(new CustomEvent('text-selected', { detail: { text: selection.toString().trim() } }));
            } else {
                // Debounce hiding menu slightly to allow clicking menu items
                setTimeout(() => setShowMenu(false), 150);
                window.dispatchEvent(new CustomEvent('text-deselected'));
            }
        };

        document.addEventListener('mouseup', handleSelection);

        // Listeners for AI replacement actions
        const handleReplaceText = (e: Event) => {
            const customEvent = e as CustomEvent;
            const newText = customEvent.detail.text;

            if (savedRangeRef.current) {
                const range = savedRangeRef.current;
                range.deleteContents();

                // Wrap in a span to briefly highlight if desired
                const span = document.createElement('span');
                span.className = 'hl-success transition-all';
                span.textContent = newText;

                range.insertNode(span);

                // Remove highlight class after animation
                setTimeout(() => {
                    span.classList.remove('hl-success', 'transition-all');
                    // Optional: unwrap span, but keeping it is fine for MVP
                }, 2000);

                // Clear
                window.getSelection()?.removeAllRanges();
                savedRangeRef.current = null;
            }
        };

        const handleCancelReplace = () => {
            window.getSelection()?.removeAllRanges();
            savedRangeRef.current = null;
        };

        const handleCreateCaseBlock = (e: Event) => {
            const customEvent = e as CustomEvent;
            const { titleText } = customEvent.detail;

            if (editorRef.current) {
                const newBlock = document.createElement('div');
                newBlock.className = 'content-block empty-block';
                newBlock.contentEditable = 'true';
                newBlock.setAttribute('data-placeholder', "输入 '/' 唤起快捷菜单");

                const titleElement = document.createElement('h3');
                titleElement.textContent = `[Case Prep] ${titleText}`;
                titleElement.style.color = 'var(--accent-primary)';

                const contentBlocksContainer = editorRef.current.querySelector('.content-blocks');
                if (contentBlocksContainer) {
                    const lastEmptyBlock = contentBlocksContainer.querySelector('.empty-block:last-child');
                    if (lastEmptyBlock) {
                        contentBlocksContainer.insertBefore(titleElement, lastEmptyBlock);
                        contentBlocksContainer.insertBefore(newBlock, lastEmptyBlock);
                    } else {
                        contentBlocksContainer.appendChild(titleElement);
                        contentBlocksContainer.appendChild(newBlock);
                    }
                } else {
                    editorRef.current.appendChild(titleElement);
                    editorRef.current.appendChild(newBlock);
                }
            }
        };

        window.addEventListener('ai-replace-text', handleReplaceText);
        window.addEventListener('ai-cancel-replace', handleCancelReplace);
        window.addEventListener('ai-create-case-block', handleCreateCaseBlock);

        return () => {
            document.removeEventListener('mouseup', handleSelection);
            window.removeEventListener('ai-replace-text', handleReplaceText);
            window.removeEventListener('ai-cancel-replace', handleCancelReplace);
            window.removeEventListener('ai-create-case-block', handleCreateCaseBlock);
        };
    }, []);


    const handleOptimize = async (filePayload: { file: File, targetRole: string, jobDescription: string }, criticalMissing: string[]) => {
        try {
            console.log("Optimization Payload:", filePayload, criticalMissing);
            const tailoredMarkdown = await generateTailoredResume(filePayload.file, filePayload.jobDescription, filePayload.targetRole, criticalMissing);

            // Create a new master vault category (application)
            const newAppId = Date.now().toString();
            useVaultStore.getState().addApplication({
                id: newAppId,
                company: '定制投递',
                role: filePayload.targetRole,
                updatedAt: new Date().toISOString(),
                tailoredResume: tailoredMarkdown,
                contentHtml: marked.parse(tailoredMarkdown) as string
            });

            // Switch view
            setActiveView({ type: 'application', appId: newAppId });
        } catch (e) {
            console.error("Optimize Error Details: ", e);
            // alert("生成简历失败，请重试！");
        }
    };

    const handleSupplement = async (criticalMissing: string[]) => {
        try {
            const aiCoachName = useVaultStore.getState().profile.aiCoachName;
            const promptMsg = await triggerSupplementDetails(criticalMissing, aiCoachName);
            window.dispatchEvent(new CustomEvent('ai-supplement-message', { detail: { text: promptMsg } }));
        } catch (e) {
            console.error(e);
            alert("发起补充细节对话失败！");
        }
    };

    if (activeView.type === 'welcome') {
        return (
            <main className="workspace" style={{ background: 'transparent' }}>
                <WelcomeScreen setActiveView={setActiveView} />
            </main>
        );
    }

    if (activeView.type === 'resumes') {
        return (
            <main className="workspace" style={{ padding: 0, display: 'flex', flexDirection: 'column', width: '100%', height: '100%', overflow: 'hidden' }}>
                <ResumeGridView setActiveView={setActiveView} />
            </main>
        );
    }

    if (activeView.type === 'deep_dive' || activeView.type === 'application') {
        const isJobDoc = activeView.type === 'application' && !useVaultStore.getState().applications.find(a => a.id === activeView.appId)?.tailoredResume;

        return (
            <main className="workspace" style={{ padding: 0, display: 'flex', flexDirection: 'column', width: '100%', height: '100%', overflow: 'hidden' }}>
                {isJobDoc && (
                    <div className="workspace-header" style={{ position: 'absolute', top: 0, right: 0, zIndex: 10, padding: '16px', background: 'transparent' }}>
                        <div style={{ position: 'relative' }}>
                            <button
                                className="btn primary outline"
                                style={{ boxShadow: '0 4px 6px rgba(0,0,0,0.1)', display: 'flex', alignItems: 'center', gap: '4px' }}
                                onClick={() => setShowAddMenu(!showAddMenu)}
                            >
                                <span>添加</span>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ transform: showAddMenu ? 'rotate(180deg)' : 'none', transition: 'transform 0.2s' }}><polyline points="6 9 12 15 18 9"></polyline></svg>
                            </button>

                            {showAddMenu && (
                                <div className="glass-panel" style={{ position: 'absolute', top: '100%', right: 0, marginTop: '8px', zIndex: 20, minWidth: '150px', borderRadius: '8px', overflow: 'hidden', boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.1)', display: 'flex', flexDirection: 'column' }}>
                                    <button
                                        className="dropdown-item"
                                        onClick={() => { setShowPrepModal(true); setShowAddMenu(false); }}
                                        style={{ padding: '10px 16px', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', color: 'var(--text-primary)' }}
                                    >
                                        📄 添加岗位详情
                                    </button>
                                    <button
                                        className="dropdown-item"
                                        onClick={() => { setShowReviewModal(true); setShowAddMenu(false); }}
                                        style={{ padding: '10px 16px', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', color: 'var(--text-primary)' }}
                                    >
                                        🎙️ 添加面试复盘
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                )}
                <DeepDiveDocumentView appId={activeView.type === 'application' ? activeView.appId : undefined} setActiveView={setActiveView} />
                {showPrepModal && (
                    <InterviewPrepModal
                        onClose={() => setShowPrepModal(false)}
                        onSubmit={(prepId) => {
                            setShowPrepModal(false);
                            setActiveView({ type: 'interview_prep', prepId });
                        }}
                    />
                )}
                {showReviewModal && activeView.type === 'application' && (
                    <InterviewReviewModal
                        appId={activeView.appId}
                        onClose={() => setShowReviewModal(false)}
                        onSubmit={(reviewId) => {
                            setShowReviewModal(false);
                            setActiveView({ type: 'interview_review', reviewId });
                        }}
                    />
                )}
            </main>
        );
    }

    if (activeView.type === 'analysis_loading') {
        return (
            <main className="workspace">
                <LoadingScreen />
            </main>
        );
    }

    if (activeView.type === 'analysis_report') {
        return (
            <main className="workspace" style={{ overflowY: 'auto' }}>
                <DiagnosticReport
                    data={activeView.data}
                    onOptimize={() => handleOptimize(activeView.filePayload, activeView.data.criticalMissing)}
                    onSupplement={() => handleSupplement(activeView.data.criticalMissing)}
                />
            </main>
        );
    }

    if (activeView.type === 'interview_prep') {
        return (
            <main className="workspace" style={{ padding: 0, display: 'flex', flexDirection: 'column', width: '100%', height: '100%', overflow: 'hidden' }}>
                <InterviewPrepView prepId={activeView.prepId} setActiveView={setActiveView} />
            </main>
        );
    }

    if (activeView.type === 'interview_review') {
        return (
            <main className="workspace" style={{ padding: 0, display: 'flex', flexDirection: 'column', width: '100%', height: '100%', overflow: 'hidden' }}>
                <InterviewReviewView reviewId={activeView.reviewId} setActiveView={setActiveView} />
            </main>
        );
    }

    return (
        <main className="workspace">
            <header className="workspace-header">
                <h1>{activeView.type === 'vault' ? 'Master Vault 经历首选项' : '面板'}</h1>
                <div className="header-actions">
                    <button className="btn primary">+ 新建</button>
                    <button
                        className="btn secondary"
                        onClick={() => alert('正在处理 PDF/Word 导出... \n[演示功能：在完整应用中，这会使用 html2pdf.js 或后端生成器将当前文档转换为兼容 ATS 系统的格式。]')}
                    >
                        导出文档
                    </button>
                </div>
            </header>

            <div className="workspace-content notion-wrapper">
                <div className="document-editor notion-style-editor" ref={editorRef}>
                    {activeView.type === 'vault' && (
                        <div className="content-blocks">
                            <div className="content-block" contentEditable suppressContentEditableWarning>
                                <h2 className="doc-title">Product Manager @ TechCorp (2022-2024)</h2>
                                <p>
                                    Led the development of a B2B SaaS platform from scratch.
                                    <span className="hl-demo"> I orchestrated a cross-functional team of 15 engineers and designers to deliver the MVP ahead of schedule, resulting in a 300% increase in early adopter sign-ups.</span>
                                    We successfully integrated the new payment gateway using Stripe API, reducing churn by 15% within the first quarter.
                                </p>
                            </div>
                            <div className="content-block empty-block" contentEditable suppressContentEditableWarning data-placeholder="输入 '/' 唤起快捷菜单"></div>
                        </div>
                    )}
                </div>

                {/* 悬浮目录组件 */}
                <FloatingToC containerRef={editorRef} />
            </div>

            {/* Floating Action Menu triggered by text selection */}
            {showMenu && (
                <div
                    className="floating-menu glass-panel"
                    style={{
                        left: `${menuPosition.x}px`,
                        top: `${menuPosition.y}px`,
                        transform: 'translate(-50%, -100%)'
                    }}
                >
                    <div className="rich-text-toolbar" style={{ display: 'flex', alignItems: 'center', padding: '4px', gap: '2px' }}>
                        <button className="toolbar-btn" onClick={() => document.execCommand('formatBlock', false, 'H1')} title="Heading 1" style={{ fontWeight: 700, fontSize: '15px' }}>H1</button>
                        <button className="toolbar-btn" onClick={() => document.execCommand('formatBlock', false, 'H2')} title="Heading 2" style={{ fontWeight: 600, fontSize: '14px' }}>H2</button>
                        <div className="toolbar-divider" style={{ width: '1px', height: '16px', background: 'var(--glass-border)', margin: '0 4px' }}></div>
                        <button className="toolbar-btn" onClick={() => document.execCommand('bold', false)} title="加粗 (Ctrl+B)" style={{ fontWeight: 'bold' }}>B</button>
                        <button className="toolbar-btn" onClick={() => document.execCommand('underline', false)} title="下划线 (Ctrl+U)" style={{ textDecoration: 'underline' }}>U</button>
                        <div className="toolbar-divider" style={{ width: '1px', height: '16px', background: 'var(--glass-border)', margin: '0 4px' }}></div>
                        <div style={{ position: 'relative', display: 'flex' }}>
                            <button className="toolbar-btn" onClick={() => document.execCommand('foreColor', false, '#ef4444')} title="标记红字 (重点)" style={{ color: '#ef4444', fontWeight: 'bold' }}>A</button>
                            <button className="toolbar-btn" onClick={() => document.execCommand('hiliteColor', false, '#fef08a')} title="背景高亮" style={{ background: '#fef08a', color: '#854d0e', fontSize: '12px', padding: '2px 6px' }}>高亮</button>
                            <button className="toolbar-btn" onClick={() => { document.execCommand('removeFormat', false); document.execCommand('formatBlock', false, 'P'); }} title="清除格式" style={{ fontSize: '12px', opacity: 0.7 }}>🧹</button>
                        </div>
                    </div>
                </div>
            )}

            {showPrepModal && (
                <InterviewPrepModal
                    onClose={() => setShowPrepModal(false)}
                    onSubmit={(prepId) => {
                        setShowPrepModal(false);
                        // Trigger AI generation
                        setActiveView({ type: 'interview_prep', prepId });
                    }}
                />
            )}
        </main>
    );
};
