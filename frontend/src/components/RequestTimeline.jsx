import React from 'react';
import { Clock, CheckCircle, XCircle, Send } from 'lucide-react';

const icons = {
    SUBMITTED: <Send size={16} />,
    APPROVED: <CheckCircle size={16} />,
    REJECTED: <XCircle size={16} />,
};

const colors = {
    SUBMITTED: '#6366f1',
    APPROVED: '#10b981',
    REJECTED: '#ef4444',
};

const RequestTimeline = ({ history }) => {
    if (!history || history.length === 0) return <p style={{ opacity: 0.5 }}>No history available</p>;

    return (
        <div style={{ padding: '1rem 0' }}>
            {history.map((event, index) => (
                <div key={index} style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', position: 'relative' }}>
                    {/* Visual Line */}
                    {index !== history.length - 1 && (
                        <div style={{
                            position: 'absolute',
                            left: '12px',
                            top: '24px',
                            bottom: '-24px',
                            width: '2px',
                            background: 'rgba(255,255,255,0.1)'
                        }} />
                    )}

                    {/* Icon Circle */}
                    <div style={{
                        width: '26px',
                        height: '26px',
                        borderRadius: '50%',
                        background: colors[event.action] || 'rgba(255,255,255,0.1)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1,
                        color: 'white'
                    }}>
                        {icons[event.action] || <Clock size={16} />}
                    </div>

                    {/* Content */}
                    <div style={{ flex: 1 }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                            <span style={{ fontWeight: 600, fontSize: '0.9rem' }}>{event.action}</span>
                            <span style={{ fontSize: '0.75rem', opacity: 0.5 }}>
                                {new Date(event.timestamp).toLocaleString()}
                            </span>
                        </div>
                        <p style={{ fontSize: '0.85rem', margin: '0.25rem 0', opacity: 0.8 }}>{event.details}</p>
                    </div>
                </div>
            ))}
        </div>
    );
};

export default RequestTimeline;
