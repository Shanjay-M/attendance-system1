import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { studentAPI, subjectAPI, attendanceAPI } from '../services/api';

function AttendanceMarking() {
    const [students, setStudents] = useState([]);
    const [subjects, setSubjects] = useState([]);
    const [selectedSubject, setSelectedSubject] = useState('');
    const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
    const [selectedPeriod, setSelectedPeriod] = useState(1);
    const [attendanceStatus, setAttendanceStatus] = useState({});
    const [submitting, setSubmitting] = useState(false);

    useEffect(() => {
        fetchStudents();
        fetchSubjects();
    }, []);

    const fetchStudents = async () => {
        try {
            const res = await studentAPI.getAll();
            setStudents(res.data);
            const initialStatus = {};
            res.data.forEach(student => {
                initialStatus[student.student_id] = 'absent';
            });
            setAttendanceStatus(initialStatus);
        } catch (error) {
            toast.error('Failed to fetch students');
        }
    };

    const fetchSubjects = async () => {
        try {
            const res = await subjectAPI.getAll();
            setSubjects(res.data);
        } catch (error) {
            toast.error('Failed to fetch subjects');
        }
    };

    const markAllPresent = () => {
        const newStatus = {};
        students.forEach(student => {
            newStatus[student.student_id] = 'present';
        });
        setAttendanceStatus(newStatus);
        toast.success('All marked Present');
    };

    const markAllAbsent = () => {
        const newStatus = {};
        students.forEach(student => {
            newStatus[student.student_id] = 'absent';
        });
        setAttendanceStatus(newStatus);
        toast.success('All marked Absent');
    };

    const updateStatus = (studentId, status) => {
        setAttendanceStatus(prev => ({
            ...prev,
            [studentId]: status
        }));
    };

    const submitAttendance = async () => {
        if (!selectedSubject) {
            toast.error('Please select a subject');
            return;
        }

        setSubmitting(true);
        const attendanceData = students.map(student => ({
            student_id: student.student_id,
            subject_code: selectedSubject,
            attendance_date: selectedDate,
            period: selectedPeriod,
            status: attendanceStatus[student.student_id],
            marked_by: 201 // Simulating Dr. Rajesh Mehta
        }));

        try {
            await attendanceAPI.markBulk({
                subject_code: selectedSubject,
                attendance_date: selectedDate,
                period: selectedPeriod,
                marked_by: 201,
                student_statuses: attendanceData
            });
            toast.success(`Success! Marked for ${students.length} students`);
        } catch (error) {
            toast.error('Failed to submit attendance');
        } finally {
            setSubmitting(false);
        }
    };

    const statusCounts = Object.values(attendanceStatus).reduce(
        (acc, status) => { acc[status]++; return acc; },
        { present: 0, absent: 0, late: 0 }
    );

    return (
        <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <style>
                {`
                .btn-circle {
                    width: 36px; height: 36px; border-radius: 50%;
                    display: inline-flex; align-items: center; justify-content: center;
                    font-weight: 600; cursor: pointer; transition: 0.2s;
                    border: 2px solid transparent; background: var(--bg-hover); color: var(--text-secondary);
                }
                .btn-circle:hover { transform: scale(1.1); }
                .btn-circle.active.p { background: rgba(16, 185, 129, 0.2); border-color: var(--success); color: var(--success); }
                .btn-circle.active.a { background: rgba(239, 68, 68, 0.2); border-color: var(--danger); color: var(--danger); }
                .btn-circle.active.l { background: rgba(245, 158, 11, 0.2); border-color: var(--warning); color: var(--warning); }
                `}
            </style>
            
            <h2 className="text-gradient" style={{ fontSize: '2rem' }}>✅ Mark Attendance</h2>

            <div className="dashboard-card" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
                <select className="form-input" value={selectedSubject} onChange={(e) => setSelectedSubject(e.target.value)} style={{ flex: 1, minWidth: '200px' }}>
                    <option value="">Select Subject</option>
                    {subjects.map(sub => <option key={sub.subject_code} value={sub.subject_code}>{sub.subject_name} ({sub.subject_code})</option>)}
                </select>
                <input type="date" className="form-input" value={selectedDate} onChange={(e) => setSelectedDate(e.target.value)} style={{ width: 'auto' }} />
                <select className="form-input" value={selectedPeriod} onChange={(e) => setSelectedPeriod(parseInt(e.target.value))} style={{ width: 'auto' }}>
                    {[1,2,3,4,5,6,7,8].map(p => <option key={p} value={p}>Period {p}</option>)}
                </select>
            </div>

            <div className="dashboard-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div style={{ display: 'flex', gap: '1.5rem', fontSize: '1.1rem' }}>
                    <span>✅ Present: <strong style={{color:'var(--success)'}}>{statusCounts.present}</strong></span>
                    <span>❌ Absent: <strong style={{color:'var(--danger)'}}>{statusCounts.absent}</strong></span>
                    <span>⏰ Late: <strong style={{color:'var(--warning)'}}>{statusCounts.late}</strong></span>
                    <span>👥 Total: <strong>{students.length}</strong></span>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button className="btn" style={{color: 'var(--success)', borderColor: 'var(--success)'}} onClick={markAllPresent}>All P</button>
                    <button className="btn" style={{color: 'var(--danger)', borderColor: 'var(--danger)'}} onClick={markAllAbsent}>All A</button>
                </div>
            </div>

            <div className="dashboard-card" style={{ padding: 0, overflow: 'hidden' }}>
                <table className="data-table">
                    <thead style={{ background: 'var(--bg-secondary)' }}>
                        <tr>
                            <th>ID</th>
                            <th>Student Name</th>
                            <th>Status Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {students.map(student => (
                            <tr key={student.student_id}>
                                <td>{student.student_id}</td>
                                <td><strong style={{fontSize: '1.1rem'}}>{student.name}</strong> <br/><small style={{color:'var(--text-tertiary)'}}>{student.department} - Sem {student.semester}</small></td>
                                <td>
                                    <div style={{ display: 'flex', gap: '0.75rem' }}>
                                        <div className={`btn-circle ${attendanceStatus[student.student_id] === 'present' ? 'active p' : ''}`}
                                            onClick={() => updateStatus(student.student_id, 'present')}>P</div>
                                        <div className={`btn-circle ${attendanceStatus[student.student_id] === 'absent' ? 'active a' : ''}`}
                                            onClick={() => updateStatus(student.student_id, 'absent')}>A</div>
                                        <div className={`btn-circle ${attendanceStatus[student.student_id] === 'late' ? 'active l' : ''}`}
                                            onClick={() => updateStatus(student.student_id, 'late')}>L</div>
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <button 
                    className="btn btn-primary" 
                    onClick={submitAttendance}
                    disabled={submitting || !selectedSubject}
                    style={{ padding: '1rem 3rem', fontSize: '1.1rem' }}
                >
                    {submitting ? 'Submitting...' : '📤 Submit Attendance Record'}
                </button>
            </div>
        </div>
    );
}

export default AttendanceMarking;