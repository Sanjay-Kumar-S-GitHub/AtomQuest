// ============================================================
// Score Calculator — UoM-based progress formulas
// ============================================================

/**
 * Calculate progress score based on UoM type.
 * @param {string} uom — one of: min_numeric, max_numeric, min_percent, max_percent, timeline, zero
 * @param {number|string|null} target — the planned target
 * @param {number|string|null} achievement — the actual achievement
 * @returns {{ score: number, percentage: number, label: string }}
 */
export function calculateScore(uom, target, achievement) {
  if (achievement === null || achievement === undefined || achievement === '') {
    return { score: 0, percentage: 0, label: 'N/A' };
  }

  const t = typeof target === 'string' ? parseFloat(target) : target;
  const a = typeof achievement === 'string' ? parseFloat(achievement) : achievement;

  switch (uom) {
    case 'min_numeric':
    case 'min_percent': {
      // Higher is better: Achievement ÷ Target
      if (!t || t === 0) return { score: 0, percentage: 0, label: 'N/A' };
      const score = a / t;
      const pct = Math.min(score * 100, 150); // cap at 150%
      return { score, percentage: pct, label: `${Math.round(pct)}%` };
    }

    case 'max_numeric':
    case 'max_percent': {
      // Lower is better: Target ÷ Achievement
      if (!a || a === 0) return { score: 0, percentage: 0, label: 'N/A' };
      const score = t / a;
      const pct = Math.min(score * 100, 150);
      return { score, percentage: pct, label: `${Math.round(pct)}%` };
    }

    case 'timeline': {
      // Date-based: compare completion date vs deadline
      const deadline = new Date(target);
      const completed = new Date(achievement);
      if (isNaN(deadline.getTime()) || isNaN(completed.getTime())) {
        return { score: 0, percentage: 0, label: 'N/A' };
      }
      if (completed <= deadline) {
        return { score: 1, percentage: 100, label: '100%' };
      }
      // Partial credit: linearly reduce for each day late (up to 30 days)
      const daysLate = Math.ceil((completed - deadline) / (1000 * 60 * 60 * 24));
      const pct = Math.max(0, 100 - (daysLate * 3.33));
      return { score: pct / 100, percentage: pct, label: `${Math.round(pct)}%` };
    }

    case 'zero': {
      // Zero = Success: if 0 → 100%, else 0%
      const isZero = a === 0;
      return {
        score: isZero ? 1 : 0,
        percentage: isZero ? 100 : 0,
        label: isZero ? '100%' : '0%',
      };
    }

    default:
      return { score: 0, percentage: 0, label: 'N/A' };
  }
}

/**
 * Get color class based on score percentage.
 */
export function getScoreColor(percentage) {
  if (percentage >= 90) return 'emerald';
  if (percentage >= 70) return 'amber';
  if (percentage >= 50) return 'amber';
  return 'rose';
}

/**
 * Calculate weighted average score for a set of goals with check-in data.
 */
export function calculateWeightedScore(goals, checkins, quarter) {
  let totalWeightedScore = 0;
  let totalWeightage = 0;

  goals.forEach(goal => {
    const checkin = checkins.find(c => c.goalId === goal.id && c.quarter === quarter);
    if (checkin && checkin.achievement !== null) {
      const { score } = calculateScore(goal.uom, goal.target, checkin.achievement);
      totalWeightedScore += score * goal.weightage;
      totalWeightage += goal.weightage;
    }
  });

  if (totalWeightage === 0) return 0;
  return (totalWeightedScore / totalWeightage) * 100;
}
