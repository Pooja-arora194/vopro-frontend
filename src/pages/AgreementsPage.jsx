import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  FileText,
  Search,
  Download,
  Eye,
  EyeOff,
  Calendar,
  Tag,
  ShieldCheck,
  Upload
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import DocumentModal from '../components/DocumentModal';
import { downloadAuthenticatedFile } from '../utils/authenticatedDownload';
import '../styles/AgreementsPage.css';

const AgreementsPage = ({ companyIdOverride = null }) => {
  const { user, isAdmin } = useAuth();
  const companyId = companyIdOverride || user?.company?._id || user?.company;

  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [activeDoc, setActiveDoc] = useState(null);

  const categories = ['All', 'Agreement', 'SLA', 'Amendment', 'Compliance', 'Supporting'];

  const fetchDocuments = async () => {
    if (!companyId && !isAdmin) return;
    try {
      setLoading(true);
      const endpoint = companyId
        ? `/documents?companyId=${companyId}`
        : '/documents';
      const res = await api.get(endpoint);
      if (res.data.success) {
        setDocuments(res.data.documents || []);
      }
    } catch (err) {
      console.error('Failed to load documents:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDocuments();
  }, [companyId]);

  const handleToggleVisibility = async (docId) => {
    try {
      const res = await api.patch(`/documents/${docId}/visibility`);
      if (res.data.success) {
        setDocuments(docs => docs.map(d => d._id === docId ? { ...d, visibleToCustomer: res.data.visibleToCustomer } : d));
        if (activeDoc && activeDoc._id === docId) {
          setActiveDoc(prev => ({ ...prev, visibleToCustomer: res.data.visibleToCustomer }));
        }
      }
    } catch (err) {
      console.error('Failed to toggle visibility:', err);
    }
  };

  const filteredDocs = documents.filter(doc => {
    const matchesCategory = selectedCategory === 'All' || doc.category === selectedCategory;
    const matchesSearch = !searchTerm.trim() ||
      doc.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.category.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="page-container agreements-page">
      {/* Header */}
      <div className="page-header-row" style={{ marginBottom: '12px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h1 style={{ fontSize: '1.125rem', fontWeight: '800', color: 'var(--text-main)', letterSpacing: '-0.02em', margin: 0 }}>
              Agreements & Official Documentation
            </h1>
            <span className="badge badge-paid" style={{ fontSize: '0.625rem', padding: '2px 7px' }}>
              {filteredDocs.length} Document{filteredDocs.length !== 1 ? 's' : ''}
            </span>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.72rem', marginTop: '2px' }}>
            Access and download your Master Services Agreement (MSA), amendments, SLAs and compliance deeds.
          </p>
        </div>
      </div>

      {/* Search & Category Filter Bar */}
      <div className="filters-bar">
        <div className="search-input-box">
          <input
            type="text"
            className="form-input"
            placeholder="Search documents..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Search size={15} className="search-icon-inside" />
        </div>

        <select
          className="filter-select"
          value={selectedCategory}
          onChange={(e) => setSelectedCategory(e.target.value)}
          aria-label="Filter by document category"
        >
          {categories.map((cat) => (
            <option key={cat} value={cat}>
              {cat === 'All' ? 'All Categories' : cat}
            </option>
          ))}
        </select>

        {(selectedCategory !== 'All' || searchTerm) && (
          <button
            type="button"
            className="btn btn-secondary filter-reset-btn"
            onClick={() => {
              setSelectedCategory('All');
              setSearchTerm('');
            }}
          >
            Reset
          </button>
        )}
      </div>

      {/* Documents Table */}
      <div className="vopro-card">
        <div className="table-responsive">
          <table className="vopro-table">
            <thead>
              <tr>
                <th>Document Name & Title</th>
                <th>Category</th>
                <th>Version</th>
                <th>Status</th>
                <th>Effective Date</th>
                {isAdmin && <th>Visibility</th>}
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={isAdmin ? 7 : 6} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                    Loading agreements...
                  </td>
                </tr>
              ) : filteredDocs.length === 0 ? (
                <tr>
                  <td colSpan={isAdmin ? 7 : 6} style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-muted)' }}>
                    <FileText size={40} color="var(--text-muted)" style={{ margin: '0 auto 8px' }} />
                    <div style={{ fontWeight: '700', color: 'var(--text-main)', marginTop: '4px' }}>
                      No Documents Matching Filter
                    </div>
                    <div style={{ fontSize: '0.8125rem', marginTop: '2px' }}>
                      Try selecting another category or clear the search field.
                    </div>
                  </td>
                </tr>
              ) : (
                filteredDocs.map((doc) => (
                  <tr key={doc._id}>
                    <td>
                      <div className="doc-name-cell">
                        <div className="doc-type-icon">
                          <FileText size={14} />
                        </div>
                        <div>
                          <div
                            className="doc-title-text"
                            style={{ cursor: 'pointer' }}
                            onClick={() => setActiveDoc(doc)}
                          >
                            {doc.title}
                          </div>
                          <div className="doc-meta-sub">
                            {(doc.fileSize / 1024).toFixed(1)} KB • {doc.originalName}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="badge badge-neutral" style={{ textTransform: 'none' }}>
                        {doc.category}
                      </span>
                    </td>

                    <td style={{ fontFamily: 'var(--font-mono)', fontSize: '0.8125rem' }}>
                      {doc.version || 'v1.0'}
                    </td>

                    <td>
                      <StatusBadge status={doc.status} />
                    </td>

                    <td style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                      {new Date(doc.effectiveDate || doc.createdAt).toLocaleDateString()}
                    </td>

                    {isAdmin && (
                      <td>
                        <button
                          className="btn btn-secondary btn-sm"
                          style={{
                            fontSize: '0.75rem',
                            color: doc.visibleToCustomer ? 'var(--success)' : 'var(--text-muted)',
                            borderColor: doc.visibleToCustomer ? 'var(--success-border)' : 'var(--border)'
                          }}
                          onClick={() => handleToggleVisibility(doc._id)}
                        >
                          {doc.visibleToCustomer ? <Eye size={14} /> : <EyeOff size={14} />}
                          <span>{doc.visibleToCustomer ? 'Visible' : 'Hidden'}</span>
                        </button>
                      </td>
                    )}

                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'inline-flex', gap: '8px' }}>
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => setActiveDoc(doc)}
                        >
                          <Eye size={14} />
                          <span>View</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          onClick={() => downloadAuthenticatedFile(`/documents/${doc._id}/download`, doc.originalName || doc.title || 'document')}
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

      {/* Document Detail & Download Modal */}
      {activeDoc && (
        <DocumentModal
          doc={activeDoc}
          isAdmin={isAdmin}
          onClose={() => setActiveDoc(null)}
          onToggleVisibility={isAdmin ? handleToggleVisibility : null}
        />
      )}
    </div>
  );
};

export default AgreementsPage;
