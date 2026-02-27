import React, { useState } from 'react';
import { analyzeResumeMatch } from '../../lib/gemini';
import { useVaultStore } from '../../store/vaultStore';
import { ActiveView } from '../../types';

interface SmartCreateModalProps {
    onClose: () => void;
    setActiveView: (view: ActiveView) => void;
}

export const SmartCreateModal: React.FC<SmartCreateModalProps> = ({ onClose, setActiveView }) => {
    const { applications } = useVaultStore();
    const [targets, setTargets] = useState([{ company: '', role: '', jd: '' }]);
    const [selectedResumeId, setSelectedResumeId] = useState<string | null>(null);
    const [step, setStep] = useState<'form' | 'select'>('form');
    const [isProcessing, setIsProcessing] = useState(false);

    // Optimized resumes (has tailoredResume content)
    const availableResumes = applications.filter(app => app.tailoredResume || app.contentHtml);
    const selectedResume = availableResumes.find(app => app.id === selectedResumeId);

    const handleAddTarget = () => {
        if (targets.length < 5) {
            setTargets([...targets, { company: '', role: '', jd: '' }]);
        }
    };

    const handleUpdateTarget = (index: number, field: keyof typeof targets[0], value: string) => {
        const newTargets = [...targets];
        newTargets[index][field] = value;
        setTargets(newTargets);
    };

    const handleSelectResume = (appId: string) => {
        setSelectedResumeId(appId);
        setStep('form');
    };

    const handleSubmit = async () => {
        if (!selectedResume) {
            alert("请先选取已优化简历");
            return;
        }

        const content = selectedResume.tailoredResume || selectedResume.contentHtml || '';
        if (!content) {
            alert("所选简历内容为空");
            return;
        }

        // Convert the markdown/html string content into a File object so we can reuse analyzeResumeMatch
        const file = new File([content], `${selectedResume.company}-${selectedResume.role}定制简历.txt`, { type: 'text/plain' });

        setIsProcessing(true);
        try {
            setActiveView({ type: 'analysis_loading' });
            const result = await analyzeResumeMatch(file, targets[0].role, targets[0].jd);
            setActiveView({
                type: 'analysis_report',
                data: result,
                filePayload: {
                    file,
                    targetRole: targets[0].role,
                    jobDescription: targets[0].jd
                }
            });
        } catch (error) {
            console.error(error);
            alert("解析失败，请检查文件格式或网络配置！");
            setActiveView({ type: 'welcome' });
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content glass-panel" style={{ width: '800px', maxWidth: '90vw', maxHeight: '85vh', display: 'flex', gap: '24px', padding: '32px' }} onClick={e => e.stopPropagation()}>

                {step === 'form' ? (
                    <>
                        {/* Left Side: Select Existing Resume Area */}
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                            <h2 style={{ flexShrink: 0 }}>基于已有简历智能生成</h2>
                            <p className="subtitle" style={{ marginBottom: '16px', flexShrink: 0 }}>选择一份已经优化过的高质量简历作为底本</p>

                            <div
                                style={{
                                    flex: 1, border: '2px dashed var(--border)', borderRadius: '12px',
                                    display: 'flex', alignItems: 'center', justifyItems: 'center', justifyContent: 'center',
                                    flexDirection: 'column', color: 'var(--text-secondary)',
                                    background: 'rgba(255,255,255,0.03)'
                                }}
                            >
                                {selectedResume ? (
                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
                                        <div style={{ padding: '16px 24px', background: 'var(--bg-tertiary)', borderRadius: '8px', border: '1px solid var(--accent-primary)' }}>
                                            <span style={{ fontSize: '24px', marginRight: '12px' }}>📄</span>
                                            <span style={{ color: 'var(--text-primary)', fontWeight: 600 }}>{selectedResume.company} - {selectedResume.role}</span>
                                        </div>
                                        <button className="btn secondary" onClick={() => setStep('select')}>更换简历底本</button>
                                    </div>
                                ) : (
                                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                                        <span style={{ fontSize: '48px', marginBottom: '16px' }}>📂</span>
                                        <button className="btn primary" onClick={() => setStep('select')} style={{ padding: '12px 24px', fontSize: '15px' }}>
                                            + 选取已优化简历
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Right Side: Dream Offer Form */}
                        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                            <h2 style={{ marginBottom: '16px', flexShrink: 0 }}>你想拿下哪个 Dream Offer？</h2>
                            <div style={{ flex: 1, overflowY: 'auto', paddingRight: '8px', display: 'flex', flexDirection: 'column', gap: '16px', minHeight: 0 }}>
                                {targets.map((target, index) => (
                                    <div key={index} style={{ padding: '16px', border: '1px solid var(--border)', borderRadius: '8px', background: 'var(--bg-primary)' }}>
                                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
                                            <h4 style={{ margin: 0, fontSize: '14px', color: 'var(--accent-primary)' }}>目标 {index + 1}</h4>
                                        </div>
                                        <div className="form-group" style={{ marginBottom: '12px' }}>
                                            <input type="text" placeholder="目标公司 (如：字节跳动)" value={target.company} onChange={e => handleUpdateTarget(index, 'company', e.target.value)} />
                                        </div>
                                        <div className="form-group" style={{ marginBottom: '12px' }}>
                                            <input type="text" placeholder="目标岗位 (如：高级产品经理)" value={target.role} onChange={e => handleUpdateTarget(index, 'role', e.target.value)} />
                                        </div>
                                        <div className="form-group" style={{ marginBottom: 0 }}>
                                            <textarea placeholder="岗位 JD (选填，有助于更精准对齐)" value={target.jd} onChange={e => handleUpdateTarget(index, 'jd', e.target.value)} rows={3}></textarea>
                                        </div>
                                    </div>
                                ))}

                                {targets.length < 5 && (
                                    <button className="btn secondary full-width" onClick={handleAddTarget} style={{ borderStyle: 'dashed' }}>
                                        + 添加目标岗位
                                    </button>
                                )}
                            </div>

                            <div style={{ marginTop: '24px', flexShrink: 0 }}>
                                <button className="btn primary full-width" onClick={handleSubmit} disabled={!selectedResume || !targets[0].company || !targets[0].role || isProcessing}>
                                    {isProcessing ? '正在智能解析并匹配中...' : '开始解析与匹配'}
                                </button>
                            </div>
                        </div>
                    </>
                ) : (
                    /* Step 2: Select Resume Grid */
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', width: '100%', minHeight: 0 }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '24px', flexShrink: 0 }}>
                            <button className="btn secondary" onClick={() => setStep('form')} style={{ padding: '8px 16px' }}>← 返回</button>
                            <h2 style={{ margin: 0 }}>选取简历底本</h2>
                        </div>

                        {availableResumes.length === 0 ? (
                            <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-secondary)' }}>
                                暂无可用的定制简历，请先上传原始简历或去「简历深挖」生成一份。
                            </div>
                        ) : (
                            <div style={{ flex: 1, overflowY: 'auto', display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', paddingRight: '8px' }}>
                                {availableResumes.map(app => (
                                    <div
                                        key={app.id}
                                        onClick={() => handleSelectResume(app.id)}
                                        style={{
                                            padding: '16px',
                                            background: 'var(--bg-tertiary)',
                                            borderRadius: '8px',
                                            border: selectedResumeId === app.id ? '2px solid var(--accent-primary)' : '1px solid var(--glass-border)',
                                            cursor: 'pointer',
                                            display: 'flex',
                                            flexDirection: 'column',
                                            justifyContent: 'space-between',
                                            minHeight: '120px',
                                            transition: 'transform 0.2s'
                                        }}
                                        onMouseEnter={e => e.currentTarget.style.transform = 'translateY(-2px)'}
                                        onMouseLeave={e => e.currentTarget.style.transform = 'translateY(0)'}
                                    >
                                        <div>
                                            <div style={{ fontSize: '14px', fontWeight: 600, color: 'var(--text-primary)', marginBottom: '4px', wordBreak: 'break-word' }}>
                                                {app.company}
                                            </div>
                                            <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                                                {app.role}
                                            </div>
                                        </div>
                                        <div style={{ fontSize: '11px', color: 'var(--text-tertiary)', marginTop: '12px' }}>
                                            {new Date(app.updatedAt).toLocaleDateString()}
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
};
