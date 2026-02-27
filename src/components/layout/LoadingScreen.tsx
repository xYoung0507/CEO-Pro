import React, { useState, useEffect } from 'react';

const loadingTexts = [
    "正在提取简历关键特征...",
    "正在进行 ATS 词频对齐...",
    "正在计算核心维度的特征匹配度...",
    "正在排查关键经历的数据支撑...",
    "正在生成诊断报告..."
];

export const LoadingScreen: React.FC = () => {
    const [currentTextIndex, setCurrentTextIndex] = useState(0);

    useEffect(() => {
        const interval = setInterval(() => {
            setCurrentTextIndex((prev) => (prev + 1) % loadingTexts.length);
        }, 2000); // Change text every 2 seconds

        return () => clearInterval(interval);
    }, []);

    return (
        <div style={{
            display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
            height: '100%', width: '100%',
            background: 'var(--bg-primary)'
        }}>
            <div className="loader-orbit" style={{ position: 'relative', width: '120px', height: '120px', marginBottom: '32px' }}>
                <div style={{
                    position: 'absolute', top: 0, left: 0, width: '100%', height: '100%',
                    border: '4px solid transparent', borderTopColor: 'var(--accent-primary)',
                    borderRadius: '50%', animation: 'spin 1.5s linear infinite'
                }}></div>
                <div style={{
                    position: 'absolute', top: '10px', left: '10px', width: '100px', height: '100px',
                    border: '4px solid transparent', borderTopColor: 'var(--accent-secondary)',
                    borderRadius: '50%', animation: 'spin 2s linear infinite reverse'
                }}></div>
                <div style={{
                    position: 'absolute', top: '20px', left: '20px', width: '80px', height: '80px',
                    border: '4px solid transparent', borderTopColor: 'var(--text-secondary)',
                    borderRadius: '50%', animation: 'spin 3s linear infinite'
                }}></div>
                <div style={{
                    position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
                    fontSize: '32px'
                }}>
                    🤖
                </div>
            </div>

            <h2 style={{ color: 'var(--text-primary)', marginBottom: '16px', fontWeight: 600 }}>ATS 引擎解析中</h2>
            <p style={{ color: 'var(--accent-secondary)', fontSize: '18px', animation: 'pulse 1.5s infinite' }}>
                {loadingTexts[currentTextIndex]}
            </p>

            <style>{`
                @keyframes spin {
                    0% { transform: rotate(0deg); }
                    100% { transform: rotate(360deg); }
                }
            `}</style>
        </div>
    );
};
