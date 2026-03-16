import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs/operators';
import { ICollectionData } from '../models/ICollection';
import { OrderPayload, OrderStatus } from '../models/order.model';
import { CompanySettingsService } from '../app/services/company-settings.service';

export interface EmailRequest {
  sender_name: string;
  sender_email: string;
  recipient_name: string;
  recipient_email: string;
  subject: string;
  message: string;
  reply_to?: string;
  reply_to_name?: string;
}

export interface EmailResponse {
  message: string;
  success?: boolean;
}

@Injectable({
  providedIn: 'root'
})
export class EmailService {
  private readonly EMAIL_API_URL = 'https://waasha.tybo.co.za/api/mail/send.php';
  private readonly COMPANY_NAME  = 'HotGas';
  private readonly COMPANY_EMAIL = 'hello@hotgas.co.za';

  private settingsService = inject(CompanySettingsService);
  private get adminEmail(): string {
    return this.settingsService.settings().adminEmail || 'admin@hotgas.co.za';
  }

  constructor(private http: HttpClient) { }

  // ─────────────────────── CONTACT ───────────────────────────

  /**
   * Contact-us form enquiry — sends a plain message to the company inbox.
   */
  sendContactEnquiry(name: string, email: string, phone: string, message: string): Observable<EmailResponse> {
    const settings = this.settingsService.settings();
    const companyName = settings.companyName || this.COMPANY_NAME;
    const recipientEmail = settings.adminEmail || settings.email || this.COMPANY_EMAIL;

    return this.sendEmail({
      sender_name:     name,
      sender_email:    email,
      recipient_name:  companyName,
      recipient_email: recipientEmail,
      subject:         `Contact Us Enquiry from ${name}`,
      message:         this.buildContactEnquiryEmail(name, email, phone, message),
      reply_to:        email,
      reply_to_name:   name,
    });
  }

  // ─────────────────────── ORDER EMAILS ──────────────────────

  /**
   * Sent to the customer immediately after an order is placed.
   */
  sendOrderConfirmationToCustomer(order: ICollectionData<OrderPayload>): Observable<EmailResponse> {
    return this.sendEmail({
      sender_name:     this.COMPANY_NAME,
      sender_email:    this.COMPANY_EMAIL,
      recipient_name:  order.data.delivery.name,
      recipient_email: order.data.delivery.email,
      subject:         `Order Confirmed - #${order.id} | HotGas`,
      message:         this.buildCustomerOrderEmail(order),
      reply_to:        this.COMPANY_EMAIL,
      reply_to_name:   this.COMPANY_NAME,
    });
  }

  /**
   * Sent to the admin inbox immediately after an order is placed.
   */
  sendNewOrderNotificationToAdmin(order: ICollectionData<OrderPayload>): Observable<EmailResponse> {
    return this.sendEmail({
      sender_name:     'HotGas System',
      sender_email:    this.COMPANY_EMAIL,
      recipient_name:  'HotGas Admin',
      recipient_email: this.adminEmail,
      subject:         `New Order #${order.id} - ${order.data.delivery.name} (R${order.data.total.toFixed(2)})`,
      message:         this.buildAdminOrderEmail(order),
      reply_to:        this.COMPANY_EMAIL,
      reply_to_name:   this.COMPANY_NAME,
    });
  }

  /**
   * Sent to the customer when an admin changes the order status.
   */
  sendOrderStatusUpdateToCustomer(order: ICollectionData<OrderPayload>, newStatus: OrderStatus): Observable<EmailResponse> {
    return this.sendEmail({
      sender_name:     this.COMPANY_NAME,
      sender_email:    this.COMPANY_EMAIL,
      recipient_name:  order.data.delivery.name,
      recipient_email: order.data.delivery.email,
      subject:         `Your Order #${order.id} is now ${this.statusLabel(newStatus)} | HotGas`,
      message:         this.buildStatusUpdateEmail(order, newStatus),
      reply_to:        this.COMPANY_EMAIL,
      reply_to_name:   this.COMPANY_NAME,
    });
  }

  // ─────────────────────── PRIVATE HELPERS ───────────────────

  private statusLabel(s: OrderStatus): string {
    const map: Record<OrderStatus, string> = {
      pending: 'Pending', confirmed: 'Confirmed', in_transit: 'In Transit',
      delivered: 'Delivered', cancelled: 'Cancelled',
    };
    return map[s] ?? s;
  }

