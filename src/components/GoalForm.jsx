import React, { useState, useEffect } from 'react';
import { useData } from '../context/DataContext';
import { validateGoalField } from '../utils/validators';
import { X } from 'lucide-react';

export default function GoalForm({ goal, employeeId, cycleId, onSave, onClose, isShared = false }) {
  const { getThrustAreas, getUomTypes } = useData();
  const thrustAreas = getThrustAreas();
  const uomTypes = getUomTypes();

  const [form, setForm] = useState({
    title: '',
    description: '',
    thrustAreaId: '',
    uom: '',
    target: '',
    targetLabel: '',
    weightage: 10,
    ...goal,
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (goal) {
      setForm({
        title: goal.title || '',
        description: goal.description || '',
        thrustAreaId: goal.thrustAreaId || '',
        uom: goal.uom || '',
        target: goal.target ?? '',
        targetLabel: goal.targetLabel || '',
        weightage: goal.weightage || 10,
        ...goal,
      });
    }
  }, [goal]);

  const handleChange = (field, value) => {
    setForm(prev => ({ ...prev, [field]: value }));
    const error = validateGoalField(field, value);
    setErrors(prev => ({ ...prev, [field]: error }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    // Validate all fields
    const newErrors = {};
    ['title', 'thrustAreaId', 'uom', 'target', 'weightage'].forEach(f => {
      const err = validateGoalField(f, form[f]);
      if (err) newErrors[f] = err;
    });

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    const targetLabel = form.uom === 'timeline' ? form.target :
      form.uom?.includes('percent') ? `${form.target}%` : String(form.target);

    onSave({
      ...form,
      target: form.uom === 'timeline' ? form.target : Number(form.target),
      targetLabel: form.targetLabel || targetLabel,
      weightage: Number(form.weightage),
      employeeId,
      cycleId,
      status: form.status || 'draft',
      sharedGoalId: form.sharedGoalId || null,
      createdAt: form.createdAt || new Date().toISOString(),
      submittedAt: form.submittedAt || null,
      approvedAt: form.approvedAt || null,
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: 640 }}>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">
            {goal?.id ? 'Edit Goal' : 'Add New Goal'}
          </h2>
          <button onClick={onClose} className="btn-icon">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Title */}
          <div>
            <label className="form-label">Goal Title *</label>
            <input
              className="form-input"
              value={form.title}
              onChange={e => handleChange('title', e.target.value)}
              placeholder="e.g. Increase Platform Revenue"
              disabled={isShared}
              id="goal-title-input"
            />
            {errors.title && <p className="text-rose-400 text-xs mt-1">{errors.title}</p>}
          </div>

          {/* Description */}
          <div>
            <label className="form-label">Description</label>
            <textarea
              className="form-textarea"
              value={form.description}
              onChange={e => handleChange('description', e.target.value)}
              placeholder="Describe this goal and its expected outcomes..."
              disabled={isShared}
              rows={3}
              id="goal-desc-input"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Thrust Area */}
            <div>
              <label className="form-label">Thrust Area *</label>
              <select
                className="form-select"
                value={form.thrustAreaId}
                onChange={e => handleChange('thrustAreaId', e.target.value)}
                disabled={isShared}
                id="goal-thrust-select"
              >
                <option value="">Select Thrust Area</option>
                {thrustAreas.map(ta => (
                  <option key={ta.id} value={ta.id}>{ta.name}</option>
                ))}
              </select>
              {errors.thrustAreaId && <p className="text-rose-400 text-xs mt-1">{errors.thrustAreaId}</p>}
            </div>

            {/* UoM */}
            <div>
              <label className="form-label">Unit of Measurement *</label>
              <select
                className="form-select"
                value={form.uom}
                onChange={e => handleChange('uom', e.target.value)}
                disabled={isShared}
                id="goal-uom-select"
              >
                <option value="">Select UoM</option>
                {uomTypes.map(u => (
                  <option key={u.id} value={u.id}>{u.label}</option>
                ))}
              </select>
              {errors.uom && <p className="text-rose-400 text-xs mt-1">{errors.uom}</p>}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Target */}
            <div>
              <label className="form-label">
                Target * {form.uom === 'timeline' ? '(Date)' : '(Number)'}
              </label>
              <input
                className="form-input"
                type={form.uom === 'timeline' ? 'date' : 'number'}
                value={form.target}
                onChange={e => handleChange('target', e.target.value)}
                placeholder={form.uom === 'timeline' ? '' : 'e.g. 100'}
                disabled={isShared}
                id="goal-target-input"
              />
              {errors.target && <p className="text-rose-400 text-xs mt-1">{errors.target}</p>}
            </div>

            {/* Weightage */}
            <div>
              <label className="form-label">Weightage (%) *</label>
              <input
                className="form-input"
                type="number"
                min="10"
                max="100"
                step="5"
                value={form.weightage}
                onChange={e => handleChange('weightage', e.target.value)}
                id="goal-weightage-input"
              />
              {errors.weightage && <p className="text-rose-400 text-xs mt-1">{errors.weightage}</p>}
            </div>
          </div>

          {/* Target Label (optional override) */}
          <div>
            <label className="form-label">Target Display Label (optional)</label>
            <input
              className="form-input"
              value={form.targetLabel}
              onChange={e => handleChange('targetLabel', e.target.value)}
              placeholder="e.g. ₹25,00,000 or 15 minutes"
              id="goal-target-label-input"
            />
          </div>

          {/* Actions */}
          <div className="flex gap-3 pt-4 justify-end">
            <button type="button" onClick={onClose} className="btn-secondary">Cancel</button>
            <button type="submit" className="btn-primary" id="goal-save-btn">
              {goal?.id ? 'Update Goal' : 'Add Goal'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
