import React, { useState } from 'react';
import { useVaultStore } from '../../store/vaultStore';
import { UploadModal } from './UploadModal';
import { ActiveView } from '../../types';

interface WelcomeScreenProps {
    setActiveView: (view: ActiveView) => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ setActiveView }) => {
    const { profile } = useVaultStore();
    const [showUploadModal, setShowUploadModal] = useState(false);

    const renderAvatar = (avatarStr: string, size = 80) => {
        if (avatarStr?.startsWith('data:image') || avatarStr?.startsWith('http') || avatarStr?.startsWith('blob')) {
            return <img src={avatarStr} alt="avatar" style={{ width: size, height: size, objectFit: 'cover', borderRadius: '50%', marginBottom: '24px' }} />;
        }
        return <div style={{ fontSize: size * 0.6 + 'px', marginBottom: '24px' }}>{avatarStr || '🤖'}</div>;
    };

    return (
        <div style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            height: '100%', padding: '48px', textAlign: 'center'
        }}>
            {renderAvatar(profile.aiCoachAvatar)}
            <h1 style={{ fontSize: '32px', marginBottom: '16px', color: 'var(--text-primary)' }}>
                你好，{profile.userName || '探索者'}！
            </h1>
            <p style={{ fontSize: '18px', color: 'var(--text-secondary)', marginBottom: '48px', maxWidth: '600px' }}>
                我是你的专属求职辅导 {profile.aiCoachName}。让我开始了解你吧！
            </p>

            <div style={{ display: 'flex', gap: '24px', width: '100%', maxWidth: '800px' }}>
                {/* Card A: Upload Resume */}
                <div
                    className="glass-panel"
                    style={{
                        flex: 1, padding: '40px 24px', cursor: 'pointer',
                        display: 'flex', flexDirection: 'column', alignItems: 'center',
                        transition: 'transform 0.2s', border: '1px solid var(--border)'
                    }}
                    onClick={() => setShowUploadModal(true)}
                    onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                    onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                >
                    <div style={{ fontSize: '40px', marginBottom: '16px' }}>📄</div>
                    <h3 style={{ marginBottom: '8px' }}>上传已有简历</h3>
                    <p style={{ color: 'var(--text-tertiary)', fontSize: '14px' }}>智能解析过往经历，生成定制化 JD 匹配策略</p>
                </div>

                {/* Card B: Start from Scratch */}
                <div
                    className="glass-panel"
                    style={{
                        flex: 1, padding: '40px 24px', cursor: 'pointer',
                        display: 'flex', flexDirection: 'column', alignItems: 'center',
                        transition: 'transform 0.2s', border: '1px solid var(--border)'
                    }}
                    onClick={() => setActiveView({ type: 'vault' })}
                    onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-4px)'}
                    onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                >
                    <div style={{ fontSize: '40px', marginBottom: '16px' }}>💬</div>
                    <h3 style={{ marginBottom: '8px' }}>从零开始挖掘</h3>
                    <p style={{ color: 'var(--text-tertiary)', fontSize: '14px' }}>通过深度对话找出你的核心亮点与职场故事</p>
                </div>
            </div>

            {showUploadModal && <UploadModal onClose={() => setShowUploadModal(false)} setActiveView={setActiveView} />}
        </div>
    );
};
