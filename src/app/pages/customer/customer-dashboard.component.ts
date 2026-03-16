import { Component, inject, signal } from '@angular/core';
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
import { CustomerBookingsComponent } from './bookings/customer-bookings.component';

@Component({
  selector: 'app-customer-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, LucideAngularModule, CustomerBookingsComponent],
  templateUrl: './customer-dashboard.component.html',
})
export class CustomerDashboardComponent {
  private userService = inject(UserService);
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

  get currentUser() { return this.userService.getUser; }

  navItems = [
    { id: 'discover',  label: 'Discover',    icon: Search   },
    { id: 'bookings',  label: 'My Bookings', icon: Calendar },
    { id: 'reviews',   label: 'My Reviews',  icon: Star     },
    { id: 'profile',   label: 'Profile',     icon: User     },
  ];

  stats = [
    { label: 'Active Bookings',     value: '2',        icon: Calendar,    color: '#3B82F6', bg: 'rgba(59,130,246,0.1)'  },
    { label: 'Completed Services',  value: '14',       icon: CheckCircle, color: '#22C55E', bg: 'rgba(34,197,94,0.1)'   },
    { label: 'Total Spent',         value: 'R 2,840',  icon: DollarSign,  color: '#7C5CFF', bg: 'rgba(124,92,255,0.1)' },
  ];

  categories = [
    { name: 'Beauty & Salons',  icon: Scissors,  color: '#7C5CFF', bg: 'rgba(124,92,255,0.12)', count: 124 },
    { name: 'Home Repairs',     icon: Wrench,    color: '#3B82F6', bg: 'rgba(59,130,246,0.12)',  count: 87  },
    { name: 'Cleaning',         icon: Sparkles,  color: '#14F1C6', bg: 'rgba(20,241,198,0.12)',  count: 63  },
    { name: 'Fitness',          icon: Dumbbell,  color: '#22C55E', bg: 'rgba(34,197,94,0.12)',   count: 41  },
    { name: 'Automotive',       icon: Car,       color: '#F59E0B', bg: 'rgba(245,158,11,0.12)',  count: 35  },
    { name: 'Electrical',       icon: Zap,       color: '#FBBF24', bg: 'rgba(251,191,36,0.12)',  count: 28  },
    { name: 'Photography',      icon: Camera,    color: '#EC4899', bg: 'rgba(236,72,153,0.12)',  count: 22  },
    { name: 'Tutoring',         icon: BookOpen,  color: '#8B5CF6', bg: 'rgba(139,92,246,0.12)',  count: 19  },
    { name: 'Moving & Delivery',icon: Truck,     color: '#14F1C6', bg: 'rgba(20,241,198,0.12)',  count: 17  },
    { name: 'Security',         icon: Shield,    color: '#3B82F6', bg: 'rgba(59,130,246,0.12)',  count: 14  },
    { name: 'Landscaping',      icon: Home,      color: '#22C55E', bg: 'rgba(34,197,94,0.12)',   count: 12  },
    { name: 'Catering',         icon: Coffee,    color: '#EF4444', bg: 'rgba(239,68,68,0.12)',   count: 9   },
  ];

  upcomingBookings = [
    { id: 'BK-021', service: "Women's Haircut",  provider: 'Glam Studio',      date: 'Tomorrow',  time: '2:00 PM',  status: 'accepted', price: 180, category: 'Beauty',  avatar: 'GS', avatarColor: 'from-[#7C5CFF] to-[#3B82F6]' },
    { id: 'BK-022', service: 'Home Cleaning',    provider: 'CleanPro Services', date: 'Friday',    time: '9:00 AM',  status: 'pending',  price: 350, category: 'Cleaning', avatar: 'CP', avatarColor: 'from-[#14F1C6] to-[#22C55E]' },
  ];

  bookingHistory = [
    { id: 'BK-018', service: 'Beard Trim',    provider: 'Elite Barbers', date: 'Mar 12', price: 80,   rating: 5 },
    { id: 'BK-017', service: 'Plumbing Fix',  provider: 'QuickFix',      date: 'Mar 10', price: 450,  rating: 4 },
    { id: 'BK-016', service: 'Photography',   provider: 'Snap Studio',   date: 'Mar 5',  price: 1200, rating: 5 },
  ];

  myReviews = [
    { id: 1, service: 'Beard Trim',   provider: 'Elite Barbers', rating: 5, comment: 'Excellent service, very professional and quick. Will definitely be using Elite Barbers again.',        date: 'Mar 12', avatar: 'EB', avatarColor: 'from-[#7C5CFF] to-[#3B82F6]' },
    { id: 2, service: 'Plumbing Fix', provider: 'QuickFix',      rating: 4, comment: 'Got the job done well. Arrived on time and fixed the leak completely. Pricing was reasonable.',        date: 'Mar 10', avatar: 'QF', avatarColor: 'from-[#3B82F6] to-[#14F1C6]' },
    { id: 3, service: 'Photography',  provider: 'Snap Studio',   rating: 5, comment: 'Stunning photos! Raj captured every moment perfectly. The turnaround was fast and the quality superb.', date: 'Mar 5',  avatar: 'SS', avatarColor: 'from-[#EC4899] to-[#7C5CFF]' },
  ];

  statusConfig: Record<string, { label: string; cls: string }> = {
    accepted:  { label: 'Confirmed', cls: 'bg-[#3B82F6]/15 text-blue-400 border-blue-500/20' },
    pending:   { label: 'Pending',   cls: 'bg-amber-500/15 text-amber-400 border-amber-500/20' },
    completed: { label: 'Completed', cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20' },
    cancelled: { label: 'Cancelled', cls: 'bg-red-500/15 text-red-400 border-red-500/20' },
  };

  setView(id: string) { this.activeView.set(id); this.sidebarOpen = false; }

  logout() { this.userService.logout(); this.router.navigate(['/']); }
}
