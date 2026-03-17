import { Component, inject, signal, OnInit } from '@angular/core';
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

  // Data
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

  stats = [
    { value: '2,000+', label: 'Service Providers' },
    { value: '50k+',   label: 'Happy Customers'   },
    { value: '30+',    label: 'Categories'         },
    { value: '4.9★',   label: 'Average Rating'     },
  ];

  ratingArray = [1, 2, 3, 4, 5];

  featuredServices = signal<ICollectionData<ServiceData>[]>([]);
  featuredLoading = signal(true);

  ngOnInit() {
    this.collectionService.list<ServiceData>(CollectionNames.Services, {
      isFeatured: true,
      sortBy: 'sort_order',
      sortOrder: 'ASC',
    }).subscribe({
      next: (data) => {
        this.featuredServices.set(data.filter(s => s.data.is_active !== false));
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
