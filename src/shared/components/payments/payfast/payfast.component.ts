import { Component, Input, inject, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { User } from '../../../../models/User';
import { ICollectionData } from '../../../../models/ICollection';
import { OrderPayload } from '../../../../models/order.model';
import { CompanySettingsService } from '../../../../app/services/company-settings.service';

@Component({
  selector: 'app-payfast',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './payfast.component.html',
  styleUrls: ['./payfast.component.scss'],
})
export class PayfastComponent {
  @Input({ required: true }) order!: ICollectionData<OrderPayload>;
  @Input({ required: true }) user!: User;

  private settingsService = inject(CompanySettingsService);
  private s = this.settingsService.settings;

  get merchantId()  {
    const s = this.s();
    return s.payfastTestMode ? s.payfastSandboxMerchantId : s.payfastLiveMerchantId;
  }
  get merchantKey() {
    const s = this.s();
    return s.payfastTestMode ? s.payfastSandboxMerchantKey : s.payfastLiveMerchantKey;
  }
  get payUrl() {
    return this.s().payfastTestMode
      ? 'https://sandbox.payfast.co.za/eng/process'
      : 'https://www.payfast.co.za/eng/process';
  }
  get isTestMode() { return this.s().payfastTestMode; }

  get host()      { return window.location.origin; }
  get returnUrl() { return `${this.host}/payfast-callback/${this.order.slug}`; }
  get cancelUrl() { return `${this.host}/checkout?cancelled=true`; }
  get notifyUrl() { return `${this.host}/api/payfast-notify`; }

  /**
   * PayFast requires a 10-digit SA number with no spaces, dashes or +27 prefix.
   * Uses the phone entered in the checkout form (order.data.delivery.phone),
   * NOT user.phone, since that's the one that was validated.
   */
  get normalizedPhone(): string {
    let p = (this.order.data.delivery.phone ?? '').replace(/[\s\-]/g, '');
    if (p.startsWith('+27')) p = '0' + p.slice(3);
    return p;
  }

  get firstName() { return (this.user.name ?? '').split(' ')[0] ?? ''; }
  get lastName()  {
    const parts = (this.user.name ?? '').split(' ');
    return parts.length > 1 ? parts.slice(1).join(' ') : '';
  }

  /** Amount formatted to exactly 2 decimal places as required by PayFast */
  get amount(): string { return (this.order.data.total ?? 0).toFixed(2); }

  get itemName(): string {
    return this.order.data.items
      .map(i => `${i.sizeKg}KG Gas x${i.quantity}`)
      .join(', ');
  }
}

