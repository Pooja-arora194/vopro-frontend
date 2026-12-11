import React from 'react';
import { X, Printer, Download } from 'lucide-react';
import StatusBadge from './StatusBadge';
import { downloadInvoiceFile, getNormalizedInvoiceItems } from '../utils/invoiceDownload';
import '../styles/Modals.css';

const InvoiceModal = ({ invoice, onClose }) => {
  if (!invoice) return null;

  const handlePrint = () => {
    window.print();
  };

  const addr = invoice.company?.address;
  const companyAddress = addr
    ? [addr.street, addr.city, addr.state, addr.postalCode, addr.country].filter(Boolean).join(', ')
    : (invoice.company?.billingContact?.address || '');

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" style={{ maxWidth: '680px' }} onClick={(e) => e.stopPropagation()}>
        {/* Modal Header */}
        <div className="modal-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <h3 style={{ fontSize: '0.95rem', fontWeight: '800', color: 'var(--text-main)', margin: 0 }}>
              Tax Invoice {invoice.invoiceNumber}
            </h3>
            <StatusBadge status={invoice.status} />
          </div>
          <button onClick={onClose} className="modal-close-btn">
            <X size={18} />
          </button>
        </div>

        {/* Modal Body: Printable Invoice View */}
        <div className="modal-body" id="printable-invoice" style={{ fontSize: '0.75rem' }}>
          {/* Header Banner */}
          <div className="invoice-brand-row" style={{ marginBottom: '14px', paddingBottom: '12px' }}>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span style={{ fontSize: '1.15rem', fontWeight: '900', color: 'var(--primary)', letterSpacing: '-0.02em' }}>
                  VoPro
                </span>
                <span style={{ fontSize: '0.78rem', fontWeight: '700', color: 'var(--text-secondary)' }}>
                  Solutions Private Limited
                </span>
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '4px', lineHeight: '1.4' }}>
                <strong style={{ color: 'var(--text-main)', textTransform: 'capitalize' }}>
                  {invoice.company?.companyName || 'Customer Account'}
                </strong>
                {companyAddress && (
                  <div>{companyAddress}</div>
                )}
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '0.95rem', fontWeight: '800', color: 'var(--text-main)' }}>
                INVOICE
              </div>
              <div style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--primary)' }}>
                {invoice.invoiceNumber}
              </div>
              <div style={{ fontSize: '0.72rem', color: 'var(--text-muted)', marginTop: '3px' }}>
                Issued: {new Date(invoice.invoiceDate).toLocaleDateString()}<br />
                Due: <strong style={{ color: invoice.status === 'Overdue' ? 'var(--danger)' : 'var(--text-main)' }}>
                  {new Date(invoice.dueDate).toLocaleDateString()}
                </strong>
              </div>
            </div>
          </div>

          {/* Itemized Breakdown Table */}
          <table className="vopro-table" style={{ marginBottom: '14px', fontSize: '0.74rem' }}>
            <thead>
              <tr>
                <th style={{ width: '55%' }}>Description / Service Provision</th>
                <th style={{ textAlign: 'center' }}>Qty</th>
                <th style={{ textAlign: 'right' }}>Unit Price</th>
                <th style={{ textAlign: 'right' }}>Amount</th>
              </tr>
            </thead>
            <tbody>
              {getNormalizedInvoiceItems(invoice).map((item, idx) => (
                <tr key={idx}>
                  <td>
                    <div style={{ fontWeight: '600', color: 'var(--text-main)' }}>
                      {item.description}
                    </div>
                  </td>
                  <td style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>
                    {item.quantity}
                  </td>
                  <td style={{ textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>
                    ₹{item.unitPrice.toFixed(2)}
                  </td>
                  <td style={{ textAlign: 'right', fontWeight: '700', fontVariantNumeric: 'tabular-nums' }}>
                    ₹{item.total.toFixed(2)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {/* Financial Totals */}
          <div className="invoice-totals-wrapper">
            <div className="invoice-totals-box">
              <div className="invoice-total-line">
                <span>Subtotal:</span>
                <span style={{ fontVariantNumeric: 'tabular-nums' }}>
                  ₹{Number(invoice.amount || 0).toFixed(2)}
                </span>
              </div>
              <div className="invoice-grand-total">
                <span>Total Amount:</span>
                <span style={{ color: 'var(--primary)', fontVariantNumeric: 'tabular-nums' }}>
                  ₹{Number(invoice.amount || 0).toFixed(2)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="modal-footer">
          <button className="btn btn-secondary" onClick={() => downloadInvoiceFile(invoice)}>
            <Download size={16} />
            <span>Download</span>
          </button>
          <button className="btn btn-secondary" onClick={handlePrint}>
            <Printer size={16} />
            <span>Print Invoice</span>
          </button>
          <button className="btn btn-primary" onClick={onClose}>
            <span>Done</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default InvoiceModal;
