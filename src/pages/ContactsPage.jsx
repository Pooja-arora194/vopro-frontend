import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';
import {
  Users,
  UserPlus,
  Mail,
  Phone,
  Briefcase,
  Edit2,
  ShieldCheck,
  CheckCircle2,
  Star
} from 'lucide-react';
import StatusBadge from '../components/StatusBadge';
import ContactModal from '../components/ContactModal';
import '../styles/ContactsPage.css';

const ContactsPage = ({ companyIdOverride = null }) => {
  const { user, isAdmin } = useAuth();
  const companyId = companyIdOverride || user?.company?._id || user?.company;

  const [contacts, setContacts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedContact, setSelectedContact] = useState(null);
  const [showContactModal, setShowContactModal] = useState(false);

  const fetchContacts = async () => {
    if (!companyId) return;
    try {
      setLoading(true);
      const res = await api.get(`/companies/${companyId}`);
      if (res.data.success) {
        const allContacts = res.data.contacts || [];
        if (!isAdmin && !companyIdOverride) {
          const currentUserId = user?._id || user?.id;
          const currentUserEmail = user?.email?.toLowerCase();
          setContacts(
            allContacts.filter(
              (c) =>
                (currentUserId && String(c._id) === String(currentUserId)) ||
                (currentUserEmail && c.email?.toLowerCase() === currentUserEmail)
            )
          );
        } else {
          setContacts(allContacts);
        }
      }
    } catch (err) {
      console.error('Failed to fetch contacts:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchContacts();
  }, [companyId]);

  const handleEdit = (contact) => {
    setSelectedContact(contact);
    setShowContactModal(true);
  };

  const handleCreate = () => {
    setSelectedContact(null);
    setShowContactModal(true);
  };

  return (
    <div className="page-container">
      {/* Header Row */}
      <div className="page-header-row">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <h1 style={{ fontSize: '1.625rem', fontWeight: '800', color: 'var(--text-main)', letterSpacing: '-0.02em', margin: 0 }}>
              Authorised Contacts Directory
            </h1>
            <span className="badge badge-paid">
              {contacts.length} Registered Contact{contacts.length !== 1 ? 's' : ''}
            </span>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginTop: '4px' }}>
            Manage authorized company representatives, billing contacts and signatories.
          </p>
        </div>

        <button className="btn btn-primary" onClick={handleCreate}>
          <UserPlus size={16} />
          <span>Add Authorised Contact</span>
        </button>
      </div>

      {/* Contacts Card Grid */}
      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: 'var(--text-muted)' }}>
          Loading authorized contacts...
        </div>
      ) : contacts.length === 0 ? (
        <div className="vopro-card" style={{ textAlign: 'center', padding: '48px 20px' }}>
          <Users size={48} color="var(--text-muted)" style={{ margin: '0 auto 12px' }} />
          <h3 style={{ fontSize: '1.125rem', fontWeight: '700', color: 'var(--text-main)' }}>
            No Authorised Contacts Found
          </h3>
          <p style={{ fontSize: '0.875rem', color: 'var(--text-secondary)', maxWidth: '400px', margin: '4px auto 18px' }}>
            Get started by adding company personnel authorized to interact with VoPro support.
          </p>
          <button className="btn btn-primary" onClick={handleCreate}>
            <UserPlus size={16} />
            <span>Add First Contact</span>
          </button>
        </div>
      ) : (
        <div className="contacts-grid">
          {contacts.map((contact) => (
            <div key={contact._id} className="contact-card">
              <div>
                <div className="contact-card-top">
                  <div className="contact-avatar">
                    {contact.name.split(' ').map(n => n[0]).join('').substring(0, 2)}
                  </div>
                  <div className="contact-main-info">
                    <div className="contact-name-title">{contact.name}</div>
                    <div className="contact-role-subtitle">
                      {contact.jobTitle || 'Account Representative'}
                      {contact.department ? ` • ${contact.department}` : ''}
                    </div>
                  </div>
                </div>

                {/* Role Badges */}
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
                  <StatusBadge status={contact.status || 'Active'} />
                </div>

                {/* Contact Coordinates */}
                <div className="contact-details-list">
                  <div className="contact-detail-item">
                    <Mail size={15} color="var(--primary)" />
                    <span>{contact.email}</span>
                  </div>
                  {contact.phone && (
                    <div className="contact-detail-item">
                      <Phone size={15} color="var(--primary)" />
                      <span>Tel: {contact.phone}</span>
                    </div>
                  )}
                  {contact.mobile && (
                    <div className="contact-detail-item">
                      <Phone size={15} color="var(--primary)" />
                      <span>Mob: {contact.mobile}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions Footer */}
              <div className="contact-card-actions">
                <button
                  className="btn btn-secondary btn-sm"
                  onClick={() => handleEdit(contact)}
                >
                  <Edit2 size={14} />
                  <span>Edit Contact</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Contact Modal */}
      {showContactModal && (
        <ContactModal
          companyId={companyId}
          contact={selectedContact}
          onClose={() => setShowContactModal(false)}
          onSuccess={() => {
            fetchContacts();
          }}
        />
      )}
    </div>
  );
};

export default ContactsPage;
