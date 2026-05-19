import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { calculateScore, calculateWeightedScore } from '../../utils/scoreCalculator';
import StatusBadge from '../../components/StatusBadge';
import ProgressBar from '../../components/ProgressBar';
import { MessageSquare, Save, CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';

const QUARTERS = ['Q1', 'Q2', 'Q3', 'Q4'];

export default function CheckInReview() {
  const { currentUser } = useAuth();
  const { getTeamMembers, getGoalsByEmployee, getCheckinsByEmployee, updateCheckin, getThrustAreas, getCheckins } = useData();
  const team = getTeamMembers(currentUser.id);
  const thrustAreas = getThrustAreas();
  const [activeQ, setActiveQ] = useState('Q1');
  const [expandedEmp, setExpandedEmp] = useState(null);
  const [comments, setComments] = useState({});
  const [notification, setNotification] = useState(null);

  const showNotif = (msg) => {
    setNotification(msg);
    setTimeout(() => setNotification(null), 3000);
  };

  const handleSaveComment = (checkinId, goalTitle) => {
    const comment = comments[checkinId];
    if (!comment?.trim()) return;
    updateCheckin(checkinId, {
      managerComment: comment,
      commentDate: new Date().toISOString(),
    });
    showNotif(`Comment saved for "${goalTitle}"`);
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Check-in Review</h1>
        <p className="page-subtitle">Review team members' planned vs. actual achievement and provide feedback.</p>
      </div>

      {notification && (
        <div className="mb-4 p-3 rounded-xl text-sm font-medium flex items-center gap-2 animate-in bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <CheckCircle2 className="w-4 h-4" />{notification}
        </div>
      )}

      <div className="tab-bar mb-6">
        {QUARTERS.map(q => (
          <button key={q} className={`tab-item ${activeQ === q ? 'active' : ''}`} onClick={() => setActiveQ(q)}>
            {q}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {team.map(emp => {
          const goals = getGoalsByEmployee(emp.id).filter(g => g.status === 'locked');
          const checkins = getCheckinsByEmployee(emp.id, activeQ);
          const q1Score = goals.length > 0 ? calculateWeightedScore(goals, checkins, activeQ) : 0;
          const isExpanded = expandedEmp === emp.id;

          return (
            <div key={emp.id} className="glass-card-static">
              <div className="flex items-center justify-between cursor-pointer" onClick={() => setExpandedEmp(isExpanded ? null : emp.id)}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-cyan-500 flex items-center justify-center text-white text-sm font-bold">{emp.avatar}</div>
                  <div>
                    <h3 className="text-base font-semibold text-white">{emp.name}</h3>
                    <p className="text-xs text-slate-500">{goals.length} goals • {checkins.length} check-ins for {activeQ}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  {q1Score > 0 && (
                    <div className="flex items-center gap-2">
                      <span className="text-xs text-slate-400">Score:</span>
                      <span className={`text-sm font-bold ${q1Score >= 90 ? 'text-emerald-400' : q1Score >= 60 ? 'text-amber-400' : 'text-rose-400'}`}>
                        {Math.round(q1Score)}%
                      </span>
                    </div>
                  )}
                  {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </div>
              </div>

              {isExpanded && (
                <div className="mt-4 pt-4 border-t border-white/5">
                  {goals.length === 0 ? (
                    <p className="text-sm text-slate-500">No locked goals for this employee.</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="data-table">
                        <thead>
                          <tr>
                            <th>Goal</th>
                            <th>Target</th>
                            <th>Achievement</th>
                            <th>Score</th>
                            <th>Status</th>
                            <th>Weight</th>
                          </tr>
                        </thead>
                        <tbody>
                          {goals.map(goal => {
                            const checkin = checkins.find(c => c.goalId === goal.id);
                            const score = checkin ? calculateScore(goal.uom, goal.target, checkin.achievement) : null;
                            return (
                              <tr key={goal.id}>
                                <td className="text-sm font-medium text-white">{goal.title}</td>
                                <td className="text-sm text-slate-300">{goal.targetLabel || goal.target}</td>
                                <td className="text-sm text-emerald-400 font-medium">{checkin?.achievementLabel || checkin?.achievement || '—'}</td>
                                <td>
                                  <span className={`text-sm font-bold ${
                                    score && score.percentage >= 90 ? 'text-emerald-400' :
                                    score && score.percentage >= 60 ? 'text-amber-400' :
                                    score ? 'text-rose-400' : 'text-slate-500'
                                  }`}>{score?.label || '—'}</span>
                                </td>
                                <td>{checkin ? <StatusBadge status={checkin.goalStatus} /> : <span className="text-xs text-slate-500">—</span>}</td>
                                <td className="text-sm text-indigo-400 font-bold">{goal.weightage}%</td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>

                      {/* Comment Sections */}
                      <div className="mt-4 space-y-3">
                        <h4 className="text-sm font-semibold text-white flex items-center gap-2">
                          <MessageSquare className="w-4 h-4 text-indigo-400" /> Check-in Comments
                        </h4>
                        {goals.map(goal => {
                          const checkin = checkins.find(c => c.goalId === goal.id);
                          if (!checkin) return null;
                          return (
                            <div key={goal.id} className="p-3 rounded-xl bg-white/5 border border-white/5">
                              <p className="text-xs text-indigo-400 font-medium mb-2">{goal.title}</p>
                              <textarea
                                className="form-textarea text-sm"
                                rows={2}
                                placeholder="Add check-in comment..."
                                value={comments[checkin.id] ?? checkin.managerComment ?? ''}
                                onChange={e => setComments(p => ({ ...p, [checkin.id]: e.target.value }))}
                              />
                              <div className="flex justify-between items-center mt-2">
                                {checkin.commentDate && (
                                  <span className="text-xs text-slate-500">Last: {new Date(checkin.commentDate).toLocaleDateString()}</span>
                                )}
                                <button onClick={() => handleSaveComment(checkin.id, goal.title)}
                                  className="btn-primary btn-sm ml-auto">
                                  <Save className="w-3 h-3" /> Save
                                </button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
