import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  LucideAngularModule,
  LayoutDashboard, Users, Building2, Tag, Calendar, Star, Settings,
  Menu, X, Bell, LogOut, Search, Plus, TrendingUp, TrendingDown,
  CheckCircle, XCircle, Clock, ChevronRight, Shield, UserCheck,
  DollarSign, MoreHorizontal, Edit, Trash2, Eye,
  Scissors, Wrench, Sparkles, Dumbbell, Zap, Car,
  Home, Heart, Camera, Music, Briefcase, Truck, AlertTriangle,
} from 'lucide-angular';
import { UserService } from '../../../services/user.service';
import { CollectionDataService } from '../../../services/collection.data.service';
import { CollectionNames, ICollectionData } from '../../../models/ICollection';
import { CategoryData } from '../../../models/category.model';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, LucideAngularModule],
  templateUrl: './admin-dashboard.component.html',
})
export class AdminDashboardComponent {
  private userService = inject(UserService);
  private router = inject(Router);
  private categoryService = inject(CollectionDataService<CategoryData>);

  // Icons
  readonly LayoutDashboard = LayoutDashboard; readonly Users = Users;
  readonly Building2 = Building2; readonly Tag = Tag;
  readonly Calendar = Calendar; readonly Star = Star;
  readonly Settings = Settings; readonly Menu = Menu; readonly X = X;
  readonly Bell = Bell; readonly LogOut = LogOut; readonly Search = Search;
  readonly Plus = Plus; readonly TrendingUp = TrendingUp; readonly TrendingDown = TrendingDown;
  readonly CheckCircle = CheckCircle; readonly XCircle = XCircle; readonly Clock = Clock;
  readonly ChevronRight = ChevronRight; readonly Shield = Shield; readonly UserCheck = UserCheck;
  readonly DollarSign = DollarSign; readonly MoreHorizontal = MoreHorizontal;
  readonly Edit = Edit; readonly Trash2 = Trash2; readonly Eye = Eye;
  readonly AlertTriangle = AlertTriangle;

  sidebarOpen = false;
  activeView = signal<string>('overview');
  searchQuery = '';

  // ── Categories ──────────────────────────────────────────────────────────────
  realCategories: ICollectionData<CategoryData>[] = [];
  categoriesLoading = false;
  showCategoryModal = false;
  savingCategory = false;
  editingCategory: ICollectionData<CategoryData> | null = null;

  categoryFormData = {
    name: '',
    slug: '',
    icon: 'tag',
    description: '',
    color: '#3B82F6',
    parent_id: 0,
  };

  readonly iconOptions = [
    { key: 'scissors',  icon: Scissors  },
    { key: 'wrench',    icon: Wrench    },
    { key: 'sparkles',  icon: Sparkles  },
    { key: 'dumbbell',  icon: Dumbbell  },
    { key: 'car',       icon: Car       },
    { key: 'zap',       icon: Zap       },
    { key: 'tag',       icon: Tag       },
    { key: 'home',      icon: Home      },
    { key: 'heart',     icon: Heart     },
    { key: 'camera',    icon: Camera    },
    { key: 'music',     icon: Music     },
    { key: 'briefcase', icon: Briefcase },
    { key: 'truck',     icon: Truck     },
    { key: 'star',      icon: Star      },
  ];

  readonly iconMap: Record<string, any> = Object.fromEntries(
    this.iconOptions.map(o => [o.key, o.icon])
  );

  readonly colorOptions = [
    '#3B82F6', '#14F1C6', '#7C5CFF', '#22C55E',
    '#EF4444', '#F59E0B', '#EC4899', '#FBBF24',
  ];

