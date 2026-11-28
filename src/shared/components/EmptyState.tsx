import React from 'react';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  icon,
  title,
  description,
  action,
}) => {
  return (
    <div className="empty-state">
      <div className="empty-icon">{icon}</div>
      <h3 style={{ fontSize: '17px' }}>{title}</h3>
      <p style={{ fontSize: '14px', color: 'var(--ink-secondary)', maxWidth: '360px' }}>
        {description}
      </p>
      {action && <div style={{ marginTop: '6px' }}>{action}</div>}
    </div>
  );
};
