import React from 'react';
import { useData } from '../../context/DataContext';
import StatusBadge from '../../components/StatusBadge';
import ProgressBar from '../../components/ProgressBar';
import { Users, Target, ClipboardCheck, Shield, BarChart3, TrendingUp } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#f43f5e', '#a855f7', '#06b6d4'];

export default function AdminDashboard() {
  const { getUsers, getGoals, getCheckins, getCycles, getAuditLogs } = useData();
  const users = getUsers();
  const goals = getGoals();
  const checkins = getCheckins();
  const cycles = getCycles();
  const logs = getAuditLogs();

  const employees = users.filter(u => u.role === 'employee');
  const lockedGoals = goals.filter(g => g.status === 'locked');
  const submittedGoals = goals.filter(g => g.status === 'submitted');
  const draftGoals = goals.filter(g => g.status === 'draft');

  const empWithLocked = [...new Set(lockedGoals.map(g => g.employeeId))].length;
  const empWithCheckins = [...new Set(checkins.filter(c => c.quarter === 'Q1').map(c => c.employeeId))].length;

  const goalStatusData = [
    { name: 'Locked', value: lockedGoals.length, color: '#a855f7' },
    { name: 'Submitted', value: submittedGoals.length, color: '#6366f1' },
    { name: 'Draft', value: draftGoals.length, color: '#64748b' },
    { name: 'Returned', value: goals.filter(g => g.status === 'returned').length, color: '#f59e0b' },
  ].filter(d => d.value > 0);

  const stats = [
    { label: 'Total Employees', value: employees.length, icon: Users, color: 'indigo' },
    { label: 'Total Goals', value: goals.length, icon: Target, color: 'cyan' },
    { label: 'Goals Locked', value: `${empWithLocked}/${employees.length}`, icon: Shield, color: 'emerald' },
    { label: 'Q1 Check-ins', value: `${empWithCheckins}/${employees.length}`, icon: ClipboardCheck, color: 'amber' },
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Admin Dashboard</h1>
        <p className="page-subtitle">Organization-wide goal tracking and governance overview.</p>
      </div>

      <div className="stats-grid">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className={`stat-card ${stat.color} animate-in`} style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-slate-400 mb-1">{stat.label}</p>
                  <p className="text-2xl font-bold text-white">{stat.value}</p>
                </div>
                <div className="w-10 h-10 rounded-xl bg-white/5 flex items-center justify-center">
                  <Icon className="w-5 h-5 text-indigo-400" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Goal Distribution */}
        <div className="glass-card-static">
          <h2 className="text-lg font-bold text-white mb-4">Goal Status Distribution</h2>
          <div className="flex items-center gap-6">
            <div style={{ width: 160, height: 160 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie data={goalStatusData} cx="50%" cy="50%" innerRadius={45} outerRadius={70} paddingAngle={3} dataKey="value">
                    {goalStatusData.map((entry, i) => (
                      <Cell key={i} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ background: '#1e293b', border: '1px solid rgba(99,102,241,0.2)', borderRadius: 12, color: '#f1f5f9' }} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-2">
              {goalStatusData.map((d, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ background: d.color }} />
                  <span className="text-sm text-slate-300">{d.name}: <span className="font-bold text-white">{d.value}</span></span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Completion Dashboard */}
        <div className="glass-card-static">
          <h2 className="text-lg font-bold text-white mb-4">Completion Rates</h2>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-400">Goal Submission</span>
                <span className="text-white font-bold">{Math.round((empWithLocked + [...new Set(submittedGoals.map(g => g.employeeId))].length) / employees.length * 100)}%</span>
              </div>
              <ProgressBar value={(empWithLocked + [...new Set(submittedGoals.map(g => g.employeeId))].length)} max={employees.length} colorClass="indigo" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-400">Goal Approval</span>
                <span className="text-white font-bold">{Math.round(empWithLocked / employees.length * 100)}%</span>
              </div>
              <ProgressBar value={empWithLocked} max={employees.length} colorClass="emerald" />
            </div>
            <div>
              <div className="flex justify-between text-sm mb-1">
                <span className="text-slate-400">Q1 Check-ins</span>
                <span className="text-white font-bold">{Math.round(empWithCheckins / employees.length * 100)}%</span>
              </div>
              <ProgressBar value={empWithCheckins} max={employees.length} colorClass="amber" />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Links & Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-6">
        <div className="glass-card-static">
          <h2 className="text-lg font-bold text-white mb-4">Quick Actions</h2>
          <div className="grid grid-cols-2 gap-3">
            <Link to="/cycle-management" className="p-4 rounded-xl bg-white/5 border border-white/5 hover:border-indigo-500/30 transition-all no-underline">
              <BarChart3 className="w-5 h-5 text-indigo-400 mb-2" />
              <p className="text-sm font-medium text-white">Cycle Management</p>
              <p className="text-xs text-slate-500">View & configure cycles</p>
            </Link>
            <Link to="/audit-trail" className="p-4 rounded-xl bg-white/5 border border-white/5 hover:border-indigo-500/30 transition-all no-underline">
              <Shield className="w-5 h-5 text-purple-400 mb-2" />
              <p className="text-sm font-medium text-white">Audit Trail</p>
              <p className="text-xs text-slate-500">{logs.length} logged events</p>
            </Link>
            <Link to="/reports" className="p-4 rounded-xl bg-white/5 border border-white/5 hover:border-indigo-500/30 transition-all no-underline">
              <TrendingUp className="w-5 h-5 text-emerald-400 mb-2" />
              <p className="text-sm font-medium text-white">Reports</p>
              <p className="text-xs text-slate-500">Export & analytics</p>
            </Link>
          </div>
        </div>

        <div className="glass-card-static">
          <h2 className="text-lg font-bold text-white mb-4">Recent Activity</h2>
          <div className="space-y-3">
            {logs.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)).slice(0, 5).map(log => (
              <div key={log.id} className="flex items-start gap-3 py-2 border-b border-white/5">
                <div className="w-2 h-2 rounded-full bg-indigo-400 mt-2 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-white">{log.details}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{log.performedByName} • {new Date(log.timestamp).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
