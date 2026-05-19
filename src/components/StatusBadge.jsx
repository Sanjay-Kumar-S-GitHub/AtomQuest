import React from 'react';

const STATUS_CONFIG = {
  draft: { label: 'Draft', className: 'badge-draft' },
  submitted: { label: 'Submitted', className: 'badge-submitted' },
  approved: { label: 'Approved', className: 'badge-approved' },
  locked: { label: 'Locked', className: 'badge-locked' },
  returned: { label: 'Returned', className: 'badge-returned' },
  not_started: { label: 'Not Started', className: 'badge-not-started' },
  on_track: { label: 'On Track', className: 'badge-on-track' },
  completed: { label: 'Completed', className: 'badge-completed' },
  active: { label: 'Active', className: 'badge-approved' },
  upcoming: { label: 'Upcoming', className: 'badge-submitted' },
};

export default function StatusBadge({ status }) {
  const config = STATUS_CONFIG[status] || { label: status, className: 'badge-draft' };
  return <span className={`badge ${config.className}`}>{config.label}</span>;
}
