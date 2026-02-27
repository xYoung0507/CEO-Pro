import React from 'react';
import { motion } from 'framer-motion';
import { useVaultStore } from '../../store/vaultStore';
import { ActiveView } from '../../types';

interface SidebarProps {
    isOpen: boolean;
    onToggle: () => void;
    activeView: ActiveView;
    setActiveView: (view: ActiveView) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ isOpen, onToggle, activeView, setActiveView }) => {
    const { applications, addApplication, updateApplication, updateApplicationRole, deleteApplication, setApplications } = useVaultStore();
    const [openFolders, setOpenFolders] = React.useState<Record<string, boolean>>({});

    // Editing states
    const [editingFolder, setEditingFolder] = React.useState<string | null>(null);
    const [editingFile, setEditingFile] = React.useState<string | null>(null);
    const [editValue, setEditValue] = React.useState('');
    const [menuFileId, setMenuFileId] = React.useState<string | null>(null);
    const [menuFolderId, setMenuFolderId] = React.useState<string | null>(null);
    const [isNewMenuOpen, setIsNewMenuOpen] = React.useState(false);

    // Drag states
    const [draggedAppId, setDraggedAppId] = React.useState<string | null>(null);
    const [dragOverAppId, setDragOverAppId] = React.useState<string | null>(null);
    const [dragOverFolderId, setDragOverFolderId] = React.useState<string | null>(null);

    const handleDragStart = (e: React.DragEvent, appId: string) => {
        setDraggedAppId(appId);
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', appId);
    };

    const handleDragOverApp = (e: React.DragEvent, appId: string) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        if (appId !== draggedAppId) {
            setDragOverAppId(appId);
            setDragOverFolderId(null);
        }
    };

    const handleDragOverFolder = (e: React.DragEvent, role: string) => {
        e.preventDefault();
        e.dataTransfer.dropEffect = 'move';
        const draggedApp = applications.find(a => a.id === draggedAppId);
        if (draggedApp && draggedApp.role !== role) {
            setDragOverFolderId(role);
            setDragOverAppId(null);
        }
    };

    const handleDragLeave = () => {
        setDragOverAppId(null);
        setDragOverFolderId(null);
    };

    const handleDropOnApp = (e: React.DragEvent, targetAppId: string) => {
        e.preventDefault();
        setDragOverAppId(null);
        setDragOverFolderId(null);

        if (!draggedAppId || draggedAppId === targetAppId) return;

        const draggedAppIndex = applications.findIndex(a => a.id === draggedAppId);
        const targetAppIndex = applications.findIndex(a => a.id === targetAppId);

        if (draggedAppIndex === -1 || targetAppIndex === -1) return;

        const newApps = [...applications];
        const [draggedApp] = newApps.splice(draggedAppIndex, 1);

        draggedApp.role = applications[targetAppIndex].role;

        const newTargetIndex = newApps.findIndex(a => a.id === targetAppId);

        // Find drop position relative to element height
        const targetRect = (e.currentTarget as HTMLElement).getBoundingClientRect();
        const dropY = e.clientY - targetRect.top;
        const insertAfter = dropY > targetRect.height / 2;

        newApps.splice(insertAfter ? newTargetIndex + 1 : newTargetIndex, 0, draggedApp);

        setApplications(newApps);
        setDraggedAppId(null);
    };

    const handleDropOnFolder = (e: React.DragEvent, targetRole: string) => {
        e.preventDefault();
        setDragOverAppId(null);
        setDragOverFolderId(null);

        if (!draggedAppId) return;

        const draggedAppIndex = applications.findIndex(a => a.id === draggedAppId);
        if (draggedAppIndex === -1) return;

        const newApps = [...applications];
        const [movedApp] = newApps.splice(draggedAppIndex, 1);
        movedApp.role = targetRole;

        let lastIndexInFolder = -1;
        for (let i = newApps.length - 1; i >= 0; i--) {
            if (newApps[i].role === targetRole) {
                lastIndexInFolder = i;
                break;
            }
        }

        if (lastIndexInFolder === -1) {
            newApps.push(movedApp);
        } else {
            newApps.splice(lastIndexInFolder + 1, 0, movedApp);
        }

        setApplications(newApps);
        setDraggedAppId(null);
    };

    React.useEffect(() => {
        const handleClickOutside = () => {
            setMenuFileId(null);
            setMenuFolderId(null);
            setIsNewMenuOpen(false);
        };
        document.addEventListener('click', handleClickOutside);
        return () => document.removeEventListener('click', handleClickOutside);
    }, []);

    const toggleFolder = (role: string) => {
        setOpenFolders(prev => ({ ...prev, [role]: !prev[role] }));
    };

    const handleNewFolder = () => {
        const newApp = {
            id: `app-${Date.now()}`,
            role: '新建文件夹',
            company: '新文档',
            updatedAt: new Date().toISOString()
        };
        addApplication(newApp);
        // Automatically open the new folder and select the new file
        setOpenFolders(prev => ({ ...prev, [newApp.role]: true }));
        setEditingFolder(newApp.role);
        setEditValue(newApp.role);
        setIsNewMenuOpen(false);
    };

    const handleNewDocument = () => {
        const role = Object.keys(groupedApps)[0] || '未分类';
        const newApp = {
            id: `app-${Date.now()}`,
            role,
            company: '新建文档',
            updatedAt: new Date().toISOString()
        };
        addApplication(newApp);
        setOpenFolders(prev => ({ ...prev, [newApp.role]: true }));
        setEditingFile(newApp.id);
        setEditValue(newApp.company);
        setActiveView({ type: 'application', appId: newApp.id });
        setIsNewMenuOpen(false);
    };

    // Group apps by role, hiding AI-generated customized resumes (they belong in My Resumes)
    const groupedApps = applications
        .filter(app => !app.tailoredResume)
        .reduce((acc, app) => {
            if (!acc[app.role]) acc[app.role] = [];
            acc[app.role].push(app);
            return acc;
        }, {} as Record<string, typeof applications>);

    return (
        <motion.aside
            className={`sidebar glass-panel ${!isOpen ? 'closed' : ''}`}
            initial={false}
            animate={{ width: isOpen ? 'var(--sidebar-width)' : '60px' }}
        >
            <div className="sidebar-header" style={{ flexShrink: 0 }}>
                <button className="toggle-btn" onClick={onToggle} title="Toggle Sidebar">
                    {isOpen ? '◀' : '▶'}
                </button>
                {isOpen && <h2>CEO PRO</h2>}
            </div>

            {isOpen && (
                <div className="sidebar-content" style={{ display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' }}>
                    <div style={{ flex: 1, display: 'flex', flexDirection: 'column', overflowY: 'auto' }}>
                        {/* Global Fixed Section */}
                        <div className="sidebar-section">
                            <div
                                className={`folder global-vault ${activeView.type === 'resumes' ? 'active' : ''}`}
                                onClick={() => setActiveView({ type: 'resumes' })}
                            >
                                <span className="folder-icon">📄</span>
                                我的简历 <span style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginLeft: '4px' }}>My Resumes</span>
                            </div>
                            <div
                                className={`folder global-vault ${activeView.type === 'deep_dive' ? 'active' : ''}`}
                                onClick={() => setActiveView({ type: 'deep_dive' })}
                            >
                                <span className="folder-icon">🧠</span>
                                简历深挖 <span style={{ fontSize: '12px', color: 'var(--text-tertiary)', marginLeft: '4px' }}>Deep Dive</span>
                            </div>
                        </div>

                        {/* The Master Vault section has been removed as per user request */}

                        <div className="sidebar-section applications-section" style={{ flex: 1, overflowY: 'auto' }}>
                            <h3 className="section-title">🎯 我的求职 (My Applications)</h3>
                            <div className="applications-list">
                                {Object.entries(groupedApps).map(([role, apps]) => {
                                    const isFolderOpen = openFolders[role] !== false; // Default to open
                                    const isEditingThisFolder = editingFolder === role;

                                    return (
                                        <div key={role} className="application-group" style={{ marginBottom: '8px' }}>
                                            <div
                                                className="application-title group"
                                                onClick={(e) => {
                                                    if (isEditingThisFolder) return;
                                                    if ((e.target as HTMLElement).closest('.edit-btn')) return;
                                                    toggleFolder(role);
                                                }}
                                                onDoubleClick={(e) => {
                                                    e.stopPropagation();
                                                    setEditingFolder(role);
                                                    setEditValue(role);
                                                }}
                                                onDragOver={(e) => handleDragOverFolder(e, role)}
                                                onDragLeave={handleDragLeave}
                                                onDrop={(e) => handleDropOnFolder(e, role)}
                                                style={{ cursor: 'pointer', display: 'flex', alignItems: 'center', position: 'relative', fontWeight: 600, padding: '4px 8px', borderRadius: '4px', backgroundColor: dragOverFolderId === role ? 'var(--bg-tertiary)' : 'transparent' }}
                                                onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)'}
                                                onMouseLeave={e => {
                                                    if (dragOverFolderId !== role) {
                                                        e.currentTarget.style.backgroundColor = 'transparent';
                                                    }
                                                }}
                                            >
                                                <span style={{ marginRight: '6px', fontSize: '12px', transition: 'transform 0.2s', transform: isFolderOpen ? 'rotate(90deg)' : 'rotate(0deg)' }}>▶</span>
                                                📁
                                                {isEditingThisFolder ? (
                                                    <input
                                                        autoFocus
                                                        value={editValue}
                                                        onChange={e => setEditValue(e.target.value)}
                                                        onBlur={() => {
                                                            if (editValue.trim() && editValue !== role) updateApplicationRole(role, editValue.trim());
                                                            setEditingFolder(null);
                                                        }}
                                                        onKeyDown={e => {
                                                            if (e.key === 'Enter') {
                                                                if (editValue.trim() && editValue !== role) updateApplicationRole(role, editValue.trim());
                                                                setEditingFolder(null);
                                                            }
                                                            if (e.key === 'Escape') setEditingFolder(null);
                                                        }}
                                                        onClick={e => e.stopPropagation()}
                                                        style={{ marginLeft: '4px', background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--accent-primary)', borderRadius: '3px', padding: '2px 4px', fontSize: '14px', width: '120px', outline: 'none' }}
                                                    />
                                                ) : (
                                                    <span style={{ marginLeft: '4px', flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{role}</span>
                                                )}

                                                {!isEditingThisFolder && (
                                                    <div className="edit-btn relative flex items-center h-full ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                                                        <button
                                                            onClick={(e) => {
                                                                e.stopPropagation();
                                                                setMenuFolderId(menuFolderId === role ? null : role);
                                                            }}
                                                            style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', padding: '0 4px', height: '100%', display: 'flex', alignItems: 'center' }}
                                                        >
                                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1"></circle><circle cx="12" cy="5" r="1"></circle><circle cx="12" cy="19" r="1"></circle></svg>
                                                        </button>
                                                        {menuFolderId === role && (
                                                            <div
                                                                className="glass-panel"
                                                                onClick={e => e.stopPropagation()}
                                                                style={{ position: 'absolute', right: 0, top: '100%', marginTop: '4px', zIndex: 50, borderRadius: '6px', overflow: 'hidden', minWidth: '100px', display: 'flex', flexDirection: 'column' }}
                                                            >
                                                                <button
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        setEditingFolder(role);
                                                                        setEditValue(role);
                                                                        setMenuFolderId(null);
                                                                    }}
                                                                    style={{ padding: '8px 12px', textAlign: 'left', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-primary)', fontSize: '13px' }}
                                                                    onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)'}
                                                                    onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                                                                >
                                                                    重命名
                                                                </button>
                                                                <button
                                                                    onClick={(e) => {
                                                                        e.stopPropagation();
                                                                        if (window.confirm(`确定要删除「${role}」文件夹及其包含的 ${apps.length} 份文档吗？`)) {
                                                                            apps.forEach(app => {
                                                                                deleteApplication(app.id);
                                                                                if (activeView.type === 'application' && activeView.appId === app.id) {
                                                                                    setActiveView({ type: 'welcome' });
                                                                                }
                                                                            });
                                                                        }
                                                                        setMenuFolderId(null);
                                                                    }}
                                                                    style={{ padding: '8px 12px', textAlign: 'left', background: 'transparent', border: 'none', cursor: 'pointer', color: '#ef4444', fontSize: '13px' }}
                                                                    onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)'}
                                                                    onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                                                                >
                                                                    删除
                                                                </button>
                                                            </div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                            {isFolderOpen && (
                                                <div className="application-files" style={{ paddingLeft: '24px', marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                                                    {apps.map(app => {
                                                        const isEditingThisFile = editingFile === app.id;
                                                        return (
                                                            <div
                                                                key={app.id}
                                                                draggable
                                                                onDragStart={(e) => handleDragStart(e, app.id)}
                                                                onDragOver={(e) => handleDragOverApp(e, app.id)}
                                                                onDragLeave={handleDragLeave}
                                                                onDrop={(e) => handleDropOnApp(e, app.id)}
                                                                onDragEnd={() => setDraggedAppId(null)}
                                                                className={`file-item group ${activeView.type === 'application' && activeView.appId === app.id ? 'active' : ''}`}
                                                                onClick={(e) => {
                                                                    if (isEditingThisFile) return;
                                                                    if ((e.target as HTMLElement).closest('.edit-btn')) return;
                                                                    setActiveView({ type: 'application', appId: app.id });
                                                                }}
                                                                onDoubleClick={(e) => {
                                                                    e.stopPropagation();
                                                                    setEditingFile(app.id);
                                                                    setEditValue(app.company);
                                                                }}
                                                                style={{
                                                                    padding: '6px 8px',
                                                                    borderRadius: '4px',
                                                                    cursor: draggedAppId === app.id ? 'grabbing' : 'grab',
                                                                    fontSize: '14px',
                                                                    display: 'flex',
                                                                    alignItems: 'center',
                                                                    position: 'relative',
                                                                    color: activeView.type === 'application' && activeView.appId === app.id ? '#3b82f6' : 'var(--text-secondary)',
                                                                    boxShadow: dragOverAppId === app.id ? '0 -2px 0 #3b82f6' : 'none',
                                                                    opacity: draggedAppId === app.id ? 0.5 : 1
                                                                }}
                                                                onMouseEnter={e => { if (activeView.type !== 'application' || activeView.appId !== app.id) e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)' }}
                                                                onMouseLeave={e => { if (activeView.type !== 'application' || activeView.appId !== app.id) e.currentTarget.style.backgroundColor = 'transparent' }}
                                                            >
                                                                <span style={{ marginRight: '6px' }}>📄</span>
                                                                {isEditingThisFile ? (
                                                                    <input
                                                                        autoFocus
                                                                        value={editValue}
                                                                        onChange={e => setEditValue(e.target.value)}
                                                                        onBlur={() => {
                                                                            if (editValue.trim() && editValue !== app.company) updateApplication(app.id, { company: editValue.trim() });
                                                                            setEditingFile(null);
                                                                        }}
                                                                        onKeyDown={e => {
                                                                            if (e.key === 'Enter') {
                                                                                if (editValue.trim() && editValue !== app.company) updateApplication(app.id, { company: editValue.trim() });
                                                                                setEditingFile(null);
                                                                            }
                                                                            if (e.key === 'Escape') setEditingFile(null);
                                                                        }}
                                                                        onClick={e => e.stopPropagation()}
                                                                        style={{ background: 'var(--bg-secondary)', color: 'var(--text-primary)', border: '1px solid var(--accent-primary)', borderRadius: '3px', padding: '2px 4px', fontSize: '13px', width: '100px', outline: 'none' }}
                                                                    />
                                                                ) : (
                                                                    <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{app.company}</span>
                                                                )}

                                                                {!isEditingThisFile && (
                                                                    <div className="edit-btn relative flex items-center h-full ml-auto opacity-0 group-hover:opacity-100 transition-opacity">
                                                                        <button
                                                                            onClick={(e) => {
                                                                                e.stopPropagation();
                                                                                setMenuFileId(menuFileId === app.id ? null : app.id);
                                                                            }}
                                                                            style={{ background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-secondary)', padding: '0 4px', height: '100%', display: 'flex', alignItems: 'center' }}
                                                                        >
                                                                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="1"></circle><circle cx="12" cy="5" r="1"></circle><circle cx="12" cy="19" r="1"></circle></svg>
                                                                        </button>
                                                                        {menuFileId === app.id && (
                                                                            <div
                                                                                className="glass-panel"
                                                                                style={{ position: 'absolute', right: 0, top: '100%', marginTop: '4px', zIndex: 50, borderRadius: '6px', overflow: 'hidden', minWidth: '100px', display: 'flex', flexDirection: 'column' }}
                                                                            >
                                                                                <button
                                                                                    onClick={(e) => {
                                                                                        e.stopPropagation();
                                                                                        setEditingFile(app.id);
                                                                                        setEditValue(app.company);
                                                                                        setMenuFileId(null);
                                                                                    }}
                                                                                    style={{ padding: '8px 12px', textAlign: 'left', background: 'transparent', border: 'none', cursor: 'pointer', color: 'var(--text-primary)', fontSize: '13px' }}
                                                                                    onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)'}
                                                                                    onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                                                                                >
                                                                                    重命名
                                                                                </button>
                                                                                <button
                                                                                    onClick={(e) => {
                                                                                        e.stopPropagation();
                                                                                        if (window.confirm('确定要删除这份文档吗？')) {
                                                                                            deleteApplication(app.id);
                                                                                            if (activeView.type === 'application' && activeView.appId === app.id) setActiveView({ type: 'welcome' });
                                                                                        }
                                                                                        setMenuFileId(null);
                                                                                    }}
                                                                                    style={{ padding: '8px 12px', textAlign: 'left', background: 'transparent', border: 'none', cursor: 'pointer', color: '#ef4444', fontSize: '13px' }}
                                                                                    onMouseEnter={e => e.currentTarget.style.backgroundColor = 'rgba(239, 68, 68, 0.1)'}
                                                                                    onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                                                                                >
                                                                                    删除
                                                                                </button>
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                )}
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                            )}
                                        </div>
                                    );
                                })}
                            </div>
                        </div>
                    </div>

                    {/* New button at the bottom */}
                    <div style={{ padding: '8px', borderTop: '1px solid var(--glass-border)', flexShrink: 0, position: 'relative' }}>
                        {isNewMenuOpen && (
                            <div
                                className="glass-panel"
                                onClick={(e) => e.stopPropagation()}
                                style={{
                                    position: 'absolute',
                                    bottom: 'calc(100% - 8px)',
                                    left: '16px',
                                    right: '16px',
                                    padding: '6px',
                                    borderRadius: '8px',
                                    display: 'flex',
                                    flexDirection: 'column',
                                    gap: '4px',
                                    zIndex: 100,
                                    boxShadow: '0 -4px 20px rgba(0,0,0,0.2)',
                                    border: '1px solid var(--glass-border)'
                                }}
                            >
                                <div
                                    className="new-menu-item group"
                                    onClick={handleNewDocument}
                                    style={{ padding: '8px', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', color: 'var(--text-primary)', fontSize: '14px' }}
                                    onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)'}
                                    onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                                >
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#3b82f6" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px' }}><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path><polyline points="14 2 14 8 20 8"></polyline><line x1="16" y1="13" x2="8" y2="13"></line><line x1="16" y1="17" x2="8" y2="17"></line><polyline points="10 9 9 9 8 9"></polyline></svg>
                                    <span style={{ flex: 1 }}>文档</span>
                                    <span className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center font-bold text-[16px]" style={{ color: 'var(--text-secondary)' }}>+</span>
                                </div>
                                <div
                                    className="new-menu-item group"
                                    onClick={handleNewFolder}
                                    style={{ padding: '8px', borderRadius: '4px', cursor: 'pointer', display: 'flex', alignItems: 'center', color: 'var(--text-primary)', fontSize: '14px' }}
                                    onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--bg-tertiary)'}
                                    onMouseLeave={e => e.currentTarget.style.backgroundColor = 'transparent'}
                                >
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#6366f1" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ marginRight: '8px' }}><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
                                    <span style={{ flex: 1 }}>文件夹</span>
                                    <span className="opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center font-bold text-[16px]" style={{ color: 'var(--text-secondary)' }}>+</span>
                                </div>
                            </div>
                        )}
                        <button
                            style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '10px 14px', background: 'transparent', border: '1px solid transparent', color: 'var(--text-primary)', borderRadius: '6px', cursor: 'pointer', transition: 'background 0.2s' }}
                            onMouseEnter={e => e.currentTarget.style.backgroundColor = 'var(--bg-secondary)'}
                            onMouseLeave={e => { if (!isNewMenuOpen) e.currentTarget.style.backgroundColor = 'transparent' }}
                            onClick={(e) => {
                                e.stopPropagation();
                                setIsNewMenuOpen(!isNewMenuOpen);
                            }}
                        >
                            <span style={{ fontSize: '14px', fontWeight: 500 }}>新建</span>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ transform: isNewMenuOpen ? 'rotate(180deg)' : 'rotate(0)', transition: 'transform 0.2s', color: 'var(--text-secondary)' }}><polyline points="18 15 12 9 6 15"></polyline></svg>
                        </button>
                    </div>
                </div>
            )}
        </motion.aside>
    );
};
