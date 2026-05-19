import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { calculateScore } from '../../utils/scoreCalculator';
import StatusBadge from '../../components/StatusBadge';
import ProgressBar from '../../components/ProgressBar';
import { ClipboardCheck, Save, CheckCircle2, AlertTriangle } from 'lucide-react';

const QUARTERS = ['Q1', 'Q2', 'Q3', 'Q4'];

export default function CheckIn() {
  const { currentUser } = useAuth();
  const { getGoalsByEmployee, getCheckinsByEmployee, upsertCheckin, getThrustAreas } = useData();
  const [activeQ, setActiveQ] = useState('Q1');
  const [notification, setNotification] = useState(null);

  const goals = getGoalsByEmployee(currentUser.id).filter(g => g.status === 'locked');
  const checkins = getCheckinsByEmployee(currentUser.id, activeQ);
  const thrustAreas = getThrustAreas();

  const [localData, setLocalData] = useState({});

  const getCheckinForGoal = (goalId) => {
    if (localData[goalId]) return localData[goalId];
    return checkins.find(c => c.goalId === goalId) || null;
  };

  const handleChange = (goalId, field, value) => {
    setLocalData(prev => ({
      ...prev,
      [goalId]: { ...getCheckinForGoal(goalId), goalId, [field]: value }
    }));
  };

  const handleSave = () => {
    let saved = 0;
    goals.forEach(goal => {
      const data = localData[goal.id];
      if (data && (data.achievement !== undefined || data.goalStatus)) {
        const existing = checkins.find(c => c.goalId === goal.id);
        const checkinId = existing?.id || `CHK_${goal.id}_${activeQ}_${Date.now().toString(36)}`;
        upsertCheckin({
          id: checkinId,
          goalId: goal.id,
          employeeId: currentUser.id,
          quarter: activeQ,
          cycleId: 'CYCLE2025',
          achievement: data.achievement ?? null,
          achievementLabel: data.achievementLabel || String(data.achievement ?? ''),
          goalStatus: data.goalStatus || 'not_started',
          managerComment: existing?.managerComment || '',
          commentDate: existing?.commentDate || null,
          updatedAt: new Date().toISOString(),
        });
        saved++;
      }
    });
    setNotification({ msg: `Saved ${saved} check-in(s) for ${activeQ}`, type: 'success' });
    setLocalData({});
    setTimeout(() => setNotification(null), 3000);
  };

  if (goals.length === 0) {
    return (
      <div className="page-container">
        <div className="page-header">
          <h1 className="page-title">Quarterly Check-in</h1>
          <p className="page-subtitle">No approved goals found. Goals must be approved before check-ins.</p>
        </div>
        <div className="glass-card-static empty-state">
          <ClipboardCheck className="w-12 h-12 mx-auto mb-3 text-slate-600" />
          <p className="text-slate-500">Your goals need to be submitted and approved first.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h1 className="page-title">Quarterly Check-in</h1>
            <p className="page-subtitle">Log your actual achievements against planned targets.</p>
          </div>
          <button onClick={handleSave} className="btn-primary" id="save-checkin-btn">
            <Save className="w-4 h-4" /> Save Check-in
          </button>
        </div>
      </div>

      {notification && (
        <div className="mb-4 p-3 rounded-xl text-sm font-medium flex items-center gap-2 animate-in bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <CheckCircle2 className="w-4 h-4" />{notification.msg}
        </div>
      )}

      {/* Quarter Tabs */}
      <div className="tab-bar mb-6">
        {QUARTERS.map(q => (
          <button key={q} className={`tab-item ${activeQ === q ? 'active' : ''}`}
            onClick={() => { setActiveQ(q); setLocalData({}); }}>
            {q}
          </button>
        ))}
      </div>

      {/* Goals Table */}
      <div className="glass-card-static overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr>
              <th>Goal</th>
              <th>Thrust Area</th>
              <th>Target</th>
              <th>UoM</th>
              <th>Weight</th>
              <th>Achievement</th>
              <th>Status</th>
              <th>Score</th>
            </tr>
          </thead>
          <tbody>
            {goals.map(goal => {
              const checkin = getCheckinForGoal(goal.id);
              const achievement = checkin?.achievement;
              const score = calculateScore(goal.uom, goal.target, achievement);
              const ta = thrustAreas.find(t => t.id === goal.thrustAreaId);
              return (
                <tr key={goal.id}>
                  <td>
                    <div className="font-medium text-white text-sm">{goal.title}</div>
                  </td>
                  <td className="text-sm text-slate-400">{ta?.name || '-'}</td>
                  <td className="text-sm text-slate-300 font-medium">{goal.targetLabel || goal.target}</td>
                  <td className="text-xs text-slate-400 capitalize">{goal.uom?.replace('_', ' / ')}</td>
                  <td className="text-sm text-indigo-400 font-bold">{goal.weightage}%</td>
                  <td style={{ minWidth: 140 }}>
                    <input
                      type={goal.uom === 'timeline' ? 'date' : 'number'}
                      className="form-input text-sm py-1.5"
                      value={checkin?.achievement ?? ''}
                      onChange={e => handleChange(goal.id, 'achievement',
                        goal.uom === 'timeline' ? e.target.value : Number(e.target.value))}
                      placeholder="Enter actual"
                    />
                  </td>
                  <td style={{ minWidth: 130 }}>
                    <select className="form-select text-sm py-1.5"
                      value={checkin?.goalStatus || 'not_started'}
                      onChange={e => handleChange(goal.id, 'goalStatus', e.target.value)}>
                      <option value="not_started">Not Started</option>
                      <option value="on_track">On Track</option>
                      <option value="completed">Completed</option>
                    </select>
                  </td>
                  <td>
                    <span className={`text-sm font-bold ${
                      score.percentage >= 90 ? 'text-emerald-400' :
                      score.percentage >= 60 ? 'text-amber-400' :
                      score.percentage > 0 ? 'text-rose-400' : 'text-slate-500'
                    }`}>{score.label}</span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Manager Comments (read-only view) */}
      {checkins.some(c => c.managerComment) && (
        <div className="mt-6 glass-card-static">
          <h3 className="text-base font-semibold text-white mb-4">Manager Comments — {activeQ}</h3>
          <div className="space-y-3">
            {checkins.filter(c => c.managerComment).map(c => {
              const goal = goals.find(g => g.id === c.goalId);
              return (
                <div key={c.id} className="p-3 rounded-xl bg-white/5 border border-white/5">
                  <p className="text-xs text-indigo-400 font-medium mb-1">{goal?.title}</p>
                  <p className="text-sm text-slate-300">{c.managerComment}</p>
                  <p className="text-xs text-slate-500 mt-1">{new Date(c.commentDate).toLocaleDateString()}</p>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
