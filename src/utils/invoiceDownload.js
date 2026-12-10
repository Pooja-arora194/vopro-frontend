export const getNormalizedInvoiceItems = (invoice) => {
  const totalAmount = Number(invoice?.amount || 0);
  const rawItems = invoice?.items && invoice.items.length > 0
    ? invoice.items
    : [{ description: 'VoPro Managed Services', quantity: 1, unitPrice: totalAmount, total: totalAmount }];

  const itemsSum = rawItems.reduce(
    (sum, item) => sum + Number(item.total ?? Number(item.unitPrice || 0) * Number(item.quantity || 1)),
    0
  );

  const ratio = itemsSum > 0 && totalAmount > 0 && Math.abs(itemsSum - totalAmount) > 0.01
    ? totalAmount / itemsSum
    : 1;

  return rawItems.map((item) => {
    const qty = Number(item.quantity || 1);
    const rawTotal = Number(item.total ?? Number(item.unitPrice || 0) * qty);
    const displayTotal = rawTotal * ratio;
    const displayUnitPrice = qty > 0 ? displayTotal / qty : displayTotal;
    return {
      description: item.description || 'Service Charge',
      quantity: qty,
      unitPrice: displayUnitPrice,
      total: displayTotal,
    };
  });
};

export const downloadInvoiceFile = (invoice) => {
  if (!invoice) return;

  if (invoice.pdfUrl) {
    const link = document.createElement('a');
    link.href = invoice.pdfUrl;
    link.download = `${invoice.invoiceNumber || 'invoice'}.pdf`;
    link.target = '_blank';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    return;
  }

  const itemsRows = getNormalizedInvoiceItems(invoice)
    .map(
      (item) => `
        <tr>
          <td>${item.description}</td>
          <td style="text-align:center;">${item.quantity}</td>
          <td style="text-align:right;">£${item.unitPrice.toFixed(2)}</td>
          <td style="text-align:right;">£${item.total.toFixed(2)}</td>
        </tr>`
    )
    .join('');

  const addr = invoice.company?.address;
  const companyAddress = addr
    ? [addr.street, addr.city, addr.state, addr.postalCode, addr.country].filter(Boolean).join(', ')
    : (invoice.company?.billingContact?.address || '');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Invoice ${invoice.invoiceNumber}</title>
  <style>
    body { font-family: Arial, sans-serif; color: #0f172a; margin: 32px; font-size: 12px; }
    .header { display: flex; justify-content: space-between; border-bottom: 2px solid #6d2cf9; padding-bottom: 12px; margin-bottom: 18px; }
    .brand { font-size: 18px; font-weight: 800; color: #6d2cf9; }
    .meta { text-align: right; font-size: 12px; line-height: 1.5; }
    table { width: 100%; border-collapse: collapse; margin-bottom: 16px; font-size: 12px; }
    th, td { border-bottom: 1px solid #e2e8f0; padding: 8px 6px; text-align: left; }
    th { background: #f1f5f9; font-size: 10px; text-transform: uppercase; color: #475569; }
    .total { text-align: right; font-size: 15px; font-weight: 800; color: #0f172a; margin-top: 8px; }
  </style>
</head>
<body>
  <div class="header">
    <div>
      <div class="brand">VoPro Solutions Private Limited</div>
      <div style="font-size:12px;color:#0f172a;font-weight:700;margin-top:6px;">${invoice.company?.companyName || 'Customer Account'}</div>
      ${companyAddress ? `<div style="font-size:11px;color:#64748b;margin-top:2px;">${companyAddress}</div>` : ''}
    </div>
    <div class="meta">
      <div><strong>INVOICE:</strong> ${invoice.invoiceNumber}</div>
      <div><strong>Invoice Date:</strong> ${new Date(invoice.invoiceDate).toLocaleDateString()}</div>
      <div><strong>Due Date:</strong> ${new Date(invoice.dueDate).toLocaleDateString()}</div>
      <div><strong>Status:</strong> ${invoice.status}</div>
    </div>
  </div>
  <table>
    <thead>
      <tr>
        <th>Description</th>
        <th style="text-align:center;">Qty</th>
        <th style="text-align:right;">Unit Price</th>
        <th style="text-align:right;">Amount</th>
      </tr>
    </thead>
    <tbody>${itemsRows}</tbody>
  </table>
  <div class="total">Total Amount: £${Number(invoice.amount || 0).toFixed(2)}</div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${invoice.invoiceNumber || 'invoice'}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
