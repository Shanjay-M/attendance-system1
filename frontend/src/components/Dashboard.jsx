import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { dashboardAPI } from '../services/api';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

function Dashboard({ role }) {
    const [stats, setStats] = useState({
        totalStudents: 0,
        totalFaculty: 0,
        totalSubjects: 0,
        todayAttendance: 0,
        shortageStudents: 0
    });
    const [recentActivity, setRecentActivity] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchDashboardData();
    }, []);

    const fetchDashboardData = async () => {
        try {
            const [statsRes, recentRes] = await Promise.all([
                dashboardAPI.getStats(),
                dashboardAPI.getRecentActivity()
            ]);
            setStats(statsRes.data);
            setRecentActivity(recentRes.data);
        } catch (error) {
            toast.error('Failed to load dashboard data');
            console.error(error);
        } finally {
            setLoading(false);
        }
    };

    // Simulated trend data based on today's stats for UI aesthetics
    const attendanceTrend = [
        { name: 'Mon', attendance: Math.round(stats.totalStudents * 0.8) },
        { name: 'Tue', attendance: Math.round(stats.totalStudents * 0.85) },
        { name: 'Wed', attendance: Math.round(stats.totalStudents * 0.9) },
        { name: 'Thu', attendance: Math.round(stats.totalStudents * 0.75) },
        { name: 'Fri', attendance: stats.todayAttendance }
    ];

    const statCards = [
        { title: 'Total Students', value: stats.totalStudents, icon: '👨‍🎓', color: 'var(--accent-1)' },
        { title: "Today's Attendance", value: stats.todayAttendance, icon: '✅', color: 'var(--success)' },
        { title: 'Shortage Students', value: stats.shortageStudents, icon: '⚠️', color: 'var(--warning)' },
        { title: 'Total Faculty', value: stats.totalFaculty, icon: '👩‍🏫', color: 'var(--accent-2)' },
    ];

    if (loading) {
        return <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>Loading Dashboard...</div>;
    }

    return (
        <div className="dashboard fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
            <div className="dashboard-header text-gradient" style={{ paddingBottom: '1rem' }}>
                <h1 style={{ fontSize: '2.5rem' }}>Overview</h1>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.5rem' }}>
                {statCards.map((stat, idx) => (
                    <div key={idx} className="dashboard-card" style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', borderTop: `4px solid ${stat.color}` }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontSize: '2rem' }}>{stat.icon}</span>
                        </div>
                        <div style={{ fontSize: '2.5rem', fontWeight: 'bold' }}>{stat.value}</div>
                        <div style={{ color: 'var(--text-secondary)' }}>{stat.title}</div>
                    </div>
                ))}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                <div className="dashboard-card">
                    <h3 style={{ marginBottom: '1rem', color: 'var(--text-primary)' }}>📈 Attendance Trend</h3>
                    <ResponsiveContainer width="100%" height={300}>
                        <LineChart data={attendanceTrend}>
                            <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                            <XAxis dataKey="name" stroke="var(--text-secondary)" />
                            <YAxis stroke="var(--text-secondary)" />
                            <Tooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', border: 'none', borderRadius: '8px' }} />
                            <Line type="monotone" dataKey="attendance" stroke="var(--accent-1)" strokeWidth={3} dot={{ r: 6, fill: 'var(--accent-1)' }} />
                        </LineChart>
                    </ResponsiveContainer>
                </div>

                <div className="dashboard-card">
                    <h3 style={{ marginBottom: '1rem', color: 'var(--text-primary)' }}>🔄 Recent Marking Activity</h3>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                        {recentActivity.slice(0, 5).map(activity => (
                            <div key={activity.attendance_id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', background: 'var(--bg-secondary)', borderRadius: 'var(--radius-sm)' }}>
                                <div>
                                    <p style={{ fontWeight: '600' }}>{activity.student_name}</p>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-tertiary)' }}>{activity.subject_name}</p>
                                </div>
                                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: '0.25rem' }}>
                                    <span className={`status-badge status-${activity.status}`}>{activity.status}</span>
                                    <span style={{ fontSize: '0.8rem', color: 'var(--text-tertiary)' }}>
                                        {new Date(activity.marked_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                                    </span>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Dashboard;