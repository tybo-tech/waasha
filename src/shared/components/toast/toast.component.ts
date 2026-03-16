import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { LucideAngularModule, CheckCircle, AlertCircle, Info, X } from 'lucide-angular';
import { ToastService, Toast } from './toast.service';

@Component({
  selector: 'app-toast',
  standalone: true,
  imports: [CommonModule, LucideAngularModule],
  template: `
    <div
      aria-live="polite"
      class="fixed bottom-5 right-5 z-[9999] flex flex-col gap-2.5 pointer-events-none"
      style="max-width: 360px; width: calc(100vw - 2.5rem)"
    >
      @for (toast of svc.toasts(); track toast.id) {
        <div
          [class]="containerClass(toast)"
          class="flex items-start gap-3 rounded-2xl px-4 py-3.5 shadow-lg pointer-events-auto
                 animate-[slideUp_0.2s_ease-out]"
        >
          <lucide-icon
            [img]="iconFor(toast)"
            [size]="18"
            [class]="iconClass(toast)"
            class="flex-shrink-0 mt-0.5"
          ></lucide-icon>
          <p class="flex-1 text-sm font-medium leading-snug">{{ toast.message }}</p>
          <button
            (click)="svc.dismiss(toast.id)"
            class="flex-shrink-0 opacity-50 hover:opacity-100 transition"
            aria-label="Dismiss"
          >
            <lucide-icon [img]="X" [size]="15"></lucide-icon>
          </button>
        </div>
      }
    </div>
  `,
  styles: [`
    @keyframes slideUp {
      from { opacity: 0; transform: translateY(12px); }
      to   { opacity: 1; transform: translateY(0); }
    }
  `],
})
export class ToastComponent {
  readonly svc = inject(ToastService);

  readonly CheckCircle = CheckCircle;
  readonly AlertCircle = AlertCircle;
  readonly Info = Info;
  readonly X = X;

  iconFor(toast: Toast) {
    return toast.type === 'success' ? this.CheckCircle
         : toast.type === 'error'   ? this.AlertCircle
         : this.Info;
  }

  containerClass(toast: Toast): string {
    return toast.type === 'success' ? 'bg-green-50  border border-green-200  text-green-800'
         : toast.type === 'error'   ? 'bg-red-50    border border-red-200    text-red-800'
         :                            'bg-blue-50   border border-blue-200   text-blue-800';
  }

  iconClass(toast: Toast): string {
    return toast.type === 'success' ? 'text-green-500'
         : toast.type === 'error'   ? 'text-red-500'
         :                            'text-blue-500';
  }
}
