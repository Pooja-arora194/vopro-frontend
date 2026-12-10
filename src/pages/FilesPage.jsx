import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  FolderLock,
  UploadCloud,
  Download,
  ShieldCheck,
  ShieldAlert,
  Loader2,
  File,
  Lock,
  Eye,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import FileUploadModal from '../components/FileUploadModal';
import { downloadAuthenticatedFile } from '../utils/authenticatedDownload';
import '../styles/FilesPage.css';

const FilesPage = ({ companyIdOverride = null }) => {
  const { user, isAdmin } = useAuth();
  const companyId = companyIdOverride || user?.company?._id || user?.company;

  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [downloadAlert, setDownloadAlert] = useState(null);

  const fetchFiles = async () => {
    if (!companyId && !isAdmin) return;
    try {
      setLoading(true);
      const endpoint = companyId
        ? `/files?companyId=${companyId}`
        : '/files';
      const res = await api.get(endpoint);
      if (res.data.success) {
        setFiles(res.data.files || []);
      }
    } catch (err) {
      console.error('Failed to load files:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFiles();
  }, [companyId]);

  const handleDownload = async (file) => {
    if (file.scanStatus === 'Scanning') {
      setDownloadAlert('This file is currently undergoing automated antivirus scanning. It will unlock in a few moments.');
      setTimeout(() => setDownloadAlert(null), 5000);
      return;
    }
    if (file.scanStatus === 'Quarantined') {
      setDownloadAlert('Security Alert: This file was quarantined due to potential threat signatures and cannot be downloaded.');
      setTimeout(() => setDownloadAlert(null), 5000);
      return;
    }

    downloadAuthenticatedFile(`/files/${file._id}/download`, file.originalName || 'file');
  };

  return (
    <div className="page-container">
      {/* Header Row */}
      <div className="page-header-row">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h1 style={{ fontSize: '1.625rem', fontWeight: '800', color: 'var(--text-main)', letterSpacing: '-0.02em', margin: 0 }}>
              Secure Document & File Exchange
            </h1>
            <span className="badge badge-paid">
              {files.length} Secure File{files.length !== 1 ? 's' : ''}
            </span>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '4px' }}>
            Encrypted file exchange directly with VoPro engineering & account management.
          </p>
        </div>

        <button className="btn btn-primary" onClick={() => setShowUploadModal(true)}>
          <UploadCloud size={16} />
          <span>Upload File to VoPro</span>
        </button>
      </div>

      {/* Security Assurance Banner */}
      <div className="security-assurance-banner">
        <div className="assurance-content">
          <div className="assurance-icon">
            <ShieldCheck size={24} />
          </div>
          <div>
            <div className="assurance-title">
              Automated Malware & Threat Protection
            </div>
            <div className="assurance-desc">
              All transmitted files are encrypted in transit, checked against known virus signatures and isolated by customer account.
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span className="badge badge-clean" style={{ background: 'rgba(16, 185, 129, 0.2)', color: '#34D399', borderColor: 'rgba(52, 211, 153, 0.3)' }}>
            ClamGuard AV Engine Active
          </span>
        </div>
      </div>

      {downloadAlert && (
        <div className="scan-progress-banner" style={{ background: 'var(--warning-light)', color: '#92400E', border: '1px solid var(--warning-border)', marginBottom: '20px' }}>
          <AlertCircle size={20} />
          <span>{downloadAlert}</span>
        </div>
      )}

      {/* Files Table */}
      <div className="vopro-card">
        <div className="table-responsive">
          <table className="vopro-table">
            <thead>
              <tr>
                <th>File Name & Details</th>
                <th>Category</th>
                <th>Uploaded By</th>
                <th>Date & Time</th>
                <th>Malware Security Check</th>
                <th style={{ textAlign: 'right' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
                    Loading encrypted files...
                  </td>
                </tr>
              ) : files.length === 0 ? (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '48px 20px', color: 'var(--text-muted)' }}>
                    <FolderLock size={40} color="var(--text-muted)" style={{ margin: '0 auto 8px' }} />
                    <div style={{ fontWeight: '700', color: 'var(--text-main)', marginTop: '4px' }}>
                      No Uploaded Files Yet
                    </div>
                    <div style={{ fontSize: '0.8125rem', marginTop: '2px' }}>
                      Upload configuration sheets, identity verification or direct debit mandates securely.
                    </div>
                  </td>
                </tr>
              ) : (
                files.map((file) => (
                  <tr key={file._id}>
                    <td>
                      <div className="file-row-item">
                        <div className="file-row-icon">
                          <File size={18} />
                        </div>
                        <div>
                          <div className="file-name-text">
                            {file.originalName}
                          </div>
                          <div className="file-meta-sub">
                            {(file.fileSize / 1024).toFixed(1)} KB
                            {file.description ? ` • ${file.description}` : ''}
                          </div>
                        </div>
                      </div>
                    </td>

                    <td>
                      <span className="badge badge-neutral" style={{ textTransform: 'none' }}>
                        {file.category}
                      </span>
                    </td>

                    <td>
                      <div style={{ fontWeight: '600', fontSize: '0.8125rem', color: 'var(--text-main)' }}>
                        {file.uploaderName}
                      </div>
                      <div style={{ fontSize: '0.6875rem', color: 'var(--text-muted)' }}>
                        {file.uploaderRole === 'vopro_admin' ? 'VoPro Representative' : 'Customer Contact'}
                      </div>
                    </td>

                    <td style={{ fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                      {new Date(file.createdAt).toLocaleString()}
                    </td>

                    <td>
                      <StatusBadge status={file.scanStatus} />
                    </td>

                    <td style={{ textAlign: 'right' }}>
                      {file.scanStatus === 'Scanning' ? (
                        <span className="download-locked-tag">
                          <Lock size={12} />
                          <span>Scanning...</span>
                        </span>
                      ) : file.scanStatus === 'Quarantined' ? (
                        <span className="badge badge-overdue">
                          Blocked
                        </span>
                      ) : (
                        <button
                          className="btn btn-secondary btn-sm"
                          onClick={() => handleDownload(file)}
                        >
                          <Download size={14} />
                          <span>Download</span>
                        </button>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Upload File Modal */}
      {showUploadModal && (
        <FileUploadModal
          targetCompanyId={companyId}
          isAdmin={isAdmin}
          onClose={() => setShowUploadModal(false)}
          onSuccess={() => {
            fetchFiles();
          }}
        />
      )}
    </div>
  );
};

export default FilesPage;
