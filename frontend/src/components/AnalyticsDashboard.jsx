import React from 'react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, LineChart, Line, Legend
} from 'recharts';

import { useTheme } from '../context/ThemeContext';

const COLORS = ['#f59e0b', '#10b981', '#ef4444'];

const AnalyticsDashboard = ({ data }) => {
    const { theme } = useTheme();
    if (!data) return <p>Loading analytics...</p>;

    const isDark = theme === 'dark';
    const tooltipBg = isDark ? '#1e293b' : '#ffffff';
    const tooltipColor = isDark ? '#ffffff' : '#0f172a';
    const gridColor = isDark ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.1)';
    const axisColor = isDark ? 'rgba(255,255,255,0.5)' : 'rgba(0,0,0,0.5)';

    const statusData = [
        { name: 'Pending', value: data.statusCounts.PENDING },
        { name: 'Approved', value: data.statusCounts.APPROVED },
        { name: 'Rejected', value: data.statusCounts.REJECTED },
    ];

    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: '1.5rem', marginTop: '1rem' }}>
            {/* Summary Cards */}
            <div className="glass" style={{ padding: '1.5rem', display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                <span style={{ fontSize: '0.875rem', opacity: 0.7 }}>Avg. Approval Time</span>
                <h2 style={{ fontSize: '2rem', margin: '0.5rem 0' }}>{data.avgHours}h</h2>
                <span style={{ fontSize: '0.75rem', color: '#10b981' }}>Measured from submission</span>
            </div>

            {/* Request Status Distribution */}
            <div className="glass" style={{ padding: '1.5rem', height: '300px' }}>
                <h4 style={{ marginBottom: '1rem' }}>Request Status</h4>
                <ResponsiveContainer width="100%" height="80%">
                    <PieChart>
                        <Pie
                            data={statusData}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                        >
                            {statusData.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                        </Pie>
                        <Tooltip
                            contentStyle={{ background: tooltipBg, color: tooltipColor, border: 'none', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                        />
                        <Legend />
                    </PieChart>
                </ResponsiveContainer>
            </div>

            {/* Daily volume trend */}
            <div className="glass" style={{ padding: '1.5rem', height: '300px', gridColumn: 'span 2' }}>
                <h4 style={{ marginBottom: '1rem' }}>Request Volume (Last 7 Days)</h4>
                <ResponsiveContainer width="100%" height="80%">
                    <BarChart data={data.dailyVolume}>
                        <CartesianGrid strokeDasharray="3 3" stroke={gridColor} vertical={false} />
                        <XAxis
                            dataKey="_id"
                            stroke={axisColor}
                            fontSize={12}
                            tickFormatter={(str) => str.split('-').slice(1).join('/')}
                        />
                        <YAxis stroke={axisColor} fontSize={12} />
                        <Tooltip
                            contentStyle={{ background: tooltipBg, color: tooltipColor, border: 'none', borderRadius: '8px', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}
                            itemStyle={{ color: '#6366f1' }}
                        />
                        <Bar dataKey="count" fill="#6366f1" radius={[4, 4, 0, 0]} barSize={40} />
                    </BarChart>
                </ResponsiveContainer>
            </div>
        </div>
    );
};

export default AnalyticsDashboard;
