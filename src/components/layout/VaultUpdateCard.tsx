import React, { useState } from 'react';
import { useVaultStore } from '../../store/vaultStore';

interface VaultUpdateCardProps {
    extractedText: string;
    onConfirmed: () => void;
    onIgnored: () => void;
}

export const VaultUpdateCard: React.FC<VaultUpdateCardProps> = ({ extractedText, onConfirmed, onIgnored }) => {
    const [text, setText] = useState(extractedText);
    const { addExperience } = useVaultStore();

    const handleConfirm = () => {
        addExperience({
            id: Date.now().toString(),
            title: '面试中补充的细节',
            company: '待补充',
            startDate: '',
            endDate: '',
            description: text,
            tags: [],
            highlights: []
        });
        onConfirmed();
    };

    return (
        <div className="confirmation-card glass-panel" style={{ marginTop: '8px', padding: '16px', border: '1px solid var(--accent-primary)', borderRadius: '8px', background: 'rgba(108, 92, 231, 0.05)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <span style={{ fontSize: '18px' }}>💡</span>
                <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--accent-primary)' }}>发现新的经历细节</span>
            </div>

            <textarea
                value={text}
                onChange={e => setText(e.target.value)}
                rows={3}
                style={{
                    width: '100%',
                    padding: '8px 12px',
                    borderRadius: '6px',
                    border: '1px solid var(--glass-border)',
                    background: 'var(--bg-secondary)',
                    color: 'var(--text-primary)',
                    marginBottom: '16px',
                    resize: 'vertical',
                    fontSize: '13px'
                }}
            />

            <div style={{ display: 'flex', gap: '8px' }}>
                <button
                    className="btn primary"
                    onClick={handleConfirm}
                    style={{ flex: 1, padding: '6px 12px', fontSize: '12px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '4px' }}
                >
                    ✅ 确认存入“简历深挖”文档
                </button>
                <button
                    className="btn secondary outline"
                    onClick={onIgnored}
                    style={{ padding: '6px 12px', fontSize: '12px' }}
                >
                    ❌ 忽略
                </button>
            </div>
        </div>
    );
};
