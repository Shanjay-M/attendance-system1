import React, { useState, useEffect } from 'react';
import { toast } from 'react-hot-toast';
import { leaveAPI, subjectAPI, studentAPI } from '../services/api';

function LeaveRequest({ role }) {
  const [leaveRequests, setLeaveRequests] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({
    student_id: '', subject_code: '', leave_date: '', reason: ''
  });
  const [subjects, setSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [requestsRes, subjectsRes, studentsRes] = await Promise.all([
        leaveAPI.getAll(),
        subjectAPI.getAll(),
        studentAPI.getAll()
      ]);
      setLeaveRequests(requestsRes.data);
      setSubjects(subjectsRes.data);
      setStudents(studentsRes.data);
    } catch (error) {
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      await leaveAPI.apply(formData);
      toast.success('Leave request submitted!');
      setShowForm(false);
      setFormData({ student_id: '', subject_code: '', leave_date: '', reason: '' });
      fetchData();
    } catch (error) {
      toast.error('Failed to submit request');
    }
  };

  const handleAction = async (requestId, status) => {
    try {
      await leaveAPI.updateStatus(requestId, status);
      toast.success(`Request ${status}`);
      fetchData();
    } catch (error) {
      toast.error('Failed to update status');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending': return <span className="status-badge status-late">⏳ Pending</span>;
      case 'approved': return <span className="status-badge status-present">✅ Approved</span>;
      case 'rejected': return <span className="status-badge status-absent">❌ Rejected</span>;
      default: return <span>{status}</span>;
    }
  };

  const pendingRequests = leaveRequests.filter(r => r.status === 'pending');
  const otherRequests = leaveRequests.filter(r => r.status !== 'pending');

  return (
    <div className="fade-in" style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 className="text-gradient" style={{ fontSize: '2rem' }}>📝 Leave Management</h2>
        {(role === 'student' || role === 'admin') && (
            <button className="btn btn-primary" onClick={() => setShowForm(true)}>+ Apply for Leave</button>
        )}
      </div>

      {showForm && (
        <div className="modal-overlay" onClick={() => setShowForm(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Submit Leave Request</h3>
              <button className="modal-close" onClick={() => setShowForm(false)}>&times;</button>
            </div>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Student</label>
                <select className="form-input" value={formData.student_id} onChange={(e) => setFormData({ ...formData, student_id: e.target.value })} required>
                  <option value="">Select Student...</option>
                  {students.map(s => <option key={s.student_id} value={s.student_id}>{s.name} ({s.student_id})</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Subject</label>
                <select className="form-input" value={formData.subject_code} onChange={(e) => setFormData({ ...formData, subject_code: e.target.value })} required>
                  <option value="">Select Subject...</option>
                  {subjects.map(sub => <option key={sub.subject_code} value={sub.subject_code}>{sub.subject_name}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label className="form-label">Leave Date</label>
                <input type="date" className="form-input" value={formData.leave_date} onChange={(e) => setFormData({ ...formData, leave_date: e.target.value })} required />
              </div>
              <div className="form-group">
                <label className="form-label">Reason</label>
                <textarea className="form-input" rows="3" value={formData.reason} onChange={(e) => setFormData({ ...formData, reason: e.target.value })} placeholder="State reason..." required />
              </div>
              <div className="form-group" style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>Submit</button>
                <button type="button" className="btn" onClick={() => setShowForm(false)}>Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {role !== 'student' && pendingRequests.length > 0 && (
        <div className="dashboard-card" style={{ padding: 0, overflow: 'hidden', borderTop: '4px solid var(--warning)' }}>
          <h3 style={{ padding: '1.5rem', background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)' }}>
              ⏳ Action Required: Pending Approvals
          </h3>
          <div className="table-container">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Student Info</th>
                  <th>Subject</th>
                  <th>Date & Reason</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {pendingRequests.map(req => (
                  <tr key={req.request_id}>
                    <td><strong>{req.student_name}</strong><br/><small style={{color:'var(--text-tertiary)'}}>ID: {req.student_id}</small></td>
                    <td>{req.subject_name}</td>
                    <td><strong style={{color:'var(--accent-1)'}}>{req.leave_date}</strong><br/><small>{req.reason}</small></td>
                    <td style={{ display: 'flex', gap: '0.5rem' }}>
                      <button className="btn" style={{background: 'rgba(16, 185, 129, 0.2)', color: 'var(--success)'}} onClick={() => handleAction(req.request_id, 'approved')}>Approve</button>
                      <button className="btn" style={{background: 'rgba(239, 68, 68, 0.2)', color: 'var(--danger)'}} onClick={() => handleAction(req.request_id, 'rejected')}>Reject</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="dashboard-card" style={{ padding: 0, overflow: 'hidden' }}>
          <h3 style={{ padding: '1.5rem', background: 'var(--bg-secondary)', borderBottom: '1px solid var(--border-color)' }}>
              📜 History
          </h3>
        <div className="table-container">
          <table className="data-table">
            <thead>
              <tr>
                <th>Student</th>
                <th>Subject</th>
                <th>Leave Date</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {otherRequests.map(req => (
                <tr key={req.request_id}>
                  <td><strong>{req.student_name}</strong></td>
                  <td>{req.subject_name}</td>
                  <td>{req.leave_date} <br/> <small style={{color:'var(--text-tertiary)'}}>{req.reason}</small></td>
                  <td>{getStatusBadge(req.status)}</td>
                </tr>
              ))}
              {otherRequests.length === 0 && (
                <tr><td colSpan="4" style={{ textAlign: 'center', padding: '2rem' }}>No history found</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default LeaveRequest;