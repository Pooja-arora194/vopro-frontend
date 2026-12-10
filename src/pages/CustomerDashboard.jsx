import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  Building2,
  Users,
  FileText,
  Receipt,
  FolderLock,
  ArrowRight,
  UploadCloud,
  Clock,
  Mail,
  Phone
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import FileUploadModal from '../components/FileUploadModal';
import '../styles/Dashboard.css';

const CustomerDashboard = () => {
  const { user } = useAuth();
  const companyId = user?.company?._id || user?.company;

  const [company, setCompany] = useState(null);
  const [contactsCount, setContactsCount] = useState(0);
  const [docsCount, setDocsCount] = useState(0);
  const [invoiceSummary, setInvoiceSummary] = useState({ totalDue: 0, countDue: 0, countOverdue: 0 });
  const [recentInvoices, setRecentInvoices] = useState([]);
  const [filesCount, setFilesCount] = useState(0);
  const [recentActivity, setRecentActivity] = useState([]);

  const [showUploadModal, setShowUploadModal] = useState(false);

  const fetchDashboardData = async () => {
    if (!companyId) return;
    try {
      const [compRes, docsRes, invRes, filesRes, actRes] = await Promise.all([
        api.get(`/companies/${companyId}`),
        api.get(`/documents?companyId=${companyId}`),
        api.get(`/invoices?companyId=${companyId}`),
        api.get(`/files?companyId=${companyId}`),
        api.get(`/activities?companyId=${companyId}`)
      ]);

      if (compRes.data.success) {
        setCompany(compRes.data.company);
        setContactsCount(compRes.data.contacts?.length || 0);
      }
      if (docsRes.data.success) {
        setDocsCount(docsRes.data.count || 0);
      }
      if (invRes.data.success) {
        setInvoiceSummary(invRes.data.summary || {});
        setRecentInvoices(invRes.data.invoices?.slice(0, 4) || []);
      }
      if (filesRes.data.success) {
        setFilesCount(filesRes.data.count || 0);
      }
      if (actRes.data.success) {
        setRecentActivity(actRes.data.activities?.slice(0, 5) || []);
      }
    } catch (err) {
      console.error('Dashboard load error:', err);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [companyId]);

  return (
    <div className="page-container">
      {/* Compact Welcome Hero Banner with Account Details */}
      <div className="dashboard-hero-banner">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
            <span className="hero-account-badge">
              {company?.accountNumber || 'VP-CUST'}
            </span>
            <StatusBadge status={company?.accountStatus || 'Active'} />
          </div>
          <h1 className="hero-main-heading">
            Welcome, {user?.name}
          </h1>
          <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '12px', marginTop: '4px' }}>
            <span className="hero-subtitle" style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', fontWeight: 600, color: 'var(--text-primary)' }}>
              <Building2 size={13} style={{ color: 'var(--accent-primary)' }} />
              {company?.companyName || 'Company Account'}
            </span>
            {company?.mainContactEmail && (
              <span className="hero-subtitle" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <Mail size={12} style={{ color: 'var(--accent-primary)' }} />
                {company.mainContactEmail}
              </span>
            )}
            {company?.phone && (
              <span className="hero-subtitle" style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <Phone size={12} style={{ color: 'var(--accent-primary)' }} />
                {company.phone}
              </span>
            )}
          </div>
        </div>

        <div className="hero-actions-group">
          <Link to="/account" className="btn btn-hero-secondary active" style={{ padding: '6px 12px', fontSize: '0.75rem' }}>
            <Building2 size={14} />
            <span>Account Details</span>
          </Link>
          <button
            onClick={() => setShowUploadModal(true)}
            className="btn btn-primary btn-sm"
          >
            <UploadCloud size={14} />
            <span>Upload File</span>
          </button>

        </div>
      </div>

      {/* 4 Compact Quick-Access Cards (Contacts, Agreements, Invoices, File Uploads) */}
      <div className="stats-grid-container">
        <Link to="/contacts" className="stat-card">
          <div className="stat-header">
            <span className="stat-label">Contacts</span>
            <div className="stat-icon">
              <Users size={15} />
            </div>
          </div>
          <div className="stat-value">{contactsCount}</div>
          <div className="stat-desc">Authorised contacts</div>
        </Link>

        <Link to="/agreements" className="stat-card">
          <div className="stat-header">
            <span className="stat-label">Agreements / Docs</span>
            <div className="stat-icon">
              <FileText size={15} />
            </div>
          </div>
          <div className="stat-value">{docsCount}</div>
          <div className="stat-desc">Contracts &amp; SLAs</div>
        </Link>

        <Link to="/invoices" className="stat-card">
          <div className="stat-header">
            <span className="stat-label">Invoices</span>
            <div className="stat-icon">
              <Receipt size={15} />
            </div>
          </div>
          <div className="stat-value">
            £{Number(invoiceSummary.totalDue || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
          </div>
          <div className="stat-desc">
            {invoiceSummary.countOverdue > 0
              ? <span style={{ color: '#EF4444', fontWeight: '700' }}>{invoiceSummary.countOverdue} overdue</span>
              : invoiceSummary.countDue > 0
                ? <span style={{ color: '#D97706', fontWeight: '600' }}>{invoiceSummary.countDue} due</span>
                : <span style={{ color: '#10B981', fontWeight: '600' }}>All paid</span>}
          </div>
        </Link>

        <Link to="/files" className="stat-card">
          <div className="stat-header">
            <span className="stat-label">File Uploads</span>
            <div className="stat-icon">
              <FolderLock size={15} />
            </div>
          </div>
          <div className="stat-value">{filesCount}</div>
          <div className="stat-desc">Uploaded documents</div>
        </Link>
      </div>

      {/* Compact 2-Column Content: Recent Invoices + Recent Account Activity */}
      <div className="dashboard-columns-grid">
        {/* Left: Recent Invoices */}
        <div className="vopro-card" style={{ padding: '14px 16px' }}>
          <div className="dashboard-card-title-row">
            <div className="dashboard-card-title">
              <Receipt size={16} color="#6D2CF9" />
              <span>Recent Invoices</span>
            </div>
            <Link to="/invoices" className="dashboard-view-all-link">
              <span>View All</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          {recentInvoices.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '20px 10px', color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
              No invoices found for this account.
            </div>
          ) : (
            <div className="table-responsive">
              <table className="vopro-table-compact">
                <thead>
                  <tr>
                    <th>Invoice #</th>
                    <th>Due Date</th>
                    <th>Amount</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentInvoices.map((inv) => (
                    <tr key={inv._id}>
                      <td>
                        <strong style={{ color: 'var(--text-main)', fontFamily: 'var(--font-mono)' }}>
                          {inv.invoiceNumber}
                        </strong>
                      </td>
                      <td>{new Date(inv.dueDate).toLocaleDateString()}</td>
                      <td>
                        <strong style={{ color: 'var(--text-main)' }}>
                          £{Number(inv.amount || 0).toFixed(2)}
                        </strong>
                      </td>
                      <td>
                        <StatusBadge status={inv.status} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Right: Recent Relevant Account Activity */}
        <div className="vopro-card" style={{ padding: '14px 16px' }}>
          <div className="dashboard-card-title-row">
            <div className="dashboard-card-title">
              <Clock size={16} color="#6D2CF9" />
              <span>Recent Account Activity</span>
            </div>
            <Link to="/activity" className="dashboard-view-all-link">
              <span>View All</span>
              <ArrowRight size={13} />
            </Link>
          </div>

          {recentActivity.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '20px 10px', color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
              No recent account activity recorded.
            </div>
          ) : (
            <div className="activity-feed-list">
              {recentActivity.map((act) => (
                <div key={act._id} className="activity-item-row">
                  <div className="activity-icon-container">
                    <Clock size={13} />
                  </div>
                  <div className="activity-content-box">
                    <div className="activity-header-line">
                      <div className="activity-title-text">{act.title}</div>
                      <span className="activity-date-stamp">
                        {new Date(act.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="activity-detail-desc">{act.description}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Upload File Modal */}
      {showUploadModal && (
        <FileUploadModal
          onClose={() => setShowUploadModal(false)}
          onSuccess={() => {
            fetchDashboardData();
          }}
        />
      )}
    </div>
  );
};

export default CustomerDashboard;
