import React, { useState } from 'react';
import { useVaultStore } from '../../store/vaultStore';

interface InterviewReviewModalProps {
    appId: string;
    onClose: () => void;
    onSubmit: (reviewId: string) => void;
}

export const InterviewReviewModal: React.FC<InterviewReviewModalProps> = ({ appId, onClose, onSubmit }) => {
    const [tab, setTab] = useState<'text' | 'audio'>('text');
    const [content, setContent] = useState('');
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const fileInputRef = React.useRef<HTMLInputElement>(null);

    const handleSubmit = () => {
        if (tab === 'text' && !content.trim()) return;
        if (tab === 'audio' && !selectedFile) return;

        const app = useVaultStore.getState().applications.find(a => a.id === appId);
        if (!app) return;

        const newReview = {
            id: `review-${Date.now()}`,
            company: app.company,
            role: app.role,
            content: tab === 'text' ? content : (selectedFile as File), // pass the File object
            status: 'pending' as const,
            createdAt: new Date().toISOString()
        };

        useVaultStore.getState().addReview(newReview);
        onSubmit(newReview.id);
    };

    return (
        <div style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0, 0, 0, 0.5)', zIndex: 1000, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <div className="glass-panel" style={{ width: '600px', backgroundColor: 'var(--bg-primary)', padding: '24px', borderRadius: '12px', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <h2 style={{ fontSize: '20px', fontWeight: 600, color: 'var(--text-primary)' }}>新建面试复盘</h2>
                    <button onClick={onClose} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-tertiary)', fontSize: '24px' }}>&times;</button>
                </div>

                {/* Tabs */}
                <div style={{ display: 'flex', gap: '16px', marginBottom: '20px', borderBottom: '1px solid var(--glass-border)', paddingBottom: '8px' }}>
                    <button
                        onClick={() => setTab('text')}
                        style={{ background: 'none', border: 'none', fontSize: '15px', fontWeight: tab === 'text' ? 600 : 400, color: tab === 'text' ? 'var(--accent-primary)' : 'var(--text-secondary)', cursor: 'pointer', position: 'relative' }}
                    >
                        文字记录
                        {tab === 'text' && <div style={{ position: 'absolute', bottom: '-9px', left: 0, right: 0, height: '2px', background: 'var(--accent-primary)' }} />}
                    </button>
                    <button
                        onClick={() => setTab('audio')}
                        style={{ background: 'none', border: 'none', fontSize: '15px', fontWeight: tab === 'audio' ? 600 : 400, color: tab === 'audio' ? 'var(--accent-primary)' : 'var(--text-secondary)', cursor: 'pointer', position: 'relative' }}
                    >
                        上传录音
                        {tab === 'audio' && <div style={{ position: 'absolute', bottom: '-9px', left: 0, right: 0, height: '2px', background: 'var(--accent-primary)' }} />}
                    </button>
                </div>

                <div style={{ marginBottom: '24px' }}>
                    {tab === 'text' ? (
                        <>
                            <label style={{ display: 'block', marginBottom: '8px', fontWeight: 500, color: 'var(--text-secondary)', fontSize: '14px' }}>面试记录 ( 面试官问题 & 你的回答 )</label>
                            <textarea
                                value={content}
                                onChange={(e) => setContent(e.target.value)}
                                style={{ width: '100%', minHeight: '200px', padding: '12px', borderRadius: '8px', border: '1px solid var(--glass-border)', backgroundColor: 'var(--bg-secondary)', color: 'var(--text-primary)', fontSize: '14px', resize: 'vertical' }}
                                placeholder="在这里粘贴被提问的内容，以及你的完整回答..."
                                autoFocus
                            />
                        </>
                    ) : (
                        <div
                            style={{ border: '2px dashed var(--glass-border)', borderRadius: '8px', padding: selectedFile ? '20px' : '40px', textAlign: 'center', backgroundColor: 'var(--bg-secondary)', cursor: 'pointer', transition: 'all 0.2s', position: 'relative' }}
                            onClick={() => !selectedFile && fileInputRef.current?.click()}
                            onDragOver={(e) => e.preventDefault()}
                            onDrop={(e) => {
                                e.preventDefault();
                                if (e.dataTransfer.files && e.dataTransfer.files[0]) {
                                    setSelectedFile(e.dataTransfer.files[0]);
                                }
                            }}
                        >
                            <input
                                type="file"
                                accept="audio/*"
                                style={{ display: 'none' }}
                                ref={fileInputRef}
                                onChange={(e) => {
                                    if (e.target.files && e.target.files[0]) {
                                        setSelectedFile(e.target.files[0]);
                                    }
                                }}
                            />
                            {selectedFile ? (
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                                    <div style={{ fontSize: '32px' }}>🎧</div>
                                    <div>
                                        <div style={{ fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', wordBreak: 'break-all' }}>{selectedFile.name}</div>
                                        <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</div>
                                    </div>
                                    <button
                                        className="btn outline"
                                        style={{ marginTop: '8px', fontSize: '12px', padding: '4px 12px' }}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setSelectedFile(null);
                                            if (fileInputRef.current) fileInputRef.current.value = '';
                                        }}
                                    >
                                        重新选择
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <div style={{ fontSize: '32px', marginBottom: '12px' }}>🎙️</div>
                                    <h3 style={{ fontSize: '16px', fontWeight: 500, color: 'var(--text-primary)', marginBottom: '8px' }}>点击或拖拽上传面试录音文件</h3>
                                    <p style={{ fontSize: '13px', color: 'var(--text-secondary)', marginBottom: '16px' }}>支持 MP3, WAV, M4A 格式 (限制 50MB)</p>
                                    <button className="btn outline" style={{ pointerEvents: 'none' }}>选择文件</button>
                                </>
                            )}
                        </div>
                    )}
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                    <button className="btn secondary" onClick={onClose}>取消</button>
                    <button
                        className="btn primary"
                        onClick={handleSubmit}
                        disabled={(tab === 'text' && !content.trim()) || (tab === 'audio' && !selectedFile)}
                    >
                        提取面试时间轴
                    </button>
                </div>
            </div>
        </div>
    );
};
