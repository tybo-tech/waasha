import { Component, inject, signal, computed, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  LucideAngularModule,
  Search, Calendar, Star, User, Settings,
  Menu, X, Bell, LogOut, DollarSign, MapPin, Clock,
  CheckCircle, ChevronRight, TrendingUp,
  Scissors, Wrench, Sparkles, Dumbbell, Zap, Car,
  Camera, BookOpen, Truck, Home, Shield, Coffee,
} from 'lucide-angular';
import { UserService } from '../../../services/user.service';
import { CollectionDataService } from '../../../services/collection.data.service';
import { CollectionNames, ICollectionData } from '../../../models/ICollection';
import { ServiceData } from '../../../models/service.model';
import { CustomerBookingsComponent } from './bookings/customer-bookings.component';
import { BookNowComponent } from './book-now/book-now.component';
import { ServiceCardComponent } from '../../../shared/components/service-card/service-card.component';

@Component({
  selector: 'app-customer-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, LucideAngularModule, CustomerBookingsComponent, BookNowComponent, ServiceCardComponent],
  templateUrl: './customer-dashboard.component.html',
})
export class CustomerDashboardComponent implements OnInit {
  private userService = inject(UserService);
  private collectionService = inject(CollectionDataService);
  private router = inject(Router);

  readonly Search = Search; readonly Calendar = Calendar; readonly Star = Star;
  readonly User = User; readonly Settings = Settings; readonly Menu = Menu; readonly X = X;
  readonly Bell = Bell; readonly LogOut = LogOut; readonly DollarSign = DollarSign;
  readonly MapPin = MapPin; readonly Clock = Clock; readonly CheckCircle = CheckCircle;
  readonly ChevronRight = ChevronRight; readonly TrendingUp = TrendingUp;
  readonly Scissors = Scissors; readonly Wrench = Wrench; readonly Sparkles = Sparkles;
  readonly Dumbbell = Dumbbell; readonly Zap = Zap; readonly Car = Car;
  readonly Camera = Camera; readonly BookOpen = BookOpen; readonly Truck = Truck;
  readonly Home = Home; readonly Shield = Shield; readonly Coffee = Coffee;

  sidebarOpen = false;
  activeView = signal<string>('discover');
  searchQuery = '';

  // Services (loaded from API)
  services = signal<ICollectionData<ServiceData>[]>([]);
  servicesLoading = signal(true);
  selectedCategory = signal('');

  // Book-now drawer
  bookNowOpen = signal(false);
  selectedService = signal<ICollectionData<ServiceData> | null>(null);

  get currentUser() { return this.userService.getUser; }

  filteredServices = computed(() => {
    let list = this.services();
    const cat = this.selectedCategory();
    if (cat) list = list.filter(s => s.data.is_active);
    const q = this.searchQuery.toLowerCase().trim();
    if (q) list = list.filter(s =>
      s.data.title.toLowerCase().includes(q) ||
      (s.data.description?.toLowerCase().includes(q) ?? false) ||
      (s.data.tags?.some(t => t.toLowerCase().includes(q)) ?? false)
    );
    return list;
  });

  navItems = [
    { id: 'discover',  label: 'Discover',    icon: Search   },
    { id: 'bookings',  label: 'My Bookings', icon: Calendar },
    { id: 'reviews',   label: 'My Reviews',  icon: Star     },
    { id: 'profile',   label: 'Profile',     icon: User     },
  ];

  categories = [
    { name: 'Beauty & Salons',  icon: Scissors,  color: '#7C5CFF', bg: 'rgba(124,92,255,0.12)' },
    { name: 'Home Repairs',     icon: Wrench,    color: '#3B82F6', bg: 'rgba(59,130,246,0.12)'  },
    { name: 'Cleaning',         icon: Sparkles,  color: '#14F1C6', bg: 'rgba(20,241,198,0.12)'  },
    { name: 'Fitness',          icon: Dumbbell,  color: '#22C55E', bg: 'rgba(34,197,94,0.12)'   },
    { name: 'Automotive',       icon: Car,       color: '#F59E0B', bg: 'rgba(245,158,11,0.12)'  },
    { name: 'Electrical',       icon: Zap,       color: '#FBBF24', bg: 'rgba(251,191,36,0.12)'  },
    { name: 'Photography',      icon: Camera,    color: '#EC4899', bg: 'rgba(236,72,153,0.12)'  },
    { name: 'Tutoring',         icon: BookOpen,  color: '#8B5CF6', bg: 'rgba(139,92,246,0.12)'  },
    { name: 'Moving & Delivery',icon: Truck,     color: '#14F1C6', bg: 'rgba(20,241,198,0.12)'  },
    { name: 'Security',         icon: Shield,    color: '#3B82F6', bg: 'rgba(59,130,246,0.12)'  },
    { name: 'Landscaping',      icon: Home,      color: '#22C55E', bg: 'rgba(34,197,94,0.12)'   },
    { name: 'Catering',         icon: Coffee,    color: '#EF4444', bg: 'rgba(239,68,68,0.12)'   },
  ];

  myReviews = [
    { id: 1, service: 'Beard Trim',   provider: 'Elite Barbers', rating: 5, comment: 'Excellent service, very professional and quick. Will definitely be using Elite Barbers again.',        date: 'Mar 12', avatar: 'EB', avatarColor: 'from-[#7C5CFF] to-[#3B82F6]' },
    { id: 2, service: 'Plumbing Fix', provider: 'QuickFix',      rating: 4, comment: 'Got the job done well. Arrived on time and fixed the leak completely. Pricing was reasonable.',        date: 'Mar 10', avatar: 'QF', avatarColor: 'from-[#3B82F6] to-[#14F1C6]' },
    { id: 3, service: 'Photography',  provider: 'Snap Studio',   rating: 5, comment: 'Stunning photos! Raj captured every moment perfectly. The turnaround was fast and the quality superb.', date: 'Mar 5',  avatar: 'SS', avatarColor: 'from-[#EC4899] to-[#7C5CFF]' },
  ];

  ngOnInit() {
    this.loadServices();
  }

  loadServices() {
    this.collectionService.list<ServiceData>(CollectionNames.Services, {
      sortBy: 'sort_order',
      sortOrder: 'ASC',
    }).subscribe({
      next: (data) => {
        this.services.set(data.filter(s => s.data.is_active !== false));
        this.servicesLoading.set(false);
      },
      error: () => this.servicesLoading.set(false),
    });
  }

  openBookNow(service: ICollectionData<ServiceData>) {
    this.selectedService.set(service);
    this.bookNowOpen.set(true);
  }

  onBooked() {
    this.bookNowOpen.set(false);
    this.selectedService.set(null);
    this.setView('bookings');
  }

  onBookNowClosed() {
    this.bookNowOpen.set(false);
    this.selectedService.set(null);
  }

  filterByCategory(name: string) {
    this.selectedCategory.set(this.selectedCategory() === name ? '' : name);
  }

  setView(id: string) { this.activeView.set(id); this.sidebarOpen = false; }

  logout() { this.userService.logout(); this.router.navigate(['/']); }
}
