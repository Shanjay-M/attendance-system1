import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import Login from './pages/Login';
import DashboardLayout from './layouts/DashboardLayout';

// Shared Components
import Dashboard from './components/Dashboard';

// Admin Components
import StudentList from './components/StudentList';

// Faculty Components
import AttendanceMarking from './components/AttendanceMarking';
import ShortageList from './components/ShortageList';
import LeaveRequest from './components/LeaveRequest';

// Student Components
import AttendanceReport from './components/AttendanceReport';

import './App.css';

function App() {
    const [user, setUser] = useState(null);

    useEffect(() => {
        // Check for saved user on load
        const savedUser = localStorage.getItem('user');
        if (savedUser) {
            setUser(JSON.parse(savedUser));
        }
    }, []);

    const handleLogout = () => {
        setUser(null);
        localStorage.removeItem('user');
    };

    return (
        <Router>
            <Toaster position="top-right" toastOptions={{
                style: {
                    background: '#1e293b',
                    color: '#fff',
                    border: '1px solid rgba(255,255,255,0.1)'
                }
            }} />
            
            <Routes>
                <Route path="/" element={!user ? <Login setUser={setUser} /> : <Navigate to={`/${user.role}`} />} />
                
                {/* Admin Portal */}
                <Route path="/admin" element={user?.role === 'admin' ? <DashboardLayout user={user} handleLogout={handleLogout} /> : <Navigate to="/" />}>
                    <Route index element={<Dashboard role="admin" />} />
                    <Route path="students" element={<StudentList />} />
                    <Route path="faculty" element={<div className="dashboard-card"><h2>Faculty Management</h2><p>Coming Soon...</p></div>} />
                    <Route path="reports" element={<AttendanceReport role="admin" />} />
                </Route>

                {/* Faculty Portal */}
                <Route path="/faculty" element={user?.role === 'faculty' ? <DashboardLayout user={user} handleLogout={handleLogout} /> : <Navigate to="/" />}>
                    <Route index element={<Dashboard role="faculty" />} />
                    <Route path="attendance" element={<AttendanceMarking />} />
                    <Route path="shortage" element={<ShortageList />} />
                    <Route path="leave" element={<LeaveRequest role="faculty" />} />
                </Route>

                {/* Student Portal */}
                <Route path="/student" element={user?.role === 'student' ? <DashboardLayout user={user} handleLogout={handleLogout} /> : <Navigate to="/" />}>
                    <Route index element={<Dashboard role="student" />} />
                    <Route path="report" element={<AttendanceReport role="student" user={user} />} />
                    <Route path="leave" element={<LeaveRequest role="student" />} />
                </Route>
                
                {/* Fallback */}
                <Route path="*" element={<Navigate to="/" />} />
            </Routes>
        </Router>
    );
}

export default App;