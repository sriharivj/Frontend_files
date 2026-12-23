import React from 'react';
import { getRiskMeta } from '../../utils/ipcHelpers';

export const RiskBadge: React.FC<{ riskLevel?: string | null }> = ({ riskLevel }) => {
  const meta = getRiskMeta(riskLevel);
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold ${meta.badgeClass}`}>
      {meta.label} Risk
    </span>
  );
};

export const StatusBadge: React.FC<{ status?: string | null }> = ({ status }) => {
  const label = status || 'Completed';
  return (
    <span className="inline-flex items-center rounded-full bg-indigo-50 border border-indigo-200 px-2.5 py-0.5 text-xs font-medium text-[#3F51B5]">
      {label}
    </span>
  );
};
