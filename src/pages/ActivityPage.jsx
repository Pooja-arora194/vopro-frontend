import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  History,
  Clock,
  User,
  Shield,
  FileText,
  Receipt,
  FolderLock,
  Lock
} from 'lucide-react';
import '../styles/ActivityPage.css';

const ActivityPage = ({ companyIdOverride = null }) => {
  const { user, isAdmin } = useAuth();
  const companyId = companyIdOverride || user?.company?._id || user?.company;

  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchActivities = async () => {
    if (!companyId && !isAdmin) return;
    try {
      setLoading(true);
      const endpoint = companyId
        ? `/activities?companyId=${companyId}`
        : '/activities';
      const res = await api.get(endpoint);
      if (res.data.success) {
        setActivities(res.data.activities || []);
      }
    } catch (err) {
      console.error('Failed to load activity logs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActivities();
  }, [companyId]);

  return (
    <div className="page-container">
      {/* Header Row */}
      <div className="page-header-row" style={{ marginBottom: '12px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h1 style={{ fontSize: '1.125rem', fontWeight: '800', color: 'var(--text-main)', letterSpacing: '-0.02em', margin: 0 }}>
              Account Activity History
            </h1>
            <span className="badge badge-paid" style={{ fontSize: '0.625rem', padding: '2px 7px' }}>
              {activities.length} Event{activities.length !== 1 ? 's' : ''}
            </span>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.72rem', marginTop: '2px' }}>
            Audit record of account updates, file transmissions, invoices and security events.
          </p>
        </div>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
          Loading account history...
        </div>
      ) : activities.length === 0 ? (
        <div className="vopro-card" style={{ textAlign: 'center', padding: '48px 20px' }}>
          <History size={40} color="var(--text-muted)" style={{ margin: '0 auto 8px' }} />
          <div style={{ fontWeight: '700', color: 'var(--text-main)' }}>
            No Activity Logged Yet
          </div>
        </div>
      ) : (
        <div className="activity-timeline">
          {activities.map((act) => (
            <div key={act._id} className="timeline-entry">
              <div className="timeline-dot" />

              <div className="timeline-card">
                <div className="timeline-header">
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span className="timeline-title">{act.title}</span>
                    {!act.visibleToCustomer && isAdmin && (
                      <span className="private-note-badge">
                        <Lock size={12} /> Internal Note
                      </span>
                    )}
                  </div>
                  <span className="timeline-date">
                    {new Date(act.createdAt).toLocaleString()}
                  </span>
                </div>

                <div className="timeline-desc">
                  {act.description}
                </div>

                <div className="timeline-actor">
                  <User size={13} />
                  <span>
                    Initiated by <strong>{act.performedBy?.name || 'System Gateway'}</strong> ({act.performedBy?.role || 'User'})
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ActivityPage;
