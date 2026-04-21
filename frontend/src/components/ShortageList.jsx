import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import api from '../services/api';

function ShortageList() {
    const [shortageList, setShortageList] = useState([]);
    const [loading, setLoading] = useState(true);
    const [filterDepartment, setFilterDepartment] = useState('all');
    const [departments, setDepartments] = useState([]);

    useEffect(() => {
        fetchShortageList();
    }, []);

    const fetchShortageList = async () => {
        try {
            const res = await api.get('/attendance/shortage');
            setShortageList(res.data);
            const uniqueDepts = [...new Set(res.data.map(s => s.department))];
            setDepartments(uniqueDepts);
        } catch (error) {
            toast.error('Failed to fetch shortage list');
        } finally {
            setLoading(false);
        }
    };

    const getFilteredList = () => {
        if (filterDepartment === 'all') return shortageList;
        return shortageList.filter(s => s.department === filterDepartment);
    };

    const stats = {
        total: getFilteredList().length,
        avgShortage: getFilteredList().length 
            ? (getFilteredList().reduce((sum, s) => sum + parseFloat(s.percentage), 0) / getFilteredList().length).toFixed(1) 
            : 0
    };

    if (loading) return <div style={{display:'flex',justifyContent:'center',padding:'2rem'}}>Loading...</div>;

    return (
        <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <h2 className="text-gradient" style={{ fontSize: '2rem' }}>⚠️ Shortage List</h2>
                <select className="form-input" value={filterDepartment} onChange={(e) => setFilterDepartment(e.target.value)} style={{ width: '250px' }}>
                    <option value="all">All Departments</option>
                    {departments.map(dept => <option key={dept} value={dept}>{dept}</option>)}
                </select>
            </div>

            <div className="dashboard-card" style={{ display: 'flex', gap: '2rem', alignItems: 'center', background: 'rgba(245, 158, 11, 0.1)', border: '1px solid rgba(245, 158, 11, 0.3)' }}>
                <div style={{ fontSize: '1.2rem' }}>⚠️ Students in Danger Zone: <strong style={{color:'var(--warning)'}}>{stats.total}</strong></div>
                <div style={{ fontSize: '1.2rem' }}>📊 Average Attendance %: <strong style={{color:'var(--danger)'}}>{stats.avgShortage}%</strong></div>
            </div>

            <div className="dashboard-card" style={{ padding: 0, overflow: 'hidden' }}>
                <table className="data-table">
                    <thead style={{ background: 'var(--bg-secondary)' }}>
                        <tr>
                            <th>Student</th>
                            <th>Department</th>
                            <th>Subject</th>
                            <th>Metrics</th>
                            <th>Status</th>
                        </tr>
                    </thead>
                    <tbody>
                        {getFilteredList().map((student, idx) => (
                            <tr key={idx}>
                                <td><strong>{student.name}</strong><br/><small style={{color:'var(--text-tertiary)'}}>ID: {student.student_id}</small></td>
                                <td>{student.department}</td>
                                <td>{student.subject_name}</td>
                                <td>Attended {student.attended} / {student.total_classes} <strong style={{color:'var(--danger)', marginLeft:'1rem'}}>{student.percentage}%</strong></td>
                                <td><span className="status-badge status-late">Shortage</span></td>
                            </tr>
                        ))}
                        {getFilteredList().length === 0 && (
                            <tr><td colSpan="5" style={{ textAlign: 'center', padding: '3rem', color: 'var(--success)' }}>🎉 No students with shortage found!</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}

export default ShortageList;