  private statusMessage(s: OrderStatus): string {
    const map: Record<OrderStatus, string> = {
      pending:    'Your order has been received and is awaiting confirmation.',
      confirmed:  'Great news - your order has been confirmed and is being prepared.',
      in_transit: 'Your order is on its way! Our driver is heading to your address.',
      delivered:  'Your order has been delivered. We hope you enjoy your gas!',
      cancelled:  'Unfortunately your order has been cancelled. Please contact us if you have any questions.',
    };
    return map[s] ?? 'Your order status has been updated.';
  }

  private statusColor(s: OrderStatus): string {
    const map: Record<OrderStatus, string> = {
      pending: '#d97706', confirmed: '#2563eb', in_transit: '#4f46e5',
      delivered: '#16a34a', cancelled: '#dc2626',
    };
    return map[s] ?? '#6b7280';
  }

  // ── HTML shell ──

  private emailShell(body: string): string {
    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
</head>
<body style="margin:0;padding:0;background:#f1f5f9;font-family:'Segoe UI',Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#f1f5f9;padding:32px 0;">
    <tr><td align="center">
      <table width="600" cellpadding="0" cellspacing="0"
             style="background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,.08);max-width:600px;">

        <!-- Header -->
        <tr>
          <td style="background:#0f2744;padding:28px 36px;text-align:center;">
            <p style="color:#f5a623;margin:0;font-size:26px;font-weight:800;letter-spacing:3px;text-transform:uppercase;">HOTGAS</p>
            <p style="color:rgba(255,255,255,.6);margin:6px 0 0;font-size:11px;letter-spacing:2px;text-transform:uppercase;">Gas Delivery &amp; Exchange</p>
          </td>
        </tr>

        <!-- Body -->
        <tr><td style="padding:36px 36px 28px;">${body}</td></tr>

        <!-- Footer -->
        <tr>
          <td style="background:#f8fafc;border-top:1px solid #e2e8f0;padding:18px 36px;text-align:center;">
            <p style="color:#94a3b8;font-size:12px;margin:0 0 3px;font-weight:600;">HotGas &mdash; HotGas.co.za</p>
            <p style="color:#cbd5e1;font-size:11px;margin:0;">This is an automated message. Please do not reply to this email.</p>
          </td>
        </tr>

      </table>
    </td></tr>
  </table>
</body>
</html>`;
  }

  // ── Reusable block builders ──

  /** Single key/value row used inside a data table */
  private row(label: string, value: string): string {
    return `<tr>
      <td style="padding:9px 12px 9px 0;border-bottom:1px solid #f1f5f9;color:#64748b;font-size:13px;width:42%;vertical-align:top;">${label}</td>
      <td style="padding:9px 0;border-bottom:1px solid #f1f5f9;color:#1e293b;font-size:13px;font-weight:600;text-align:right;vertical-align:top;">${value}</td>
    </tr>`;
  }

  /** Section card wrapper */
  private card(title: string, content: string): string {
    return `<table width="100%" cellpadding="0" cellspacing="0"
             style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;margin-bottom:16px;">
      <tr><td style="padding:18px 20px;">
        <p style="color:#0f2744;font-weight:700;font-size:11px;margin:0 0 12px;text-transform:uppercase;letter-spacing:1px;">${title}</p>
        ${content}
      </td></tr>
    </table>`;
  }

  /** Order items table + total — shared across all order emails */
  private buildItemsBlock(order: ICollectionData<OrderPayload>): string {
    const itemRows = order.data.items.map(i => {
      const gasRow = this.row(
        `${i.name} (${i.sizeKg}kg) &mdash; Gas refill &times; ${i.quantity}`,
        `R${i.lineTotal.toFixed(2)}`
      );
      const cylinderRow = (i.newCylinderQty ?? 0) > 0 && (i.cylinderCost ?? 0) > 0
        ? this.row(
            `&nbsp;&nbsp;&nbsp;&rsaquo; New cylinder &times; ${i.newCylinderQty}`,
            `R${(i.cylinderCost as number).toFixed(2)}`
          )
        : '';
      return gasRow + cylinderRow;
    }).join('');

    const subtotal      = order.data.subtotal ?? 0;
    const cylinderTotal = order.data.cylinderTotal ?? 0;
    const deliveryFee   = order.data.deliveryFee ?? 0;
    const d             = order.data.delivery;

    const subtotalRow = subtotal > 0
      ? this.row('Gas Refill Subtotal', `R${subtotal.toFixed(2)}`)
      : '';

    const cylinderTotalRow = cylinderTotal > 0
      ? this.row('New Cylinders', `R${cylinderTotal.toFixed(2)}`)
      : '';

    const deliveryLabel = deliveryFee > 0
      ? `Delivery Fee${d.deliveryDistanceKm ? ` &nbsp;<span style="color:#64748b;font-size:12px;">(${d.deliveryDistanceKm.toFixed(1)} km)</span>` : ''}`
      : 'Delivery';
    const freeNote = d.deliveryFreeReason
      ? ` &mdash; <span style="color:#64748b;font-size:12px;">${d.deliveryFreeReason}</span>`
      : '';
    const deliveryRow = deliveryFee > 0
      ? this.row(deliveryLabel, `R${deliveryFee.toFixed(2)}`)
      : this.row(deliveryLabel, `<span style="color:#16a34a;font-weight:600;">Free</span>${freeNote}`);

    const content = `
      <table width="100%" cellpadding="0" cellspacing="0">
        ${this.row('Order Number', '#' + order.id)}
        ${this.row('Date', new Date(order.data.createdAt).toLocaleDateString('en-ZA', { dateStyle: 'long' }))}
        ${itemRows}
        ${subtotalRow}
        ${cylinderTotalRow}
        ${deliveryRow}
      </table>
      <table width="100%" cellpadding="0" cellspacing="0" style="margin-top:8px;">
        <tr>
          <td style="padding:10px 0 0;font-weight:700;color:#0f2744;font-size:14px;border-top:2px solid #e2e8f0;">Order Total</td>
          <td style="padding:10px 0 0;font-weight:800;color:#0f2744;font-size:16px;text-align:right;border-top:2px solid #e2e8f0;">R${order.data.total.toFixed(2)}</td>
        </tr>
      </table>`;

    return this.card('Order Items', content);
  }

  /** Delivery address + contact block — shared across all order emails */
  private buildDeliveryBlock(order: ICollectionData<OrderPayload>): string {
    const d = order.data.delivery;
    const addressLines = [
      d.address,
      d.suburb,
      [d.city, d.province].filter(Boolean).join(', '),
      d.postalCode,
    ].filter(Boolean).join('<br />');

    const content = `
      <table width="100%" cellpadding="0" cellspacing="0">
        ${this.row('Name', d.name)}
        ${this.row('Email', d.email)}
        ${this.row('Phone', d.phone)}
        ${this.row('Address', addressLines)}
        ${d.deliveryNotes ? this.row('Notes', `<em style="color:#64748b;">${d.deliveryNotes}</em>`) : ''}
      </table>`;

    return this.card('Delivery Details', content);
  }

  /** Payment method summary row */
  private buildPaymentBlock(order: ICollectionData<OrderPayload>): string {
    const method = order.data.payment
      ? (order.data.payment.method === 'payfast' ? 'PayFast (Online)' : 'Cash on Delivery')
      : 'Pending';
    const status = order.data.payment?.status ?? 'pending';
    const content = `<table width="100%" cellpadding="0" cellspacing="0">
      ${this.row('Method', method)}
      ${this.row('Payment Status', status.charAt(0).toUpperCase() + status.slice(1))}
    </table>`;
    return this.card('Payment', content);
  }

  /** Standard footer CTA line */
  private footerCta(): string {
    return `<p style="color:#64748b;font-size:13px;line-height:1.8;margin:20px 0 0;text-align:center;">
      Questions? Call us on <strong style="color:#0f2744;">+27 83 234 7160</strong> &nbsp;|&nbsp;
      <a href="https://hotgas.co.za/contact" style="color:#f5a623;font-weight:600;text-decoration:none;">hotgas.co.za/contact</a>
    </p>`;
  }

  // ── Email body builders ──

  private buildCustomerOrderEmail(order: ICollectionData<OrderPayload>): string {
    const body = `
      <h2 style="color:#0f2744;margin:0 0 6px;font-size:22px;font-weight:800;">Order Confirmed</h2>
      <p style="color:#475569;font-size:15px;margin:0 0 24px;line-height:1.7;">
        Hi ${order.data.delivery.name}, thank you for your order. We have received it and will be in touch
        shortly to confirm your delivery time.
      </p>
      ${this.buildItemsBlock(order)}
      ${this.buildDeliveryBlock(order)}
      ${this.footerCta()}`;
    return this.emailShell(body);
  }

  private buildAdminOrderEmail(order: ICollectionData<OrderPayload>): string {
    const body = `
      <h2 style="color:#0f2744;margin:0 0 6px;font-size:22px;font-weight:800;">New Order Received</h2>
      <p style="color:#475569;font-size:15px;margin:0 0 24px;line-height:1.7;">
        A new order has been placed and is ready for processing.
      </p>
      ${this.buildItemsBlock(order)}
      ${this.buildPaymentBlock(order)}
      ${this.buildDeliveryBlock(order)}`;
    return this.emailShell(body);
  }

  private buildStatusUpdateEmail(order: ICollectionData<OrderPayload>, status: OrderStatus): string {
    const color = this.statusColor(status);
    const label = this.statusLabel(status);
    const msg   = this.statusMessage(status);

    const statusBadge = `
      <div style="text-align:center;margin-bottom:24px;">
        <span style="display:inline-block;background:${color}18;color:${color};font-weight:700;
                     font-size:12px;text-transform:uppercase;letter-spacing:1.5px;
                     padding:7px 20px;border-radius:100px;border:1px solid ${color}35;">
          ${label}
        </span>
      </div>`;

    const body = `
      ${statusBadge}
      <h2 style="color:#0f2744;margin:0 0 8px;font-size:22px;font-weight:800;text-align:center;">Order Update</h2>
      <p style="color:#475569;font-size:15px;margin:0 0 24px;line-height:1.7;text-align:center;">
        Hi ${order.data.delivery.name},<br />${msg}
      </p>
      ${this.buildItemsBlock(order)}
      ${this.buildDeliveryBlock(order)}
      ${this.footerCta()}`;

    return this.emailShell(body);
  }

  private buildContactEnquiryEmail(name: string, email: string, phone: string, message: string): string {
    const settings = this.settingsService.settings();
    const companyPhone = settings.primaryPhone || '+27 83 234 7160';
    const whatsapp = settings.whatsappNumber ? `https://wa.me/${settings.whatsappNumber}` : null;

    const content = `<table width="100%" cellpadding="0" cellspacing="0">
      ${this.row('Name', name)}
      ${this.row('Email', `<a href="mailto:${email}" style="color:#0f2744;">${email}</a>`)}
      ${phone ? this.row('Phone', `<a href="tel:${phone}" style="color:#0f2744;">${phone}</a>`) : ''}
    </table>`;

    const messageBlock = `
      <table width="100%" cellpadding="0" cellspacing="0"
             style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;margin-bottom:16px;">
        <tr><td style="padding:18px 20px;">
          <p style="color:#0f2744;font-weight:700;font-size:11px;margin:0 0 12px;text-transform:uppercase;letter-spacing:1px;">Message</p>
          <p style="color:#1e293b;font-size:14px;line-height:1.8;margin:0;white-space:pre-wrap;">${message}</p>
        </td></tr>
      </table>`;

    const replyBlock = `
      <div style="text-align:center;margin-top:20px;">
        <a href="mailto:${email}" style="display:inline-block;background:#0f2744;color:#ffffff;font-weight:700;
           font-size:13px;padding:10px 24px;border-radius:8px;text-decoration:none;margin-right:8px;">
          Reply via Email
        </a>
        ${phone ? `<a href="tel:${phone}" style="display:inline-block;background:#f5a623;color:#0f2744;font-weight:700;
           font-size:13px;padding:10px 24px;border-radius:8px;text-decoration:none;">
          Call ${phone}
        </a>` : ''}
      </div>`;

    const body = `
      <h2 style="color:#0f2744;margin:0 0 6px;font-size:22px;font-weight:800;">New Contact Enquiry</h2>
      <p style="color:#475569;font-size:15px;margin:0 0 24px;line-height:1.7;">
        You have received a new message via the Contact Us form. Reply directly to this email to respond to ${name}.
      </p>
      ${this.card('Contact Details', content)}
      ${messageBlock}
      ${replyBlock}`;

    return this.emailShell(body);
  }

  // ── Transport ──

  private sendEmail(emailRequest: EmailRequest): Observable<EmailResponse> {
    const headers = new HttpHeaders({ 'Content-Type': 'application/json' });

    return this.http.post<EmailResponse>(this.EMAIL_API_URL, emailRequest, { headers }).pipe(
      map(response => ({ ...response, success: true })),
      catchError(error => {
        console.error('Email sending error:', error);
        return throwError(() => ({ message: 'Failed to send email', success: false, error }));
      })
    );
  }
}
