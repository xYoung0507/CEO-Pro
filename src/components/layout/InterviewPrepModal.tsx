import React, { useState } from 'react';
import { useVaultStore } from '../../store/vaultStore';

interface InterviewPrepModalProps {
    onClose: () => void;
    onSubmit: (prepId: string) => void;
}

export const InterviewPrepModal: React.FC<InterviewPrepModalProps> = ({ onClose, onSubmit }) => {
    const [company, setCompany] = useState('');
    const [role, setRole] = useState('');
    const [jd, setJd] = useState('');

    const handleSubmit = () => {
        if (!company.trim() || !role.trim() || !jd.trim()) {
            alert('请填写完整信息');
            return;
        }

        const newPrepId = Date.now().toString();

        useVaultStore.getState().addPrep({
            id: newPrepId,
            company,
            role,
            jd,
            status: 'pending',
            createdAt: new Date().toISOString()
        });

        onSubmit(newPrepId);
    };

    return (
        <div className="modal-overlay" style={{ position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000, display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
            <div className="modal-content glass-panel" style={{ width: '500px', padding: '24px', position: 'relative' }}>
                <button onClick={onClose} style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '20px', color: 'var(--text-secondary)' }}>&times;</button>
                <h2 style={{ marginBottom: '20px', color: 'var(--text-primary)' }}>新建立体面试准备</h2>

                <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontSize: '14px' }}>目标公司</label>
                    <input
                        type="text"
                        value={company}
                        onChange={e => setCompany(e.target.value)}
                        placeholder="例如：字节跳动"
                        style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid var(--glass-border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
                    />
                </div>

                <div style={{ marginBottom: '16px' }}>
                    <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontSize: '14px' }}>面试岗位</label>
                    <input
                        type="text"
                        value={role}
                        onChange={e => setRole(e.target.value)}
                        placeholder="例如：产品运营"
                        style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid var(--glass-border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)' }}
                    />
                </div>

                <div style={{ marginBottom: '24px' }}>
                    <label style={{ display: 'block', marginBottom: '8px', color: 'var(--text-secondary)', fontSize: '14px' }}>详细 Job Description</label>
                    <textarea
                        value={jd}
                        onChange={e => setJd(e.target.value)}
                        placeholder="粘贴完整的 JD 文本，AI 将据此进行考点预测..."
                        rows={6}
                        style={{ width: '100%', padding: '10px 12px', borderRadius: '6px', border: '1px solid var(--glass-border)', background: 'var(--bg-secondary)', color: 'var(--text-primary)', resize: 'vertical' }}
                    />
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
                    <button onClick={onClose} className="btn secondary" style={{ padding: '8px 16px' }}>取消</button>
                    <button onClick={handleSubmit} className="btn primary" style={{ padding: '8px 16px' }}>生成面试准备</button>
                </div>
            </div>
        </div>
    );
};
