import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import {
  LucideAngularModule,
  MapPin, Search, Scissors, Wrench, Sparkles, Dumbbell, Car, Home,
  Zap, Camera, Shirt, UtensilsCrossed, BookOpen, Truck,
  Shield, Clock, CreditCard, Bell, Star, CheckCircle,
  ArrowRight, ChevronRight, Building2, Users, BadgeCheck, Smartphone,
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
  hero_badge_label: 'Book trusted local professionals',
  hero_headline_line1: 'Beauty & Care,',
  hero_headline_line2: 'On Demand',
  hero_headline_line3: '',
  hero_subheadline: 'Connect with top-rated barbers, stylists, nail artists and more in your area. Book appointments instantly.',
  hero_cta_label: 'Search',
  stat1_value: '120+', stat1_label: 'Providers',
  stat2_value: '4.9★',   stat2_label: 'Average Rating',
  stat3_value: '5',    stat3_label: 'Categories',
  stat4_value: '99%',   stat4_label: 'Satisfaction',
  services_section_label: 'Browse by Category',
  services_section_title: 'Find services',
  services_section_subtitle: 'Quickly discover nearby pros in beauty, wellness, and auto care.',
  value_bg_image: '/images/value-bg.jpg',
  value_section_label: 'How It Works',
  value_section_title: 'Book your next appointment in 3 easy steps',
  value_section_description: 'Whether you are a customer or a provider, Waasha makes local service discovery and booking fast, safe, and fair.',
  business_section_label: 'Join Waasha Today',
  business_section_title: 'For Customers and Professionals',
  business_section_description: 'Find and book verified services or grow your business by joining our partner network.',
  business_cta_label: 'Get Started Free',
  newsletter_badge_label: 'Early Access',
  newsletter_title: 'Be the First to Know When We Launch Near You',
  newsletter_subtitle: "Drop your email and we'll notify you the moment Waasha goes live in your area.",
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
  badge: 'Book trusted local professionals',
  line1: 'Beauty & Care,',
  line2: 'On Demand',
  subheadline: 'Connect with top-rated barbers, stylists, nail artists and more in your area. Book appointments instantly.',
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
  readonly Building2 = Building2;
  readonly Users = Users;
  readonly BadgeCheck = BadgeCheck;
  readonly Smartphone = Smartphone;
  readonly Scissors = Scissors;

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
    { name: 'Barbers',        icon: Scissors,      color: '#D4AF37', bg: 'rgba(212,175,55,0.18)' },
    { name: 'Hair Salons',    icon: Sparkles,      color: '#D4AF37', bg: 'rgba(212,175,55,0.18)' },
    { name: 'Nail Technicians', icon: Camera,      color: '#D4AF37', bg: 'rgba(212,175,55,0.18)' },
    { name: 'Beauty Services', icon: Wrench,       color: '#D4AF37', bg: 'rgba(212,175,55,0.18)' },
    { name: 'Car Wash',       icon: Truck,         color: '#D4AF37', bg: 'rgba(212,175,55,0.18)' },
  ];

  steps = [
    {
      number: '1',
      title: 'Find a Provider',
      description: 'Search for services near you. Browse ratings, reviews and portfolios.',
      icon: Search,
      color: '#0F766E',
      bg: 'rgba(15,118,110,0.12)',
    },
    {
      number: '2',
      title: 'Book Instantly',
      description: 'Choose a convenient time slot and book your appointment in seconds.',
      icon: CalendarCheck,
      color: '#0F766E',
      bg: 'rgba(15,118,110,0.12)',
    },
    {
      number: '3',
      title: 'Enjoy & Review',
      description: 'Get the service you love and share your experience with others.',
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
      description: 'Every professional is background-checked, rated, and reviewed by real customers.',
    },
    {
      icon: Clock,
      color: '#3B82F6',
      bg: 'rgba(59,130,246,0.1)',
      title: 'Real-Time Availability',
      description: 'See live time slots and book instantly — no back-and-forth phone calls.',
    },
    {
      icon: CreditCard,
      color: '#7C5CFF',
      bg: 'rgba(124,92,255,0.1)',
      title: 'Secure Payments',
      description: 'Multiple payment options with end-to-end transaction protection built in.',
    },
    {
      icon: Bell,
      color: '#F59E0B',
      bg: 'rgba(245,158,11,0.1)',
      title: 'Smart Notifications',
      description: 'Live arrival tracking, reminders, and completion alerts right on your phone.',
    },
  ];

  testimonials = [
    {
      name: 'Sarah M.',
      role: 'Regular Customer',
      avatar: 'SM',
      avatarColor: 'from-waasha-blue to-waasha-teal',
      rating: 5,
      text: 'Found an amazing hairdresser 5 minutes from home. The booking process was so smooth — done in under a minute!',
    },
    {
      name: 'James K.',
      role: 'Business Owner',
      avatar: 'JK',
      avatarColor: 'from-waasha-purple to-waasha-blue',
      rating: 5,
      text: 'Waasha completely transformed how I attract new customers. My bookings doubled within the first month on the platform.',
    },
    {
      name: 'Priya D.',
      role: 'Frequent User',
      avatar: 'PD',
      avatarColor: 'from-waasha-teal to-waasha-green',
      rating: 5,
      text: 'Real-time tracking and instant confirmations make this so much better than calling around trying to find someone available.',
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

  onNewsletter(): void {
    this.newsletterEmail = '';
  }

  goBook() {
    this.router.navigate(['/customer']);
  }
}
