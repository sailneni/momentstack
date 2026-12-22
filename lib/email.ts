import { Resend } from "resend";

let _resend: Resend | null = null;
function getResend(): Resend {
  if (!_resend) _resend = new Resend(process.env.RESEND_API_KEY);
  return _resend;
}

const FROM        = process.env.EMAIL_FROM ?? "noreply@momentstack.ca";
const BIZ_NAME    = process.env.BUSINESS_NAME ?? "Moment Stack";
const BIZ_EMAIL   = process.env.BUSINESS_EMAIL ?? FROM;
const INTERAC_EMAIL = process.env.INTERAC_EMAIL ?? BIZ_EMAIL;

export type OrderEmailData = {
  orderId:    string;
  customerName: string;
  customerEmail: string;
  total:      number;
  items: Array<{ productName: string; quantity: number; total: number }>;
};

export async function sendOrderConfirmation(data: OrderEmailData): Promise<void> {
  const itemRows = data.items
    .map(
      (i) =>
        `<tr><td style="padding:4px 8px">${i.productName} × ${i.quantity}</td><td style="padding:4px 8px;text-align:right">CAD $${i.total.toFixed(2)}</td></tr>`
    )
    .join("");

  await getResend().emails.send({
    from:    `${BIZ_NAME} <${FROM}>`,
    to:      data.customerEmail,
    subject: `Order confirmed – ${data.orderId}`,
    html: `
<div style="font-family:Georgia,serif;max-width:560px;margin:0 auto;color:#292524">
  <h1 style="font-size:24px;margin-bottom:4px">Order received!</h1>
  <p style="color:#78716c;margin-top:0">Hi ${data.customerName}, we've got your order.</p>

  <table style="width:100%;border-collapse:collapse;margin:16px 0;font-size:14px">
    ${itemRows}
    <tr style="border-top:1px solid #e7e5e4;font-weight:600">
      <td style="padding:8px">Total</td>
      <td style="padding:8px;text-align:right">CAD $${data.total.toFixed(2)}</td>
    </tr>
  </table>

  <div style="background:#fffbeb;border:1px solid #fde68a;border-radius:8px;padding:16px;margin:16px 0;font-size:14px">
    <strong>Complete your Interac e-Transfer</strong>
    <ol style="margin:8px 0;padding-left:20px">
      <li>Open your banking app</li>
      <li>Send <strong>CAD $${data.total.toFixed(2)}</strong> to <strong>${INTERAC_EMAIL}</strong></li>
      <li>Include <strong>${data.orderId}</strong> in the message</li>
      <li>Return to our site and click <em>"I've sent the payment"</em></li>
    </ol>
    <p style="margin:0;color:#78716c">We will confirm your payment and begin printing within 1–2 business days.</p>
  </div>

  <p style="font-size:12px;color:#a8a29e">Order ID: <strong>${data.orderId}</strong></p>
  <p style="font-size:12px;color:#a8a29e">${BIZ_NAME} · ${BIZ_EMAIL}</p>
</div>`,
  });
}

export async function sendAdminOrderNotification(data: OrderEmailData): Promise<void> {
  await getResend().emails.send({
    from:    `${BIZ_NAME} <${FROM}>`,
    to:      BIZ_EMAIL,
    subject: `New order ${data.orderId} – CAD $${data.total.toFixed(2)}`,
    html: `
<div style="font-family:Arial,sans-serif;max-width:480px;color:#292524;font-size:14px">
  <h2>New order received</h2>
  <p><strong>Order ID:</strong> ${data.orderId}</p>
  <p><strong>Customer:</strong> ${data.customerName} (${data.customerEmail})</p>
  <p><strong>Total:</strong> CAD $${data.total.toFixed(2)}</p>
  <p><strong>Items:</strong></p>
  <ul>${data.items.map((i) => `<li>${i.productName} × ${i.quantity} — CAD $${i.total.toFixed(2)}</li>`).join("")}</ul>
  <p style="color:#78716c">Payment is pending Interac e-Transfer verification.</p>
</div>`,
  });
}

export async function sendPaymentConfirmed(data: { orderId: string; customerEmail: string; customerName: string }): Promise<void> {
  await getResend().emails.send({
    from:    `${BIZ_NAME} <${FROM}>`,
    to:      data.customerEmail,
    subject: `Payment confirmed – ${data.orderId}`,
    html: `
<div style="font-family:Georgia,serif;max-width:560px;margin:0 auto;color:#292524">
  <h1 style="font-size:22px">Payment confirmed!</h1>
  <p>Hi ${data.customerName},</p>
  <p>We've verified your Interac e-Transfer for order <strong>${data.orderId}</strong>. Your order is now confirmed and we'll begin printing shortly.</p>
  <p>We'll notify you with a tracking number once your order ships.</p>
  <p style="font-size:12px;color:#a8a29e">${BIZ_NAME} · ${BIZ_EMAIL}</p>
</div>`,
  });
}

export async function sendPaymentRejected(data: { orderId: string; customerEmail: string; customerName: string }): Promise<void> {
  await getResend().emails.send({
    from:    `${BIZ_NAME} <${FROM}>`,
    to:      data.customerEmail,
    subject: `Payment issue – ${data.orderId}`,
    html: `
<div style="font-family:Georgia,serif;max-width:560px;margin:0 auto;color:#292524">
  <h1 style="font-size:22px">Payment not verified</h1>
  <p>Hi ${data.customerName},</p>
  <p>We were unable to verify your Interac e-Transfer for order <strong>${data.orderId}</strong>.</p>
  <p>Please contact us at <a href="mailto:${BIZ_EMAIL}">${BIZ_EMAIL}</a> with your order number and payment confirmation screenshot.</p>
  <p style="font-size:12px;color:#a8a29e">${BIZ_NAME} · ${BIZ_EMAIL}</p>
</div>`,
  });
}
