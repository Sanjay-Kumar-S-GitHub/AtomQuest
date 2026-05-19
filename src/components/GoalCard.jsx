import React from 'react';
import StatusBadge from './StatusBadge';
import { Trash2, Edit3, Lock, Share2 } from 'lucide-react';

export default function GoalCard({
  goal,
  thrustArea,
  onEdit,
  onDelete,
  readOnly = false,
  showEmployee = false,
  employeeName = '',
  checkinData = null,
  scoreResult = null,
}) {
  const isLocked = goal.status === 'locked';
  const isShared = !!goal.sharedGoalId;

  return (
    <div className="glass-card animate-in" style={{ animationDelay: '0.05s' }}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-2">
            <h3 className="text-base font-semibold text-white truncate">{goal.title}</h3>
            <StatusBadge status={goal.status} />
            {isShared && (
              <span className="badge" style={{ background: 'rgba(6, 182, 212, 0.15)', color: '#22d3ee' }}>
                <Share2 className="w-3 h-3" /> Shared
              </span>
            )}
            {isLocked && <Lock className="w-3.5 h-3.5 text-purple-400" />}
          </div>
          {showEmployee && employeeName && (
            <div className="text-xs text-cyan-400 mb-1">{employeeName}</div>
          )}
          <p className="text-sm text-slate-400 mb-3 line-clamp-2">{goal.description}</p>

          <div className="flex flex-wrap gap-4 text-xs">
            <div>
              <span className="text-slate-500">Thrust Area</span>
              <div className="text-slate-300 font-medium mt-0.5">{thrustArea?.name || '-'}</div>
            </div>
            <div>
              <span className="text-slate-500">Target</span>
              <div className="text-slate-300 font-medium mt-0.5">{goal.targetLabel || goal.target}</div>
            </div>
            <div>
              <span className="text-slate-500">Weightage</span>
              <div className="text-indigo-400 font-bold mt-0.5">{goal.weightage}%</div>
            </div>
            <div>
              <span className="text-slate-500">UoM</span>
              <div className="text-slate-300 font-medium mt-0.5 capitalize">
                {goal.uom?.replace('_', ' / ') || '-'}
              </div>
            </div>
          </div>

          {/* Check-in data */}
          {checkinData && (
            <div className="mt-3 pt-3 border-t border-white/5 flex flex-wrap gap-4 text-xs">
              <div>
                <span className="text-slate-500">Achievement</span>
                <div className="text-emerald-400 font-bold mt-0.5">{checkinData.achievementLabel || checkinData.achievement}</div>
              </div>
              {scoreResult && (
                <div>
                  <span className="text-slate-500">Score</span>
                  <div className={`font-bold mt-0.5 ${
                    scoreResult.percentage >= 90 ? 'text-emerald-400' :
                    scoreResult.percentage >= 60 ? 'text-amber-400' : 'text-rose-400'
                  }`}>{scoreResult.label}</div>
                </div>
              )}
              <div>
                <span className="text-slate-500">Status</span>
                <div className="mt-0.5"><StatusBadge status={checkinData.goalStatus} /></div>
              </div>
            </div>
          )}
        </div>

        {/* Actions */}
        {!readOnly && !isLocked && (
          <div className="flex gap-2 shrink-0">
            {onEdit && (
              <button onClick={() => onEdit(goal)} className="btn-icon" title="Edit Goal">
                <Edit3 className="w-4 h-4" />
              </button>
            )}
            {onDelete && goal.status === 'draft' && !isShared && (
              <button onClick={() => onDelete(goal.id)} className="btn-icon" title="Delete Goal"
                style={{ borderColor: 'rgba(244, 63, 94, 0.3)' }}>
                <Trash2 className="w-4 h-4 text-rose-400" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
