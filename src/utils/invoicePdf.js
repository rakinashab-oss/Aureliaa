/**
 * Generates and downloads an editorial PDF invoice for an Aureliaa order.
 * Uses dynamic imports so PDF dependencies only load when requested.
 */
export async function downloadOrderInvoicePdf(order) {
  if (!order) {
    throw new Error('Order details are not available for invoice generation.');
  }

  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import('jspdf'),
    import('jspdf-autotable')
  ]);

  const doc = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  const orderId = order.orderId || order.id || 'AUR-INVOICE';
  const createdDate = order.createdAt
    ? new Date(order.createdAt).toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      })
    : new Date().toLocaleDateString('en-GB', {
        day: '2-digit',
        month: 'short',
        year: 'numeric'
      });

  const customer = order.customer || {
    fullName: order.customerName || `${order.firstName || ''} ${order.lastName || ''}`.trim() || 'Valued Customer',
    phone: order.phone || 'N/A',
    email: order.email || '',
    address: order.address || 'N/A',
    district: order.district || 'Bangladesh',
    notes: order.notes || ''
  };

  const items = Array.isArray(order.items) ? order.items : [];
  const computedSubtotal = items.reduce(
    (sum, item) => sum + Number(item.total ?? (item.unitPrice || item.price || 0) * (item.quantity || 1)),
    0
  );

  const subtotal = Number(order.pricing?.subtotal ?? computedSubtotal);
  const shippingFee = Number(order.pricing?.shippingFee ?? 0);
  const totalAmount = Number(order.pricing?.totalAmount ?? order.totalAmount ?? order.total ?? (subtotal + shippingFee));

  const rawPaymentMethod = order.payment?.method || order.paymentMethod || 'cod';
  const paymentMethodLabel =
    rawPaymentMethod === 'cod'
      ? 'Cash on Delivery (COD)'
      : rawPaymentMethod === 'bkash'
      ? 'bKash Mobile Payment'
      : rawPaymentMethod === 'nagad'
      ? 'Nagad Mobile Payment'
      : String(rawPaymentMethod);

  const paymentStatus = order.payment?.status || (rawPaymentMethod === 'cod' ? 'Pending upon Delivery' : 'To be confirmed');
  const orderStatus = order.status || 'Confirmed';
  const deliveryEstimate =
    order.deliveryEstimate ||
    (customer.district?.toLowerCase().includes('dhaka')
      ? '2 - 3 business days'
      : '3 - 5 business days across Bangladesh');

  const formatBdt = (amount) => `BDT ${Number(amount || 0).toLocaleString('en-US')}`;

  // Colors
  const warmBg = [250, 248, 245];
  const cardBg = [244, 239, 234];
  const charcoal = [30, 29, 27];
  const mutedText = [92, 85, 78];
  const roseAccent = [158, 109, 101];
  const borderLine = [226, 218, 208];

  // Top Editorial Header Band
  doc.setFillColor(...warmBg);
  doc.rect(0, 0, 210, 44, 'F');

  doc.setFont('times', 'normal');
  doc.setFontSize(24);
  doc.setTextColor(...charcoal);
  doc.text('Aureliaa', 14, 20);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...roseAccent);
  doc.text('AUTHENTIC IMPORTED SKINCARE & BEAUTY', 14, 26);

  doc.setFontSize(8);
  doc.setTextColor(...mutedText);
  doc.text('Road 11, Banani, Dhaka-1213, Bangladesh', 14, 32);
  doc.text('Concierge: +880 1711-002233  |  concierge@aureliaa.com', 14, 37);

  // Invoice Title & Reference (Right)
  doc.setFont('times', 'normal');
  doc.setFontSize(20);
  doc.setTextColor(...charcoal);
  doc.text('INVOICE', 196, 19, { align: 'right' });

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(9);
  doc.setTextColor(...roseAccent);
  doc.text(orderId, 196, 26, { align: 'right' });

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...mutedText);
  doc.text(`Date: ${createdDate}`, 196, 32, { align: 'right' });
  doc.text(`Order Status: ${orderStatus}`, 196, 37, { align: 'right' });

  // Divider below header
  doc.setDrawColor(...borderLine);
  doc.setLineWidth(0.4);
  doc.line(14, 44, 196, 44);

  // Customer & Logistics Box
  doc.setFillColor(...cardBg);
  doc.roundedRect(14, 51, 182, 36, 1, 1, 'F');

  // Left Column: Billed & Shipped To
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...roseAccent);
  doc.text('BILLED & SHIPPED TO', 19, 58);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(10);
  doc.setTextColor(...charcoal);
  doc.text(String(customer.fullName || 'Valued Customer'), 19, 64);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...mutedText);
  doc.text(`Phone: ${customer.phone || 'N/A'}`, 19, 70);

  const addressLine = `${customer.address || ''}${customer.district ? `, ${customer.district}` : ''}`;
  const wrappedAddress = doc.splitTextToSize(addressLine, 84);
  doc.text(wrappedAddress, 19, 75.5);

  // Right Column: Payment & Delivery Info
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(7.5);
  doc.setTextColor(...roseAccent);
  doc.text('PAYMENT & LOGISTICS', 112, 58);

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(8.5);
  doc.setTextColor(...charcoal);
  doc.text(`Method: ${paymentMethodLabel}`, 112, 64);
  doc.setTextColor(...mutedText);
  doc.text(`Payment Status: ${paymentStatus}`, 112, 70);
  doc.text(`Est. Delivery: ${deliveryEstimate}`, 112, 75.5);
  if (customer.email) {
    doc.text(`Email: ${customer.email}`, 112, 81);
  }

  // Items Table
  const tableRows = items.map((item, idx) => {
    const qty = Number(item.quantity || 1);
    const unit = Number(item.unitPrice ?? item.price ?? 0);
    const lineTotal = Number(item.total ?? unit * qty);
    const brandPrefix = item.brand ? `${item.brand} - ` : '';
    const sizeSuffix = item.size ? `\nSize: ${item.size}` : '';
    return [
      String(idx + 1),
      `${brandPrefix}${item.name || 'Skincare Item'}${sizeSuffix}`,
      String(qty),
      formatBdt(unit),
      formatBdt(lineTotal)
    ];
  });

  autoTable(doc, {
    startY: 94,
    margin: { left: 14, right: 14 },
    head: [['#', 'Item Description', 'Qty', 'Unit Price', 'Amount']],
    body: tableRows.length > 0 ? tableRows : [['1', 'Aureliaa Order Summary', '1', formatBdt(totalAmount), formatBdt(totalAmount)]],
    theme: 'plain',
    headStyles: {
      fillColor: charcoal,
      textColor: [250, 248, 245],
      fontStyle: 'bold',
      fontSize: 8.5,
      cellPadding: 3.5
    },
    bodyStyles: {
      textColor: charcoal,
      fontSize: 8.5,
      cellPadding: 3.5,
      lineColor: borderLine,
      lineWidth: 0.2
    },
    alternateRowStyles: {
      fillColor: [252, 250, 248]
    },
    columnStyles: {
      0: { cellWidth: 10, halign: 'center' },
      1: { cellWidth: 'auto' },
      2: { cellWidth: 16, halign: 'center' },
      3: { cellWidth: 32, halign: 'right' },
      4: { cellWidth: 34, halign: 'right' }
    }
  });

  const finalY = doc.lastAutoTable ? doc.lastAutoTable.finalY + 8 : 140;
  let summaryY = finalY;

  // Ensure summary fits on page
  if (summaryY > 235) {
    doc.addPage();
    summaryY = 20;
  }

  // Delivery Notes (Left of Summary)
  if (customer.notes) {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...roseAccent);
    doc.text('DELIVERY NOTES', 14, summaryY + 4);
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(8.5);
    doc.setTextColor(...mutedText);
    const noteLines = doc.splitTextToSize(String(customer.notes), 95);
    doc.text(noteLines, 14, summaryY + 9.5);
  }

  // Totals Block (Right)
  const labelX = 132;
  const valueX = 196;

  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...mutedText);
  doc.text('Subtotal', labelX, summaryY + 4);
  doc.setTextColor(...charcoal);
  doc.text(formatBdt(subtotal), valueX, summaryY + 4, { align: 'right' });

  doc.setTextColor(...mutedText);
  doc.text('Shipping Fee', labelX, summaryY + 10.5);
  doc.setTextColor(...charcoal);
  doc.text(shippingFee === 0 ? 'Free' : formatBdt(shippingFee), valueX, summaryY + 10.5, { align: 'right' });

  doc.setDrawColor(...borderLine);
  doc.line(labelX, summaryY + 14.5, valueX, summaryY + 14.5);

  doc.setFont('helvetica', 'bold');
  doc.setFontSize(11);
  doc.setTextColor(...charcoal);
  doc.text('Total Payable', labelX, summaryY + 21);
  doc.setTextColor(...roseAccent);
  doc.text(formatBdt(totalAmount), valueX, summaryY + 21, { align: 'right' });

  // Authenticity Pledge Footer Box
  const footerBoxY = Math.max(summaryY + 34, 248);
  if (footerBoxY <= 275) {
    doc.setFillColor(...warmBg);
    doc.setDrawColor(...borderLine);
    doc.roundedRect(14, footerBoxY, 182, 22, 1, 1, 'FD');

    doc.setFont('helvetica', 'bold');
    doc.setFontSize(8);
    doc.setTextColor(...charcoal);
    doc.text('100% AUTHENTICITY & BATCH VERIFICATION GUARANTEE', 19, footerBoxY + 7);

    doc.setFont('helvetica', 'normal');
    doc.setFontSize(7.8);
    doc.setTextColor(...mutedText);
    doc.text(
      'Every Aureliaa product is sourced directly from authorized distributors in the UK, US, and Korea.',
      19,
      footerBoxY + 12.5
    );
    doc.text(
      'Inspect original manufacturer seals and batch codes on delivery. Need help? Call +880 1711-002233.',
      19,
      footerBoxY + 17.5
    );
  }

  doc.save(`Aureliaa-Invoice-${orderId}.pdf`);
}
