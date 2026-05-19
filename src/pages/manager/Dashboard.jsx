import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { calculateWeightedScore } from '../../utils/scoreCalculator';
import StatusBadge from '../../components/StatusBadge';
import ProgressBar from '../../components/ProgressBar';
import { Users, Target, ClipboardCheck, AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function ManagerDashboard() {
  const { currentUser } = useAuth();
  const { getTeamMembers, getGoalsByEmployee, getCheckinsByEmployee, getCycles } = useData();
  const team = getTeamMembers(currentUser.id);
  const cycles = getCycles();
  const activeCycle = cycles.find(c => c.status === 'active');

  const teamData = team.map(emp => {
    const goals = getGoalsByEmployee(emp.id);
    const lockedGoals = goals.filter(g => g.status === 'locked');
    const submittedGoals = goals.filter(g => g.status === 'submitted');
    const checkins = getCheckinsByEmployee(emp.id, 'Q1');
    const q1Score = lockedGoals.length > 0 ? calculateWeightedScore(lockedGoals, checkins, 'Q1') : 0;
    const totalW = goals.reduce((s, g) => s + g.weightage, 0);
    const goalStatus = goals.length === 0 ? 'no_goals' :
      goals.every(g => g.status === 'locked') ? 'locked' :
      submittedGoals.length > 0 ? 'submitted' :
      goals.some(g => g.status === 'returned') ? 'returned' : 'draft';
    return { ...emp, goals, lockedGoals, submittedGoals, checkins, q1Score, totalW, goalStatus };
  });

  const pendingApprovals = teamData.filter(e => e.goalStatus === 'submitted').length;
  const lockedCount = teamData.filter(e => e.goalStatus === 'locked').length;
  const avgScore = teamData.filter(e => e.q1Score > 0).reduce((s, e) => s + e.q1Score, 0) /
    (teamData.filter(e => e.q1Score > 0).length || 1);

  const stats = [
    { label: 'Team Members', value: team.length, icon: Users, color: 'indigo' },
    { label: 'Pending Approvals', value: pendingApprovals, icon: AlertTriangle, color: pendingApprovals > 0 ? 'amber' : 'emerald' },
    { label: 'Goals Locked', value: `${lockedCount}/${team.length}`, icon: CheckCircle2, color: 'emerald' },
    { label: 'Team Avg (Q1)', value: avgScore > 0 ? `${Math.round(avgScore)}%` : '—', icon: Target, color: 'cyan' },
  ];

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Manager Dashboard</h1>
        <p className="page-subtitle">Overview of your team's goals and progress for {activeCycle?.name || 'this cycle'}.</p>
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

      {/* Team Members Table */}
      <div className="glass-card-static overflow-x-auto">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white">Team Overview</h2>
          <div className="flex gap-2">
            <Link to="/team-goals" className="btn-secondary btn-sm">Review Goals</Link>
            <Link to="/check-in-review" className="btn-secondary btn-sm">Check-in Review</Link>
          </div>
        </div>
        <table className="data-table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Department</th>
              <th>Goals</th>
              <th>Weightage</th>
              <th>Status</th>
              <th>Q1 Score</th>
              <th>Q1 Check-in</th>
            </tr>
          </thead>
          <tbody>
            {teamData.map(emp => (
              <tr key={emp.id}>
                <td>
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-white text-xs font-bold">{emp.avatar}</div>
                    <div>
                      <div className="text-sm font-medium text-white">{emp.name}</div>
                      <div className="text-xs text-slate-500">{emp.id}</div>
                    </div>
                  </div>
                </td>
                <td className="text-sm text-slate-400">Engineering</td>
                <td className="text-sm font-medium text-white">{emp.goals.length}</td>
                <td className={`text-sm font-bold ${emp.totalW === 100 ? 'text-emerald-400' : 'text-amber-400'}`}>{emp.totalW}%</td>
                <td><StatusBadge status={emp.goalStatus === 'no_goals' ? 'draft' : emp.goalStatus} /></td>
                <td>
                  {emp.q1Score > 0 ? (
                    <div className="flex items-center gap-2">
                      <ProgressBar value={emp.q1Score} colorClass="auto" height={6} />
                      <span className="text-xs font-bold text-slate-300 min-w-[36px]">{Math.round(emp.q1Score)}%</span>
                    </div>
                  ) : <span className="text-xs text-slate-500">—</span>}
                </td>
                <td>
                  {emp.checkins.length > 0 ? (
                    <span className="text-xs text-emerald-400 flex items-center gap-1"><CheckCircle2 className="w-3 h-3" /> Done</span>
                  ) : (
                    <span className="text-xs text-slate-500 flex items-center gap-1"><Clock className="w-3 h-3" /> Pending</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
