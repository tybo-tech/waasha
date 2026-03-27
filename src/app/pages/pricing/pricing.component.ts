import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { LucideAngularModule, CheckCircle, ArrowRight } from 'lucide-angular';
import { Nav } from '../../../shared/components/nav/nav';

interface PricingTier {
  key: string;
  name: string;
  rate: string;
  rateNote: string;
  tagline: string;
  audience: string;
  highlight: boolean;
  features: string[];
  cta: string;
}

@Component({
  selector: 'app-pricing',
  standalone: true,
  imports: [CommonModule, RouterLink, LucideAngularModule, Nav],
  template: `
    <div class="min-h-screen bg-waasha-bg font-inter">

      <app-nav />

      <!-- ── Hero ── -->
      <section class="text-center px-6 pt-28 pb-10 max-w-2xl mx-auto">
        <span class="inline-block text-xs font-semibold tracking-widest text-[#c9980a] uppercase mb-4">Pricing</span>
        <h1 class="text-4xl sm:text-5xl font-bold text-waasha-text mb-4 leading-tight"
            style="font-family:'Sora',sans-serif">
          Simple, transparent pricing
        </h1>
        <p class="text-waasha-muted text-base leading-relaxed">
          No subscriptions. No setup fees. You only pay when a booking is completed.
          Choose the plan that fits how you work.
        </p>
      </section>

      <!-- ── Pricing cards ── -->
      <section class="px-4 pb-16 max-w-5xl mx-auto">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-6">
          @for (tier of tiers; track tier.key) {
            <div
              [class]="tier.highlight
                ? 'border-[#c9980a] ring-1 ring-[#c9980a]/35 bg-waasha-surface'
                : 'border-waasha-border bg-waasha-surface'"
              class="relative rounded-3xl border p-7 flex flex-col"
            >
              @if (tier.highlight) {
                <div class="absolute -top-3 left-1/2 -translate-x-1/2">
                  <span class="bg-[#c9980a] text-white text-[11px] font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                    Most popular
                  </span>
                </div>
              }

              <div class="mb-6">
                <p class="text-xs font-semibold tracking-widest text-waasha-muted uppercase mb-2">{{ tier.name }}</p>
                <div class="flex items-end gap-1 mb-1">
                  <span class="text-4xl font-bold text-waasha-text" style="font-family:'Sora',sans-serif">
                    {{ tier.rate }}
                  </span>
                </div>
                <p class="text-sm text-waasha-dim">{{ tier.rateNote }}</p>
                <p class="text-sm text-waasha-muted mt-3">{{ tier.tagline }}</p>
              </div>

              <ul class="space-y-2.5 flex-1 mb-7">
                @for (feature of tier.features; track feature) {
                  <li class="flex items-start gap-2.5 text-sm text-waasha-muted">
                    <lucide-icon [img]="CheckCircle" [size]="15"
                      [class]="tier.highlight ? 'text-[#c9980a]' : 'text-[#0e7975]'"
                      class="flex-shrink-0 mt-0.5">
                    </lucide-icon>
                    {{ feature }}
                  </li>
                }
              </ul>

              <a routerLink="/signup"
                 [class]="tier.highlight
                   ? 'bg-[#c9980a] hover:bg-[#a97e08] text-white'
                   : 'bg-[#0e7975] hover:bg-[#0a5f5b] text-white'"
                 class="flex items-center justify-center gap-2 font-semibold py-3 rounded-xl transition text-sm">
                {{ tier.cta }}
                <lucide-icon [img]="ArrowRight" [size]="15"></lucide-icon>
              </a>
            </div>
          }
        </div>
      </section>

      <!-- ── Feature comparison table ── -->
      <section class="px-4 pb-20 max-w-4xl mx-auto">
        <h2 class="text-2xl font-bold text-waasha-text text-center mb-8" style="font-family:'Sora',sans-serif">
          What's included in every plan
        </h2>
        <div class="bg-waasha-surface border border-waasha-border rounded-2xl overflow-hidden">
          <table class="w-full text-sm">
            <thead>
              <tr class="border-b border-waasha-border">
                <th class="text-left p-4 text-waasha-muted font-medium">Feature</th>
                <th class="p-4 text-waasha-muted font-medium text-center">Solo</th>
                <th class="p-4 text-[#c9980a] font-semibold text-center">Team</th>
                <th class="p-4 text-waasha-muted font-medium text-center">Academy</th>
              </tr>
            </thead>
            <tbody>
              @for (row of comparisonRows; track row.feature) {
                <tr class="border-b border-waasha-border/50 last:border-0">
                  <td class="p-4 text-waasha-text">{{ row.feature }}</td>
                  <td class="p-4 text-center text-waasha-muted">{{ row.solo }}</td>
                  <td class="p-4 text-center text-waasha-text font-medium">{{ row.team }}</td>
                  <td class="p-4 text-center text-waasha-muted">{{ row.academy }}</td>
                </tr>
              }
            </tbody>
          </table>
        </div>
      </section>

      <!-- ── FAQ ── -->
      <section class="px-4 pb-20 max-w-2xl mx-auto">
        <h2 class="text-2xl font-bold text-waasha-text text-center mb-8" style="font-family:'Sora',sans-serif">
          Frequently asked questions
        </h2>
        <div class="space-y-4">
          @for (q of faq; track q.q) {
            <div class="bg-waasha-surface border border-waasha-border rounded-2xl p-5">
              <p class="font-semibold text-waasha-text mb-1.5">{{ q.q }}</p>
              <p class="text-waasha-muted text-sm leading-relaxed">{{ q.a }}</p>
            </div>
          }
        </div>
      </section>

      <!-- ── CTA ── -->
      <section class="px-4 pb-20">
        <div class="max-w-xl mx-auto text-center bg-waasha-surface border border-waasha-border rounded-3xl p-10">
          <h2 class="text-2xl font-bold text-waasha-text mb-3" style="font-family:'Sora',sans-serif">
            Ready to grow your bookings?
          </h2>
          <p class="text-waasha-muted text-sm mb-6">
            Join Waasha today — it's free to sign up and you only pay on completed transactions.
          </p>
          <a routerLink="/signup"
             class="inline-flex items-center gap-2 bg-[#c9980a] hover:bg-[#a97e08] text-white
                    font-semibold px-8 py-3 rounded-xl transition text-sm">
            Get Started Free
            <lucide-icon [img]="ArrowRight" [size]="16"></lucide-icon>
          </a>
        </div>
      </section>

    </div>
  `
})
export class PricingComponent {
  readonly CheckCircle = CheckCircle;
  readonly ArrowRight = ArrowRight;

