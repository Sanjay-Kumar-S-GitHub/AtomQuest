import React, { useState } from 'react';
import { useData } from '../../context/DataContext';
import { Shield, Search, Filter } from 'lucide-react';

const ACTION_LABELS = {
  goal_approved: 'Goals Approved',
  goals_submitted: 'Goals Submitted',
  goals_returned: 'Goals Returned',
  goals_unlocked: 'Goals Unlocked',
  checkin_completed: 'Check-in Completed',
  checkin_reviewed: 'Check-in Reviewed',
  shared_goal_pushed: 'Shared Goal Pushed',
};

const ACTION_COLORS = {
  goal_approved: 'text-emerald-400',
  goals_submitted: 'text-indigo-400',
  goals_returned: 'text-amber-400',
  goals_unlocked: 'text-purple-400',
  checkin_completed: 'text-cyan-400',
  checkin_reviewed: 'text-emerald-400',
  shared_goal_pushed: 'text-cyan-400',
};

export default function AuditTrail() {
  const { getAuditLogs } = useData();
  const logs = getAuditLogs().sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp));
  const [filter, setFilter] = useState('');

  const filtered = filter
    ? logs.filter(l => l.action.includes(filter) || l.details.toLowerCase().includes(filter.toLowerCase()))
    : logs;

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Audit Trail</h1>
        <p className="page-subtitle">Complete log of all goal and check-in changes across the organization.</p>
      </div>

      <div className="glass-card-static mb-6">
        <div className="flex items-center gap-3">
          <Search className="w-4 h-4 text-slate-400" />
          <input className="form-input flex-1" placeholder="Search audit logs..."
            value={filter} onChange={e => setFilter(e.target.value)} />
        </div>
      </div>

      <div className="glass-card-static overflow-x-auto">
        <table className="data-table">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>Action</th>
              <th>Performed By</th>
              <th>Details</th>
              <th>Entity</th>
            </tr>
          </thead>
          <tbody>
            {filtered.map(log => (
              <tr key={log.id}>
                <td className="text-xs text-slate-400 whitespace-nowrap">
                  {new Date(log.timestamp).toLocaleString('en-IN')}
                </td>
                <td>
                  <span className={`text-xs font-semibold ${ACTION_COLORS[log.action] || 'text-slate-300'}`}>
                    {ACTION_LABELS[log.action] || log.action}
                  </span>
                </td>
                <td className="text-sm text-white">{log.performedByName}</td>
                <td className="text-sm text-slate-300 max-w-xs truncate">{log.details}</td>
                <td className="text-xs text-slate-500">{log.entityId}</td>
              </tr>
            ))}
          </tbody>
        </table>
        {filtered.length === 0 && (
          <div className="empty-state py-8">
            <Shield className="w-10 h-10 mx-auto mb-2 text-slate-600" />
            <p className="text-slate-500">No audit logs found.</p>
          </div>
        )}
      </div>
    </div>
  );
}
