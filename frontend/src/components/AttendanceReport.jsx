import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import api from '../services/api';

function AttendanceReport({ role, user }) {
    const [studentId, setStudentId] = useState('');
    const [report, setReport] = useState([]);
    const [loading, setLoading] = useState(false);
    const [selectedStudent, setSelectedStudent] = useState(null);

    useEffect(() => {
        if (role === 'student' && user?.id) {
            fetchReport(user.id);
        }
    }, [role, user]);

    const fetchReport = async (overrideId = null) => {
        const idToSearch = overrideId || studentId;
        if (!idToSearch) {
            toast.error('Please enter a student ID');
            return;
        }

        setLoading(true);
        try {
            const res = await api.get(`/attendance/percentage/${idToSearch}`);
            setReport(res.data);
            if (res.data.length > 0) {
                const studentRes = await api.get(`/students/${idToSearch}`);
                setSelectedStudent(studentRes.data);
            } else {
                setSelectedStudent(null);
                toast.error('No attendance records found');
            }
        } catch (error) {
            toast.error('Failed to fetch report - check backend');
        } finally {
            setLoading(false);
        }
    };

    const getChartData = () => {
        return report.map(r => ({
            subject: r.subject_name,
            percentage: parseFloat(r.percentage)
        }));
    };

    const getPieData = () => {
        const eligible = report.filter(r => r.percentage >= 75).length;
        const shortage = report.filter(r => r.percentage < 75).length;
        return [
            { name: 'Eligible (≥75%)', value: eligible, color: 'var(--success)' },
            { name: 'Shortage (<75%)', value: shortage, color: 'var(--danger)' }
        ];
    };

    return (
        <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <h2 className="text-gradient" style={{ fontSize: '2rem' }}>📊 Attendance Report</h2>
            
            {(role === 'admin' || role === 'faculty') && (
                <div className="dashboard-card" style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <input
                        type="text"
                        className="form-input"
                        placeholder="Enter Student ID (e.g., 101)"
                        value={studentId}
                        onChange={(e) => setStudentId(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && fetchReport()}
                        style={{ flex: 1 }}
                    />
                    <button className="btn btn-primary" onClick={() => fetchReport()} disabled={loading}>
                        {loading ? 'Searching...' : '🔍 Generate Report'}
                    </button>
                </div>
            )}

            {selectedStudent && (
                <div className="dashboard-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderLeft: '4px solid var(--accent-1)' }}>
                    <div>
                        <h3 style={{ fontSize: '1.4rem' }}>{selectedStudent.name}</h3>
                        <p style={{ color: 'var(--text-secondary)' }}>ID: {selectedStudent.student_id} | {selectedStudent.department} - Sem {selectedStudent.semester}</p>
                    </div>
                </div>
            )}

            {report.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem' }}>
                        <div className="dashboard-card" style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--accent-1)' }}>{report.length}</div>
                            <div style={{ color: 'var(--text-secondary)' }}>Subjects Registered</div>
                        </div>
                        <div className="dashboard-card" style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--info)' }}>
                                {(report.reduce((sum, r) => sum + parseFloat(r.percentage), 0) / report.length).toFixed(1)}%
                            </div>
                            <div style={{ color: 'var(--text-secondary)' }}>Overall Average</div>
                        </div>
                        <div className="dashboard-card" style={{ textAlign: 'center' }}>
                            <div style={{ fontSize: '2rem', fontWeight: 'bold', color: 'var(--warning)' }}>
                                {report.filter(r => r.percentage < 75).length}
                            </div>
                            <div style={{ color: 'var(--text-secondary)' }}>Subjects with Shortage</div>
                        </div>
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
                        <div className="dashboard-card">
                            <h4 style={{ marginBottom: '1rem' }}>Overall Eligibility</h4>
                            <ResponsiveContainer width="100%" height={250}>
                                <PieChart>
                                    <Pie data={getPieData()} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                                        {getPieData().map((entry, idx) => <Cell key={idx} fill={entry.color} />)}
                                    </Pie>
                                    <Tooltip contentStyle={{ backgroundColor: 'var(--bg-secondary)', border: 'none', borderRadius: '8px' }} />
                                </PieChart>
                            </ResponsiveContainer>
                        </div>
                        <div className="dashboard-card">
                            <h4 style={{ marginBottom: '1rem' }}>Attendance by Subject</h4>
                            <ResponsiveContainer width="100%" height={250}>
                                <BarChart data={getChartData()}>
                                    <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                                    <XAxis dataKey="subject" tick={{fill: 'var(--text-secondary)'}} />
                                    <YAxis tick={{fill: 'var(--text-secondary)'}} />
                                    <Tooltip cursor={{fill: 'rgba(255,255,255,0.05)'}} contentStyle={{ backgroundColor: 'var(--bg-secondary)', border: 'none', borderRadius: '8px' }} />
                                    <Bar dataKey="percentage" radius={[4, 4, 0, 0]}>
                                        {getChartData().map((entry, idx) => <Cell key={idx} fill={entry.percentage >= 75 ? 'var(--success)' : 'var(--danger)'} />)}
                                    </Bar>
                                </BarChart>
                            </ResponsiveContainer>
                        </div>
                    </div>

                    <div className="dashboard-card" style={{ padding: 0, overflow: 'hidden' }}>
                        <table className="data-table">
                            <thead style={{ background: 'var(--bg-secondary)' }}>
                                <tr>
                                    <th>Subject Details</th>
                                    <th>Classes (Total/Attended)</th>
                                    <th>Attendance %</th>
                                    <th>Eligibility</th>
                                </tr>
                            </thead>
                            <tbody>
                                {report.map((r, idx) => (
                                    <tr key={idx}>
                                        <td><strong>{r.subject_name}</strong><br/><small style={{color:'var(--text-tertiary)'}}>{r.subject_code}</small></td>
                                        <td>{r.total_classes} / <strong style={{color:'var(--text-primary)'}}>{r.present_days}</strong></td>
                                        <td style={{ fontWeight: 'bold', color: r.percentage >= 75 ? 'var(--success)' : 'var(--danger)' }}>{r.percentage}%</td>
                                        <td><span className={`status-badge status-${r.percentage >= 75 ? 'present' : 'absent'}`}>{r.percentage >= 75 ? 'Eligible' : 'Shortage'}</span></td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}

export default AttendanceReport;