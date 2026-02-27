import React, { useEffect, useState, useRef } from 'react';
import { useVaultStore } from '../../store/vaultStore';
import { ActiveView } from '../../types';

export type BlockType = 'h1' | 'h2' | 'h3' | 'paragraph' | 'bullet_list' | 'ordered_list';

export interface DocumentBlock {
    id: string;
    type: BlockType;
    content: string;
    meta?: {
        company?: string;
        project?: string;
        tag?: string;
    };
}

const mockBlocksData: DocumentBlock[] = [
    { id: 'b-0', type: 'h1', content: '简历深挖' },
    { id: 'company-1', type: 'h2', content: '顺丰' },
    { id: 'proj-1', type: 'h3', content: '0-1搭建“小哥 VLOG”平台', meta: { company: '顺丰', tag: '「拉新—促活—留存—转化」' } },
    { id: 'b-1', type: 'paragraph', content: '<span class="font-bold mr-2 inline" style="color: #ef4444">【what--背景】</span>在顺丰实习时，我参与了内部“小哥VLOG”平台的搭建。', meta: { company: '顺丰', project: '0-1搭建“小哥 VLOG”平台' } },
    { id: 'b-2', type: 'paragraph', content: '<span class="font-bold mr-2 inline" style="color: #ef4444">【产出】</span>我们一开始给自己设定了一个挺高的目标，<mark>需要完成3000条投稿、500位作者拉新，播放量达百万</mark>。', meta: { company: '顺丰', project: '0-1搭建“小哥 VLOG”平台' } },
    { id: 'b-3', type: 'paragraph', content: '<span class="font-bold mr-2 inline" style="color: #ef4444">【高目标原因】</span>之所以说高，<span class="highlight-red">一是渠道新</span>，是因为公司之前也尝试过类似的渠道，但几乎没人使用，最后不了了之。<span class="highlight-red">二是落地难</span>，需要小哥进行内容供给，但小哥们平时工作非常忙，而且大部分人对拍摄剪辑并不熟悉，所以当时我们团队其实有些忐忑--不知道这件事是否能够落地。', meta: { company: '顺丰', project: '0-1搭建“小哥 VLOG”平台' } },
    { id: 'b-4', type: 'paragraph', content: '<span class="font-bold mr-2 inline" style="color: #ef4444">【why/how--围绕业务场景】</span>为了实现这个目标，我做了几方面的<span class="highlight-red">运营努力</span>：第一，<span class="highlight-red">在KOL选择上，</span>主动<span class="highlight-red">引入</span>外部平台已经有一定影响力的小哥，把他们当成KOL邀请进来带动氛围，<span class="highlight-red">提升了拉新效率</span>；第二，<span class="highlight-red">在内容形式与运营动作上，</span>邀请各地区负责人以口播的方式拍视频助力，同时把他们和KOL的宣传海报放在工作软件的开屏页，<span class="highlight-red">提高曝光</span>；并设计了积分奖励机制，<span class="highlight-red">保证平台投稿量持续增长</span>；第三，<span class="highlight-red">创作者社群运营</span>，提供上传指南，鼓励他们交流，还设立了月度评选和奖励，<span class="highlight-red">push 内容持续创作与留存</span>。', meta: { company: '顺丰', project: '0-1搭建“小哥 VLOG”平台' } },
    { id: 'b-5', type: 'paragraph', content: '最终，我们的成果远超预期——<mark>四周内收获了3280条投稿，吸引了500多位创作者，浏览量达到138万</mark>。', meta: { company: '顺丰', project: '0-1搭建“小哥 VLOG”平台' } },
    { id: 'proj-2', type: 'h3', content: '成就感 （内容由浅-深）', meta: { company: '顺丰' } },
    { id: 'b-6', type: 'paragraph', content: '对我来说，最有成就感的地方在于——<strong>我通过内容制作把顺丰小哥身上的闪光点展示出来，</strong>让他们的价值被更多人看见。<br/><br/>我负责策划并执行一个「群像类」的系列内容，核心是通过视频让更多人看到顺丰小哥这个群体是工作专业的，又或是多才多艺的。首期内容是展现不同工作场景下的小哥。', meta: { company: '顺丰', project: '成就感 （内容由浅-深）' } }
];

