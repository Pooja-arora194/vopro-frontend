import React from 'react';
import {
  CheckCircle2,
  Clock,
  AlertTriangle,
  ShieldCheck,
  ShieldAlert,
  Loader2,
  FileCheck
} from 'lucide-react';

const StatusBadge = ({ status, type = 'general' }) => {
  if (!status) return null;

  const normalized = status.toLowerCase();

  if (['active', 'paid', 'clean', 'signed'].includes(normalized)) {
    return (
      <span className="badge badge-paid">
        {normalized === 'clean' ? <ShieldCheck size={12} /> : <CheckCircle2 size={12} />}
        {status}
      </span>
    );
  }

  if (['due', 'pending', 'scanning', 'under review', 'pending verification'].includes(normalized)) {
    return (
      <span className="badge badge-due">
        {normalized === 'scanning' ? <Loader2 size={12} className="spin-icon" /> : <Clock size={12} />}
        {status}
      </span>
    );
  }

  if (['overdue', 'suspended', 'quarantined', 'cancelled'].includes(normalized)) {
    return (
      <span className="badge badge-overdue">
        {normalized === 'quarantined' ? <ShieldAlert size={12} /> : <AlertTriangle size={12} />}
        {status}
      </span>
    );
  }

  return (
    <span className="badge badge-neutral">
      <FileCheck size={12} />
      {status}
    </span>
  );
};

export default StatusBadge;
