
import React, { useMemo, useState } from "react";
import axios from "axios";
import "./App.css";

const API = `${import.meta.env.VITE_API_URL}/api`;

function App() {
    const [popup, setPopup] = useState({
        show: false,
        success: false,
        message: ""
    });

    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const [token, setToken] = useState(
        localStorage.getItem("token") || ""
    );

    const [students, setStudents] = useState([]);
    const [name, setName] = useState("");
    const [course, setCourse] = useState("");
    const [message, setMessage] = useState("");
    const [search, setSearch] = useState("");
    const [loading, setLoading] = useState(false);

    // Login
    const handleLogin = async (e) => {
        e.preventDefault();
        setLoading(true);
        setMessage("");

        try {
            const response = await axios.post(
                `${API}/login`,
                { username, password }
            );

            const receivedToken = response.data.token;

            localStorage.setItem("token", receivedToken);
            setToken(receivedToken);

            await fetchStudents(receivedToken);
            setMessage("Welcome back. You are securely logged in.");
        } catch (error) {
            setMessage(
                error.response?.data?.message || "Login failed. Please check your credentials."
            );
        } finally {
            setLoading(false);
        }
    };

    // Fetch students
    const fetchStudents = async (jwtToken = token) => {
        try {
            const response = await axios.get(
                `${API}/students`,
                {
                    headers: {
                        Authorization: `Bearer ${jwtToken}`
                    }
                }
            );

            setStudents(response.data.students || []);
        } catch (error) {
            setMessage(
                error.response?.data?.message ||
                "Unable to fetch students."
            );
        }
    };

    // Add student
    const addStudent = async (e) => {
        e.preventDefault();

        try {
            await axios.post(
                `${API}/students`,
                { name: name.trim(), course: course.trim() },
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            setName("");
            setCourse("");

            setPopup({
                show: true,
                success: true,
                message: "The student has been registered successfully."
            });

            await fetchStudents();
        } catch (error) {
            setPopup({
                show: true,
                success: false,
                message:
                    error.response?.data?.message ||
                    "Student registration failed. Please try again."
            });
        }
    };

    // Delete student
    const deleteStudent = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this student?"
        );

        if (!confirmed) return;

        try {
            await axios.delete(
                `${API}/students/${id}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            await fetchStudents();
            setMessage("Student deleted successfully.");
        } catch (error) {
            setMessage(
                error.response?.data?.message || "Delete failed."
            );
        }
    };

    // Logout
    const logout = () => {
        localStorage.removeItem("token");
        setToken("");
        setStudents([]);
        setUsername("");
        setPassword("");
        setMessage("");
    };

    // Search students
    const filteredStudents = useMemo(() => {
        const query = search.trim().toLowerCase();

        return students.filter(student =>
            String(student.name || "").toLowerCase().includes(query) ||
            String(student.course || "").toLowerCase().includes(query) ||
            String(student.id || "").toLowerCase().includes(query)
        );
    }, [students, search]);

    const closePopup = () => {
        setPopup({
            show: false,
            success: false,
            message: ""
        });
    };

    // Login screen
    if (!token) {
        return (
            <div className="login-page">
                <div className="login-decoration decoration-one"></div>
                <div className="login-decoration decoration-two"></div>

                <div className="login-card">
                    <div className="brand-mark login-brand-mark">S</div>

                    <div className="login-heading">
                        <span className="eyebrow">SECURE ACCESS PORTAL</span>
                        <h1>Welcome back.</h1>
                        <p>Sign in to manage your student records.</p>
                    </div>

                    <form onSubmit={handleLogin} className="login-form">
                        <label htmlFor="username">Username</label>
                        <input
                            id="username"
                            type="text"
                            placeholder="Enter your username"
                            value={username}
                            onChange={e => setUsername(e.target.value)}
                            autoComplete="username"
                            required
                        />

                        <label htmlFor="password">Password</label>
                        <input
                            id="password"
                            type="password"
                            placeholder="Enter your password"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            autoComplete="current-password"
                            required
                        />

                        <button
                            type="submit"
                            className="primary-button login-button"
                            disabled={loading}
                        >
                            {loading ? "Signing in..." : "Sign in"}
                            {!loading && <span>→</span>}
                        </button>
                    </form>

                    {message && (
                        <div className="login-message">{message}</div>
                    )}

                    <div className="login-security">
                        <span className="security-dot"></span>
                        Protected with JWT authentication
                    </div>
                </div>

                <div className="login-footer">
                    STUDENT MANAGEMENT SYSTEM <span>•</span> SECURE ADMINISTRATION
                </div>
            </div>
        );
    }

    // Main dashboard
    return (
        <div className="app-layout">

            <aside className="sidebar">
                <div className="sidebar-brand">
                    <div className="brand-mark">S</div>
                    <div>
                        <h2>Student<span>Hub</span></h2>
                        <p>MANAGEMENT PORTAL</p>
                    </div>
                </div>

                <div className="sidebar-section-label">WORKSPACE</div>

                <nav className="sidebar-nav">
                    <div className="nav-item active">
                        <span className="nav-icon">▦</span>
                        Dashboard
                    </div>

                    <div className="nav-item">
                        <span className="nav-icon">♙</span>
                        Students
                    </div>
                </nav>

                <div className="sidebar-bottom">
                    <div className="sidebar-status">
                        <span className="status-indicator"></span>
                        <div>
                            <strong>System operational</strong>
                            <small>Secure connection active</small>
                        </div>
                    </div>

                    <button className="sidebar-logout" onClick={logout}>
                        <span>↪</span> Sign out
                    </button>
                </div>
            </aside>

            <main className="main-content">

                <header className="topbar">
                    <div>
                        <div className="breadcrumb">Workspace / Dashboard</div>
                        <h1>Overview</h1>
                    </div>

                    <div className="topbar-profile">
                        <div className="profile-avatar">
                            {(username || "A").charAt(0).toUpperCase()}
                        </div>
                        <div className="profile-info">
                            <strong>{username || "Administrator"}</strong>
                            <span>Administrator</span>
                        </div>
                    </div>
                </header>

                <section className="welcome-section">
                    <div>
                        <span className="eyebrow">YOUR MANAGEMENT SPACE</span>
                        <h2>Good to see you, {username || "Admin"}.</h2>
                        <p>Manage your student records from one central workspace.</p>
                    </div>

                    <button
                        className="secondary-button"
                        onClick={() => fetchStudents()}
                    >
                        <span>↻</span> Refresh data
                    </button>
                </section>

                {message && (
                    <div className="dashboard-message">
                        <span>{message}</span>
                        <button onClick={() => setMessage("")}>×</button>
                    </div>
                )}

                <section className="stats-grid">
                    <div className="stat-card">
                        <div className="stat-top">
                            <span className="stat-label">TOTAL STUDENTS</span>
                            <div className="stat-icon blue">♙</div>
                        </div>
                        <h3>{students.length}</h3>
                        <p>Registered student records</p>
                    </div>

                    <div className="stat-card">
                        <div className="stat-top">
                            <span className="stat-label">COURSES</span>
                            <div className="stat-icon purple">▤</div>
                        </div>
                        <h3>
                            {new Set(
                                students.map(s =>
                                    String(s.course || "").trim().toLowerCase()
                                ).filter(Boolean)
                            ).size}
                        </h3>
                        <p>Distinct courses represented</p>
                    </div>

                    <div className="stat-card">
                        <div className="stat-top">
                            <span className="stat-label">ACCOUNT STATUS</span>
                            <div className="stat-icon green">✓</div>
                        </div>
                        <h3 className="secure-heading">Secure</h3>
                        <p>JWT authenticated session</p>
                    </div>
                </section>

                <section className="management-grid">

                    <div className="panel registration-panel">
                        <div className="panel-heading">
                            <div>
                                <span className="eyebrow">STUDENT RECORDS</span>
                                <h2>Register a student</h2>
                                <p>Add a new student to your database.</p>
                            </div>
                            <div className="panel-heading-icon">＋</div>
                        </div>

                        <form onSubmit={addStudent} className="student-form">
                            <div className="form-field">
                                <label htmlFor="student-name">Student name</label>
                                <input
                                    id="student-name"
                                    type="text"
                                    placeholder="Enter full name"
                                    value={name}
                                    onChange={e => setName(e.target.value)}
                                    required
                                />
                            </div>

                            <div className="form-field">
                                <label htmlFor="student-course">Course</label>
                                <input
                                    id="student-course"
                                    type="text"
                                    placeholder="e.g. Computer Science"
                                    value={course}
                                    onChange={e => setCourse(e.target.value)}
                                    required
                                />
                            </div>

                            <button type="submit" className="primary-button">
                                Register student <span>→</span>
                            </button>
                        </form>

                        <div className="form-note">
                            <span>i</span>
                            Student details will be added to the student directory.
                        </div>
                    </div>

                    <div className="panel security-panel">
                        <div className="security-panel-icon">✦</div>
                        <span className="eyebrow">SECURITY OVERVIEW</span>
                        <h2>Your records.<br />Protected.</h2>
                        <p>
                            Your dashboard uses token-based authentication
                            to protect student management operations.
                        </p>

                        <div className="security-detail">
                            <span className="security-check">✓</span>
                            <div>
                                <strong>JWT authentication</strong>
                                <small>Authenticated access</small>
                            </div>
                        </div>

                        <div className="security-detail">
                            <span className="security-check">✓</span>
                            <div>
                                <strong>Protected API requests</strong>
                                <small>Authorization header enabled</small>
                            </div>
                        </div>
                    </div>

                </section>

                <section className="panel directory-panel">
                    <div className="directory-heading">
                        <div>
                            <span className="eyebrow">YOUR DATABASE</span>
                            <h2>Student directory</h2>
                            <p>View and manage registered student records.</p>
                        </div>

                        <div className="directory-count">
                            {students.length} RECORD{students.length !== 1 ? "S" : ""}
                        </div>
                    </div>

                    <div className="table-toolbar">
                        <div className="search-box">
                            <span>⌕</span>
                            <input
                                type="text"
                                placeholder="Search by name, course or ID..."
                                value={search}
                                onChange={e => setSearch(e.target.value)}
                            />
                        </div>

                        <span className="results-label">
                            Showing {filteredStudents.length} of {students.length}
                        </span>
                    </div>

                    <div className="table-wrapper">
                        <table className="student-table">
                            <thead>
                                <tr>
                                    <th>STUDENT ID</th>
                                    <th>STUDENT NAME</th>
                                    <th>COURSE</th>
                                    <th>STATUS</th>
                                    <th className="action-heading">ACTION</th>
                                </tr>
                            </thead>

                            <tbody>
                                {filteredStudents.map(student => (
                                    <tr key={student.id}>
                                        <td>
                                            <span className="student-id">
                                                #{student.id}
                                            </span>
                                        </td>

                                        <td>
                                            <div className="student-cell">
                                                <div className="student-avatar">
                                                    {(student.name || "S")
                                                        .charAt(0)
                                                        .toUpperCase()}
                                                </div>
                                                <strong>{student.name}</strong>
                                            </div>
                                        </td>

                                        <td>
                                            <span className="course-tag">
                                                {student.course}
                                            </span>
                                        </td>

                                        <td>
                                            <span className="active-status">
                                                <span></span> Registered
                                            </span>
                                        </td>

                                        <td className="action-cell">
                                            <button
                                                className="delete-button"
                                                onClick={() => deleteStudent(student.id)}
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}

                                {filteredStudents.length === 0 && (
                                    <tr>
                                        <td colSpan="5" className="empty-state">
                                            <div className="empty-icon">⌕</div>
                                            <strong>
                                                {students.length === 0
                                                    ? "No students registered yet"
                                                    : "No matching students found"}
                                            </strong>
                                            <p>
                                                {students.length === 0
                                                    ? "Register your first student using the form above."
                                                    : "Try searching with a different name, course or ID."}
                                            </p>
                                        </td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>

                    <div className="directory-footer">
                        <span>Student Management System</span>
                        <span>Secure workspace</span>
                    </div>
                </section>

                <footer className="app-footer">
                    <span>© {new Date().getFullYear()} StudentHub</span>
                    <span>Designed for efficient student administration</span>
                </footer>

            </main>

            {/* Registration popup */}
            {popup.show && (
                <div className="popup-overlay" onClick={closePopup}>
                    <div
                        className="popup-box"
                        onClick={e => e.stopPropagation()}
                    >
                        <div className={
                            popup.success ? "success-icon" : "error-icon"
                        }>
                            {popup.success ? "✓" : "✕"}
                        </div>

                        <span className="eyebrow">
                            {popup.success ? "SUCCESS" : "PLEASE TRY AGAIN"}
                        </span>

                        <h2>
                            {popup.success
                                ? "Registration complete"
                                : "Registration unsuccessful"}
                        </h2>

                        <p>{popup.message}</p>

                        <button
                            className="primary-button popup-button"
                            onClick={closePopup}
                        >
                            Continue
                        </button>
                    </div>
                </div>
            )}

        </div>
    );
}

export default App;
