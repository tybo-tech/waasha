import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  LucideAngularModule,
  MapPin, Search, Scissors, Sparkles, Camera, BookOpen, Truck,
  Shield, Clock, CreditCard, Bell, Star, CheckCircle,
  ArrowRight, ChevronRight, Users, BadgeCheck,
  CalendarCheck, Play,
} from 'lucide-angular';
import { Nav } from '../../../shared/components/nav/nav';
import { Footer } from '../../../shared/components/footer/footer';
import { CollectionDataService } from '../../../services/collection.data.service';
import { CollectionNames, ICollectionData } from '../../../models/ICollection';
import { ServiceData } from '../../../models/service.model';
import { WebsiteSettingsData } from '../../../models/website-settings.model';

const SITE_DEFAULTS: Required<WebsiteSettingsData> = {
  hero_bg_image: '/images/hero-bg.png',
  hero_badge_label: 'South Africa\'s structured service marketplace',
  hero_headline_line1: 'The Future of Service,',
  hero_headline_line2: 'Today.',
  hero_headline_line3: '',
  hero_subheadline: 'Book verified barbers, hair salons, hairstylists, car washes, and beauty academies near you with secure, instant scheduling.',
  hero_cta_label: 'Find Stylists',
  stat1_value: '500+', stat1_label: 'Verified Providers',
  stat2_value: '20+',  stat2_label: 'Cities Covered',
  stat3_value: '10,000+', stat3_label: 'Bookings Completed',
  stat4_value: '24/7', stat4_label: 'Booking Access',
  services_section_label: 'Browse by Category',
  services_section_title: 'Explore popular service categories',
  services_section_subtitle: 'Tap any category to discover trusted providers nearby.',
  value_bg_image: '/images/value-bg.jpg',
  value_section_label: 'Why Waasha',
  value_section_title: 'Built for trust, speed, and business growth',
  value_section_description: 'Waasha gives customers safe, structured booking while giving providers the tools to run and grow professional service businesses.',
  business_section_label: 'For Service Providers',
  business_section_title: 'Are you a stylist or beauty professional?',
  business_section_description: 'Create your profile, list your services, upload your portfolio, set your availability, and start receiving quality bookings.',
  business_cta_label: 'Join as a Pro',
  newsletter_badge_label: 'Early Access',
  newsletter_title: 'Get marketplace updates',
  newsletter_subtitle: 'Stay informed as Waasha expands into new cities and service categories.',
  site_name: 'Waasha',
  logo_url: '/logo.png',
  primary_color: '#0F766E',
};

const LEGACY_HERO_COPY = {
  badge: 'Now live in your city',
  line1: 'Your City.',
  line2: 'Your Services.',
  subheadline: 'Discover and book trusted local professionals — salons, repairs, cleaning, fitness and more. Real-time availability, instant booking, zero hassle.',
} as const;

const UPDATED_HERO_COPY = {
  badge: 'South Africa\'s structured service marketplace',
  line1: 'The Future of Service,',
  line2: 'Today.',
  subheadline: 'Book verified barbers, hair salons, hairstylists, car washes, and beauty academies near you with secure, instant scheduling.',
} as const;

@Component({
  selector: 'app-landing',
  imports: [CommonModule, FormsModule, LucideAngularModule, Nav, Footer],
  templateUrl: './landing.component.html',
})
export class LandingComponent implements OnInit {
  private collectionService = inject(CollectionDataService);
  private router = inject(Router);
  // Icons
  readonly MapPin = MapPin;
  readonly Search = Search;
  readonly ArrowRight = ArrowRight;
  readonly ChevronRight = ChevronRight;
  readonly CheckCircle = CheckCircle;
  readonly Star = Star;
  readonly Play = Play;
  readonly CalendarCheck = CalendarCheck;
  readonly Shield = Shield;
  readonly Clock = Clock;
  readonly CreditCard = CreditCard;
  readonly Bell = Bell;
  readonly Users = Users;
  readonly BadgeCheck = BadgeCheck;
  readonly Scissors = Scissors;
  readonly Sparkles = Sparkles;
  readonly Camera = Camera;
  readonly Truck = Truck;
  readonly BookOpen = BookOpen;

  // Form state
  locationQuery = '';
  serviceQuery = '';
  newsletterEmail = '';

  // Website settings loaded from DB, merged with defaults
  private rawSettings = signal<WebsiteSettingsData>(SITE_DEFAULTS);
  s = computed(() => ({ ...SITE_DEFAULTS, ...this.rawSettings() }));

  // Stats driven by settings
  stats = computed(() => [
    { value: this.s().stat1_value, label: this.s().stat1_label },
    { value: this.s().stat2_value, label: this.s().stat2_label },
    { value: this.s().stat3_value, label: this.s().stat3_label },
    { value: this.s().stat4_value, label: this.s().stat4_label },
  ]);

  // Data — static (categories/icons are handled dynamically in discover)
  services = [
    { name: 'Barbershops', icon: Scissors, color: '#0F766E', bg: 'rgba(15,118,110,0.12)' },
    { name: 'Hair Salons', icon: Sparkles, color: '#0F766E', bg: 'rgba(15,118,110,0.12)' },
    { name: 'Freelance Stylists', icon: Camera, color: '#0F766E', bg: 'rgba(15,118,110,0.12)' },
    { name: 'Car Washes', icon: Truck, color: '#0F766E', bg: 'rgba(15,118,110,0.12)' },
    { name: 'Beauty Academies', icon: BookOpen, color: '#0F766E', bg: 'rgba(15,118,110,0.12)' },
    { name: 'More Coming Soon', icon: ArrowRight, color: '#0F766E', bg: 'rgba(15,118,110,0.12)' },
  ];

