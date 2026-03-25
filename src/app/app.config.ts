import { ApplicationConfig, provideBrowserGlobalErrorListeners, provideZoneChangeDetection } from '@angular/core';
import { provideRouter, withInMemoryScrolling } from '@angular/router';
import { provideHttpClient, withFetch } from '@angular/common/http';
import { provideAnimations } from '@angular/platform-browser/animations';
import { LUCIDE_ICONS, LucideIconProvider } from 'lucide-angular';
import {
  AlertCircle, ArrowLeft, ArrowRight, Building2, Check, CheckCircle, CheckCircle2,
  CheckSquare, ChevronDown, ChevronRight, ChevronUp, Clock, DollarSign, Edit, Eye,
  Facebook, FileText, Filter, Flame, Gauge, Globe, Hash, HelpCircle, Image, ImagePlus,
  LayoutDashboard, Loader, Loader2, Lock, LogIn, LogOut, Mail, Map, MapPin, Maximize2,
  Menu, MessageCircle, Package, Phone, PhoneCall, Plus, RefreshCw, RotateCcw, Save,
  Search, Send, Settings, Shield, ShieldCheck, ShoppingBag, ShoppingCart, Trash2,
  TrendingUp, Truck, User, UserCheck, UserCircle2, UserPlus, Users, Wallet, X, XCircle,
} from 'lucide-angular';

import { routes } from './app.routes';

export const appConfig: ApplicationConfig = {
  providers: [
    provideBrowserGlobalErrorListeners(),
    provideZoneChangeDetection({ eventCoalescing: true }),
    provideRouter(
      routes,
      withInMemoryScrolling({
        scrollPositionRestoration: 'top',
        anchorScrolling: 'enabled',
      })
    ),
    provideHttpClient(withFetch()),
    provideAnimations(),
    {
      provide: LUCIDE_ICONS,
      multi: true,
      useValue: new LucideIconProvider({
        AlertCircle, ArrowLeft, ArrowRight, Building2, Check, CheckCircle, CheckCircle2,
        CheckSquare, ChevronDown, ChevronRight, ChevronUp, Clock, DollarSign, Edit, Eye,
        Facebook, FileText, Filter, Flame, Gauge, Globe, Hash, HelpCircle, Image, ImagePlus,
        LayoutDashboard, Loader, Loader2, Lock, LogIn, LogOut, Mail, Map, MapPin, Maximize2,
        Menu, MessageCircle, Package, Phone, PhoneCall, Plus, RefreshCw, RotateCcw, Save,
        Search, Send, Settings, Shield, ShieldCheck, ShoppingBag, ShoppingCart, Trash2,
        TrendingUp, Truck, User, UserCheck, UserCircle2, UserPlus, Users, Wallet, X, XCircle,
      }),
    },
  ]
};
