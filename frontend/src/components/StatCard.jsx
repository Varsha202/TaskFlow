import React from 'react';

export default function StatCard({
  title,
  value,
  subtitle,
  colorScheme = 'indigo',
  iconText,
  onClick,
}) {
  return (
    <div
      className="stat-card"
      onClick={onClick}
      style={onClick ? { cursor: 'pointer' } : undefined}
    >
      <div className="stat-card-top">
        <p className="stat-card-title">{title}</p>
        {iconText && <div className={`stat-icon ${colorScheme}`}>{iconText}</div>}
      </div>

      <div className="stat-value-row">
        <span className="stat-value">{value}</span>
      </div>

      {subtitle && <p className="stat-subtitle">{subtitle}</p>}
    </div>
  );
}
