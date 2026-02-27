import React, { useEffect, useState } from 'react';
import { marked } from 'marked';
import { useVaultStore } from '../../store/vaultStore';
import { ActiveView } from '../../types';
import { generateInterviewAnalysis } from '../../lib/gemini';

interface InterviewPrepViewProps {
    prepId: string;
    setActiveView: (view: ActiveView) => void;
}

export const InterviewPrepView: React.FC<InterviewPrepViewProps> = ({ prepId, setActiveView }) => {
    const { preps, updatePrep } = useVaultStore();
    const [isLoading, setIsLoading] = useState(false);

    const prep = preps.find(p => p.id === prepId);

    useEffect(() => {
        if (!prep) return;

        const generateContent = async () => {
            if (prep.status === 'pending' && !prep.generatedReport) {
                setIsLoading(true);
                try {
                    const report = await generateInterviewAnalysis(prep.company, prep.role, prep.jd);
                    updatePrep(prep.id, {
                        generatedReport: report,
                        status: 'completed'
                    });

                    // Dispatch event to put AI Assistant in mock interview mode
                    window.dispatchEvent(new CustomEvent('ai-start-mock-interview'));
                } catch (error) {
                    console.error("Failed to generate prep report:", error);
                    alert("生成面试准备报告失败，请重试。");
                } finally {
                    setIsLoading(false);
                }
            }
        };

        generateContent();
    }, [prep, updatePrep]);

    if (!prep) return <div style={{ padding: '24px' }}>未找到相关的面试准备数据</div>;

    return (
        <div style={{ padding: '32px', maxWidth: '800px', margin: '0 auto', height: '100%', overflowY: 'auto' }}>
            <button
                onClick={() => setActiveView({ type: 'resumes' })}
                style={{ marginBottom: '20px', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
                ← 返回
            </button>
            <div className="document-editor notion-style-editor">
                {isLoading ? (
                    <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-secondary)' }}>
                        <div className="loading-spinner" style={{ marginBottom: '16px' }}></div>
                        正在由 AI 引擎针对 {prep.company} - {prep.role} 深度拆解 JD 面经...
                    </div>
                ) : (
                    <div
                        className="markdown-body"
                        dangerouslySetInnerHTML={{ __html: typeof marked.parse === 'function' ? marked.parse(prep.generatedReport || '') as string : marked(prep.generatedReport || '') as string }}
                        style={{ color: 'var(--text-primary)' }}
                    />
                )}
            </div>
        </div>
    );
};
