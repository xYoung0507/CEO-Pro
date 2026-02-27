import React from 'react';

import { useVaultStore } from '../../store/vaultStore';
import { SmartCreateModal } from './SmartCreateModal';
import { ExportModal } from './ExportModal';
import { ActiveView } from '../../types';

interface ResumeGridViewProps {
    setActiveView: (view: ActiveView) => void;
}

export const ResumeGridView: React.FC<ResumeGridViewProps> = ({ setActiveView }) => {
    const { applications, updateApplication, deleteApplication } = useVaultStore();
    const [showSmartModal, setShowSmartModal] = React.useState(false);

    // Dropdown and interaction states
    const [activeMenuId, setActiveMenuId] = React.useState<string | null>(null);
    const [renamingId, setRenamingId] = React.useState<string | null>(null);
    const [renameValue, setRenameValue] = React.useState('');
    const [exportingAppId, setExportingAppId] = React.useState<string | null>(null);

    React.useEffect(() => {
        const handleClickOutside = () => setActiveMenuId(null);
        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, []);

    const handleRenameSubmit = (id: string, e?: React.FormEvent) => {
        if (e) e.preventDefault();
        if (renameValue.trim()) {
            updateApplication(id, { title: renameValue.trim() });
        }
        setRenamingId(null);
    };

    const handleDelete = (id: string) => {
        if (window.confirm('确定要删除这份定制简历吗？')) {
            deleteApplication(id);
        }
        setActiveMenuId(null);
    };

    // Only show "Customized" resumes that have AI generated content
    const resumes = applications.filter(app => app.tailoredResume).map(app => ({
        id: app.id,
        title: app.title || `${app.company}-${app.role}`,
        updatedAt: new Date(app.updatedAt).toLocaleDateString(),
        // Just hashing the ID for a stable random gradient color
        previewColor: `linear-gradient(135deg, hsl(${Math.abs(parseInt(app.id, 16) || parseInt(app.id) || 0) % 360}, 80%, 85%) 0%, hsl(${Math.abs((parseInt(app.id, 16) || parseInt(app.id) || 0) + 40) % 360}, 80%, 85%) 100%)`
    }));

    if (resumes.length === 0) {
        return (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', padding: '32px' }}>
                <div style={{ fontSize: '64px', marginBottom: '24px', opacity: 0.5 }}>📄</div>
                <h3 style={{ fontSize: '20px', color: 'var(--text-secondary)', marginBottom: '32px' }}>你还没有生成过定制简历</h3>
                <button className="btn primary" style={{ padding: '12px 24px', fontSize: '16px' }} onClick={() => setShowSmartModal(true)}>
                    + 开始打造第一份简历
                </button>
                {showSmartModal && <SmartCreateModal onClose={() => setShowSmartModal(false)} setActiveView={setActiveView} />}
            </div>
        );
    }

    return (
        <div className="w-full h-full overflow-y-auto" style={{ backgroundColor: 'var(--bg-primary)', padding: '32px 48px' }}>
            <div className="w-full max-w-7xl mx-auto">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '40px' }}>
                    <div>
                        <h1 style={{ fontSize: '32px', fontWeight: 800, color: 'var(--text-primary)', marginBottom: '8px' }}>我的简历 <span style={{ fontSize: '16px', fontWeight: 400, color: 'var(--text-tertiary)', marginLeft: '12px' }}>共 {resumes.length} 份定制简历</span></h1>
                    </div>
                    <button className="btn primary" style={{ padding: '10px 20px', display: 'flex', alignItems: 'center', gap: '8px' }} onClick={() => setShowSmartModal(true)}>
                        <span style={{ fontSize: '16px' }}>+</span> 智能新建简历
                    </button>
                </div>

                <div className="w-full grid grid-cols-3 gap-6 mt-6">
                    {resumes.map(resume => (
                        <div key={resume.id} className="glass-panel" style={{
                            borderRadius: '16px',
                            overflow: 'hidden',
                            cursor: 'pointer',
                            transition: 'transform 0.2s ease, box-shadow 0.2s ease',
                            boxShadow: '0 4px 6px rgba(0,0,0,0.05)',
                            display: 'flex',
                            flexDirection: 'column'
                        }}
                            onClick={() => setActiveView({ type: 'application', appId: resume.id })}
                            onMouseEnter={e => {
                                e.currentTarget.style.transform = 'translateY(-4px)';
                                e.currentTarget.style.boxShadow = '0 12px 20px rgba(0,0,0,0.1)';
                            }}
                            onMouseLeave={e => {
                                e.currentTarget.style.transform = 'translateY(0)';
                                e.currentTarget.style.boxShadow = '0 4px 6px rgba(0,0,0,0.05)';
                            }}
                        >
                            <div style={{ height: '160px', background: resume.previewColor, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                <div style={{ width: '60px', height: '80px', background: 'rgba(255,255,255,0.9)', borderRadius: '4px', boxShadow: '0 2px 10px rgba(0,0,0,0.1)', display: 'flex', flexDirection: 'column', padding: '8px' }}>
                                    <div style={{ height: '4px', background: 'rgba(0,0,0,0.1)', width: '60%', marginBottom: '4px', borderRadius: '2px' }}></div>
                                    <div style={{ height: '4px', background: 'rgba(0,0,0,0.1)', width: '80%', marginBottom: '4px', borderRadius: '2px' }}></div>
                                    <div style={{ height: '4px', background: 'rgba(0,0,0,0.1)', width: '40%', borderRadius: '2px' }}></div>
                                </div>
                            </div>
                            <div style={{ padding: '20px', display: 'flex', flexDirection: 'column', flexGrow: 1, justifyContent: 'space-between' }}>
                                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
                                    {renamingId === resume.id ? (
                                        <input
                                            autoFocus
                                            value={renameValue}
                                            onChange={e => setRenameValue(e.target.value)}
                                            onBlur={() => handleRenameSubmit(resume.id)}
                                            onKeyDown={e => { if (e.key === 'Enter') handleRenameSubmit(resume.id); if (e.key === 'Escape') setRenamingId(null); }}
                                            onClick={e => e.stopPropagation()}
                                            style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)', border: '1px solid var(--accent-primary)', borderRadius: '4px', padding: '2px 4px', width: '100%', background: 'var(--bg-primary)' }}
                                        />
                                    ) : (
                                        <h3 style={{ fontSize: '16px', fontWeight: 600, color: 'var(--text-primary)', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap', paddingRight: '8px' }} title={resume.title}>
                                            {resume.title}
                                        </h3>
                                    )}
                                </div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 'auto', position: 'relative' }}>
                                    <span style={{ fontSize: '12px', color: 'var(--text-tertiary)' }}>最后修改: {resume.updatedAt}</span>

                                    <button
                                        style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', padding: '4px 8px', fontSize: '20px', borderRadius: '4px', lineHeight: 1 }}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setActiveMenuId(activeMenuId === resume.id ? null : resume.id);
                                        }}
                                        onMouseEnter={e => e.currentTarget.style.background = 'var(--bg-tertiary)'}
                                        onMouseLeave={e => e.currentTarget.style.background = 'none'}
                                        title="选项"
                                    >
                                        ⋮
                                    </button>

                                    {activeMenuId === resume.id && (
                                        <div
                                            className="dropdown-menu glass-panel"
                                            style={{ position: 'absolute', bottom: '100%', right: 0, marginBottom: '8px', zIndex: 10, display: 'flex', flexDirection: 'column', padding: '4px', minWidth: '120px', border: '1px solid var(--glass-border)', borderRadius: '8px', boxShadow: '0 8px 16px rgba(0,0,0,0.1)' }}
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <button onClick={() => { setRenamingId(resume.id); setRenameValue(resume.title); setActiveMenuId(null); }} style={{ textAlign: 'left', padding: '8px 12px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', borderRadius: '4px', color: 'var(--text-primary)' }} onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)'} onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>重命名</button>
                                            <button onClick={() => { setExportingAppId(resume.id); setActiveMenuId(null); }} style={{ textAlign: 'left', padding: '8px 12px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', borderRadius: '4px', color: 'var(--text-primary)' }} onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)'} onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>导出</button>
                                            <div style={{ height: '1px', background: 'var(--glass-border)', margin: '4px 0' }}></div>
                                            <button onClick={() => handleDelete(resume.id)} style={{ textAlign: 'left', padding: '8px 12px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '14px', color: '#e74c3c', borderRadius: '4px' }} onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)'} onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}>删除</button>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
            {showSmartModal && <SmartCreateModal onClose={() => setShowSmartModal(false)} setActiveView={setActiveView} />}
            {exportingAppId && <ExportModal appId={exportingAppId} onClose={() => setExportingAppId(null)} />}
        </div>
    );
};
