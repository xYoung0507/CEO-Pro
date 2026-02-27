import React from 'react';
import { AnalysisResult } from '../../types';
import { useVaultStore } from '../../store/vaultStore';

interface DiagnosticReportProps {
    data: AnalysisResult;
    onOptimize: () => Promise<void>;
    onSupplement: () => Promise<void>;
}

export const DiagnosticReport: React.FC<DiagnosticReportProps> = ({ data, onOptimize, onSupplement }) => {
    const aiCoachName = useVaultStore(state => state.profile.aiCoachName);
    const [isOptimizing, setIsOptimizing] = React.useState(false);
    const [isSupplementing, setIsSupplementing] = React.useState(false);

    const handleOptimizeClick = async () => {
        setIsOptimizing(true);
        await onOptimize();
        setIsOptimizing(false);
    };

    const handleSupplementClick = async () => {
        setIsSupplementing(true);
        await onSupplement();
        setIsSupplementing(false);
    };

    const getScoreColor = (score: number) => {
        if (score >= 80) return '#2ecc71'; // Green
        if (score >= 60) return '#f39c12'; // Yellow
        return '#e74c3c'; // Red
    };

    const overallColor = getScoreColor(data.overallScore);

    return (
        <div style={{ padding: '40px', maxWidth: '900px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '32px' }}>
            {/* Header & Overall Score */}
            <div className="glass-panel" style={{ padding: '32px', borderRadius: 'var(--border-radius-lg)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <div style={{ flex: 1 }}>
                    <h1 style={{ fontSize: '28px', marginBottom: '8px' }}>简历诊断报告</h1>
                    <p style={{ color: 'var(--text-secondary)' }}>基于 ATS (Applicant Tracking System) 标准的严苛评估</p>
                </div>

                {/* Score Ring */}
                <div style={{ position: 'relative', width: '120px', height: '120px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <svg width="120" height="120" style={{ position: 'absolute', transform: 'rotate(-90deg)' }}>
                        <circle cx="60" cy="60" r="54" fill="none" stroke="var(--bg-tertiary)" strokeWidth="12" />
                        <circle
                            cx="60" cy="60" r="54" fill="none"
                            stroke={overallColor} strokeWidth="12"
                            strokeDasharray="339.29"
                            strokeDashoffset={339.29 - (339.29 * data.overallScore) / 100}
                            strokeLinecap="round"
                            style={{ transition: 'stroke-dashoffset 1s ease-out' }}
                        />
                    </svg>
                    <div style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '36px', fontWeight: 800, color: overallColor, lineHeight: 1 }}>{data.overallScore}</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-secondary)', marginTop: '4px' }}>综合匹配度</div>
                    </div>
                </div>
            </div>

            {/* Dimensions */}
            <div className="glass-panel" style={{ padding: '32px', borderRadius: 'var(--border-radius-lg)' }}>
                <h2 style={{ fontSize: '20px', marginBottom: '24px' }}>维度分析</h2>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ width: '140px', fontSize: '14px', color: 'var(--text-secondary)' }}>JD 关键词命中率</div>
                        <div style={{ flex: 1, background: 'var(--bg-tertiary)', height: '12px', borderRadius: '6px', overflow: 'hidden' }}>
                            <div style={{ width: `${data.dimensions.keywordMatch}%`, background: getScoreColor(data.dimensions.keywordMatch), height: '100%', borderRadius: '6px' }}></div>
                        </div>
                        <div style={{ width: '40px', textAlign: 'right', fontWeight: 600 }}>{data.dimensions.keywordMatch}</div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ width: '140px', fontSize: '14px', color: 'var(--text-secondary)' }}>经历结构化程度</div>
                        <div style={{ flex: 1, background: 'var(--bg-tertiary)', height: '12px', borderRadius: '6px', overflow: 'hidden' }}>
                            <div style={{ width: `${data.dimensions.starStructure}%`, background: getScoreColor(data.dimensions.starStructure), height: '100%', borderRadius: '6px' }}></div>
                        </div>
                        <div style={{ width: '40px', textAlign: 'right', fontWeight: 600 }}>{data.dimensions.starStructure}</div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                        <div style={{ width: '140px', fontSize: '14px', color: 'var(--text-secondary)' }}>结果数据支撑</div>
                        <div style={{ flex: 1, background: 'var(--bg-tertiary)', height: '12px', borderRadius: '6px', overflow: 'hidden' }}>
                            <div style={{ width: `${data.dimensions.dataQuantification}%`, background: getScoreColor(data.dimensions.dataQuantification), height: '100%', borderRadius: '6px' }}></div>
                        </div>
                        <div style={{ width: '40px', textAlign: 'right', fontWeight: 600 }}>{data.dimensions.dataQuantification}</div>
                    </div>

                </div>
            </div>

            {/* Strengths & Missing */}
            <div style={{ display: 'flex', gap: '24px' }}>
                {/* Critical Missing */}
                <div className="glass-panel" style={{ flex: 1, padding: '24px', borderRadius: 'var(--border-radius-lg)', borderLeft: '4px solid #e74c3c' }}>
                    <h3 style={{ fontSize: '18px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        ⚠️ 致命缺失项
                    </h3>
                    <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '12px', color: 'var(--text-secondary)' }}>
                        {data.criticalMissing.map((item, i) => (
                            <li key={i}>{item}</li>
                        ))}
                    </ul>
                </div>

                {/* Strengths */}
                <div className="glass-panel" style={{ flex: 1, padding: '24px', borderRadius: 'var(--border-radius-lg)', borderLeft: '4px solid #2ecc71' }}>
                    <h3 style={{ fontSize: '18px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                        💡 简历亮点
                    </h3>
                    <ul style={{ paddingLeft: '20px', display: 'flex', flexDirection: 'column', gap: '12px', color: 'var(--text-secondary)' }}>
                        {data.strengths.map((item, i) => (
                            <li key={i}>{item}</li>
                        ))}
                    </ul>
                </div>
            </div>

            {/* Extracted Experiences */}
            <div className="glass-panel" style={{ padding: '24px', borderRadius: 'var(--border-radius-lg)' }}>
                <h3 style={{ fontSize: '18px', marginBottom: '16px', color: 'var(--text-primary)' }}>提取的核心经历 (即将存入 Master Vault)</h3>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '12px' }}>
                    {data.extractedExperiences.map((exp, i) => (
                        <div key={i} style={{ padding: '12px 16px', background: 'var(--bg-tertiary)', borderRadius: '8px', border: '1px solid var(--border)', fontSize: '14px' }}>
                            <div style={{ fontWeight: 600, color: 'var(--accent-secondary)', marginBottom: '4px' }}>{exp.title}</div>
                            <div style={{ color: 'var(--text-tertiary)', fontSize: '12px' }}>{exp.duration}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* CTA */}
            <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
                <button className="btn primary" style={{ flex: 2, padding: '16px', fontSize: '16px' }} onClick={handleOptimizeClick} disabled={isOptimizing || isSupplementing}>
                    {isOptimizing ? '正在生成定制版简历...' : '✨ 一键优化匹配'}
                </button>
                <button className="btn secondary" style={{ flex: 1, padding: '16px', fontSize: '16px' }} onClick={handleSupplementClick} disabled={isOptimizing || isSupplementing}>
                    {isSupplementing ? `正在唤起 ${aiCoachName}...` : '💬 补充真实细节'}
                </button>
            </div>
        </div>
    );
};