export const generateInitialHtml = (blocks: DocumentBlock[]) => {
    let html = '';
    blocks.forEach(block => {
        const idAttr = `id="${block.id}" data-block-id="${block.id}" data-block-type="${block.type}"`;
        const tagMeta = block.meta?.tag ? ` data-meta-tag="${block.meta.tag}"` : '';

        switch (block.type) {
            case 'h1':
                html += `<h1 ${idAttr}>${block.content}</h1>`;
                break;
            case 'h2':
                html += `<h2 ${idAttr}>${block.content}</h2>`;
                break;
            case 'h3':
                html += `
                    <div class="group relative project-header">
                        <div contenteditable="false" class="absolute -left-12 top-0 opacity-0 group-hover:opacity-100 transition-opacity duration-200 select-none">
                            <button data-action="edit-detail" data-project-id="${block.id}" class="glass-panel flex-shrink-0 rounded-full w-8 h-8 flex items-center justify-center cursor-pointer hover:brightness-110 shadow-sm border border-gray-200 text-gray-500 hover:text-blue-500 bg-white" title="补充细节">
                                🪄
                            </button>
                        </div>
                        <h3 ${idAttr}${tagMeta} style="margin: 0; display: inline-block;">${block.content}</h3>
                        ${block.meta?.tag ? `<span contenteditable="false" class="px-2 py-0.5 rounded text-sm font-medium select-none ml-4" style="background-color: rgba(239, 68, 68, 0.15); color: #ef4444; line-height: 1.2">${block.meta.tag}</span>` : ''}
                    </div>
                `;
                break;
            case 'bullet_list':
            case 'ordered_list':
                html += `<div ${idAttr} class="doc-list-item" style="display: list-item; margin-left: 20px;">${block.content}</div>`;
                break;
            case 'paragraph':
            default:
                html += `<div ${idAttr} class="doc-html-content">${block.content}</div>`;
                break;
        }
    });
    return html;
};

