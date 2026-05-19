import React from 'react';
import { useData } from '../../context/DataContext';
import StatusBadge from '../../components/StatusBadge';
import { Calendar, Settings } from 'lucide-react';

export default function CycleManagement() {
  const { getCycles } = useData();
  const cycles = getCycles();

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Cycle Management</h1>
        <p className="page-subtitle">View and manage goal-setting and check-in cycles.</p>
      </div>

      {cycles.map(cycle => (
        <div key={cycle.id} className="glass-card-static mb-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-pink-500 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white">{cycle.name}</h2>
                <p className="text-xs text-slate-500">Cycle ID: {cycle.id}</p>
              </div>
            </div>
            <StatusBadge status={cycle.status} />
          </div>

          <div className="space-y-3">
            {cycle.phases.map((phase, i) => (
              <div key={phase.id} className="flex items-center gap-4 p-4 rounded-xl bg-white/5 border border-white/5">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-sm font-bold ${
                  phase.status === 'completed' ? 'bg-emerald-500/20 text-emerald-400' :
                  phase.status === 'active' ? 'bg-indigo-500/20 text-indigo-400' :
                  'bg-slate-500/20 text-slate-400'
                }`}>
                  {i + 1}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-white">{phase.name}</p>
                  <p className="text-xs text-slate-500">
                    {new Date(phase.opens).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                    {' → '}
                    {new Date(phase.closes).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </p>
                </div>
                <StatusBadge status={phase.status} />
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