  tiers: PricingTier[] = [
    {
      key: 'solo',
      name: 'Solo',
      rate: '25%',
      rateNote: 'per completed booking',
      tagline: 'For solo providers running their own business.',
      audience: 'Freelancers & independents',
      highlight: false,
      cta: 'Start as Solo',
      features: [
        'Personal provider profile',
        'Instant booking calendar',
        'Secure payment processing',
        'Customer reviews & ratings',
        'Mobile-friendly dashboard',
        'Email & SMS notifications',
      ],
    },
    {
      key: 'team',
      name: 'Team',
      rate: '23%',
      rateNote: 'per completed booking',
      tagline: 'For teams, salons, and multi-staff operations.',
      audience: 'Salons & businesses',
      highlight: true,
      cta: 'Start as Team',
      features: [
        'Everything in Solo',
        'Business profile & branding',
        'Multi-staff scheduling',
        'Team performance analytics',
        'Priority listing in search',
        'Dedicated onboarding support',
      ],
    },
    {
      key: 'academy',
      name: 'Academy',
      rate: '20%',
      rateNote: 'per completed booking',
      tagline: 'Partner program for training centers placing graduates.',
      audience: 'Training centers',
      highlight: false,
      cta: 'Apply as Academy',
      features: [
        'Everything in Team',
        'Graduate placement portal',
        'Center dashboard & reporting',
        'Fast-track account approval',
        'Co-branded profile page',
        'Volume booking insights',
      ],
    },
  ];

  comparisonRows = [
    { feature: 'Commission rate', solo: '25%', team: '23%', academy: '20%' },
    { feature: 'Monthly subscription', solo: 'None', team: 'None', academy: 'None' },
    { feature: 'Provider profile', solo: '✓', team: '✓', academy: '✓' },
    { feature: 'Booking calendar', solo: '✓', team: '✓', academy: '✓' },
    { feature: 'Secure payments', solo: '✓', team: '✓', academy: '✓' },
    { feature: 'Multi-staff management', solo: '—', team: '✓', academy: '✓' },
    { feature: 'Business branding', solo: '—', team: '✓', academy: '✓' },
    { feature: 'Priority search listing', solo: '—', team: '✓', academy: '✓' },
    { feature: 'Graduate placement portal', solo: '—', team: '—', academy: '✓' },
    { feature: 'Fast-track approval', solo: '—', team: '—', academy: '✓' },
  ];

  faq = [
    {
      q: 'Do I pay anything upfront?',
      a: 'No. There are no setup fees or monthly subscriptions. You only pay a commission when a booking is successfully completed and payment is collected.',
    },
    {
      q: 'What counts as a "completed booking"?',
      a: 'A booking is considered complete when the service has been delivered and payment has been processed through Waasha. Cancelled or refunded bookings are not charged.',
    },
    {
      q: 'Can I change my plan later?',
      a: 'Yes. You can upgrade or switch your tier at any time from your provider dashboard. Changes take effect on your next booking cycle.',
    },
    {
      q: 'How does the Academy fast-track approval work?',
      a: 'Registered training centers are verified as partner institutions. Upon providing a valid reference or registration number during sign-up, your account is instantly approved and activated.',
    },
    {
      q: 'When do I get paid?',
      a: 'Payouts are processed within 2–3 business days after a booking is completed, directly to your registered bank account.',
    },
  ];
}
