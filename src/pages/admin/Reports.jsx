import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { calculateScore } from '../../utils/scoreCalculator';
import StatusBadge from '../../components/StatusBadge';
import { Download, FileSpreadsheet, Unlock, Lock } from 'lucide-react';
import * as XLSX from 'xlsx';

export default function Reports() {
  const { currentUser } = useAuth();
  const { getUsers, getGoals, getCheckins, getThrustAreas, getUomTypes, unlockGoals } = useData();
  const users = getUsers();
  const goals = getGoals();
  const checkins = getCheckins();
  const thrustAreas = getThrustAreas();
  const [notification, setNotification] = useState(null);

  const employees = users.filter(u => u.role === 'employee');

  const handleExport = (format) => {
    const rows = [];
    employees.forEach(emp => {
      const empGoals = goals.filter(g => g.employeeId === emp.id);
      empGoals.forEach(goal => {
        const ta = thrustAreas.find(t => t.id === goal.thrustAreaId);
        const q1 = checkins.find(c => c.goalId === goal.id && c.quarter === 'Q1');
        const q1Score = q1 ? calculateScore(goal.uom, goal.target, q1.achievement) : null;
        rows.push({
          'Employee ID': emp.id,
          'Employee Name': emp.name,
          'Goal ID': goal.id,
          'Goal Title': goal.title,
          'Thrust Area': ta?.name || '',
          'UoM': goal.uom,
          'Target': goal.targetLabel || goal.target,
          'Weightage': `${goal.weightage}%`,
          'Goal Status': goal.status,
          'Q1 Achievement': q1?.achievementLabel || q1?.achievement || '',
          'Q1 Score': q1Score?.label || '',
          'Q1 Status': q1?.goalStatus || '',
        });
      });
    });

    if (format === 'csv') {
      const headers = Object.keys(rows[0] || {});
      const csv = [headers.join(','), ...rows.map(r => headers.map(h => `"${r[h]}"`).join(','))].join('\n');
      const blob = new Blob([csv], { type: 'text/csv' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'achievement_report.csv'; a.click();
    } else {
      const ws = XLSX.utils.json_to_sheet(rows);
      const wb = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(wb, ws, 'Achievement Report');
      XLSX.writeFile(wb, 'achievement_report.xlsx');
    }
    setNotification('Report exported successfully!');
    setTimeout(() => setNotification(null), 3000);
  };

  const handleUnlock = (empId) => {
    const emp = users.find(u => u.id === empId);
    if (window.confirm(`Unlock goals for ${emp?.name}? This will allow editing.`)) {
      unlockGoals(empId, currentUser.id);
      setNotification(`Goals unlocked for ${emp?.name}`);
      setTimeout(() => setNotification(null), 3000);
    }
  };

  return (
    <div className="page-container">
      <div className="page-header">
        <div className="flex items-start justify-between flex-wrap gap-4">
          <div>
            <h1 className="page-title">Reports & Tools</h1>
            <p className="page-subtitle">Export achievement data and manage goal locks.</p>
          </div>
          <div className="flex gap-3">
            <button onClick={() => handleExport('csv')} className="btn-secondary" id="export-csv-btn">
              <Download className="w-4 h-4" /> Export CSV
            </button>
            <button onClick={() => handleExport('xlsx')} className="btn-primary" id="export-xlsx-btn">
              <FileSpreadsheet className="w-4 h-4" /> Export Excel
            </button>
          </div>
        </div>
      </div>

      {notification && (
        <div className="mb-4 p-3 rounded-xl text-sm font-medium flex items-center gap-2 animate-in bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          {notification}
        </div>
      )}

      {/* Achievement Table */}
      <div className="glass-card-static overflow-x-auto mb-6">
        <h2 className="text-lg font-bold text-white mb-4">Achievement Report — All Employees</h2>
        <table className="data-table">
          <thead>
            <tr>
              <th>Employee</th>
              <th>Goal</th>
              <th>Thrust Area</th>
              <th>Target</th>
              <th>Wt</th>
              <th>Status</th>
              <th>Q1 Actual</th>
              <th>Q1 Score</th>
            </tr>
          </thead>
          <tbody>
            {employees.map(emp => {
              const empGoals = goals.filter(g => g.employeeId === emp.id);
              return empGoals.map((goal, i) => {
                const ta = thrustAreas.find(t => t.id === goal.thrustAreaId);
                const q1 = checkins.find(c => c.goalId === goal.id && c.quarter === 'Q1');
                const score = q1 ? calculateScore(goal.uom, goal.target, q1.achievement) : null;
                return (
                  <tr key={goal.id}>
                    {i === 0 && (
                      <td rowSpan={empGoals.length} className="align-top">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-white text-xs font-bold">{emp.avatar}</div>
                          <span className="text-sm font-medium text-white">{emp.name}</span>
                        </div>
                      </td>
                    )}
                    <td className="text-sm text-white">{goal.title}</td>
                    <td className="text-xs text-slate-400">{ta?.name}</td>
                    <td className="text-sm text-slate-300">{goal.targetLabel || goal.target}</td>
                    <td className="text-sm text-indigo-400 font-bold">{goal.weightage}%</td>
                    <td><StatusBadge status={goal.status} /></td>
                    <td className="text-sm text-emerald-400">{q1?.achievementLabel || q1?.achievement || '—'}</td>
                    <td className={`text-sm font-bold ${
                      score && score.percentage >= 90 ? 'text-emerald-400' :
                      score && score.percentage >= 60 ? 'text-amber-400' :
                      score ? 'text-rose-400' : 'text-slate-500'
                    }`}>{score?.label || '—'}</td>
                  </tr>
                );
              });
            })}
          </tbody>
        </table>
      </div>

      {/* Goal Unlock Management */}
      <div className="glass-card-static">
        <h2 className="text-lg font-bold text-white mb-4">Goal Lock Management</h2>
        <p className="text-sm text-slate-400 mb-4">Unlock employee goals for editing. Only locked goals can be unlocked.</p>
        <div className="space-y-3">
          {employees.map(emp => {
            const empGoals = goals.filter(g => g.employeeId === emp.id);
            const isLocked = empGoals.length > 0 && empGoals.every(g => g.status === 'locked');
            return (
              <div key={emp.id} className="flex items-center justify-between p-3 rounded-xl bg-white/5 border border-white/5">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-cyan-500 flex items-center justify-center text-white text-xs font-bold">{emp.avatar}</div>
                  <div>
                    <p className="text-sm font-medium text-white">{emp.name}</p>
                    <p className="text-xs text-slate-500">{empGoals.length} goals</p>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {isLocked ? (
                    <>
                      <span className="badge badge-locked"><Lock className="w-3 h-3" /> Locked</span>
                      <button onClick={() => handleUnlock(emp.id)} className="btn-warning btn-sm">
                        <Unlock className="w-3.5 h-3.5" /> Unlock
                      </button>
                    </>
                  ) : (
                    <StatusBadge status={empGoals[0]?.status || 'draft'} />
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
