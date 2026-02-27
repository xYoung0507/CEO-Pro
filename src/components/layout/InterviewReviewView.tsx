import React, { useState, useEffect } from 'react';
import { useVaultStore } from '../../store/vaultStore';
import { generateInterviewTimeline } from '../../lib/gemini';
import { ActiveView } from '../../types';

interface InterviewReviewViewProps {
    reviewId: string;
    setActiveView: (view: ActiveView) => void;
}

export const InterviewReviewView: React.FC<InterviewReviewViewProps> = ({ reviewId, setActiveView }) => {
    const { reviews, updateReview } = useVaultStore();
    const review = reviews.find(r => r.id === reviewId);

    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        const fetchTimeline = async () => {
            if (review && review.status === 'pending' && !review.timeline) {
                setIsLoading(true);
                try {
                    const timeline = await generateInterviewTimeline(review.content);
                    updateReview(review.id, { timeline, status: 'completed' });
                } catch (e) {
                    console.error("Failed to generate timeline", e);
                } finally {
                    setIsLoading(false);
                }
            }
        };

        fetchTimeline();
    }, [review, updateReview]);

    if (!review) {
        return <div style={{ padding: '40px', color: 'var(--text-secondary)' }}>未找到对应的复盘记录</div>;
    }

    if (isLoading || review.status === 'pending') {
        return (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', padding: '40px' }}>
                <div style={{ fontSize: '48px', marginBottom: '24px', animation: 'spin 2s linear infinite' }}>⏳</div>
                <h2 style={{ fontSize: '20px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '8px' }}>正在提取面试概况...</h2>
                <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>AI 正在扮演面试官，为您整理问题的核心脉络，请稍候</p>
            </div>
        );
    }

    const handleEvaluate = (question: string, answer: string, id: string) => {
        // Mark as evaluated
        const updatedTimeline = review.timeline?.map(t => t.id === id ? { ...t, evaluated: true } : t);
        updateReview(review.id, { timeline: updatedTimeline });

        // Trigger AI Assistant Chat for single point evaluation
        window.dispatchEvent(new CustomEvent('ai-evaluate-answer', {
            detail: { question, answer }
        }));
    };

    return (
        <div style={{ flex: 1, overflowY: 'auto', padding: '40px', backgroundColor: 'var(--bg-primary)' }}>
            <div style={{ maxWidth: '800px', margin: '0 auto' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '32px' }}>
                    <div>
                        <button
                            onClick={() => setActiveView({ type: 'application', appId: review.company })} /* Hack: the appId mapping might not exactly match company, ideally review has appId reference. We will use welcome as fallback or resumes. actually application appId is what we want. */
                            style={{ background: 'none', border: 'none', color: 'var(--text-tertiary)', fontSize: '14px', cursor: 'pointer', marginBottom: '8px', display: 'flex', alignItems: 'center' }}
                            onMouseEnter={e => e.currentTarget.style.color = 'var(--text-primary)'}
                            onMouseLeave={e => e.currentTarget.style.color = 'var(--text-tertiary)'}
                        >
                            <span style={{ marginRight: '4px' }}>←</span> 返回文档
                        </button>
                        <h1 style={{ fontSize: '28px', fontWeight: 700, color: 'var(--text-primary)', marginBottom: '8px' }}>
                            {review.company} - {review.role} 面试复盘
                        </h1>
                        <p style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                            共提取 {review.timeline?.length || 0} 个核心问题
                        </p>
                    </div>
                </div>

                <div style={{ position: 'relative', paddingLeft: '24px' }}>
                    {/* Vertical line connecting timeline */}
                    <div style={{ position: 'absolute', top: '16px', bottom: '16px', left: '0', width: '2px', backgroundColor: 'var(--glass-border)' }}></div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                        {review.timeline?.map((item, index) => (
                            <div key={item.id} style={{ position: 'relative', display: 'flex', flexDirection: 'column' }}>
                                {/* Timeline dot */}
                                <div style={{
                                    position: 'absolute',
                                    left: '-31px',
                                    top: '16px',
                                    width: '14px',
                                    height: '14px',
                                    borderRadius: '50%',
                                    backgroundColor: item.evaluated ? 'var(--accent-primary)' : 'var(--bg-secondary)',
                                    border: `2px solid ${item.evaluated ? 'var(--accent-primary)' : 'var(--text-tertiary)'}`,
                                    zIndex: 1
                                }}></div>

                                <div className="glass-panel" style={{ padding: '20px', borderRadius: '12px', borderLeft: item.evaluated ? '4px solid var(--accent-primary)' : '1px solid var(--glass-border)' }}>
                                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                                        <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)', lineHeight: 1.5, flex: 1, paddingRight: '16px' }}>
                                            <span style={{ color: 'var(--accent-primary)', marginRight: '8px' }}>Q{index + 1}.</span>
                                            {item.question}
                                        </h3>
                                        <button
                                            className={item.evaluated ? "btn outline" : "btn primary"}
                                            style={{ padding: '6px 12px', fontSize: '13px', whiteSpace: 'nowrap' }}
                                            onClick={() => handleEvaluate(item.question, item.userAnswer, item.id)}
                                        >
                                            {item.evaluated ? '再次深度复盘' : '深度复盘'}
                                        </button>
                                    </div>
                                    <div style={{ backgroundColor: 'var(--bg-secondary)', padding: '12px 16px', borderRadius: '8px' }}>
                                        <p style={{ fontSize: '14px', color: 'var(--text-secondary)', lineHeight: 1.6 }}>
                                            <span style={{ fontWeight: 500, color: 'var(--text-primary)', marginRight: '8px' }}>你的回答概要:</span>
                                            {item.userAnswer}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {(!review.timeline || review.timeline.length === 0) && (
                    <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-secondary)' }}>
                        暂未提取到有效的问题时间轴，请检查文本格式。
                    </div>
                )}
            </div>
        </div>
    );
};
