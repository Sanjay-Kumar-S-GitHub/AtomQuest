import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import GoalCard from '../../components/GoalCard';
import StatusBadge from '../../components/StatusBadge';
import { validateGoalSheet } from '../../utils/validators';
import { CheckCircle2, RotateCcw, Edit3, Save, X, MessageSquare, ChevronDown, ChevronUp } from 'lucide-react';

export default function TeamGoals() {
  const { currentUser } = useAuth();
  const { getTeamMembers, getGoalsByEmployee, getThrustAreas, approveGoals, returnGoals, updateGoal } = useData();
  const team = getTeamMembers(currentUser.id);
  const thrustAreas = getThrustAreas();
  const [selectedEmp, setSelectedEmp] = useState(null);
  const [returnComment, setReturnComment] = useState('');
  const [showReturnModal, setShowReturnModal] = useState(false);
  const [editingGoalId, setEditingGoalId] = useState(null);
  const [editValues, setEditValues] = useState({});
  const [notification, setNotification] = useState(null);
  const [expandedEmp, setExpandedEmp] = useState(null);

  const showNotif = (msg, type = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleApprove = (empId) => {
    const goals = getGoalsByEmployee(empId).filter(g => g.status === 'submitted');
    const validation = validateGoalSheet(goals);
    if (!validation.valid) { showNotif(validation.errors[0], 'error'); return; }
    approveGoals(empId, currentUser.id);
    showNotif(`Goals approved and locked for ${team.find(e => e.id === empId)?.name}`);
  };

  const handleReturn = () => {
    if (!selectedEmp || !returnComment.trim()) return;
    returnGoals(selectedEmp, currentUser.id, returnComment);
    showNotif(`Goals returned to ${team.find(e => e.id === selectedEmp)?.name}`, 'warning');
    setShowReturnModal(false);
    setReturnComment('');
    setSelectedEmp(null);
  };

  const handleInlineEdit = (goalId) => {
    const goals = getGoalsByEmployee(expandedEmp);
    const goal = goals.find(g => g.id === goalId);
    setEditingGoalId(goalId);
    setEditValues({ target: goal.target, weightage: goal.weightage, targetLabel: goal.targetLabel });
  };

  const handleSaveEdit = (goalId) => {
    updateGoal(goalId, { ...editValues, target: editValues.target, weightage: Number(editValues.weightage) });
    setEditingGoalId(null);
    setEditValues({});
    showNotif('Goal updated');
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Team Goals Review</h1>
        <p className="page-subtitle">Review, edit, approve, or return team member goal sheets.</p>
      </div>

      {notification && (
        <div className={`mb-4 p-3 rounded-xl text-sm font-medium flex items-center gap-2 animate-in ${
          notification.type === 'error' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
          notification.type === 'warning' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
          'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
        }`}>
          <CheckCircle2 className="w-4 h-4" />{notification.msg}
        </div>
      )}

      <div className="space-y-4">
        {team.map(emp => {
          const goals = getGoalsByEmployee(emp.id);
          const isSubmitted = goals.some(g => g.status === 'submitted');
          const isLocked = goals.every(g => g.status === 'locked') && goals.length > 0;
          const totalW = goals.reduce((s, g) => s + g.weightage, 0);
          const isExpanded = expandedEmp === emp.id;

          return (
            <div key={emp.id} className="glass-card-static">
              <div className="flex items-center justify-between cursor-pointer" onClick={() => setExpandedEmp(isExpanded ? null : emp.id)}>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-white text-sm font-bold">{emp.avatar}</div>
                  <div>
                    <h3 className="text-base font-semibold text-white">{emp.name}</h3>
                    <p className="text-xs text-slate-500">{emp.id} • {goals.length} goals • {totalW}% weightage</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <StatusBadge status={isLocked ? 'locked' : isSubmitted ? 'submitted' : goals.some(g => g.status === 'returned') ? 'returned' : 'draft'} />
                  {isExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
                </div>
              </div>

              {isExpanded && (
                <div className="mt-4 pt-4 border-t border-white/5">
                  {isSubmitted && (
                    <div className="flex gap-3 mb-4">
                      <button onClick={() => handleApprove(emp.id)} className="btn-success btn-sm" id={`approve-${emp.id}`}>
                        <CheckCircle2 className="w-3.5 h-3.5" /> Approve & Lock
                      </button>
                      <button onClick={() => { setSelectedEmp(emp.id); setShowReturnModal(true); }} className="btn-warning btn-sm">
                        <RotateCcw className="w-3.5 h-3.5" /> Return for Rework
                      </button>
                    </div>
                  )}

                  <div className="space-y-3">
                    {goals.map(goal => {
                      const ta = thrustAreas.find(t => t.id === goal.thrustAreaId);
                      const isEditing = editingGoalId === goal.id;
                      return (
                        <div key={goal.id} className="p-4 rounded-xl bg-white/5 border border-white/5">
                          <div className="flex items-start justify-between gap-4">
                            <div className="flex-1">
                              <div className="flex items-center gap-2 mb-1">
                                <span className="text-sm font-semibold text-white">{goal.title}</span>
                                <StatusBadge status={goal.status} />
                              </div>
                              <p className="text-xs text-slate-400 mb-2">{goal.description}</p>
                              <div className="flex gap-4 text-xs">
                                <span className="text-slate-500">Thrust: <span className="text-slate-300">{ta?.name}</span></span>
                                <span className="text-slate-500">UoM: <span className="text-slate-300 capitalize">{goal.uom?.replace('_', ' / ')}</span></span>
                                {isEditing ? (
                                  <>
                                    <span className="text-slate-500">Target:
                                      <input className="form-input inline ml-1 w-24 py-0.5 px-2 text-xs" value={editValues.target}
                                        onChange={e => setEditValues(p => ({ ...p, target: e.target.value }))} />
                                    </span>
                                    <span className="text-slate-500">Wt:
                                      <input className="form-input inline ml-1 w-16 py-0.5 px-2 text-xs" type="number" value={editValues.weightage}
                                        onChange={e => setEditValues(p => ({ ...p, weightage: e.target.value }))} />%
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <span className="text-slate-500">Target: <span className="text-slate-300">{goal.targetLabel || goal.target}</span></span>
                                    <span className="text-slate-500">Weightage: <span className="text-indigo-400 font-bold">{goal.weightage}%</span></span>
                                  </>
                                )}
                              </div>
                            </div>
                            {isSubmitted && (
                              <div className="flex gap-1">
                                {isEditing ? (
                                  <>
                                    <button onClick={() => handleSaveEdit(goal.id)} className="btn-icon" style={{ borderColor: 'rgba(16,185,129,0.3)' }}>
                                      <Save className="w-3.5 h-3.5 text-emerald-400" />
                                    </button>
                                    <button onClick={() => setEditingGoalId(null)} className="btn-icon">
                                      <X className="w-3.5 h-3.5" />
                                    </button>
                                  </>
                                ) : (
                                  <button onClick={() => handleInlineEdit(goal.id)} className="btn-icon" title="Edit inline">
                                    <Edit3 className="w-3.5 h-3.5" />
                                  </button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Return Modal */}
      {showReturnModal && (
        <div className="modal-overlay" onClick={() => setShowReturnModal(false)}>
          <div className="modal-content" onClick={e => e.stopPropagation()}>
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-amber-400" /> Return for Rework
            </h2>
            <p className="text-sm text-slate-400 mb-4">
              Provide feedback for {team.find(e => e.id === selectedEmp)?.name}:
            </p>
            <textarea className="form-textarea mb-4" rows={4} value={returnComment}
              onChange={e => setReturnComment(e.target.value)} placeholder="Explain what needs to be revised..." />
            <div className="flex gap-3 justify-end">
              <button onClick={() => setShowReturnModal(false)} className="btn-secondary">Cancel</button>
              <button onClick={handleReturn} className="btn-warning" disabled={!returnComment.trim()}>
                <RotateCcw className="w-4 h-4" /> Return Goals
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
