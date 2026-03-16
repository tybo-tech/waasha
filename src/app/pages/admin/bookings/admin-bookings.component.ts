import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, TrendingUp, TrendingDown } from 'lucide-angular';

@Component({
  selector: 'app-admin-bookings',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div class="rounded-2xl border border-white/5 overflow-hidden" style="background-color:#121821">
      <div class="flex flex-col sm:flex-row sm:items-center gap-3 px-5 py-4 border-b border-white/5">
        <h2 class="text-white/80 font-semibold text-sm flex-1">All Bookings</h2>
        <div class="flex items-center gap-2 flex-wrap">
          @for (st of filterStates; track st.value) {
            <button (click)="activeFilter = st.value"
                    class="px-2.5 py-1 rounded-lg text-xs border transition cursor-pointer"
                    [ngClass]="activeFilter === st.value
                      ? 'border-[#3B82F6]/40 bg-[#3B82F6]/10 text-[#3B82F6]'
                      : 'border-white/8 text-white/40 hover:bg-white/5 hover:text-white/60'">
              {{ st.label }}
            </button>
          }
        </div>
      </div>

      <!-- Mobile cards -->
      <div class="sm:hidden divide-y divide-white/4">
        @for (b of filtered; track b.id) {
          <div class="px-4 py-4">
            <div class="flex items-start justify-between mb-1">
              <p class="text-white/80 text-sm font-medium">{{ b.service }}</p>
              <span class="text-xs px-2 py-0.5 rounded-full border font-medium ml-2 flex-shrink-0"
                    [ngClass]="statusConfig[b.status]?.cls">
                {{ statusConfig[b.status]?.label }}
              </span>
            </div>
            <p class="text-white/40 text-xs">{{ b.customer }} → {{ b.provider }}</p>
            <div class="flex items-center justify-between mt-2">
              <p class="text-white/25 text-xs">{{ b.date }}</p>
              <p class="text-white/60 text-sm font-semibold">R {{ b.price }}</p>
            </div>
          </div>
        }
      </div>

      <!-- Desktop table -->
      <div class="hidden sm:block overflow-x-auto">
        <table class="w-full text-sm">
          <thead>
            <tr class="border-b border-white/5">
              <th class="text-left text-white/30 text-xs font-medium px-5 py-3">Booking ID</th>
              <th class="text-left text-white/30 text-xs font-medium px-4 py-3">Service</th>
              <th class="text-left text-white/30 text-xs font-medium px-4 py-3">Customer</th>
              <th class="text-left text-white/30 text-xs font-medium px-4 py-3">Date</th>
              <th class="text-left text-white/30 text-xs font-medium px-4 py-3">Status</th>
              <th class="text-right text-white/30 text-xs font-medium px-5 py-3">Amount</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-white/4">
            @for (b of filtered; track b.id) {
              <tr class="hover:bg-white/2 transition">
                <td class="px-5 py-3.5 text-white/40 text-xs font-mono">{{ b.id }}</td>
                <td class="px-4 py-3.5">
                  <p class="text-white/80 font-medium text-sm">{{ b.service }}</p>
                  <p class="text-white/30 text-xs">{{ b.provider }}</p>
                </td>
                <td class="px-4 py-3.5 text-white/60 text-sm">{{ b.customer }}</td>
                <td class="px-4 py-3.5 text-white/40 text-xs">{{ b.date }}</td>
                <td class="px-4 py-3.5">
                  <span class="text-xs px-2 py-0.5 rounded-full border font-medium"
                        [ngClass]="statusConfig[b.status]?.cls">
                    {{ statusConfig[b.status]?.label }}
                  </span>
                </td>
                <td class="px-5 py-3.5 text-right text-white/70 font-semibold text-sm">R {{ b.price }}</td>
              </tr>
            }
          </tbody>
        </table>
      </div>
    </div>
  `,
})
export class AdminBookingsComponent {
  activeFilter = 'all';

  filterStates = [
    { value: 'all',        label: 'All'         },
    { value: 'pending',    label: 'Pending'     },
    { value: 'accepted',   label: 'Accepted'    },
    { value: 'in_progress',label: 'In Progress' },
    { value: 'completed',  label: 'Completed'   },
    { value: 'cancelled',  label: 'Cancelled'   },
  ];

  mockBookings = [
    { id: 'BK-001', service: "Women's Haircut", customer: 'Sarah M.',  provider: 'Glam Studio',   date: 'Today, 2:00 PM',     status: 'in_progress', price: 180  },
    { id: 'BK-002', service: 'Home Cleaning',   customer: 'James K.',  provider: 'CleanPro',      date: 'Today, 9:00 AM',     status: 'completed',   price: 350  },
    { id: 'BK-003', service: 'Beard Trim',      customer: 'Thabo N.',  provider: 'Elite Barbers', date: 'Tomorrow, 11:00 AM', status: 'accepted',    price: 80   },
    { id: 'BK-004', service: 'Plumbing Fix',    customer: 'Emma W.',   provider: 'QuickFix',      date: 'Mar 18, 3:00 PM',    status: 'pending',     price: 450  },
    { id: 'BK-005', service: 'Photography',     customer: 'Priya D.',  provider: 'Snap Studio',   date: 'Mar 20, 10:00 AM',   status: 'accepted',    price: 1200 },
  ];

  get filtered() {
    if (this.activeFilter === 'all') return this.mockBookings;
    return this.mockBookings.filter(b => b.status === this.activeFilter);
  }

  statusConfig: Record<string, { label: string; cls: string }> = {
    pending:     { label: 'Pending',     cls: 'bg-amber-500/15 text-amber-400 border-amber-500/20'      },
    accepted:    { label: 'Accepted',    cls: 'bg-[#3B82F6]/15 text-blue-400 border-blue-500/20'        },
    in_progress: { label: 'In Progress', cls: 'bg-[#7C5CFF]/15 text-purple-400 border-purple-500/20'    },
    completed:   { label: 'Completed',   cls: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/20'},
    cancelled:   { label: 'Cancelled',   cls: 'bg-red-500/15 text-red-400 border-red-500/20'            },
  };
}
