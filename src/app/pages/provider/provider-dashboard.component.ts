import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink } from '@angular/router';
import {
  LucideAngularModule,
  LayoutDashboard, Briefcase, Calendar, Star, TrendingUp, User, Settings,
  Menu, X, Bell, LogOut, Plus, Clock, CheckCircle, Edit, Trash2,
  ChevronRight, DollarSign, MapPin, MoreHorizontal, TrendingDown, BarChart2,
} from 'lucide-angular';
import { UserService } from '../../../services/user.service';
import { ProviderServicesComponent } from './services/provider-services.component';
import { ProviderBookingsComponent } from './bookings/provider-bookings.component';
import { ProviderSettingsComponent } from './settings/provider-settings.component';

@Component({
  selector: 'app-provider-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, LucideAngularModule, ProviderServicesComponent, ProviderBookingsComponent, ProviderSettingsComponent],
  templateUrl: './provider-dashboard.component.html',
})
export class ProviderDashboardComponent {
  private userService = inject(UserService);
  private router = inject(Router);

  readonly LayoutDashboard = LayoutDashboard; readonly Briefcase = Briefcase;
  readonly Calendar = Calendar; readonly Star = Star; readonly TrendingUp = TrendingUp;
  readonly User = User; readonly Settings = Settings; readonly Menu = Menu; readonly X = X;
  readonly Bell = Bell; readonly LogOut = LogOut; readonly Plus = Plus; readonly Clock = Clock;
  readonly CheckCircle = CheckCircle; readonly Edit = Edit; readonly Trash2 = Trash2;
  readonly ChevronRight = ChevronRight; readonly DollarSign = DollarSign; readonly MapPin = MapPin;
  readonly MoreHorizontal = MoreHorizontal; readonly TrendingDown = TrendingDown; readonly BarChart2 = BarChart2;

  sidebarOpen = false;
  activeView = signal<string>('overview');

  get currentUser() { return this.userService.getUser; }

  navItems = [
    { id: 'overview',  label: 'Overview',     icon: LayoutDashboard },
    { id: 'services',  label: 'My Services',   icon: Briefcase       },
    { id: 'bookings',  label: 'Bookings',      icon: Calendar        },
    { id: 'reviews',   label: 'Reviews',       icon: Star            },
    { id: 'analytics', label: 'Analytics',     icon: BarChart2       },
    { id: 'settings',  label: 'Settings',      icon: Settings        },
  ];

  stats = [
    { label: 'Upcoming Bookings', value: '8',         trend: '+3 this week',            up: true,  icon: Calendar,    color: '#3B82F6', bg: 'rgba(59,130,246,0.1)'  },
    { label: 'Active Services',   value: '12',        trend: '2 pending review',         up: true,  icon: Briefcase,   color: '#14F1C6', bg: 'rgba(20,241,198,0.1)'  },
    { label: 'Average Rating',    value: '4.8',       trend: 'from 94 reviews',          up: true,  icon: Star,        color: '#F59E0B', bg: 'rgba(245,158,11,0.1)'  },
    { label: 'This Month',        value: 'R 12,400',  trend: '+R 2,100 vs last month',   up: true,  icon: DollarSign,  color: '#22C55E', bg: 'rgba(34,197,94,0.1)'   },
  ];

  upcomingBookings = [
    { id: 'BK-010', customer: 'Sarah M.',   service: "Women's Haircut", date: 'Today',    time: '2:00 PM',  status: 'in_progress', price: 180, avatar: 'SM', avatarColor: 'from-[#3B82F6] to-[#14F1C6]' },
    { id: 'BK-011', customer: 'Emma W.',    service: 'Hair Coloring',   date: 'Today',    time: '4:30 PM',  status: 'accepted',    price: 280, avatar: 'EW', avatarColor: 'from-[#EC4899] to-[#7C5CFF]' },
    { id: 'BK-012', customer: 'Priya D.',   service: 'Nail Extensions', date: 'Tomorrow', time: '10:00 AM', status: 'accepted',    price: 320, avatar: 'PD', avatarColor: 'from-[#14F1C6] to-[#22C55E]' },
    { id: 'BK-013', customer: 'Linda K.',   service: "Men's Haircut",   date: 'Tomorrow', time: '2:00 PM',  status: 'pending',     price: 120, avatar: 'LK', avatarColor: 'from-[#F59E0B] to-[#EF4444]' },
  ];

