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
  hero_badge_label: 'Now live in your city',
  hero_headline_line1: 'Your City.',
  hero_headline_line2: 'Your Services.',
  hero_headline_line3: 'On Demand.',
  hero_subheadline: 'Discover and book trusted local professionals — salons, repairs, cleaning, fitness and more. Real-time availability, instant booking, zero hassle.',
  hero_cta_label: 'Find Services',
  stat1_value: '2,000+', stat1_label: 'Service Providers',
  stat2_value: '50k+',   stat2_label: 'Happy Customers',
  stat3_value: '30+',    stat3_label: 'Categories',
  stat4_value: '4.9★',   stat4_label: 'Average Rating',
  services_section_label: 'What We Offer',
  services_section_title: 'Every Service You Need',
  services_section_subtitle: 'From beauty to repairs — skilled professionals near you, available today.',
  value_bg_image: '/images/value-bg.jpg',
  value_section_label: 'Why Waasha',
  value_section_title: 'Built for Trust, Designed for Speed',
  value_section_description: "We built Waasha because finding a reliable local professional shouldn't feel like a lottery. Every provider is verified, every booking is protected, every experience is tracked.",
  business_section_label: 'For Business',
  business_section_title: 'Grow Your Business the Smart Way',
  business_section_description: 'Join thousands of professionals already using Waasha to manage bookings, attract new clients, and grow their revenue — all from one dashboard.',
  business_cta_label: 'Register Your Business',
  newsletter_badge_label: 'Early Access',
  newsletter_title: 'Be the First to Know When We Launch Near You',
  newsletter_subtitle: "Drop your email and we'll notify you the moment Waasha goes live in your area.",
  site_name: 'Waasha',
  logo_url: '/logo.png',
  primary_color: '#7C5CFF',
};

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
    { name: 'Beauty & Salons', icon: Scissors,        color: '#7C5CFF', bg: 'rgba(124,92,255,0.12)' },
    { name: 'Home Repairs',    icon: Wrench,           color: '#3B82F6', bg: 'rgba(59,130,246,0.12)'  },
    { name: 'Cleaning',        icon: Sparkles,          color: '#14F1C6', bg: 'rgba(20,241,198,0.12)'  },
    { name: 'Fitness',         icon: Dumbbell,          color: '#22C55E', bg: 'rgba(34,197,94,0.12)'   },
    { name: 'Automotive',      icon: Car,               color: '#F59E0B', bg: 'rgba(245,158,11,0.12)'  },
    { name: 'Home Services',   icon: Home,              color: '#EF4444', bg: 'rgba(239,68,68,0.12)'   },
    { name: 'Electrical',      icon: Zap,               color: '#FBBF24', bg: 'rgba(251,191,36,0.12)'  },
    { name: 'Photography',     icon: Camera,            color: '#EC4899', bg: 'rgba(236,72,153,0.12)'  },
    { name: 'Laundry',         icon: Shirt,             color: '#60A5FA', bg: 'rgba(96,165,250,0.12)'  },
    { name: 'Catering',        icon: UtensilsCrossed,   color: '#14F1C6', bg: 'rgba(20,241,198,0.12)'  },
    { name: 'Tutoring',        icon: BookOpen,          color: '#7C5CFF', bg: 'rgba(124,92,255,0.12)'  },
    { name: 'Delivery',        icon: Truck,             color: '#22C55E', bg: 'rgba(34,197,94,0.12)'   },
  ];

  steps = [
    {
      number: '01',
      title: 'Set Your Location',
      description: 'Allow location access or enter your area to discover services near you instantly.',
      icon: MapPin,
      color: '#3B82F6',
      bg: 'rgba(59,130,246,0.12)',
    },
    {
      number: '02',
      title: 'Find a Service',
      description: 'Browse categories, filter by rating and distance, and read real customer reviews.',
      icon: Search,
      color: '#14F1C6',
      bg: 'rgba(20,241,198,0.12)',
    },
    {
      number: '03',
      title: 'Book Instantly',
      description: 'Pick a time slot, confirm your booking, and get notified every step of the way.',
      icon: CalendarCheck,
      color: '#7C5CFF',
      bg: 'rgba(124,92,255,0.12)',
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
        if (records.length > 0) this.rawSettings.set(records[0].data);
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

  onSearch(): void {
    // navigate to search results — wired up later
  }

  onNewsletter(): void {
    this.newsletterEmail = '';
  }

  goBook() {
    this.router.navigate(['/customer']);
  }
}
