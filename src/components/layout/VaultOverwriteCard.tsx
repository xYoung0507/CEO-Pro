import React, { useState } from 'react';
import { useVaultStore } from '../../store/vaultStore';

interface VaultOverwriteCardProps {
    suggestedText: string;
    onConfirmed: () => void;
    onIgnored: () => void;
}

export const VaultOverwriteCard: React.FC<VaultOverwriteCardProps> = ({ suggestedText, onConfirmed, onIgnored }) => {
    const [editableText, setEditableText] = useState(suggestedText);

    const handleConfirm = () => {
        // Find if we have a target application to append this to, or just add it to experiences
        const newExp = {
            id: `exp-${Date.now()}`,
            title: '复盘提炼经历',
            company: '来自面试复盘',
            startDate: '',
            endDate: 'Present',
            description: editableText,
            tags: ['复盘优化'],
            highlights: []
        };
        useVaultStore.getState().addExperience(newExp);
        onConfirmed();
    };

    return (
        <div className="glass-panel" style={{ marginTop: '12px', padding: '16px', border: '1px solid var(--accent-primary)', borderRadius: '12px', background: 'rgba(108, 92, 231, 0.05)' }}>
            <div style={{ display: 'flex', alignItems: 'center', marginBottom: '12px', gap: '8px' }}>
                <span style={{ fontSize: '18px' }}>🔄</span>
                <span style={{ fontSize: '14px', fontWeight: 600, color: 'var(--accent-primary)' }}>发现更成熟的表达，是否升级你的经历库？</span>
            </div>

            <textarea
                value={editableText}
                onChange={(e) => setEditableText(e.target.value)}
                style={{
                    width: '100%',
                    minHeight: '100px',
                    padding: '12px',
                    borderRadius: '8px',
                    border: '1px solid var(--glass-border)',
                    backgroundColor: 'var(--bg-primary)',
                    color: 'var(--text-primary)',
                    fontSize: '14px',
                    lineHeight: 1.5,
                    resize: 'vertical',
                    marginBottom: '16px',
                    fontFamily: 'inherit'
                }}
            />

            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                <button
                    className="btn primary"
                    style={{ flex: 1, padding: '8px 0', fontSize: '13px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px' }}
                    onClick={handleConfirm}
                >
                    <span>🌟</span> 确认替换进入 Master Vault
                </button>
                <button
                    className="btn secondary"
                    style={{ flex: 1, padding: '8px 0', fontSize: '13px' }}
                    onClick={onIgnored}
                >
                    ❌ 保留原样
                </button>
            </div>
        </div>
    );
};
