import { useState } from 'react';
import { Sidebar } from './components/layout/Sidebar';
import { Workspace } from './components/layout/Workspace';
import { AIAssistant } from './components/layout/AIAssistant';
import { Onboarding } from './components/layout/Onboarding';
import { ActiveView } from './types';
import './index.css';

function App() {
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);
    const [activeView, setActiveView] = useState<ActiveView>({ type: 'welcome' });

    return (
        <div className="app-container">
            <Onboarding />

            <Sidebar
                isOpen={isSidebarOpen}
                onToggle={() => setIsSidebarOpen(!isSidebarOpen)}
                activeView={activeView}
                setActiveView={setActiveView}
            />

            <Workspace activeView={activeView} setActiveView={setActiveView} />

            <AIAssistant />
        </div>
    )
}

export default App;
