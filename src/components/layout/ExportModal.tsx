import React, { useState } from 'react';
import { useVaultStore } from '../../store/vaultStore';

interface ExportModalProps {
    appId: string;
    onClose: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({ appId, onClose }) => {
    const [format, setFormat] = useState<'pdf' | 'word'>('pdf');
    const { applications } = useVaultStore();
    const app = applications.find(a => a.id === appId);

    const handleExport = async () => {
        if (!app) return;

        const title = app.title || `${app.company}-${app.role}`;
        const contentHtml = app.contentHtml || '';

        // Dynamic Layout Calculation based on text length
        const textLength = contentHtml.replace(/<[^>]*>?/gm, '').length;
        let fontSize = '10.5pt';
        let lineHeight = '1.4';
        let margins = '15mm 20mm';

        if (textLength > 1200) {
            fontSize = '9pt';
            lineHeight = '1.2';
            margins = '8mm 12mm';
        } else if (textLength > 1000) {
            fontSize = '9.5pt';
            lineHeight = '1.25';
            margins = '10mm 12mm';
        } else if (textLength > 800) {
            fontSize = '10pt';
            lineHeight = '1.3';
            margins = '10mm 15mm';
        } else if (textLength < 400) {
            fontSize = '12pt';
            lineHeight = '1.6';
            margins = '20mm 20mm';
        }

        if (format === 'word') {
            try {
                if (!(window as any).htmlDocx) {
                    await new Promise((resolve, reject) => {
                        const script = document.createElement('script');
                        script.src = 'https://unpkg.com/html-docx-js/dist/html-docx.js';
                        script.onload = resolve;
                        script.onerror = reject;
                        document.head.appendChild(script);
                    });
                }

                const docThemeAndStyles = `
                    <!DOCTYPE html>
                    <html>
                    <head>
                    <meta charset="utf-8">
                    <style>
                        body { font-family: SimSun, "Microsoft YaHei", Arial, sans-serif; font-size: ${fontSize}; line-height: ${lineHeight}; }
                        h1 { font-size: 1.6em; font-weight: bold; text-align: center; margin: 8px 0; }
                        h2 { font-size: 1.25em; font-weight: bold; border-bottom: 1px solid #000; padding-bottom: 2px; margin: 16px 0 6px 0; }
                        h3 { font-size: 1.1em; font-weight: bold; margin: 8px 0 4px 0; }
                        p { margin: 4px 0; }
                        ul { margin: 4px 0; padding-left: 20px; }
                        li { margin-bottom: 3px; }
                    </style>
                    </head>
                    <body>
                    ${contentHtml}
                    </body>
                    </html>
                `;

                const htmlDocx = (window as any).htmlDocx;
                const blob = htmlDocx.asBlob(docThemeAndStyles);
                const url = URL.createObjectURL(blob);
                const fileDownload = document.createElement("a");
                document.body.appendChild(fileDownload);
                fileDownload.href = url;
                fileDownload.download = `${title}.docx`;
                fileDownload.click();
                document.body.removeChild(fileDownload);
                URL.revokeObjectURL(url);
                onClose();
            } catch (err) {
                console.error("Failed to load html-docx-js or generate docx:", err);
                alert("导出 Word 失败，请检查网络连接或尝试 PDF 导出。");
            }
        } else {
            const printWindow = window.open('', '_blank');
            if (printWindow) {
                printWindow.document.write(`
                    <!DOCTYPE html>
                    <html>
                        <head>
                            <title>${title}</title>
                            <style>
                                @page { size: A4 portrait; margin: ${margins}; }
                                body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif; font-size: ${fontSize}; color: #222; line-height: ${lineHeight}; padding: 0; margin: 0; box-sizing: border-box; }
                                h1 { font-size: 1.5em; margin: 8px 0; text-align: center; font-weight: 700; color: #111; }
                                h2 { font-size: 1.15em; border-bottom: 1.5px solid #333; padding-bottom: 2px; margin: 16px 0 6px 0; font-weight: 600; color: #111; }
                                h3 { font-size: 1em; margin: 8px 0 4px 0; font-weight: 600; }
                                p { margin: 4px 0; }
                                ul { padding-left: 20px; margin: 4px 0; }
                                li { margin-bottom: 3px; }
                                
                                /* Desktop Print preview styling */
                                @media screen {
                                    body { max-width: 210mm; margin: 40px auto; padding: 20px; background: white; box-shadow: 0 0 10px rgba(0,0,0,0.1); }
                                    html { background: #f0f0f0; }
                                }
                            </style>
                        </head>
                        <body>
                            ${contentHtml}
                            <script>
                                window.onload = () => {
                                    setTimeout(() => {
                                        window.print();
                                        setTimeout(() => window.close(), 500);
                                    }, 200);
                                };
                            </script>
                        </body>
                    </html>
                `);
                printWindow.document.close();
            }
            onClose();
        }
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content glass-panel" style={{ width: '500px', display: 'flex', flexDirection: 'column', gap: '24px', padding: '32px' }} onClick={e => e.stopPropagation()}>
                <h2 style={{ fontSize: '24px', fontWeight: 600 }}>导出简历</h2>
                <div style={{ display: 'flex', gap: '16px' }}>
                    <div
                        onClick={() => setFormat('pdf')}
                        style={{ flex: 1, padding: '24px', border: format === 'pdf' ? '2px solid var(--accent-primary)' : '1px solid var(--glass-border)', borderRadius: '12px', cursor: 'pointer', textAlign: 'center', background: format === 'pdf' ? 'var(--bg-tertiary)' : 'transparent' }}
                    >
                        <div style={{ fontSize: '48px', marginBottom: '12px' }}>📄</div>
                        <div style={{ fontWeight: 600 }}>PDF 格式</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginTop: '8px' }}>推荐，保证跨端排版一致</div>
                    </div>
                    <div
                        onClick={() => setFormat('word')}
                        style={{ flex: 1, padding: '24px', border: format === 'word' ? '2px solid var(--accent-primary)' : '1px solid var(--glass-border)', borderRadius: '12px', cursor: 'pointer', textAlign: 'center', background: format === 'word' ? 'var(--bg-tertiary)' : 'transparent' }}
                    >
                        <div style={{ fontSize: '48px', marginBottom: '12px' }}>📝</div>
                        <div style={{ fontWeight: 600 }}>Word 格式</div>
                        <div style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginTop: '8px' }}>方便后续继续编辑 (支持 ATS)</div>
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '16px', marginTop: '16px' }}>
                    <button className="btn secondary" style={{ flex: 1 }} onClick={onClose}>取消</button>
                    <button className="btn primary" style={{ flex: 1 }} onClick={handleExport}>确认导出</button>
                </div>
            </div>
        </div>
    );
};
