import React, { useState } from 'react';
import { useVaultStore } from '../../store/vaultStore';

export const Onboarding: React.FC = () => {
    const { profile, updateProfile } = useVaultStore();
    const [userName, setUserName] = useState('');
    const [userAvatar, setUserAvatar] = useState('');
    const [aiCoachName, setAiCoachName] = useState('');
    const [aiCoachAvatar, setAiCoachAvatar] = useState('');

    if (profile.onboardingStatus === 'completed') return null;

    const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, setAvatar: (dataUrl: string) => void) => {
        const file = e.target.files?.[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                const img = new Image();
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    const MAX_SIZE = 256;
                    let { width, height } = img;

                    if (width > height) {
                        if (width > MAX_SIZE) {
                            height *= MAX_SIZE / width;
                            width = MAX_SIZE;
                        }
                    } else {
                        if (height > MAX_SIZE) {
                            width *= MAX_SIZE / height;
                            height = MAX_SIZE;
                        }
                    }

                    canvas.width = width;
                    canvas.height = height;
                    const ctx = canvas.getContext('2d');
                    ctx?.drawImage(img, 0, 0, width, height);
                    const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
                    setAvatar(dataUrl);
                };
                if (event.target?.result) {
                    img.src = event.target.result as string;
                }
            };
            reader.readAsDataURL(file);
        }
    };

    const handleComplete = () => {
        updateProfile({
            userName: userName || '探索者',
            userAvatar: userAvatar || '🧑‍💻', // fallback to emoji if no image
            aiCoachName: aiCoachName || 'AI Coach',
            aiCoachAvatar: aiCoachAvatar || '🤖', // fallback
            onboardingStatus: 'completed'
        });
    };

    return (
        <div className="modal-overlay">
            <div className="modal-content glass-panel" style={{ width: '500px', maxWidth: '90vw' }}>
                <h2 style={{ textAlign: 'center', marginBottom: '8px' }}>欢迎来到 CEO-PRO Vault</h2>
                <p className="subtitle" style={{ textAlign: 'center', marginBottom: '32px' }}>让我们先互相认识一下吧。</p>

                <div className="form-step">
                    <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
                        <div className="form-group" style={{ flex: 1 }}>
                            <label>你的称呼</label>
                            <input
                                type="text"
                                placeholder="如：小明"
                                value={userName}
                                onChange={(e) => setUserName(e.target.value)}
                            />
                        </div>
                        <div className="form-group" style={{ width: '80px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <label>上传头像</label>
                            <div style={{ position: 'relative', width: 48, height: 48, borderRadius: '50%', background: 'var(--bg-tertiary)', overflow: 'hidden', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border)' }}>
                                {userAvatar ? <img src={userAvatar} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '📸'}
                                <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, setUserAvatar)} style={{ position: 'absolute', top: 0, left: 0, opacity: 0, width: '100%', height: '100%', cursor: 'pointer' }} />
                            </div>
                        </div>
                    </div>

                    <div style={{ display: 'flex', gap: '16px', marginBottom: '32px' }}>
                        <div className="form-group" style={{ flex: 1 }}>
                            <label>AI 教练称呼</label>
                            <input
                                type="text"
                                placeholder="如：资深校招HR姐姐"
                                value={aiCoachName}
                                onChange={(e) => setAiCoachName(e.target.value)}
                            />
                        </div>
                        <div className="form-group" style={{ width: '80px', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                            <label>上传头像</label>
                            <div style={{ position: 'relative', width: 48, height: 48, borderRadius: '50%', background: 'var(--bg-tertiary)', overflow: 'hidden', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px solid var(--border)' }}>
                                {aiCoachAvatar ? <img src={aiCoachAvatar} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : '📸'}
                                <input type="file" accept="image/*" onChange={(e) => handleImageUpload(e, setAiCoachAvatar)} style={{ position: 'absolute', top: 0, left: 0, opacity: 0, width: '100%', height: '100%', cursor: 'pointer' }} />
                            </div>
                        </div>
                    </div>

                    <button
                        className="btn primary full-width"
                        onClick={handleComplete}
                        style={{ padding: '12px' }}
                    >
                        开启专属求职辅导
                    </button>
                </div>
            </div>
        </div>
    );
};
