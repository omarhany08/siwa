import { Alert, Platform } from 'react-native';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';

function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function formatDate(value) {
  return new Date(value || Date.now()).toLocaleString();
}

function buildInvoiceHtml({ order, customer, items, subtotal, deliveryFee, total }) {
  const rows = items
    .map(
      (item) => `
        <tr>
          <td>
            <strong>${escapeHtml(item.name)}</strong>
            ${item.optionSummary ? `<div class="muted">${escapeHtml(item.optionSummary)}</div>` : ''}
          </td>
          <td>${item.qty}</td>
          <td>${item.price} EGP</td>
          <td>${item.price * item.qty} EGP</td>
        </tr>
      `
    )
    .join('');

  return `
    <!doctype html>
    <html>
      <head>
        <meta charset="utf-8" />
        <style>
          body { font-family: Arial, sans-serif; color: #111; padding: 28px; }
          .header { display: flex; justify-content: space-between; align-items: flex-start; border-bottom: 3px solid #fcd34d; padding-bottom: 16px; }
          .brand { font-size: 28px; font-weight: 800; }
          .muted { color: #666; font-size: 12px; margin-top: 4px; }
          .invoice-title { font-size: 20px; font-weight: 800; text-align: right; }
          .section { margin-top: 22px; }
          .section-title { font-size: 14px; font-weight: 800; text-transform: uppercase; margin-bottom: 8px; }
          .box { background: #f8f8f8; border-radius: 12px; padding: 14px; line-height: 1.5; }
          table { width: 100%; border-collapse: collapse; margin-top: 10px; }
          th { background: #111; color: #fff; text-align: left; padding: 10px; font-size: 12px; }
          td { border-bottom: 1px solid #eee; padding: 10px; vertical-align: top; }
          .totals { width: 280px; margin-left: auto; margin-top: 18px; }
          .total-row { display: flex; justify-content: space-between; padding: 8px 0; }
          .grand { font-size: 18px; font-weight: 800; border-top: 2px solid #111; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="brand">Siwa Valley</div>
            <div class="muted">Natural dates, olive oil, karkadeh, and handmade jams.</div>
          </div>
          <div>
            <div class="invoice-title">Invoice</div>
            <div class="muted">Order #${escapeHtml(String(order?.id || '').slice(0, 8))}</div>
            <div class="muted">${escapeHtml(formatDate(order?.created_at))}</div>
          </div>
        </div>

        <div class="section">
          <div class="section-title">Customer</div>
          <div class="box">
            <strong>${escapeHtml(customer.name)}</strong><br />
            ${escapeHtml(customer.email)}<br />
            ${escapeHtml(customer.phone)}<br />
            ${escapeHtml(customer.address)}, ${escapeHtml(customer.city)}<br />
            Payment: ${escapeHtml(customer.paymentMethod)}
          </div>
        </div>

        <div class="section">
          <div class="section-title">Items</div>
          <table>
            <thead>
              <tr>
                <th>Product</th>
                <th>Qty</th>
                <th>Price</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>

        <div class="totals">
          <div class="total-row"><span>Subtotal</span><strong>${subtotal} EGP</strong></div>
          <div class="total-row"><span>Delivery</span><strong>${deliveryFee} EGP</strong></div>
          <div class="total-row grand"><span>Total</span><span>${total} EGP</span></div>
        </div>
      </body>
    </html>
  `;
}

export async function createAndShareInvoicePDF(invoice) {
  const html = buildInvoiceHtml(invoice);
  const result = await Print.printToFileAsync({
    html,
    base64: false,
  });

  if (Platform.OS === 'web') {
    Alert.alert('Invoice Created', result.uri);
    return result;
  }

  const canShare = await Sharing.isAvailableAsync();

  if (canShare) {
    await Sharing.shareAsync(result.uri, {
      mimeType: 'application/pdf',
      dialogTitle: 'Save or share invoice',
      UTI: 'com.adobe.pdf',
    });
  } else {
    Alert.alert('Invoice Created', result.uri);
  }

  return result;
}
