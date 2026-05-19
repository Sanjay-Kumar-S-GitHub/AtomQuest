import React, { useState, useMemo } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import GoalCard from '../../components/GoalCard';
import GoalForm from '../../components/GoalForm';
import { validateGoalSheet } from '../../utils/validators';
import { Plus, Send, AlertTriangle, CheckCircle2, RotateCcw } from 'lucide-react';

export default function MyGoals() {
  const { currentUser } = useAuth();
  const { getGoalsByEmployee, getThrustAreas, addGoal, updateGoal, deleteGoal, submitGoals, resubmitGoals } = useData();
  const goals = getGoalsByEmployee(currentUser.id);
  const thrustAreas = getThrustAreas();
  const [showForm, setShowForm] = useState(false);
  const [editingGoal, setEditingGoal] = useState(null);
  const [notification, setNotification] = useState(null);

  const isLocked = goals.length > 0 && goals.every(g => g.status === 'locked');
  const isSubmitted = goals.some(g => g.status === 'submitted');
  const isReturned = goals.some(g => g.status === 'returned');
  const isDraft = goals.some(g => g.status === 'draft');
  const canEdit = isDraft || isReturned;
  const totalWeightage = goals.reduce((s, g) => s + (Number(g.weightage) || 0), 0);
  const remaining = 100 - totalWeightage;
  const validation = validateGoalSheet(goals);

  const showNotif = (msg, type = 'success') => {
    setNotification({ msg, type });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleSaveGoal = (goalData) => {
    if (goalData.id && goals.find(g => g.id === goalData.id)) {
      updateGoal(goalData.id, goalData);
      showNotif('Goal updated successfully');
    } else {
      const newId = `GOAL_${currentUser.id}_${Date.now().toString(36)}`;
      addGoal({ ...goalData, id: newId });
      showNotif('Goal added successfully');
    }
    setShowForm(false);
    setEditingGoal(null);
  };

  const handleDelete = (goalId) => {
    if (window.confirm('Delete this goal?')) {
      deleteGoal(goalId);
      showNotif('Goal deleted', 'warning');
    }
  };

  const handleSubmit = () => {
    if (!validation.valid) { showNotif(validation.errors[0], 'error'); return; }
    submitGoals(currentUser.id);
    showNotif('Goals submitted for approval!');
  };

  const handleResubmit = () => {
    if (!validation.valid) { showNotif(validation.errors[0], 'error'); return; }
    resubmitGoals(currentUser.id);
    showNotif('Goals resubmitted for approval!');
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h1 className="page-title">My Goals</h1>
            <p className="page-subtitle">
              {isLocked ? 'Your goals are approved and locked.' :
               isSubmitted ? 'Goals pending manager approval.' :
               isReturned ? 'Goals returned for rework.' :
               'Create and manage your goals for this cycle.'}
            </p>
          </div>
          {canEdit && (
            <div className="flex gap-3">
              {goals.length < 8 && (
                <button onClick={() => { setEditingGoal(null); setShowForm(true); }} className="btn-primary" id="add-goal-btn">
                  <Plus className="w-4 h-4" /> Add Goal
                </button>
              )}
              {isReturned ? (
                <button onClick={handleResubmit} className="btn-warning" disabled={!validation.valid}>
                  <RotateCcw className="w-4 h-4" /> Resubmit
                </button>
              ) : goals.length > 0 && (
                <button onClick={handleSubmit} className="btn-success" disabled={!validation.valid}>
                  <Send className="w-4 h-4" /> Submit for Approval
                </button>
              )}
            </div>
          )}
        </div>
      </div>

      {notification && (
        <div className={`mb-4 p-3 rounded-xl text-sm font-medium flex items-center gap-2 animate-in ${
          notification.type === 'error' ? 'bg-rose-500/10 text-rose-400 border border-rose-500/20' :
          notification.type === 'warning' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
          'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
        }`}>
          {notification.type === 'error' ? <AlertTriangle className="w-4 h-4" /> : <CheckCircle2 className="w-4 h-4" />}
          {notification.msg}
        </div>
      )}

      {/* Weightage Tracker */}
      <div className="glass-card-static mb-6">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center gap-6">
            <div>
              <span className="text-xs text-slate-500 uppercase tracking-wider">Goals</span>
              <p className="text-xl font-bold text-white">{goals.length} / 8</p>
            </div>
            <div className="w-px h-10 bg-white/10" />
            <div>
              <span className="text-xs text-slate-500 uppercase tracking-wider">Total Weightage</span>
              <p className={`text-xl font-bold ${totalWeightage === 100 ? 'text-emerald-400' : totalWeightage > 100 ? 'text-rose-400' : 'text-amber-400'}`}>{totalWeightage}%</p>
            </div>
            <div className="w-px h-10 bg-white/10" />
            <div>
              <span className="text-xs text-slate-500 uppercase tracking-wider">Remaining</span>
              <p className={`text-xl font-bold ${remaining === 0 ? 'text-emerald-400' : remaining < 0 ? 'text-rose-400' : 'text-slate-300'}`}>{remaining}%</p>
            </div>
          </div>
          {!validation.valid && canEdit && (
            <div className="text-xs text-amber-400 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5" />{validation.errors[0]}
            </div>
          )}
          {validation.valid && goals.length > 0 && (
            <div className="text-xs text-emerald-400 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />Ready to submit
            </div>
          )}
        </div>
      </div>

      {goals.length === 0 ? (
        <div className="glass-card-static">
          <div className="empty-state">
            <div className="w-16 h-16 rounded-2xl bg-indigo-500/10 flex items-center justify-center mx-auto mb-4">
              <Plus className="w-8 h-8 text-indigo-400" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">No Goals Yet</h3>
            <p className="text-slate-400 text-sm mb-4">Start by adding your first goal.</p>
            <button onClick={() => { setEditingGoal(null); setShowForm(true); }} className="btn-primary">
              <Plus className="w-4 h-4" /> Create First Goal
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {goals.map(goal => (
            <GoalCard key={goal.id} goal={goal}
              thrustArea={thrustAreas.find(t => t.id === goal.thrustAreaId)}
              onEdit={canEdit ? (g) => { setEditingGoal(g); setShowForm(true); } : null}
              onDelete={canEdit ? handleDelete : null}
              readOnly={!canEdit} />
          ))}
        </div>
      )}

      {showForm && (
        <GoalForm goal={editingGoal} employeeId={currentUser.id} cycleId="CYCLE2025"
          onSave={handleSaveGoal} onClose={() => { setShowForm(false); setEditingGoal(null); }}
          isShared={!!editingGoal?.sharedGoalId} />
      )}
    </div>
  );
}
