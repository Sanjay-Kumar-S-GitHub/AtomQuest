import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { calculateScore, calculateWeightedScore, getScoreColor } from '../../utils/scoreCalculator';
import StatusBadge from '../../components/StatusBadge';
import ProgressBar from '../../components/ProgressBar';
import { Target, TrendingUp, CheckCircle2, Clock, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function EmployeeDashboard() {
  const { currentUser } = useAuth();
  const { getGoalsByEmployee, getCheckinsByEmployee, getCycles } = useData();

  const goals = getGoalsByEmployee(currentUser.id);
  const checkins = getCheckinsByEmployee(currentUser.id);
  const cycles = getCycles();
  const activeCycle = cycles.find(c => c.status === 'active');

  const lockedGoals = goals.filter(g => g.status === 'locked');
  const draftGoals = goals.filter(g => g.status === 'draft');
  const submittedGoals = goals.filter(g => g.status === 'submitted');
  const returnedGoals = goals.filter(g => g.status === 'returned');

  const totalWeightage = goals.reduce((s, g) => s + g.weightage, 0);
  const q1Checkins = checkins.filter(c => c.quarter === 'Q1');
  const q1Score = lockedGoals.length > 0 ? calculateWeightedScore(lockedGoals, q1Checkins, 'Q1') : 0;

  // Current phase
  const activePhase = activeCycle?.phases?.find(p => p.status === 'active');

  const stats = [
    {
      label: 'Total Goals',
      value: goals.length,
      sub: `${totalWeightage}% weightage`,
      icon: Target,
      color: 'indigo',
    },
    {
      label: 'Approved & Locked',
      value: lockedGoals.length,
      sub: lockedGoals.length === goals.length && goals.length > 0 ? 'All goals locked' : `${goals.length - lockedGoals.length} pending`,
      icon: CheckCircle2,
      color: 'emerald',
    },
    {
      label: 'Q1 Score',
      value: q1Score > 0 ? `${Math.round(q1Score)}%` : '—',
      sub: q1Checkins.length > 0 ? `${q1Checkins.length} check-ins logged` : 'No check-ins yet',
      icon: TrendingUp,
      color: 'cyan',
    },
    {
      label: 'Current Phase',
      value: activePhase?.name || 'N/A',
      sub: activePhase ? `Due: ${new Date(activePhase.closes).toLocaleDateString()}` : '',
      icon: Clock,
      color: 'amber',
    },
  ];

  return (
    <div className="page-container">
      {/* Header */}
      <div className="page-header">
        <h1 className="page-title">Welcome back, {currentUser.name.split(' ')[0]}</h1>
        <p className="page-subtitle">Here's an overview of your goals and progress for {activeCycle?.name || 'this cycle'}.</p>
      </div>

      {/* Stats Grid */}
      <div className="stats-grid">
        {stats.map((stat, i) => {
          const Icon = stat.icon;
          return (
            <div key={i} className={`stat-card ${stat.color} animate-in`} style={{ animationDelay: `${i * 0.1}s` }}>
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-sm text-slate-400 mb-1">{stat.label}</p>
                  <p className="text-2xl font-bold text-white">{stat.value}</p>
                  <p className="text-xs text-slate-500 mt-1">{stat.sub}</p>
                </div>
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center`}
                  style={{ background: `rgba(99, 102, 241, 0.1)` }}>
                  <Icon className="w-5 h-5 text-indigo-400" />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Goal Status Summary */}
        <div className="glass-card-static">
          <h2 className="text-lg font-bold text-white mb-4">Goal Sheet Status</h2>
          {goals.length === 0 ? (
            <div className="empty-state">
              <Target className="w-12 h-12 mx-auto mb-3 text-slate-600" />
              <p className="text-slate-500">No goals created yet.</p>
              <Link to="/my-goals" className="btn-primary mt-4 inline-flex">
                Create Goals <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {goals.slice(0, 5).map(goal => (
                <div key={goal.id} className="flex items-center justify-between py-2 border-b border-white/5">
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-white truncate">{goal.title}</p>
                    <p className="text-xs text-slate-500">{goal.weightage}% weightage</p>
                  </div>
                  <StatusBadge status={goal.status} />
                </div>
              ))}
              {goals.length > 5 && (
                <Link to="/my-goals" className="text-sm text-indigo-400 hover:text-indigo-300 flex items-center gap-1 mt-2">
                  View all {goals.length} goals <ArrowRight className="w-3 h-3" />
                </Link>
              )}
            </div>
          )}
        </div>

        {/* Q1 Progress */}
        <div className="glass-card-static">
          <h2 className="text-lg font-bold text-white mb-4">Q1 Progress</h2>
          {q1Checkins.length === 0 ? (
            <div className="empty-state">
              <TrendingUp className="w-12 h-12 mx-auto mb-3 text-slate-600" />
              <p className="text-slate-500">No Q1 check-in data yet.</p>
              {lockedGoals.length > 0 && (
                <Link to="/check-in" className="btn-primary mt-4 inline-flex">
                  Log Q1 Achievement <ArrowRight className="w-4 h-4" />
                </Link>
              )}
            </div>
          ) : (
            <div className="space-y-3">
              {lockedGoals.map(goal => {
                const checkin = q1Checkins.find(c => c.goalId === goal.id);
                const score = checkin ? calculateScore(goal.uom, goal.target, checkin.achievement) : null;
                return (
                  <div key={goal.id} className="py-2 border-b border-white/5">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-sm text-white font-medium truncate">{goal.title}</span>
                      <span className={`text-sm font-bold ${
                        score && score.percentage >= 90 ? 'text-emerald-400' :
                        score && score.percentage >= 60 ? 'text-amber-400' : 'text-slate-500'
                      }`}>{score?.label || '—'}</span>
                    </div>
                    <ProgressBar value={score?.percentage || 0} colorClass="auto" showLabel={false} />
                  </div>
                );
              })}
              <div className="pt-2 flex items-center justify-between">
                <span className="text-sm text-slate-400">Weighted Average</span>
                <span className={`text-lg font-bold ${
                  q1Score >= 90 ? 'text-emerald-400' : q1Score >= 60 ? 'text-amber-400' : 'text-rose-400'
                }`}>{Math.round(q1Score)}%</span>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Alerts */}
      {returnedGoals.length > 0 && (
        <div className="mt-6 glass-card-static" style={{ borderColor: 'rgba(245, 158, 11, 0.3)' }}>
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/10 flex items-center justify-center">
              <Clock className="w-5 h-5 text-amber-400" />
            </div>
            <div>
              <p className="text-sm font-semibold text-amber-400">Goals Returned for Rework</p>
              <p className="text-xs text-slate-400">
                Your manager has returned {returnedGoals.length} goal(s) for revision. Please update and resubmit.
              </p>
            </div>
            <Link to="/my-goals" className="btn-warning btn-sm ml-auto">
              Review <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