export const parseHtmlToBlocks = (container: HTMLElement): DocumentBlock[] => {
    const blocks: DocumentBlock[] = [];
    let currentCompany = '';
    let currentProject = '';

    const nodes = Array.from(container.childNodes);

    for (const node of nodes) {
        if (node.nodeType === Node.ELEMENT_NODE) {
            const el = node as HTMLElement;
            const tagName = el.tagName.toLowerCase();

            // Ignore UI elements like hover buttons in h3 wrappers
            if (el.classList.contains('project-header')) {
                const h3El = el.querySelector('h3');
                if (h3El) {
                    const id = h3El.id || `block-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
                    const tag = h3El.getAttribute('data-meta-tag');
                    currentProject = h3El.innerHTML;

                    blocks.push({
                        id,
                        type: 'h3',
                        content: h3El.innerHTML,
                        meta: { company: currentCompany, ...(tag ? { tag } : {}) }
                    });
                }
                continue;
            }

            let type: BlockType = 'paragraph';
            let content = el.innerHTML;
            let meta: DocumentBlock['meta'] = {};

            if (tagName === 'h1') type = 'h1';
            else if (tagName === 'h2') {
                type = 'h2';
                currentCompany = el.innerHTML;
                currentProject = ''; // Reset project on new company
            } else if (tagName === 'h3') {
                type = 'h3';
                currentProject = el.innerHTML;
                meta.company = currentCompany;
            } else if (tagName === 'ul') type = 'bullet_list';
            else if (tagName === 'ol') type = 'ordered_list';
            else if (tagName === 'li' || el.style.display === 'list-item') type = 'bullet_list'; // Simplified mapped list item

            if (type === 'paragraph' || type === 'bullet_list' || type === 'ordered_list') {
                if (currentCompany) meta.company = currentCompany;
                if (currentProject) meta.project = currentProject;
            }

            // Fallback content extraction if it's an unrecognized wrapper element but has text
            if ((tagName === 'div' || tagName === 'p' || tagName === 'span') && !el.classList.contains('document-editor-area') && content.trim() !== '') {
                // Determine explicit type overrides from previous generic formatting
                if (el.tagName === 'DIV' && el.style.display === 'list-item') {
                    type = 'bullet_list';
                }
            }

            // Skip empty stray elements that aren't br
            if (!content.trim() && tagName !== 'br' && !el.querySelector('img')) continue;

            const id = el.id || el.getAttribute('data-block-id') || `block-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;

            blocks.push({
                id,
                type,
                content,
                meta: Object.keys(meta).length > 0 ? meta : undefined
            });
        } else if (node.nodeType === Node.TEXT_NODE) {
            const text = node.textContent?.trim();
            if (text) {
                blocks.push({
                    id: `block-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                    type: 'paragraph',
                    content: escapeHtml(text),
                    meta: { company: currentCompany, project: currentProject }
                });
            }
        }
    }

    return blocks;
};

// Helper for loose text nodes escaped
function escapeHtml(unsafe: string) {
    return unsafe
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

export const DeepDiveDocumentView: React.FC<{ appId?: string, setActiveView?: (view: ActiveView) => void }> = ({ appId, setActiveView }) => {
    const [activeId, setActiveId] = useState<string>('');
    const [isTocOpen, setIsTocOpen] = useState(true);
    const contentRef = useRef<HTMLDivElement>(null);
    const { applications, updateApplication } = useVaultStore();

    const isTailored = React.useMemo(() => {
        if (!appId) return false;
        const app = applications.find(a => a.id === appId);
        return app ? !!app.tailoredResume : false;
    }, [appId, applications]);

    const [initialHtml] = useState(() => {
        if (appId) {
            const app = applications.find(a => a.id === appId);
            if (app && app.contentHtml) {
                return app.contentHtml;
            }
            return `<h1 id="app-title" data-block-id="app-title" data-block-type="h1">${escapeHtml(app?.company || '未命名文档')}</h1><div class="doc-html-content" data-block-type="paragraph">在此输入您的求职相关文档与分析...</div>`;
        }
        return generateInitialHtml(mockBlocksData);
    });

    useEffect(() => {
        if (!appId || !contentRef.current) return;
        const editorArea = contentRef.current.querySelector('.document-editor-area') as HTMLElement;
        if (!editorArea) return;

        let saveTimeout: any;
        const observer = new MutationObserver(() => {
            clearTimeout(saveTimeout);
            saveTimeout = setTimeout(() => {
                updateApplication(appId, { contentHtml: editorArea.innerHTML });
            }, 1000);
        });

        observer.observe(editorArea, { childList: true, characterData: true, subtree: true });
        return () => {
            observer.disconnect();
            clearTimeout(saveTimeout);
        };
    }, [appId, updateApplication]);

    const [toolbarPosition, setToolbarPosition] = useState({ x: 0, y: 0 });
    const [showToolbar, setShowToolbar] = useState(false);
    const [selectedText, setSelectedText] = useState('');
    const savedRangeRef = useRef<Range | null>(null);

    useEffect(() => {
        const handleSelection = () => {
            const selection = window.getSelection();
            if (selection && selection.toString().trim().length > 0 && contentRef.current?.contains(selection.anchorNode)) {
                const range = selection.getRangeAt(0);
                const rect = range.getBoundingClientRect();
                setToolbarPosition({
                    x: rect.left + window.scrollX + (rect.width / 2),
                    y: rect.top + window.scrollY - 10
                });
                setSelectedText(selection.toString().trim());
                savedRangeRef.current = range.cloneRange();
                setShowToolbar(true);
                window.dispatchEvent(new CustomEvent('text-selected', { detail: { text: selection.toString().trim() } }));
            } else {
                setTimeout(() => setShowToolbar(false), 150);
                window.dispatchEvent(new CustomEvent('text-deselected'));
            }
        };

        const handleMouseDown = (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            if (target.closest('.floating-menu')) return;
            if (window.getSelection()?.isCollapsed) {
                setShowToolbar(false);
            }
        };

        const handleMouseUp = (e: MouseEvent) => {
            const target = e.target as HTMLElement;
            if (!target.closest('.floating-menu')) {
                setTimeout(handleSelection, 10);
            }
        };

        const handleReplaceText = (e: Event) => {
            const customEvent = e as CustomEvent;
            const newText = customEvent.detail.text;

            if (savedRangeRef.current) {
                const range = savedRangeRef.current;
                range.deleteContents();

                const span = document.createElement('span');
                span.className = 'hl-success transition-all';
                span.textContent = newText;

                range.insertNode(span);

                setTimeout(() => {
                    span.classList.remove('hl-success', 'transition-all');
                }, 2000);

                window.getSelection()?.removeAllRanges();
                savedRangeRef.current = null;
            }
        };

        const handleCancelReplace = () => {
            window.getSelection()?.removeAllRanges();
            savedRangeRef.current = null;
        };

        document.addEventListener('mouseup', handleMouseUp);
        document.addEventListener('mousedown', handleMouseDown);
        window.addEventListener('ai-replace-text', handleReplaceText);
        window.addEventListener('ai-cancel-replace', handleCancelReplace);
        return () => {
            document.removeEventListener('mouseup', handleMouseUp);
            document.removeEventListener('mousedown', handleMouseDown);
            window.removeEventListener('ai-replace-text', handleReplaceText);
            window.removeEventListener('ai-cancel-replace', handleCancelReplace);
        };
    }, []);

    const handleAction = (action: 'overpackage' | 'star') => {
        let targetRoleName = '';
        if (appId) {
            const app = applications.find(a => a.id === appId);
            if (app) targetRoleName = `${app.company}-${app.role}`;
        }

        const event = new CustomEvent('ai-action', {
            detail: { action, text: selectedText, targetRole: targetRoleName }
        });
        window.dispatchEvent(event);

        setShowToolbar(false);
    };

    // Build flat list of all headers for ScrollSpy
    const [headers, setHeaders] = useState<{ id: string; text: string; level: number }[]>([]);

    useEffect(() => {
        const updateHeaders = () => {
            if (!contentRef.current) return;
            const editorArea = contentRef.current.querySelector('.document-editor-area');
            if (!editorArea) return;

            const headerElements = Array.from(editorArea.querySelectorAll('h1, h2, h3, h4, h5, h6'));
            const newHeaders: { id: string; text: string; level: number }[] = [];

            headerElements.forEach((el, index) => {
                const level = parseInt(el.tagName.replace('H', ''), 10);
                const text = (el.textContent || '').trim();
                if (!text) return;

                let id = el.id;
                if (!id) {
                    id = `header-${Date.now()}-${index}`;
                    el.id = id;
                }
                el.setAttribute('data-scroll-id', id);

                newHeaders.push({ id, text, level });
            });

            // Prevent infinite loops or unnecessary renders if content hasn't structurally changed
            setHeaders(prev => {
                if (prev.length !== newHeaders.length) return newHeaders;
                const isSame = prev.every((p, i) => p.id === newHeaders[i].id && p.text === newHeaders[i].text && p.level === newHeaders[i].level);
                return isSame ? prev : newHeaders;
            });
        };

        // Initial scan
        updateHeaders();

        if (!contentRef.current) return;
        const editorArea = contentRef.current.querySelector('.document-editor-area');
        if (!editorArea) return;

        // Automatically update the TOC whenever the user types or formats text
        const observer = new MutationObserver(() => {
            updateHeaders();
        });

        observer.observe(editorArea, { childList: true, subtree: true, characterData: true });

        return () => observer.disconnect();
    }, []);

    useEffect(() => {
        let currentActiveIdRef = activeId;

        const handleScroll = () => {
            if (!contentRef.current) return;
            const scrollElements = Array.from(contentRef.current.querySelectorAll('[data-scroll-id]'));

            let minDistance = Infinity;
            let newActiveId = currentActiveIdRef;

            for (const el of scrollElements) {
                const rect = el.getBoundingClientRect();
                const distance = Math.abs(rect.top - 100);
                if (distance < minDistance && rect.top < window.innerHeight / 2) {
                    minDistance = distance;
                    newActiveId = el.getAttribute('data-scroll-id') || '';
                }
            }

            if (newActiveId && newActiveId !== currentActiveIdRef) {
                currentActiveIdRef = newActiveId;
                setActiveId(newActiveId);
            }
        };

        const currentRef = contentRef.current;
        if (currentRef) {
            currentRef.addEventListener('scroll', handleScroll, { passive: true });
        }
        return () => {
            if (currentRef) {
                currentRef.removeEventListener('scroll', handleScroll);
            }
        };
    }, []);

    const scrollTo = (id: string) => {
        const el = document.getElementById(id);
        if (el && contentRef.current) {
            const containerTop = contentRef.current.getBoundingClientRect().top;
            const elTop = el.getBoundingClientRect().top;
            contentRef.current.scrollBy({ top: elTop - containerTop - 40, behavior: 'smooth' });
        }
    };

    return (
        <div style={{ position: 'relative', height: '100%', width: '100%', flex: 1, backgroundColor: 'var(--bg-primary)', display: 'flex', flexDirection: 'row', overflow: 'hidden' }}>

            {showToolbar && (
                <div
                    className="floating-menu glass-panel"
                    style={{
                        position: 'fixed',
                        left: `${toolbarPosition.x}px`,
                        top: `${toolbarPosition.y}px`,
                        transform: 'translate(-50%, -100%)',
                        zIndex: 1000,
                        display: 'flex',
                        alignItems: 'center',
                        padding: '4px',
                        gap: '2px'
                    }}
                    onMouseDown={e => e.preventDefault()}
                >
                    {isTailored ? (
                        <>
                            <button onClick={() => handleAction('overpackage')} title="检查经历是否过度包装" style={{ padding: '6px 10px', fontSize: '14px' }}>
                                🔍 过度包装
                            </button>
                            <div className="divider" style={{ margin: '0 4px', height: '16px', width: '1px', background: 'var(--glass-border)' }}></div>
                            <button onClick={() => handleAction('star')} title="对该经历进行面试预演" style={{ padding: '6px 10px', fontSize: '14px' }}>
                                ⭐ 面试预演
                            </button>
                        </>
                    ) : (
                        <div className="rich-text-toolbar" style={{ display: 'flex', alignItems: 'center' }}>
                            <button className="toolbar-btn" onClick={() => document.execCommand('formatBlock', false, 'H1')} title="Heading 1" style={{ fontWeight: 700, fontSize: '15px' }}>H1</button>
                            <button className="toolbar-btn" onClick={() => document.execCommand('formatBlock', false, 'H2')} title="Heading 2" style={{ fontWeight: 600, fontSize: '14px' }}>H2</button>
                            <div className="toolbar-divider"></div>
                            <button className="toolbar-btn" onClick={() => document.execCommand('bold', false)} title="加粗 (Ctrl+B)" style={{ fontWeight: 'bold' }}>B</button>
                            <button className="toolbar-btn" onClick={() => document.execCommand('underline', false)} title="下划线 (Ctrl+U)" style={{ textDecoration: 'underline' }}>U</button>
                            <div className="toolbar-divider"></div>
                            <div style={{ position: 'relative', display: 'flex' }}>
                                <button className="toolbar-btn" onClick={() => document.execCommand('foreColor', false, '#ef4444')} title="标记红字 (重点)" style={{ color: '#ef4444', fontWeight: 'bold' }}>A</button>
                                <button className="toolbar-btn" onClick={() => document.execCommand('hiliteColor', false, '#fef08a')} title="背景高亮" style={{ background: '#fef08a', color: '#854d0e', fontSize: '12px', padding: '2px 6px' }}>高亮</button>
                                <button className="toolbar-btn" onClick={() => { document.execCommand('removeFormat', false); document.execCommand('formatBlock', false, 'P'); }} title="清除格式" style={{ fontSize: '12px', opacity: 0.7 }}>🧹</button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Left TOC Sidebar (Collapsible) */}
            {!isTailored && (
                <div
                    style={{
                        width: isTocOpen ? '200px' : '0px',
                        borderRight: isTocOpen ? '1px solid var(--glass-border)' : 'none',
                        backgroundColor: 'var(--bg-secondary)',
                        flexShrink: 0,
                        transition: 'width 0.3s ease',
                        overflow: 'hidden',
                        display: 'flex',
                        flexDirection: 'column'
                    }}
                >
                    <div style={{ padding: '24px 16px', display: 'flex', flexDirection: 'column', height: '100%', width: '200px' }}>


                        <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'center', marginBottom: '16px', padding: '0 4px' }}>
                            <button
                                onClick={() => setIsTocOpen(false)}
                                className="rounded-md px-2 py-2 flex items-center justify-center transition-colors"
                                style={{ color: 'var(--text-secondary)', background: 'transparent', cursor: 'pointer', border: 'none' }}
                                onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)'}
                                onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                            >
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <polyline points="11 17 6 12 11 7"></polyline>
                                    <polyline points="18 17 13 12 18 7"></polyline>
                                </svg>
                            </button>
                        </div>


                        <div style={{ flex: 1, overflowY: 'auto' }}>
                            <nav style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                                {headers.map(header => (
                                    <button
                                        key={header.id}
                                        onClick={() => scrollTo(header.id)}
                                        style={{
                                            textAlign: 'left',
                                            padding: '6px 12px',
                                            paddingLeft: `${(header.level - 1) * 20 + 16}px`,
                                            border: 'none',
                                            background: 'transparent',
                                            cursor: 'pointer',
                                            fontSize: header.level === 1 ? '16px' : (header.level === 2 ? '14px' : '13px'),
                                            fontWeight: header.level === 1 ? 600 : (header.level === 2 ? 500 : 400),
                                            color: activeId === header.id ? '#3b82f6' : (header.level === 1 ? 'var(--text-primary)' : 'var(--text-secondary)'),
                                            transition: 'all 0.2s',
                                            whiteSpace: 'nowrap',
                                            overflow: 'hidden',
                                            textOverflow: 'ellipsis'
                                        }}
                                        title={header.text}
                                    >
                                        {header.text}
                                    </button>
                                ))}
                            </nav>
                        </div>
                    </div>
                </div>
            )}

            {/* Main Document Content */}
            <div ref={contentRef} style={{ flex: 1, backgroundColor: 'var(--bg-primary)', overflowY: 'auto', display: 'flex', flexDirection: 'column', minWidth: 0, scrollBehavior: 'smooth', position: 'relative' }}>
                {/* Back button for tailored resumes (no left sidebar) */}
                {isTailored && (
                    <div style={{ position: 'sticky', top: 0, left: 0, zIndex: 10, padding: '24px 40px 0 20px', height: 0, overflow: 'visible', pointerEvents: 'none', display: 'flex', justifyContent: 'flex-end' }}>
                        <button
                            onClick={() => setActiveView && setActiveView({ type: 'resumes' })}
                            style={{
                                background: 'var(--accent-primary)',
                                color: 'white',
                                border: 'none',
                                width: '28px',
                                height: '28px',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                cursor: 'pointer',
                                transition: 'transform 0.2s',
                                pointerEvents: 'auto',
                                boxShadow: '0 4px 12px rgba(108, 92, 231, 0.4)',
                                padding: 0
                            }}
                            onMouseEnter={e => {
                                e.currentTarget.style.transform = 'scale(1.1)';
                            }}
                            onMouseLeave={e => {
                                e.currentTarget.style.transform = 'scale(1)';
                            }}
                            title="返回我的简历"
                        >
                            <span style={{ transform: 'rotate(-90deg)', fontSize: '14px', lineHeight: 1, marginTop: '1px' }}>↑</span>
                        </button>
                    </div>
                )}

                {/* Floating Open Button (visible only when TOC is closed) */}
                {!isTailored && !isTocOpen && (
                    <div style={{ position: 'sticky', top: 0, left: 0, zIndex: 10, padding: '24px 20px 0 20px', height: 0, overflow: 'visible', pointerEvents: 'none', display: 'flex', justifyContent: 'flex-start' }}>
                        <button
                            onClick={() => setIsTocOpen(true)}
                            className="rounded-md px-3 py-2 flex items-center justify-center transition-colors"
                            style={{ color: 'var(--text-secondary)', background: 'var(--bg-primary)', fontSize: '15px', cursor: 'pointer', pointerEvents: 'auto', border: 'none' }}
                            onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)'}
                            onMouseLeave={e => e.currentTarget.style.backgroundColor = 'var(--bg-primary)'}
                            title="展开目录"
                        >
                            <span style={{ fontSize: '18px' }}>☰</span>
                        </button>
                    </div>
                )}

                <div
                    contentEditable
                    suppressContentEditableWarning
                    dangerouslySetInnerHTML={{ __html: initialHtml }}
                    className="document-editor-area outline-none"
                    style={{ maxWidth: '1024px', margin: '0 auto', width: '100%', padding: '32px 60px', minHeight: '100vh' }}
                    onClick={(e) => {
                        const target = e.target as HTMLElement;
                        const btn = target.closest('[data-action="edit-detail"]');
                        if (btn) {
                            const projectId = btn.getAttribute('data-project-id');
                            console.log('Edit detail for', projectId);
                        }
                    }}
                />
            </div>

            <style>{`
                .document-editor-area {
                    color: var(--text-primary);
                }
                .document-editor-area h1 {
                    font-size: 28px;
                    font-weight: 700;
                    margin-top: 32px;
                    margin-bottom: 24px;
                    line-height: 1.4;
                }
                .document-editor-area h1:first-child {
                    margin-top: 4px;
                }
                .document-editor-area h2 {
                    font-size: 22px;
                    font-weight: 600;
                    margin-top: 24px;
                    margin-bottom: 16px;
                    line-height: 1.4;
                }
                .document-editor-area h3 {
                    font-size: 18px;
                    font-weight: 600;
                    margin-top: 20px;
                    margin-bottom: 12px;
                    line-height: 1.5;
                }
                .document-editor-area div.project-header {
                    display: flex;
                    align-items: center;
                    flex-wrap: wrap;
                    margin-top: 20px;
                    margin-bottom: 12px;
                }
                .document-editor-area div.project-header h3 {
                    margin: 0;
                }
                .document-editor-area p,
                .document-editor-area div.doc-html-content,
                .document-editor-area div.doc-list-item,
                .document-editor-area div {
                    font-size: 16px;
                    line-height: 1.7;
                    margin-top: 4px;
                    margin-bottom: 4px;
                    color: rgba(255, 255, 255, 0.85);
                }
                .document-editor-area ul,
                .document-editor-area ol {
                    margin-top: 4px;
                    margin-bottom: 4px;
                    padding-left: 24px;
                }
                .document-editor-area li {
                    font-size: 16px;
                    line-height: 1.7;
                    margin-top: 2px;
                    margin-bottom: 2px;
                    color: rgba(255, 255, 255, 0.85);
                }
                
                .doc-html-content mark {
                    background-color: rgba(254, 240, 138, 0.8) !important; 
                    color: #ef4444 !important;
                    padding: 0 4px;
                    border-radius: 2px;
                    font-weight: 500;
                }
                .doc-html-content .highlight-red {
                    color: #ef4444 !important;
                }
                .doc-html-content strong {
                    color: var(--text-primary);
                    font-weight: 600;
                }
                .rich-text-toolbar {
                    user-select: none;
                }
                .toolbar-btn {
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    padding: 4px 6px;
                    border-radius: 4px;
                    border: none;
                    background: transparent;
                    color: var(--text-primary);
                    cursor: pointer;
                    font-size: 16px;
                    transition: background 0.2s;
                    min-width: 28px;
                }
                .toolbar-btn:hover {
                    background: var(--bg-tertiary);
                }
                .toolbar-divider {
                    width: 1px;
                    height: 18px;
                    background: var(--glass-border);
                    margin: 0 4px;
                }
                .dropdown-menu {
                    position: absolute;
                    top: 100%;
                    left: 0;
                    margin-top: 8px;
                    background: var(--bg-primary);
                    border: 1px solid var(--glass-border);
                    border-radius: 8px;
                    box-shadow: 0 10px 25px rgba(0,0,0,0.1);
                    padding: 4px;
                    min-width: 140px;
                    z-index: 1001;
                }
                .dropdown-item {
                    display: flex;
                    align-items: center;
                    padding: 8px 12px;
                    border-radius: 4px;
                    cursor: pointer;
                    font-size: 14px;
                    color: var(--text-primary);
                    transition: background 0.2s;
                    white-space: nowrap;
                }
                .dropdown-item:hover {
                    background: var(--bg-tertiary);
                }
                .dropdown-divider {
                    height: 1px;
                    background: var(--glass-border);
                    margin: 4px 0;
                }
                .color-menu {
                    width: 240px;
                    display: flex;
                    flex-wrap: wrap;
                    gap: 8px;
                    padding: 12px;
                }
                .color-btn {
                    width: 24px;
                    height: 24px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    border-radius: 4px;
                    cursor: pointer;
                    font-size: 14px;
                    border: 1px solid transparent;
                    font-family: serif;
                    font-weight: 600;
                }
                .color-btn:hover {
                    transform: scale(1.1);
                    box-shadow: 0 2px 4px rgba(0,0,0,0.1);
                }
                .color-reset-btn {
                    width: 100%;
                    margin-top: 12px;
                    padding: 6px;
                    border: 1px solid var(--glass-border);
                    border-radius: 4px;
                    font-size: 12px;
                    color: var(--text-secondary);
                    background: transparent;
                    cursor: pointer;
                    transition: all 0.2s;
                }
                .color-reset-btn:hover {
                    background: var(--bg-tertiary);
                    color: var(--text-primary);
                }
                [contenteditable] {
                    outline: 0px solid transparent !important;
                }
                [contenteditable]:focus {
                    outline: none !important;
                }
            `}</style>
        </div>
    );
};