  services = [
    { id: 1, title: "Men's Haircut",   category: 'Hair',  price: 120, duration: 30,  rating: 4.9, bookings: 284, active: true  },
    { id: 2, title: 'Beard Trim',      category: 'Hair',  price: 80,  duration: 20,  rating: 4.7, bookings: 167, active: true  },
    { id: 3, title: 'Hair Coloring',   category: 'Hair',  price: 280, duration: 90,  rating: 4.8, bookings: 95,  active: true  },
    { id: 4, title: 'Hot Towel Shave', category: 'Hair',  price: 100, duration: 25,  rating: 4.9, bookings: 112, active: false },
  ];

  allBookings = [
    { id: 'BK-010', customer: 'Sarah M.',  service: "Women's Haircut", date: 'Today, 2:00 PM',       status: 'in_progress', price: 180 },
    { id: 'BK-011', customer: 'Emma W.',   service: 'Hair Coloring',   date: 'Today, 4:30 PM',       status: 'accepted',    price: 280 },
    { id: 'BK-012', customer: 'Priya D.',  service: 'Nail Extensions', date: 'Tomorrow, 10:00 AM',   status: 'accepted',    price: 320 },
    { id: 'BK-013', customer: 'Linda K.',  service: "Men's Haircut",   date: 'Tomorrow, 2:00 PM',    status: 'pending',     price: 120 },
    { id: 'BK-008', customer: 'Thabo N.',  service: 'Beard Trim',      date: 'Mar 15, 11:00 AM',     status: 'completed',   price: 80  },
    { id: 'BK-007', customer: 'James K.',  service: "Men's Haircut",   date: 'Mar 14, 3:00 PM',      status: 'completed',   price: 120 },
  ];

  reviews = [
    { id: 1, customer: 'Sarah M.',  service: "Women's Haircut", rating: 5, comment: 'Absolutely loved my hair! The stylist was professional and listened to exactly what I wanted. Will definitely be back!', date: '2 days ago', avatar: 'SM', avatarColor: 'from-[#3B82F6] to-[#14F1C6]' },
    { id: 2, customer: 'James K.',  service: 'Beard Trim',      rating: 5, comment: 'Best barber in the area. Always on time and delivers perfect results every single time. Highly recommend.', date: '4 days ago', avatar: 'JK', avatarColor: 'from-[#7C5CFF] to-[#3B82F6]' },
    { id: 3, customer: 'Emma W.',   service: 'Hair Coloring',   rating: 4, comment: 'Great result! Took a bit longer than expected but the quality was absolutely worth the wait. Stunning colour.', date: '1 week ago', avatar: 'EW', avatarColor: 'from-[#EC4899] to-[#7C5CFF]' },
  ];

  monthlyRevenue = [
    { month: 'Oct', value: 8400  },
    { month: 'Nov', value: 9200  },
    { month: 'Dec', value: 11100 },
    { month: 'Jan', value: 10300 },
    { month: 'Feb', value: 10300 },
    { month: 'Mar', value: 12400 },
  ];

  statusConfig: Record<string, { label: string; cls: string }> = {
    in_progress: { label: 'In Progress', cls: 'bg-[#7C5CFF]/15 text-purple-400 border-purple-500/20'  },
    completed:   { label: 'Completed',   cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20' },
    accepted:    { label: 'Accepted',    cls: 'bg-[#3B82F6]/15 text-blue-400 border-blue-500/20'       },
    pending:     { label: 'Pending',     cls: 'bg-amber-500/15 text-amber-400 border-amber-500/20'     },
    cancelled:   { label: 'Cancelled',   cls: 'bg-red-500/15 text-red-400 border-red-500/20'           },
  };

  get maxRevenue() { return Math.max(...this.monthlyRevenue.map(m => m.value)); }

  setView(id: string) { this.activeView.set(id); this.sidebarOpen = false; }

  logout() { this.userService.logout(); this.router.navigate(['/']); }
}
