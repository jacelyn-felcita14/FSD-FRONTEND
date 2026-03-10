import React, { useState, useEffect } from 'react';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import { Shield, Clock, CheckCircle, XCircle, LayoutDashboard, Database, Download, FileText, X } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import AnalyticsDashboard from '../components/AnalyticsDashboard';
import RequestTimeline from '../components/RequestTimeline';

const ApproverDashboard = () => {
    const { logout } = useAuth();
    const { theme } = useTheme();
    const [requests, setRequests] = useState([]);
    const [analytics, setAnalytics] = useState(null);
    const [activeTab, setActiveTab] = useState('requests'); // 'requests' or 'analytics'
    const [selectedRequest, setSelectedRequest] = useState(null); // For timeline modal

    const isDark = theme === 'dark';
    const modalBg = isDark ? '#1e293b' : '#ffffff';
    const modalText = isDark ? '#ffffff' : '#0f172a';

    const fetchAllRequests = async () => {
        try {
            const { data } = await api.get('/requests/all');
            setRequests(data);
        } catch (err) {
            console.error(err);
        }
    };

    const fetchAnalytics = async () => {
        try {
            const { data } = await api.get('/analytics');
            setAnalytics(data);
        } catch (err) {
            console.error(err);
        }
    };

    useEffect(() => {
        fetchAllRequests();
        fetchAnalytics();
    }, []);

    const handleAction = async (id, status) => {
        try {
            const comments = prompt('Any comments? (Optional)');
            await api.put(`/requests/${id}`, { status, comments });
            fetchAllRequests();
            fetchAnalytics();
        } catch (err) {
            alert(err.response?.data?.error || 'Action failed');
        }
    };

    const handleExport = async () => {
        try {
            const response = await api.get('/export/csv', { responseType: 'blob' });

            // Create a blob from the response data
            const blob = new Blob([response.data], { type: 'text/csv' });
            const url = window.URL.createObjectURL(blob);

            const link = document.createElement('a');
            link.href = url;
            link.setAttribute('download', `access_requests_${new Date().toISOString().slice(0, 10)}.csv`);
            document.body.appendChild(link);
            link.click();

            // Cleanup
            document.body.removeChild(link);
            window.URL.revokeObjectURL(url);
        } catch (err) {
            console.error('Export error:', err);
            const errorMsg = err.response?.data instanceof Blob
                ? await err.response.data.text()
                : (err.response?.data?.error || err.message);
            alert('Export failed: ' + errorMsg);
        }
    };

    return (
        <div style={{ padding: '2rem', maxWidth: '1100px', margin: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
                <div>
                    <h1 style={{ margin: 0 }}>Approver Dashboard</h1>
                    <p style={{ opacity: 0.6, fontSize: '0.9rem' }}>Manage access requests and system health</p>
                </div>
                <div style={{ display: 'flex', gap: '1rem' }}>
                    <button onClick={handleExport} className="glass" style={{ padding: '0.5rem 1rem', border: 'none', color: '#10b981', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <Download size={18} /> Export CSV
                    </button>
                    <button onClick={logout} className="glass" style={{ padding: '0.5rem 1rem', border: 'none', color: 'white', cursor: 'pointer' }}>Logout</button>
                </div>
            </div>

            {/* Tabs */}
            <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem' }}>
                <button
                    onClick={() => setActiveTab('requests')}
                    style={{
                        padding: '0.75rem 1.5rem',
                        border: 'none',
                        borderRadius: '8px',
                        background: activeTab === 'requests' ? 'rgba(99, 102, 241, 0.2)' : 'transparent',
                        color: activeTab === 'requests' ? '#818cf8' : 'white',
                        cursor: 'pointer',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }}
                >
                    <Database size={18} /> Requests
                </button>
                <button
                    onClick={() => setActiveTab('analytics')}
                    style={{
                        padding: '0.75rem 1.5rem',
                        border: 'none',
                        borderRadius: '8px',
                        background: activeTab === 'analytics' ? 'rgba(99, 102, 241, 0.2)' : 'transparent',
                        color: activeTab === 'analytics' ? '#818cf8' : 'white',
                        cursor: 'pointer',
                        fontWeight: 600,
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }}
                >
                    <LayoutDashboard size={18} /> Analytics
                </button>
            </div>

            {activeTab === 'requests' ? (
                <div className="glass" style={{ padding: '2rem' }}>
                    <h3><Shield style={{ verticalAlign: 'middle', marginRight: '0.5rem' }} /> Pending Requests</h3>
                    <div style={{ overflowX: 'auto' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                            <thead>
                                <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.1)' }}>
                                    <th style={{ padding: '1rem' }}>User</th>
                                    <th style={{ padding: '1rem' }}>Reason</th>
                                    <th style={{ padding: '1rem' }}>Status</th>
                                    <th style={{ padding: '1rem' }}>History</th>
                                    <th style={{ padding: '1rem' }}>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {requests.map(req => (
                                    <tr key={req._id} style={{ borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                                        <td style={{ padding: '1rem', fontWeight: 600 }}>{req.requester?.username}</td>
                                        <td style={{ padding: '1rem' }}>{req.reason}</td>
                                        <td style={{ padding: '1rem' }}>
                                            <span style={{
                                                display: 'inline-flex',
                                                alignItems: 'center',
                                                gap: '0.5rem',
                                                padding: '0.25rem 0.75rem',
                                                borderRadius: '20px',
                                                background: req.status === 'PENDING' ? 'rgba(245, 158, 11, 0.1)' :
                                                    req.status === 'APPROVED' ? 'rgba(16, 185, 129, 0.1)' : 'rgba(239, 68, 68, 0.1)',
                                                color: req.status === 'PENDING' ? '#f59e0b' :
                                                    req.status === 'APPROVED' ? '#10b981' : '#ef4444'
                                            }}>
                                                {req.status}
                                            </span>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            <button
                                                onClick={() => setSelectedRequest(req)}
                                                style={{ background: 'transparent', border: '1px solid rgba(255,255,255,0.1)', color: 'white', padding: '0.3rem 0.6rem', borderRadius: '4px', cursor: 'pointer', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '0.3rem' }}
                                            >
                                                <Clock size={14} /> View
                                            </button>
                                        </td>
                                        <td style={{ padding: '1rem' }}>
                                            {req.status === 'PENDING' && (
                                                <div style={{ display: 'flex', gap: '0.5rem' }}>
                                                    <button
                                                        onClick={() => handleAction(req._id, 'APPROVED')}
                                                        style={{ background: '#10b981', color: 'white', border: 'none', padding: '0.4rem 0.8rem', borderRadius: '4px', cursor: 'pointer' }}
                                                    >
                                                        Approve
                                                    </button>
                                                    <button
                                                        onClick={() => handleAction(req._id, 'REJECTED')}
                                                        style={{ background: '#ef4444', color: 'white', border: 'none', padding: '0.4rem 0.8rem', borderRadius: '4px', cursor: 'pointer' }}
                                                    >
                                                        Reject
                                                    </button>
                                                </div>
                                            )}
                                            {req.status !== 'PENDING' && <span style={{ opacity: 0.5 }}>Processed</span>}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        {requests.length === 0 && <p style={{ textAlign: 'center', opacity: 0.5, marginTop: '1rem' }}>No requests found</p>}
                    </div>
                </div>
            ) : (
                <AnalyticsDashboard data={analytics} />
            )}

            {/* Timeline Modal Overlay */}
            {selectedRequest && (
                <div style={{
                    position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(4px)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000,
                    padding: '2rem'
                }}>
                    <div className="glass" style={{ background: modalBg, color: modalText, width: '100%', maxWidth: '500px', padding: '2rem', position: 'relative' }}>
                        <button
                            onClick={() => setSelectedRequest(null)}
                            style={{ position: 'absolute', right: '1rem', top: '1rem', background: 'transparent', border: 'none', color: 'inherit', cursor: 'pointer' }}
                        >
                            <X size={24} />
                        </button>
                        <h3 style={{ marginBottom: '1.5rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                            <FileText /> Audit Trail: {selectedRequest.requester?.username}
                        </h3>
                        <div style={{ maxHeight: '400px', overflowY: 'auto' }}>
                            <RequestTimeline history={selectedRequest.history} />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ApproverDashboard;