  hexToRgba(hex: string, alpha: number): string {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  loadCategories() {
    this.categoriesLoading = true;
    this.categoryService.getDataByCollectionId(CollectionNames.Categories).subscribe({
      next: data => {
        this.realCategories = data;
        this.categoriesLoading = false;
      },
      error: () => { this.categoriesLoading = false; },
    });
  }

  openAddCategory() {
    this.editingCategory = null;
    this.categoryFormData = { name: '', slug: '', icon: 'tag', description: '', color: '#3B82F6', parent_id: 0 };
    this.showCategoryModal = true;
  }

  openEditCategory(cat: ICollectionData<CategoryData>) {
    this.editingCategory = cat;
    this.categoryFormData = {
      name: cat.data.name,
      slug: cat.data.slug,
      icon: cat.data.icon,
      description: cat.data.description,
      color: cat.data.color,
      parent_id: cat.parent_id,
    };
    this.showCategoryModal = true;
  }

  closeModal() {
    this.showCategoryModal = false;
    this.editingCategory = null;
  }

  onNameInput() {
    this.categoryFormData.slug = this.categoryFormData.name
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
  }

  saveCategory() {
    if (!this.categoryFormData.name) return;
    this.savingCategory = true;

    const payload: ICollectionData<CategoryData> = {
      id: this.editingCategory?.id ?? 0,
      parent_id: this.categoryFormData.parent_id,
      website_id: CollectionNames.WebsiteId,
      collection_id: CollectionNames.Categories,
      data: {
        name: this.categoryFormData.name,
        slug: this.categoryFormData.slug,
        icon: this.categoryFormData.icon,
        description: this.categoryFormData.description,
        color: this.categoryFormData.color,
      },
    };

    const request$ = this.editingCategory
      ? this.categoryService.updateData(payload)
      : this.categoryService.addData(payload);

    request$.subscribe({
      next: () => {
        this.savingCategory = false;
        this.closeModal();
        this.loadCategories();
      },
      error: () => { this.savingCategory = false; },
    });
  }

  deleteCategory(id: number) {
    if (!confirm('Delete this category?')) return;
    this.categoryService.deleteData(id).subscribe(() => this.loadCategories());
  }

  // ── End Categories ───────────────────────────────────────────────────────────

  get currentUser() { return this.userService.getUser; }

  navItems = [
    { id: 'overview',   label: 'Overview',   icon: LayoutDashboard },
    { id: 'users',      label: 'Users',       icon: Users           },
    { id: 'providers',  label: 'Providers',   icon: Building2       },
    { id: 'categories', label: 'Categories',  icon: Tag             },
    { id: 'bookings',   label: 'Bookings',    icon: Calendar        },
  ];

  stats = [
    { label: 'Total Users',       value: '2,341', trend: '+12% this month', up: true,  icon: Users,      color: '#3B82F6', bg: 'rgba(59,130,246,0.1)'  },
    { label: 'Active Providers',  value: '284',   trend: '3 pending review', up: true, icon: Building2,  color: '#14F1C6', bg: 'rgba(20,241,198,0.1)'  },
    { label: 'Monthly Bookings',  value: '1,890', trend: '+18% vs last month', up: true, icon: Calendar, color: '#7C5CFF', bg: 'rgba(124,92,255,0.1)' },
    { label: 'Platform Revenue',  value: 'R 48k', trend: '+22% vs last month', up: true, icon: DollarSign, color: '#22C55E', bg: 'rgba(34,197,94,0.1)' },
  ];

  pendingProviders = [
    { id: 1, name: 'Elite Barbers SA',    category: 'Hair & Beauty',  phone: '+27 82 345 6789', submitted: '2 days ago',  avatar: 'EB', avatarColor: 'from-[#7C5CFF] to-[#3B82F6]' },
    { id: 2, name: 'QuickFix Plumbing',   category: 'Home Services',  phone: '+27 71 234 5678', submitted: '1 day ago',   avatar: 'QF', avatarColor: 'from-[#3B82F6] to-[#14F1C6]' },
    { id: 3, name: 'Shine Clean Co.',     category: 'Cleaning',       phone: '+27 83 456 7890', submitted: '3 hours ago', avatar: 'SC', avatarColor: 'from-[#14F1C6] to-[#22C55E]' },
  ];

  mockUsers = [
    { id: 1, name: 'Sarah Mitchell',  email: 'sarah@email.com',  role: 'client',           status: 'active',    joined: '2 days ago',  avatar: 'SM', avatarColor: 'from-[#3B82F6] to-[#14F1C6]' },
    { id: 2, name: 'James Khumalo',   email: 'james@email.com',  role: 'service_provider', status: 'pending',   joined: '3 days ago',  avatar: 'JK', avatarColor: 'from-[#7C5CFF] to-[#3B82F6]' },
    { id: 3, name: 'Priya Dlamini',   email: 'priya@email.com',  role: 'client',           status: 'active',    joined: '4 days ago',  avatar: 'PD', avatarColor: 'from-[#14F1C6] to-[#22C55E]' },
    { id: 4, name: 'Thabo Nkosi',     email: 'thabo@email.com',  role: 'service_provider', status: 'active',    joined: '5 days ago',  avatar: 'TN', avatarColor: 'from-[#F59E0B] to-[#EF4444]' },
    { id: 5, name: 'Emma Wilson',     email: 'emma@email.com',   role: 'client',           status: 'active',    joined: '1 week ago',  avatar: 'EW', avatarColor: 'from-[#EC4899] to-[#7C5CFF]' },
    { id: 6, name: 'Sipho Zulu',      email: 'sipho@email.com',  role: 'client',           status: 'suspended', joined: '2 weeks ago', avatar: 'SZ', avatarColor: 'from-[#6B7280] to-[#374151]' },
  ];

  mockBookings = [
    { id: 'BK-001', service: "Women's Haircut",  customer: 'Sarah M.',  provider: 'Glam Studio',   date: 'Today, 2:00 PM',       status: 'in_progress', price: 180  },
    { id: 'BK-002', service: 'Home Cleaning',    customer: 'James K.',  provider: 'CleanPro',      date: 'Today, 9:00 AM',       status: 'completed',   price: 350  },
    { id: 'BK-003', service: 'Beard Trim',       customer: 'Thabo N.',  provider: 'Elite Barbers', date: 'Tomorrow, 11:00 AM',   status: 'accepted',    price: 80   },
    { id: 'BK-004', service: 'Plumbing Fix',     customer: 'Emma W.',   provider: 'QuickFix',      date: 'Mar 18, 3:00 PM',      status: 'pending',     price: 450  },
    { id: 'BK-005', service: 'Photography',      customer: 'Priya D.',  provider: 'Snap Studio',   date: 'Mar 20, 10:00 AM',     status: 'accepted',    price: 1200 },
  ];

  categories = [
    { name: 'Beauty & Salons',  services: 124, icon: Scissors,  color: '#7C5CFF', bg: 'rgba(124,92,255,0.12)' },
    { name: 'Home Repairs',     services: 87,  icon: Wrench,    color: '#3B82F6', bg: 'rgba(59,130,246,0.12)'  },
    { name: 'Cleaning',         services: 63,  icon: Sparkles,  color: '#14F1C6', bg: 'rgba(20,241,198,0.12)'  },
    { name: 'Fitness',          services: 41,  icon: Dumbbell,  color: '#22C55E', bg: 'rgba(34,197,94,0.12)'   },
    { name: 'Automotive',       services: 35,  icon: Car,       color: '#F59E0B', bg: 'rgba(245,158,11,0.12)'  },
    { name: 'Electrical',       services: 28,  icon: Zap,       color: '#FBBF24', bg: 'rgba(251,191,36,0.12)'  },
  ];

  statusConfig: Record<string, { label: string; cls: string }> = {
    active:      { label: 'Active',      cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20' },
    pending:     { label: 'Pending',     cls: 'bg-amber-500/15   text-amber-400   border-amber-500/20'   },
    suspended:   { label: 'Suspended',   cls: 'bg-red-500/15     text-red-400     border-red-500/20'     },
    in_progress: { label: 'In Progress', cls: 'bg-[#7C5CFF]/15   text-purple-400  border-purple-500/20'  },
    completed:   { label: 'Completed',   cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20' },
    accepted:    { label: 'Accepted',    cls: 'bg-[#3B82F6]/15   text-blue-400    border-blue-500/20'    },
    cancelled:   { label: 'Cancelled',   cls: 'bg-red-500/15     text-red-400     border-red-500/20'     },
  };

  setView(id: string) {
    this.activeView.set(id);
    this.sidebarOpen = false;
    if (id === 'categories' && this.realCategories.length === 0) {
      this.loadCategories();
    }
  }

  logout() {
    this.userService.logout();
    this.router.navigate(['/']);
  }
}
