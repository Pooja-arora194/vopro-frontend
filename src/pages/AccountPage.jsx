import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  Building2,
  Phone,
  Mail,
  Globe,
  MapPin,
  CreditCard,
  Edit3,
  Edit2,
  ShieldCheck,
  Lock,
  Users,
  UserPlus
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import AccountEditModal from '../components/AccountEditModal';
import ContactModal from '../components/ContactModal';
import '../styles/AccountPage.css';
import '../styles/ContactsPage.css';

const AccountPage = ({ companyIdOverride = null }) => {
  const { user, updateUser } = useAuth();
  const companyId = companyIdOverride || user?.company?._id || user?.company;

  const [company, setCompany] = useState(null);
  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showEditModal, setShowEditModal] = useState(false);
  const [selectedContact, setSelectedContact] = useState(null);
  const [showContactModal, setShowContactModal] = useState(false);
  const [tfaLoading, setTfaLoading] = useState(false);
  const [tfaSecret, setTfaSecret] = useState('');

  const handleToggle2FA = async () => {
    try {
      setTfaLoading(true);
      const res = await api.put('/auth/toggle-2fa');
      if (res.data.success) {
        updateUser({ ...user, twoFactorEnabled: res.data.twoFactorEnabled });
        setTfaSecret(res.data.twoFactorEnabled ? (res.data.secret || '') : '');
      }
    } catch (err) {
      console.error('Failed to toggle 2FA:', err);
    } finally {
      setTfaLoading(false);
    }
  };

  const fetchCompany = async () => {
    if (!companyId) return;
    try {
      setLoading(true);
      const res = await api.get(`/companies/${companyId}`);
      if (res.data.success) {
        setCompany(res.data.company);
        const allContacts = res.data.contacts || [];
        const currentUserId = user?._id || user?.id;
        const currentUserEmail = user?.email?.toLowerCase();
        const loggedInContact = allContacts.filter(
          (c) =>
            (currentUserId && String(c._id) === String(currentUserId)) ||
            (currentUserEmail && c.email?.toLowerCase() === currentUserEmail)
        );
        setContacts(loggedInContact);
      }
    } catch (err) {
      console.error('Company fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCompany();
  }, [companyId]);

  const primaryContact = contacts.find((c) => c.isPrimaryContact) || contacts[0] || null;

  const handleEditContact = (contact) => {
    setSelectedContact(contact);
    setShowContactModal(true);
  };

  const handleCreateContact = () => {
    setSelectedContact(null);
    setShowContactModal(true);
  };

  return (
    <div className="page-container">
      {/* Page Title & Actions */}
      <div className="account-top-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h1 className="account-page-title">
              Company Account Information
            </h1>
          </div>
          <p className="account-page-subtitle">
            Master profile, registration credentials and authorised contacts
          </p>
        </div>
      </div>

      {/* Grid: Master Details & Billing Info */}
      <div className="account-master-grid">
        {/* Left: General Company Information */}
        <div className="vopro-card">
          <div className="card-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', paddingBottom: '14px', borderBottom: '1px solid rgba(109, 44, 249, 0.18)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: 'rgba(109, 44, 249, 0.1)', border: '1px solid rgba(109, 44, 249, 0.22)', color: '#6D2CF9', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                <Building2 size={18} />
              </div>
              <h3 style={{ fontSize: '0.84rem', fontWeight: '800', color: 'var(--text-main)', margin: 0 }}>
                Corporate & Registered Details
              </h3>
            </div>
            <span style={{ fontSize: '0.7rem', color: '#6D2CF9', fontFamily: 'var(--font-mono)', fontWeight: '700' }}>
              {company?.accountNumber}
            </span>
          </div>

          <div className="card-body">
            <div className="account-info-grid">
              <div>
                <div className="account-field-label">Company Name</div>
                <div className="account-field-value">{company?.companyName || '—'}</div>
              </div>

              <div>
                <div className="account-field-label">GSTIN</div>
                <div className="account-field-value account-field-mono">{company?.gstin || company?.vatNumber || '—'}</div>
              </div>

              <div>
                <div className="account-field-label">Main Email</div>
                <div className="account-field-value" style={{ textTransform: 'none' }}>{company?.mainContactEmail || '—'}</div>
              </div>
            </div>

            <div style={{ borderTop: '1px solid var(--border)', paddingTop: '14px' }}>
              <div className="account-field-label" style={{ marginBottom: '10px' }}>
                Main Contact &amp; Office Location
              </div>

              <div className="account-contact-list">
                <div className="contact-row-item">
                  <Phone size={16} color="var(--primary)" />
                  <span>{company?.phone || '—'}</span>
                </div>

                <div className="contact-row-item">
                  <Mail size={16} color="var(--primary)" />
                  <span>{company?.mainContactEmail || '—'}</span>
                </div>

                <div className="contact-row-item">
                  <Globe size={16} color="var(--primary)" />
                  {company?.website ? (
                    <a href={company.website} target="_blank" rel="noreferrer" style={{ color: 'var(--primary)', textDecoration: 'none' }}>
                      {company.website}
                    </a>
                  ) : (
                    <span>—</span>
                  )}
                </div>

                <div className="contact-row-item" style={{ alignItems: 'flex-start' }}>
                  <MapPin size={16} color="var(--primary)" style={{ marginTop: '3px' }} />
                  <span>
                    {[company?.address?.street, company?.address?.city, company?.address?.state, company?.address?.postalCode, company?.address?.country].filter(Boolean).join(', ') || '—'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Billing Contact & Service Package */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Billing Contact Card */}
          <div className="vopro-card">
            <div className="card-header" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px', paddingBottom: '14px', borderBottom: '1px solid rgba(109, 44, 249, 0.18)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                <div style={{ width: '34px', height: '34px', borderRadius: '10px', background: 'rgba(16, 185, 129, 0.15)', border: '1px solid rgba(16, 185, 129, 0.28)', color: '#34D399', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <CreditCard size={18} />
                </div>
                <h3 style={{ fontSize: '0.84rem', fontWeight: '800', color: 'var(--text-main)', margin: 0 }}>
                  Billing Summary
                </h3>
              </div>
            </div>

            <div className="card-body">
              {/* Billing Summary */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '10px' }}>
                <div>
                  <div className="account-field-label">Billing / Month</div>
                  <div className="account-field-value">£{Number(company?.billingSummary?.monthlyAmount || 0).toFixed(2)}</div>
                </div>
                <div>
                  <div className="account-field-label">Credit Period</div>
                  <div className="account-field-value">{company?.billingSummary?.creditPeriod || '—'}</div>
                </div>
                <div>
                  <div className="account-field-label">Billing Date</div>
                  <div className="account-field-value">{company?.billingSummary?.billingDate || '—'}</div>
                </div>
                <div>
                  <div className="account-field-label">Due Date</div>
                  <div className="account-field-value">{company?.billingSummary?.dueDate || '—'}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Authorised Contacts Section */}
          <div className="account-contacts-section">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginBottom: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{ width: '30px', height: '30px', borderRadius: '8px', background: 'rgba(109, 44, 249, 0.1)', border: '1px solid rgba(109, 44, 249, 0.22)', color: '#6D2CF9', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  <Users size={15} />
                </div>
                <div>
                  <h2 style={{ fontSize: '0.875rem', fontWeight: '800', color: 'var(--text-main)', margin: 0 }}>
                    Authorised Contacts
                  </h2>
                  <p style={{ fontSize: '0.6875rem', color: 'var(--text-muted)', margin: 0 }}>
                    Primary, billing and other authorised company representatives
                  </p>
                </div>
              </div>
            </div>

            {loading ? (
              <div className="vopro-card" style={{ textAlign: 'center', padding: '18px', color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                Loading authorised contacts...
              </div>
            ) : contacts.length === 0 ? (
              <div className="vopro-card" style={{ textAlign: 'center', padding: '18px', color: 'var(--text-muted)', fontSize: '0.78rem' }}>
                No authorised contacts registered yet.
              </div>
            ) : (
              <div className="contacts-grid">
                {contacts.map((contact) => (
                  <div key={contact._id} className="contact-card">
                    <div>
                      <div className="contact-card-top">
                        <div className="contact-avatar">
                          {contact.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()}
                        </div>
                        <div className="contact-main-info">
                          <div className="contact-name-title">{contact.name}</div>
                          <div className="contact-role-subtitle">
                            {contact.jobTitle || 'Account Representative'}
                            {contact.department ? ` • ${contact.department}` : ''}
                          </div>
                        </div>
                      </div>

                      {(contact.isPrimaryContact || contact.isBillingContact || contact.isAuthorizedSignatory) && (
                        <div className="contact-tags-row">
                          {contact.isPrimaryContact && (
                            <span className="contact-pill-tag contact-pill-primary">
                              Primary Contact
                            </span>
                          )}
                          {contact.isBillingContact && (
                            <span className="contact-pill-tag contact-pill-billing">
                              Billing Contact
                            </span>
                          )}
                          {contact.isAuthorizedSignatory && (
                            <span className="contact-pill-tag">
                              Authorized Signatory
                            </span>
                          )}
                        </div>
                      )}

                      <div className="contact-details-list">
                        <div className="contact-detail-item">
                          <Mail size={14} color="var(--primary)" />
                          <span>{contact.email}</span>
                        </div>
                        {contact.phone && (
                          <div className="contact-detail-item">
                            <Phone size={14} color="var(--primary)" />
                            <span>Tel: {contact.phone}</span>
                          </div>
                        )}
                        {contact.mobile && (
                          <div className="contact-detail-item">
                            <Phone size={14} color="var(--primary)" />
                            <span>Mob: {contact.mobile}</span>
                          </div>
                        )}
                      </div>
                    </div>

                    <div className="contact-card-actions">
                      <button
                        className="btn btn-secondary btn-sm"
                        onClick={() => handleEditContact(contact)}
                      >
                        <Edit2 size={13} />
                        <span>Edit Contact</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {showEditModal && (
        <AccountEditModal
          company={company}
          onClose={() => setShowEditModal(false)}
          onSuccess={(updated) => {
            setCompany(updated);
            fetchCompany();
          }}
        />
      )}

      {/* Contact Modal */}
      {showContactModal && (
        <ContactModal
          companyId={companyId}
          contact={selectedContact}
          onClose={() => setShowContactModal(false)}
          onSuccess={() => {
            fetchCompany();
          }}
        />
      )}
    </div>
  );
};

export default AccountPage;
