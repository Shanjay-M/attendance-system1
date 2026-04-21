import React, { useState } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';

const DashboardLayout = ({ user, handleLogout }) => {
    const navigate = useNavigate();
    const location = useLocation();
    const [sidebarOpen, setSidebarOpen] = useState(true);

    const getPortalBaseUrl = () => {
        if (user?.role === 'admin') return '/admin';
        if (user?.role === 'faculty') return '/faculty';
        if (user?.role === 'student') return '/student';
        return '/';
    };

    const baseUrl = getPortalBaseUrl();

    // Define which tabs to show based on role
    const getTabsForRole = () => {
        const _role = user?.role || 'student';
        switch(_role) {
            case 'admin':
                return [
                    { id: 'dashboard', path: `${baseUrl}`, label: '📊 Global Dashboard' },
                    { id: 'students', path: `${baseUrl}/students`, label: '👨‍🎓 Manage Students' },
                    { id: 'faculty', path: `${baseUrl}/faculty`, label: '👨‍🏫 Manage Faculty' },
                    { id: 'report', path: `${baseUrl}/reports`, label: '📈 All Reports' },
                ];
            case 'faculty':
                return [
                    { id: 'dashboard', path: `${baseUrl}`, label: '📊 Faculty Dashboard' },
                    { id: 'attendance', path: `${baseUrl}/attendance`, label: '✅ Mark Attendance' },
                    { id: 'shortage', path: `${baseUrl}/shortage`, label: '⚠️ Shortage List' },
                    { id: 'leave', path: `${baseUrl}/leave`, label: '📝 Approve Leaves' },
                ];
            case 'student':
            default:
                return [
                    { id: 'dashboard', path: `${baseUrl}`, label: '📊 My Dashboard' },
                    { id: 'report', path: `${baseUrl}/report`, label: '📈 My Attendance' },
                    { id: 'leave', path: `${baseUrl}/leave`, label: '📝 Request Leave' },
                ];
        }
    };

    const tabs = getTabsForRole();

    return (
        <div className="app-layout">
            {/* Sidebar */}
            <aside className={`sidebar glass-panel ${sidebarOpen ? 'open' : 'closed'}`}>
                <div className="sidebar-header">
                    <div className="logo-icon">📚</div>
                    {sidebarOpen && (
                        <div className="logo-text fade-in">
                            <h2>AttendEase</h2>
                        </div>
                    )}
                </div>
                
                <nav className="sidebar-nav">
                    {tabs.map(tab => {
                        const isActive = location.pathname === tab.path || (location.pathname === '/' && tab.path === baseUrl);
                        return (
                            <button
                                key={tab.id}
                                className={`nav-item ${isActive ? 'active' : ''}`}
                                onClick={() => navigate(tab.path)}
                            >
                                <span className="nav-label">{sidebarOpen ? tab.label : tab.label.split(' ')[0]}</span>
                            </button>
                        );
                    })}
                </nav>
                
                <div className="sidebar-footer">
                    <button className="nav-item logout-btn" onClick={handleLogout}>
                        <span className="nav-label">{sidebarOpen ? '🚪 Logout' : '🚪'}</span>
                    </button>
                </div>
            </aside>
            
            {/* Main Content Area */}
            <div className="main-wrapper">
                {/* Header */}
                <header className="top-header glass-panel">
                    <button className="toggle-sidebar" onClick={() => setSidebarOpen(!sidebarOpen)}>
                        ☰
                    </button>
                    
                    <div className="header-user-info">
                        <div className="user-text">
                            <p className="user-name">{user?.name || 'Guest'}</p>
                            <p className="user-role status-badge status-present">{user?.role?.toUpperCase() || 'UNKNOWN'}</p>
                        </div>
                        <div className="user-avatar gradient-bg">
                            {user?.name?.charAt(0) || '👤'}
                        </div>
                    </div>
                </header>

                {/* Dynamic Content */}
                <main className="content-area">
                    <div className="content-container animate-slide-up">
                        <Outlet />
                    </div>
                </main>
            </div>
            
            {/* Background blobs for aesthetics */}
            <div className="bg-elements">
                <div className="bg-blob blob-tr"></div>
                <div className="bg-blob blob-bl"></div>
            </div>
        </div>
    );
};

export default DashboardLayout;
