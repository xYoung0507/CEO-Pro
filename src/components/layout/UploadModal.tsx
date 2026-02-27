import React, { useState, useRef } from 'react';
import { analyzeResumeMatch } from '../../lib/gemini';

import { ActiveView } from '../../types';

interface UploadModalProps {
    onClose: () => void;
    setActiveView: (view: ActiveView) => void;
}

export const UploadModal: React.FC<UploadModalProps> = ({ onClose, setActiveView }) => {
    const [targets, setTargets] = useState([{ company: '', role: '', jd: '' }]);
    const [fileName, setFileName] = useState<string | null>(null);
    const [file, setFile] = useState<File | null>(null);
    const [isProcessing, setIsProcessing] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);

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

    const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            setFileName(e.target.files[0].name);
            setFile(e.target.files[0]);
        }
    };

    const handleFileDrop = (e: React.DragEvent<HTMLDivElement>) => {
        e.preventDefault();
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            setFileName(e.dataTransfer.files[0].name);
            setFile(e.dataTransfer.files[0]);
        }
    };

    const handleSubmit = async () => {
        if (!file) {
            alert("请先上传简历文件");
            return;
        }
        setIsProcessing(true);
        try {
            setActiveView({ type: 'analysis_loading' });
            const result = await analyzeResumeMatch(file, targets[0].role, targets[0].jd);
            console.log("解析结果：", result);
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
            // If failed, we should probably go back to welcome screen
            setActiveView({ type: 'welcome' });
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content glass-panel" style={{ width: '800px', maxWidth: '90vw', maxHeight: '85vh', display: 'flex', gap: '24px', padding: '32px' }} onClick={e => e.stopPropagation()}>

                {/* Left Side: Upload Area */}
                <div style={{ flex: 1, display: 'flex', flexDirection: 'column', minHeight: 0 }}>
                    <h2 style={{ flexShrink: 0 }}>上传已有简历</h2>
                    <p className="subtitle" style={{ marginBottom: '16px', flexShrink: 0 }}>支持 .pdf, .doc, .docx 格式</p>
                    <div
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={(e) => e.preventDefault()}
                        onDrop={handleFileDrop}
                        style={{
                            flex: 1, border: '2px dashed var(--border)', borderRadius: '12px',
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            flexDirection: 'column', color: 'var(--text-secondary)',
                            background: 'rgba(255,255,255,0.03)', cursor: 'pointer'
                        }}
                    >
                        <span style={{ fontSize: '48px', marginBottom: '16px' }}>📄</span>
                        {fileName ? <p style={{ color: 'var(--accent-primary)', fontWeight: 500 }}>{fileName}</p> : <p>将文件拖拽到此处，或点击上传</p>}
                        <input
                            type="file"
                            accept=".pdf,.doc,.docx"
                            style={{ display: 'none' }}
                            ref={fileInputRef}
                            onChange={handleFileSelect}
                        />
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
                        <button className="btn primary full-width" onClick={handleSubmit} disabled={!fileName || !targets[0].company || !targets[0].role || isProcessing}>
                            {isProcessing ? '正在智能解析并匹配中...' : '开始解析与匹配'}
                        </button>
                    </div>
                </div>

            </div>
        </div>
    );
};
