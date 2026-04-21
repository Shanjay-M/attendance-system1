import React from 'react';
import { useNavigate } from 'react-router-dom';
import './Login.css';

const Login = ({ setUser }) => {
    const navigate = useNavigate();

    const handleLogin = (role, name, id = null) => {
        const userData = { role, name, id };
        setUser(userData);
        localStorage.setItem('user', JSON.stringify(userData));
        
        switch (role) {
            case 'admin':
                navigate('/admin');
                break;
            case 'faculty':
                navigate('/faculty');
                break;
            case 'student':
                navigate('/student');
                break;
            default:
                navigate('/');
        }
    };

    return (
        <div className="login-container">
            <div className="login-card glassmorphism">
                <div className="login-header">
                    <div className="logo-icon xl">📚</div>
                    <h2>AttendEase</h2>
                    <p>Demo Login Portal</p>
                </div>
                
                <div className="role-selector">
                    <h3>Select Role to Continue</h3>
                    <p className="hint">No password required for Demo Mode</p>
                    
                    <div className="role-buttons">
                        <button 
                            className="role-btn admin-btn"
                            onClick={() => handleLogin('admin', 'System Admin')}
                        >
                            <span className="icon">👨‍💻</span>
                            <span>Admin Portal</span>
                        </button>
                        
                        <button 
                            className="role-btn faculty-btn"
                            onClick={() => handleLogin('faculty', 'Dr. Rajesh Mehta')}
                        >
                            <span className="icon">👨‍🏫</span>
                            <span>Faculty Portal</span>
                        </button>
                        
                        <button 
                            className="role-btn student-btn"
                            onClick={() => handleLogin('student', 'Raj Sharma', 101)}
                        >
                            <span className="icon">👨‍🎓</span>
                            <span>Student Portal</span>
                        </button>
                    </div>
                </div>
            </div>
            
            <div className="login-background">
                <div className="blob blob-1"></div>
                <div className="blob blob-2"></div>
                <div className="blob blob-3"></div>
            </div>
        </div>
    );
};

export default Login;