  steps = [
    {
      number: '1',
      title: 'Search your area',
      description: 'Choose a service and location to discover nearby verified professionals.',
      icon: Search,
      color: '#0F766E',
      bg: 'rgba(15,118,110,0.12)',
    },
    {
      number: '2',
      title: 'Browse trusted providers',
      description: 'Compare profiles, service menus, ratings, and portfolio quality before booking.',
      icon: CalendarCheck,
      color: '#0F766E',
      bg: 'rgba(15,118,110,0.12)',
    },
    {
      number: '3',
      title: 'Book instantly',
      description: 'Select your preferred time slot, pay securely, and receive immediate confirmation.',
      icon: Star,
      color: '#0F766E',
      bg: 'rgba(15,118,110,0.12)',
    },
  ];

  features = [
    {
      icon: BadgeCheck,
      color: '#14F1C6',
      bg: 'rgba(20,241,198,0.1)',
      title: 'Verified Providers',
      description: 'Only trusted providers are listed, reducing random and unsafe bookings.',
    },
    {
      icon: Clock,
      color: '#3B82F6',
      bg: 'rgba(59,130,246,0.1)',
      title: 'Structured Scheduling',
      description: 'Clear time slots, confirmations, and booking history for customers and providers.',
    },
    {
      icon: CreditCard,
      color: '#7C5CFF',
      bg: 'rgba(124,92,255,0.1)',
      title: 'Secure Payments',
      description: 'Protected payments and transparent records help both sides transact confidently.',
    },
    {
      icon: Bell,
      color: '#F59E0B',
      bg: 'rgba(245,158,11,0.1)',
      title: 'Built-In Communication',
      description: 'Stay connected with clear updates and reminders throughout the booking journey.',
    },
  ];

  customerBenefits = [
    'Verified providers you can trust',
    'Safe and structured booking process',
    'Transparent pricing and service details',
    'Real reviews from completed bookings',
  ];

  providerBenefits = [
    'Consistent client visibility in your area',
    'Digital profile with portfolio and pricing',
    'Calendar and availability management',
    'Tools to grow and professionalize your business',
  ];

  trustSignals = [
    '500+ Verified Providers',
    '20+ Cities Covered',
    '10,000+ Completed Bookings',
    'Secure and Structured Booking',
  ];

  testimonials = [
    {
      name: 'Sarah M.',
      role: 'Customer · Johannesburg',
      avatar: 'SM',
      avatarColor: 'from-waasha-blue to-waasha-teal',
      rating: 5,
      text: 'Waasha made it easy to find a verified stylist nearby. Booking and payment felt safe and professional.',
    },
    {
      name: 'Lerato K.',
      role: 'Salon Owner · Pretoria',
      avatar: 'LK',
      avatarColor: 'from-waasha-purple to-waasha-blue',
      rating: 5,
      text: 'Since joining Waasha, we receive steady bookings and clients trust our profile because everything is clearly structured.',
    },
    {
      name: 'Thabo N.',
      role: 'Barber · Cape Town',
      avatar: 'TN',
      avatarColor: 'from-waasha-teal to-waasha-green',
      rating: 5,
      text: 'I moved from WhatsApp-only bookings to a full booking workflow. It saves time and helps me serve clients better.',
    },
  ];

  ratingArray = [1, 2, 3, 4, 5];

  featuredServices = signal<ICollectionData<ServiceData>[]>([]);
  featuredLoading = signal(true);

  ngOnInit() {
    // Load website settings (single record)
    this.collectionService.list<WebsiteSettingsData>(CollectionNames.WebsiteSettings, {
      limit: 1,
    }).subscribe({
      next: (records) => {
        if (records.length > 0) {
          this.rawSettings.set(this.normalizeHeroCopy(records[0].data));
        }
      },
    });

    // Load featured services
    this.collectionService.list<ServiceData>(CollectionNames.Services, {
      isFeatured: true,
    }).subscribe({
      next: (records) => {
        this.featuredServices.set(records);
        this.featuredLoading.set(false);
      },
      error: () => this.featuredLoading.set(false),
    });
  }

  private normalizeHeroCopy(settings: WebsiteSettingsData): WebsiteSettingsData {
    const next = { ...settings };

    if (next.hero_badge_label === LEGACY_HERO_COPY.badge) {
      next.hero_badge_label = UPDATED_HERO_COPY.badge;
    }
    if (next.hero_headline_line1 === LEGACY_HERO_COPY.line1) {
      next.hero_headline_line1 = UPDATED_HERO_COPY.line1;
    }
    if (next.hero_headline_line2 === LEGACY_HERO_COPY.line2) {
      next.hero_headline_line2 = UPDATED_HERO_COPY.line2;
    }
    if (next.hero_subheadline === LEGACY_HERO_COPY.subheadline) {
      next.hero_subheadline = UPDATED_HERO_COPY.subheadline;
    }

    return next;
  }

  onSearch(): void {
    this.router.navigate(['/customer']);
  }

  goToServices(): void {
    this.router.navigate(['/'], { fragment: 'services' });
  }

  goToHowItWorks(): void {
    this.router.navigate(['/'], { fragment: 'how-it-works' });
  }

  goAuth(): void {
    this.router.navigate(['/signup']);
  }

  goPricing(): void {
    this.router.navigate(['/pricing']);
  }

  onNewsletter(): void {
    this.newsletterEmail = '';
  }

  goBook() {
    this.router.navigate(['/customer']);
  }
}
