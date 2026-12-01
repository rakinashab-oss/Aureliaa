// Vercel Serverless Function: Sends instant new-order notifications (Telegram / Email)
// Verifies the order against Firestore orderTracking before notifying to prevent spam.

const ORDER_ID_REGEX = /^AUR-\d{6}-\d{4}$/;

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

async function verifyOrderInFirestore(orderId) {
  const projectId =
    process.env.FIREBASE_PROJECT_ID ||
    process.env.VITE_FIREBASE_PROJECT_ID ||
    'aureliaa-8a590';

  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    projectId
  )}/databases/(default)/documents/orderTracking/${encodeURIComponent(orderId)}`;

  const res = await fetch(url);
  return res.ok;
}

async function sendTelegramNotification(order) {
  const botToken = process.env.TELEGRAM_BOT_TOKEN;
  const chatId = process.env.TELEGRAM_CHAT_ID;
  if (!botToken || !chatId) return { channel: 'telegram', sent: false, reason: 'not_configured' };

  const customer = order.customer || {};
  const pricing = order.pricing || {};
  const items = Array.isArray(order.items) ? order.items : [];
  const paymentMethod = String(order.payment?.method || 'cod').toUpperCase();

  const itemLines = items
    .map((it) => `• ${it.name} (${it.size || 'Std'}) × ${it.quantity || 1} — ৳${it.total || 0}`)
    .join('\n');

  const text = [
    `🛍️ <b>New Aureliaa Order!</b>`,
    `<b>Order ID:</b> <code>${escapeHtml(order.orderId)}</code>`,
    `<b>Customer:</b> ${escapeHtml(customer.fullName || 'Guest')}`,
    `<b>Phone:</b> ${escapeHtml(customer.phone || 'N/A')}`,
    `<b>Location:</b> ${escapeHtml(customer.address || '')}, ${escapeHtml(customer.district || '')}`,
    `<b>Payment:</b> ${escapeHtml(paymentMethod)}`,
    ``,
    `<b>Items:</b>`,
    escapeHtml(itemLines),
    ``,
    `<b>Total Payable:</b> ৳${Number(pricing.totalAmount || 0).toLocaleString('en-US')}`
  ].join('\n');

  const tgRes = await fetch(`https://api.telegram.org/bot${botToken}/sendMessage`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      chat_id: chatId,
      text,
      parse_mode: 'HTML'
    })
  });

  if (!tgRes.ok) {
    const errText = await tgRes.text();
    throw new Error(`Telegram API error: ${errText}`);
  }

  return { channel: 'telegram', sent: true };
}

async function sendEmailNotification(order) {
  const apiKey = process.env.RESEND_API_KEY;
  const toEmail = process.env.ADMIN_NOTIFY_EMAIL;
  const fromEmail = process.env.RESEND_FROM_EMAIL || 'Aureliaa Orders <onboarding@resend.dev>';
  if (!apiKey || !toEmail) return { channel: 'email', sent: false, reason: 'not_configured' };

  const customer = order.customer || {};
  const pricing = order.pricing || {};
  const items = Array.isArray(order.items) ? order.items : [];
  const paymentMethod = String(order.payment?.method || 'cod').toUpperCase();

  const itemsHtml = items
    .map(
      (it) =>
        `<li>${escapeHtml(it.name)} (${escapeHtml(it.size || 'Std')}) &times; ${
          Number(it.quantity || 1)
        } &mdash; &#2547;${Number(it.total || 0).toLocaleString('en-US')}</li>`
    )
    .join('');

  const html = `
    <div style="font-family: Georgia, serif; max-width: 600px; margin: 0 auto; padding: 24px; background: #FAF8F5; color: #1E1D1B; border: 1px solid #EAE3D9;">
      <p style="font-family: sans-serif; font-size: 11px; letter-spacing: 0.15em; text-transform: uppercase; color: #9E6D65; margin: 0 0 8px;">New Order Alert</p>
      <h2 style="margin: 0 0 16px; font-weight: normal;">Order ${escapeHtml(order.orderId)}</h2>
      <p style="font-family: sans-serif; font-size: 13px; line-height: 1.6;">
        <strong>Customer:</strong> ${escapeHtml(customer.fullName)}<br/>
        <strong>Phone:</strong> ${escapeHtml(customer.phone)}<br/>
        <strong>Address:</strong> ${escapeHtml(customer.address)}, ${escapeHtml(customer.district)}<br/>
        <strong>Payment:</strong> ${escapeHtml(paymentMethod)}
      </p>
      <ul style="font-family: sans-serif; font-size: 13px; line-height: 1.7; padding-left: 18px;">
        ${itemsHtml}
      </ul>
      <p style="font-family: sans-serif; font-size: 15px; font-weight: bold; border-top: 1px solid #EAE3D9; padding-top: 12px;">
        Total Payable: &#2547;${Number(pricing.totalAmount || 0).toLocaleString('en-US')}
      </p>
    </div>
  `;

  const emailRes = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [toEmail],
      subject: `New Aureliaa Order ${order.orderId} (BDT ${pricing.totalAmount || 0})`,
      html
    })
  });

  if (!emailRes.ok) {
    const errText = await emailRes.text();
    throw new Error(`Resend API error: ${errText}`);
  }

  return { channel: 'email', sent: true };
}

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  try {
    const order = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
    if (!order || !ORDER_ID_REGEX.test(String(order.orderId || ''))) {
      return res.status(400).json({ error: 'Invalid order reference.' });
    }

    const exists = await verifyOrderInFirestore(order.orderId);
    if (!exists) {
      return res.status(404).json({ error: 'Order record not found.' });
    }

    const results = await Promise.allSettled([
      sendTelegramNotification(order),
      sendEmailNotification(order)
    ]);

    return res.status(200).json({
      ok: true,
      channels: results.map((r) => (r.status === 'fulfilled' ? r.value : { error: r.reason?.message }))
    });
  } catch (err) {
    console.error('Order notification handler error:', err);
    return res.status(500).json({ error: 'Notification dispatch failed' });
  }
}
