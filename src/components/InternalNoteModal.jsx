import React, { useState, useEffect } from 'react';
import { X, Save, AlertCircle, History, Lock, Loader2 } from 'lucide-react';
import api from '../services/api';
import '../styles/Modals.css';

const InternalNoteModal = ({ companyId, note = null, onClose, onSuccess }) => {
  const isEditing = !!note;

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('General Account Update');
  const [priority, setPriority] = useState('Normal');
  const [pinned, setPinned] = useState(false);
  const [reason, setReason] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (note) {
      setTitle(note.title || '');
      setContent(note.content || '');
      setCategory(note.category || 'General Account Update');
      setPriority(note.priority || 'Normal');
      setPinned(!!note.pinned);
    }
  }, [note]);

  const categories = [
    'General Account Update',
    'Credit & Billing Risk',
    'Technical Infrastructure',
    'Contract Negotiation',
    'Executive Meeting',
    'Escalation',
    'Commercial',
    'Compliance'
  ];

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setError('Both note title and body content are required.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      if (isEditing) {
        await api.put(`/internal-notes/${note._id}`, {
          content,
          reason,
          priority,
          pinned
        });
      } else {
        await api.post('/internal-notes', {
          companyId,
          title,
          content,
          category,
          priority,
          pinned
        });
      }
      onSuccess();
      onClose();
    } catch (err) {
      setLoading(false);
      setError(err.response?.data?.message || 'Failed to save internal note.');
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" style={{ maxWidth: '680px' }} onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <div className="modal-header-icon-box modal-header-icon-warning">
              <Lock size={18} />
            </div>
            <div>
              <h3 style={{ fontSize: '1.0625rem', fontWeight: '800', color: 'var(--text-main)', margin: 0 }}>
                {isEditing ? 'Private Internal Note' : 'Add Private Internal Note'}
              </h3>
              <p style={{ fontSize: '0.8125rem', color: '#B45309', fontWeight: '600', margin: '2px 0 0' }}>
                Strictly Confidential — Inaccessible to Customer Portal Users
              </p>
            </div>
          </div>
          <button onClick={onClose} className="modal-close-btn">
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {error && (
              <div className="scan-progress-banner" style={{ background: 'var(--danger-light)', color: 'var(--danger)', border: '1px solid var(--danger-border)', marginBottom: '18px' }}>
                <AlertCircle size={18} />
                <span>{error}</span>
              </div>
            )}

            <div className="form-group">
              <label className="form-label">Subject / Title *</label>
              <input
                type="text"
                className="form-input"
                required
                disabled={isEditing}
                placeholder="e.g. Credit Rating Review / Q3 Burst Capacity"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>

            <div className="modal-grid-2col">
              <div className="form-group">
                <label className="form-label">Category</label>
                <select
                  className="form-select"
                  disabled={isEditing}
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                >
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Priority</label>
                <select
                  className="form-select"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                >
                  <option value="Low">Low</option>
                  <option value="Normal">Normal</option>
                  <option value="High">High</option>
                  <option value="Urgent">Urgent Escalation</option>
                </select>
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Internal Account Note Content *</label>
              <textarea
                className="form-textarea"
                rows={5}
                required
                placeholder="Provide detailed internal notes, client commitments, risks, or interaction notes..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
              />
            </div>

            {isEditing && (
              <div className="form-group">
                <label className="form-label">Reason for Amendment *</label>
                <input
                  type="text"
                  className="form-input"
                  required
                  placeholder="e.g. Updated terms following call with Director"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                />
              </div>
            )}

            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '10px' }}>
              <input
                type="checkbox"
                id="pin-note"
                className="custom-checkbox"
                checked={pinned}
                onChange={(e) => setPinned(e.target.checked)}
              />
              <label htmlFor="pin-note" style={{ fontSize: '0.875rem', fontWeight: '600', color: 'var(--text-main)', cursor: 'pointer' }}>
                Pin note to top of customer account notes
              </label>
            </div>

            {/* If note has previous revision history */}
            {note?.amendments && note.amendments.length > 0 && (
              <div className="modal-highlight-box" style={{ marginTop: '20px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '0.8125rem', fontWeight: '700', color: 'var(--text-main)', marginBottom: '10px' }}>
                  <History size={16} />
                  <span>Revision History ({note.amendments.length} previous version{note.amendments.length > 1 ? 's' : ''}):</span>
                </div>
                {note.amendments.map((am, idx) => (
                  <div key={idx} style={{ padding: '8px 0', borderTop: idx > 0 ? '1px solid #E2E8F0' : 'none', fontSize: '0.8125rem' }}>
                    <div style={{ color: 'var(--text-muted)' }}>
                      Revised on {new Date(am.amendedAt).toLocaleString()} by {am.amendedByName}:
                    </div>
                    <div style={{ color: 'var(--text-secondary)', fontStyle: 'italic', marginTop: '2px' }}>
                      "{am.previousContent}"
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={loading}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? (
                <>
                  <Loader2 size={16} className="spin-icon" />
                  <span>Saving...</span>
                </>
              ) : (
                <>
                  <Save size={16} />
                  <span>{isEditing ? 'Save' : 'Save Private Note'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default InternalNoteModal;
