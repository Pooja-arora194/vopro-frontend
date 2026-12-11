import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  Receipt,
  Search,
  Filter,
  Eye,
  CheckCircle2,
  Clock,
  AlertTriangle,
  FileSpreadsheet,
  Download
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import InvoiceModal from '../components/InvoiceModal';
import { downloadInvoiceFile } from '../utils/invoiceDownload';
import '../styles/InvoicesPage.css';

const InvoicesPage = ({ companyIdOverride = null }) => {
  const { user, isAdmin } = useAuth();
  const companyId = companyIdOverride || user?.company?._id || user?.company;

  const [invoices, setInvoices] = useState([]);
  const [summary, setSummary] = useState({});
  const [loading, setLoading] = useState(true);
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const fetchInvoices = async () => {
    if (!companyId && !isAdmin) return;
    try {
      setLoading(true);
      const endpoint = companyId
        ? `/invoices?companyId=${companyId}`
        : '/invoices';
      const res = await api.get(endpoint);
      if (res.data.success) {
        setInvoices(res.data.invoices || []);
        setSummary(res.data.summary || {});
      }
    } catch (err) {
      console.error('Failed to load invoices:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInvoices();
  }, [companyId]);

  const statuses = ['All', 'Paid', 'Due', 'Overdue'];

  const filteredInvoices = invoices.filter(inv => {
    const matchesStatus = selectedStatus === 'All' || inv.status === selectedStatus;
    const matchesSearch = !searchTerm.trim() ||
      inv.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  return (
    <div className="page-container invoices-page">
      {/* Header */}
      <div className="page-header-row" style={{ marginBottom: '10px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h1 style={{ fontSize: '1.0625rem', fontWeight: '800', color: 'var(--text-main)', letterSpacing: '-0.02em', margin: 0 }}>
              Invoices & Billing History
            </h1>
            <span className="badge badge-paid" style={{ fontSize: '0.625rem', padding: '2px 7px' }}>
              {invoices.length} Total Invoices
            </span>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.7rem', marginTop: '2px' }}>
            Review itemized invoices, settlement status and download official tax billing records.
          </p>
        </div>
      </div>

      {/* Financial Summary Metric Cards */}
      <div className="invoice-summary-banner">
        <div className="invoice-stat-card">
          <div className="invoice-stat-icon invoice-stat-icon-purple">
            <Receipt size={17} />
          </div>
          <div>
            <div className="invoice-stat-amount">
              ₹{Number(summary.totalInvoiced || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="invoice-stat-label">Total Billed</div>
          </div>
        </div>

        <div className="invoice-stat-card">
          <div className="invoice-stat-icon invoice-stat-icon-green">
            <CheckCircle2 size={17} />
          </div>
          <div>
            <div className="invoice-stat-amount" style={{ color: 'var(--success)' }}>
              ₹{Number(summary.totalPaid || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="invoice-stat-label">Total Paid</div>
          </div>
        </div>

        <div className="invoice-stat-card">
          <div className="invoice-stat-icon invoice-stat-icon-amber">
            <Clock size={17} />
          </div>
          <div>
            <div className="invoice-stat-amount" style={{ color: 'var(--primary)' }}>
              ₹{Number(summary.totalDue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="invoice-stat-label">Outstanding Due</div>
          </div>
        </div>

        <div className="invoice-stat-card">
          <div className="invoice-stat-icon invoice-stat-icon-red">
            <AlertTriangle size={17} />
          </div>
          <div>
            <div className="invoice-stat-amount" style={{ color: summary.countOverdue > 0 ? 'var(--danger)' : 'var(--text-muted)' }}>
              ₹{Number(summary.totalOverdue || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <div className="invoice-stat-label">Overdue</div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="filters-bar">
        <div className="search-input-box">
          <input
            type="text"
            className="form-input"
            placeholder="Search invoice number..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Search size={15} className="search-icon-inside" />
        </div>

        <select
          className="filter-select"
          value={selectedStatus}
          onChange={(e) => setSelectedStatus(e.target.value)}
          aria-label="Filter by invoice status"
        >
          {statuses.map((st) => (
            <option key={st} value={st}>
              {st === 'All' ? 'All Statuses' : st}
            </option>
          ))}
        </select>

        {(selectedStatus !== 'All' || searchTerm) && (
          <button
            type="button"
            className="btn btn-secondary filter-reset-btn"
            onClick={() => {
              setSelectedStatus('All');
              setSearchTerm('');
            }}
          >
            Reset
          </button>
        )}
      </div>

      {/* Invoices Data Table */}
      <div className="vopro-card">
        <div className="table-responsive">
          <table className="vopro-table">
            <thead>
              <tr>
                <th>Invoice Number</th>
                {isAdmin && <th>Customer Account</th>}
                <th>Invoice Date</th>
                <th>Due Date</th>
                <th>Amount (INR)</th>
                <th>Status</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={isAdmin ? 7 : 6} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                    Loading invoices...
                  </td>
                </tr>
              ) : filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 7 : 6} style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-muted)' }}>
                    <Receipt size={40} color="var(--text-muted)" style={{ margin: '0 auto 8px' }} />
                    <div style={{ fontWeight: '700', color: 'var(--text-main)', marginTop: '4px' }}>
                      No Invoices Found
                    </div>
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => (
                  <tr key={inv._id}>
                    <td>
                      <span
                        className="invoice-number-cell"
                        onClick={() => setSelectedInvoice(inv)}
                      >
                        {inv.invoiceNumber}
                      </span>
                    </td>

                    {isAdmin && (
                      <td style={{ fontWeight: '600', color: 'var(--text-main)' }}>
                        {inv.company?.companyName || 'Apex Logistics UK Ltd'}
                      </td>
                    )}

                    <td style={{ fontSize: '0.72rem', color: 'var(--text-secondary)' }}>
                      {new Date(inv.invoiceDate).toLocaleDateString()}
                    </td>

                    <td style={{ fontSize: '0.72rem', color: inv.status === 'Overdue' ? 'var(--danger)' : 'var(--text-secondary)', fontWeight: inv.status === 'Overdue' ? '700' : '500' }}>
                      {new Date(inv.dueDate).toLocaleDateString()}
                    </td>

                    <td className="invoice-amount-cell">
                      ₹{Number(inv.amount).toFixed(2)}
                    </td>

                    <td>
                      <StatusBadge status={inv.status} />
                    </td>

                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => setSelectedInvoice(inv)}
                        >
                          <Eye size={14} />
                          <span>View</span>
                        </button>
                        <button
                          className="btn btn-primary btn-sm"
                          onClick={() => downloadInvoiceFile(inv)}
                          title="Download Invoice"
                        >
                          <Download size={14} />
                          <span>Download</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Invoice Modal */}
      {selectedInvoice && (
        <InvoiceModal
          invoice={selectedInvoice}
          onClose={() => setSelectedInvoice(null)}
        />
      )}
    </div>
  );
};

export default InvoicesPage;
