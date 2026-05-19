// ============================================================
// Validators — Goal sheet validation rules
// ============================================================

/**
 * Validate a goal sheet (array of goals) against business rules.
 * Returns { valid: boolean, errors: string[] }
 */
export function validateGoalSheet(goals) {
  const errors = [];

  // Max 8 goals
  if (goals.length > 8) {
    errors.push(`Maximum 8 goals allowed. You have ${goals.length}.`);
  }

  // Must have at least 1 goal
  if (goals.length === 0) {
    errors.push('At least 1 goal is required.');
    return { valid: false, errors };
  }

  // Check minimum weightage per goal (10%)
  goals.forEach((goal, idx) => {
    if (goal.weightage < 10) {
      errors.push(`Goal "${goal.title || `#${idx + 1}`}" has weightage ${goal.weightage}%. Minimum is 10%.`);
    }
  });

  // Total weightage must equal 100%
  const totalWeight = goals.reduce((sum, g) => sum + (Number(g.weightage) || 0), 0);
  if (totalWeight !== 100) {
    errors.push(`Total weightage is ${totalWeight}%. It must equal exactly 100%.`);
  }

  // Validate each goal has required fields
  goals.forEach((goal, idx) => {
    if (!goal.title || goal.title.trim() === '') {
      errors.push(`Goal #${idx + 1} is missing a title.`);
    }
    if (!goal.thrustAreaId) {
      errors.push(`Goal "${goal.title || `#${idx + 1}`}" is missing a Thrust Area.`);
    }
    if (!goal.uom) {
      errors.push(`Goal "${goal.title || `#${idx + 1}`}" is missing a Unit of Measurement.`);
    }
    if (goal.target === null || goal.target === undefined || goal.target === '') {
      errors.push(`Goal "${goal.title || `#${idx + 1}`}" is missing a target.`);
    }
  });

  return { valid: errors.length === 0, errors };
}

/**
 * Validate a single goal field.
 */
export function validateGoalField(field, value) {
  switch (field) {
    case 'title':
      return value && value.trim().length > 0 ? null : 'Title is required';
    case 'weightage': {
      const w = Number(value);
      if (isNaN(w)) return 'Weightage must be a number';
      if (w < 10) return 'Minimum weightage is 10%';
      if (w > 100) return 'Maximum weightage is 100%';
      return null;
    }
    case 'target':
      return (value !== null && value !== undefined && value !== '') ? null : 'Target is required';
    case 'thrustAreaId':
      return value ? null : 'Thrust Area is required';
    case 'uom':
      return value ? null : 'Unit of Measurement is required';
    default:
      return null;
  }
}

/**
 * Calculate remaining weightage.
 */
export function getRemainingWeightage(goals, excludeGoalId = null) {
  const used = goals
    .filter(g => g.id !== excludeGoalId)
    .reduce((sum, g) => sum + (Number(g.weightage) || 0), 0);
  return 100 - used;
}
