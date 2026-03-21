import { Injectable, inject, signal } from '@angular/core';
import { Observable } from 'rxjs';
import { CollectionDataService } from '../../services/collection.data.service';
import { CollectionNames, ICollectionData } from '../../models/ICollection';

export interface CompanySettings {
  companyName: string;
  tagline: string;
  address: string;
  primaryPhone: string;
  primaryPhoneLabel: string;
  secondaryPhone: string;
  email: string;
  helpNote: string;
  whatsappNumber: string; // E164 no +, e.g. "27832347160"
  mapEmbedUrl: string;
  mapLinkUrl: string;
  facebookUrl: string;
  // PayFast
  payfastTestMode: boolean;
  payfastLiveMerchantId: string;
  payfastLiveMerchantKey: string;
  payfastSandboxMerchantId: string;
  payfastSandboxMerchantKey: string;
  // Payment methods
  enablePayfast: boolean;
  enableCashOnDelivery: boolean;
  codMaxAmount: number; // 0 = no limit
  enableCardOnDelivery: boolean;
  cardOnDeliveryMaxAmount: number; // 0 = no limit
  // Notifications
  adminEmail: string;
  notifyOnNewBooking: boolean;
  notifyOnStatusChange: boolean;
  // Delivery zone
  deliveryAddress: string;
  deliveryLat: number;
  deliveryLon: number;
  deliveryRadiusKm: number; // 0 = unlimited
  // Delivery fees
  deliveryFeeEnabled: boolean;
  deliveryFreeKm: number;    // first N km are free
  deliveryRatePerKm: number; // Rand per km above free threshold
  deliveryBaseFee: number;   // optional base fee for any chargeable delivery
}

export const DEFAULT_SETTINGS: CompanySettings = {
  companyName: 'waasha',
  tagline: 'Powering Homes & Industry',
  address: 'Unit 62, 26 Derrick Dr, Somerset West Business Park, Cape Town, 7130',
  primaryPhone: '+27 83 234 7160',
  primaryPhoneLabel: 'Call or WhatsApp us anytime for assistance',
  secondaryPhone: '+27 21 123 4567',
  email: 'mxolisi@tybo.co.za',
  helpNote: 'Need help? Give us a call or visit our location for prompt assistance.',
  whatsappNumber: '27832347160',
  mapEmbedUrl: 'https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3310.0!2d18.852!3d-34.075!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x1dcdb23c59e0fce5%3A0x25e97c0bca543b49!2sSomerset%20West%20Business%20Park!5e0!3m2!1sen!2sza!4v1709500000000',
  mapLinkUrl: 'https://maps.google.com/?q=Unit+62+26+Derrick+Dr+Somerset+West+Business+Park+Cape+Town+7130',
  facebookUrl: 'https://facebook.com',
  // PayFast — defaults to test mode for safety
  payfastTestMode: true,
  payfastLiveMerchantId: '15863973',
  payfastLiveMerchantKey: 'xbamuwn3paoji',
  payfastSandboxMerchantId: '10008639',
  payfastSandboxMerchantKey: 'q6rdfuufz50j2',
  // Payment methods
  enablePayfast: true,
  enableCashOnDelivery: false,
  codMaxAmount: 0,
  enableCardOnDelivery: false,
  cardOnDeliveryMaxAmount: 0,
  // Notifications
  adminEmail: 'mxolisi@tybo.co.za',
  notifyOnNewBooking: true,
  notifyOnStatusChange: true,
  // Delivery zone — Somerset West Business Park
  deliveryAddress: 'Unit 62 Derrick Drive, Somerset West, Western Cape, South Africa',
  deliveryLat: -34.0793,
  deliveryLon: 18.8436,
  deliveryRadiusKm: 25,
  // Delivery fees
  deliveryFeeEnabled: true,
  deliveryFreeKm: 10,
  deliveryRatePerKm: 5,
  deliveryBaseFee: 0,
};

@Injectable({ providedIn: 'root' })
export class CompanySettingsService {
  private api = inject(CollectionDataService<CompanySettings>);

  /** Live settings — starts with defaults, updated once API responds */
  settings = signal<CompanySettings>({ ...DEFAULT_SETTINGS });

  /** 0 = no record exists yet (will addData on first save) */
  private recordId = signal<number>(0);

  isLoading = signal(false);

  get whatsappLink(): string {
    return `https://wa.me/${this.settings().whatsappNumber}`;
  }

  /** Fetch from API. Call on app init or settings page open. */
  load(): void {
    this.isLoading.set(true);
    this.api.getDataByCollectionId(CollectionNames.ContactDetails).subscribe({
      next: (list) => {
        if (list?.length > 0) {
          const record = list[0];
          this.recordId.set(record.id);
          // Merge with defaults so any new fields are always present
          this.settings.set({ ...DEFAULT_SETTINGS, ...record.data });
        } else {
          this.recordId.set(0);
          this.settings.set({ ...DEFAULT_SETTINGS });
        }
        this.isLoading.set(false);
      },
      error: () => this.isLoading.set(false),
    });
  }

  /** Save to API. Returns the observable so the caller can react (show toast, etc.) */
  save(form: CompanySettings): Observable<ICollectionData<CompanySettings>> {
    const record: ICollectionData<CompanySettings> = {
      id: this.recordId(),
      parent_id: 0,
      collection_id: CollectionNames.ContactDetails,
      website_id: CollectionNames.WebsiteId,
      data: { ...form },
    };

    // First save ever → addData; subsequent saves → updateData
    const op = this.recordId() === 0
      ? this.api.addData(record)
      : this.api.updateData(record);

    return new Observable(observer => {
      op.subscribe({
        next: (saved) => {
          // After first add, store the new id so next save uses updateData
          if (this.recordId() === 0) this.recordId.set(saved.id);
          this.settings.set({ ...form });
          observer.next(saved);
          observer.complete();
        },
        error: (err) => observer.error(err),
      });
    });
  }
}
