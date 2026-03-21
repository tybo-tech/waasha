import { Component, EventEmitter, Input, Output, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';
import { Service } from '../../models/service.model';

@Component({
  selector: 'app-booking-modal',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div *ngIf="open" style="position:fixed;inset:0;background:rgba(17,28,33,0.55);display:grid;place-items:center;z-index:80;padding:1rem">
      <div class="card" style="width:min(620px, 100%);max-height:90vh;overflow:auto;padding:0">
        <div style="padding:1.25rem 1.25rem 0.75rem;border-bottom:1px solid var(--border);background:linear-gradient(135deg,var(--primary-light),#fff)">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:1rem">
          <h3>Book {{ selectedService?.name || 'Service' }}</h3>
          <button class="btn btn-ghost btn-sm" (click)="onClose()">Close</button>
        </div>

          <div style="display:flex;justify-content:space-between;gap:1rem;flex-wrap:wrap">
            <div>
              <p class="text-muted" style="font-size:0.85rem">Selected service</p>
              <strong style="display:block;margin-top:0.15rem">{{ selectedService?.name || 'Choose a service' }}</strong>
              <span class="text-muted" style="font-size:0.85rem">{{ selectedService?.duration_minutes || 30 }} mins</span>
            </div>
            <div style="text-align:right">
              <p class="text-muted" style="font-size:0.85rem">Estimated total</p>
              <strong style="font-size:1.2rem;color:var(--primary)">R{{ selectedService?.price || 0 }}</strong>
            </div>
          </div>
        </div>

        <form [formGroup]="form" (ngSubmit)="submit()" style="display:grid;gap:1rem;padding:1.25rem">
          <div>
            <label class="text-muted" style="display:block;margin-bottom:0.5rem">Customer name</label>
            <input formControlName="customerName" placeholder="Your full name" />
          </div>

          <div>
            <label class="text-muted" style="display:block;margin-bottom:0.5rem">Customer email</label>
            <input formControlName="customerEmail" type="email" placeholder="you@example.com" />
          </div>

          <div class="grid-2">
            <div>
              <label class="text-muted" style="display:block;margin-bottom:0.5rem">Date</label>
              <input type="date" formControlName="date" />
            </div>
            <div>
              <label class="text-muted" style="display:block;margin-bottom:0.5rem">From</label>
              <select formControlName="startTime">
                <option value="" disabled>Select start time</option>
                <option *ngFor="let slot of slots" [value]="slot">{{ slot }}</option>
              </select>
            </div>
          </div>

          <div class="grid-2">
            <div>
              <label class="text-muted" style="display:block;margin-bottom:0.5rem">To</label>
              <select formControlName="endTime">
                <option value="" disabled>Select end time</option>
                <option *ngFor="let slot of endSlots" [value]="slot">{{ slot }}</option>
              </select>
            </div>
            <div>
              <label class="text-muted" style="display:block;margin-bottom:0.5rem">Duration</label>
              <input [value]="selectedDurationLabel" readonly />
            </div>
          </div>

          <p *ngIf="form.hasError('invalidRange') && (form.controls.startTime.touched || form.controls.endTime.touched)"
             style="color:var(--destructive);font-size:0.85rem">
            End time must be later than start time.
          </p>

          <div>
            <label class="text-muted" style="display:block;margin-bottom:0.5rem">Notes (optional)</label>
            <textarea rows="3" formControlName="notes" placeholder="Any special requests?"></textarea>
          </div>

          <div class="card" style="padding:0.9rem 1rem;background:var(--muted)">
            <p style="font-weight:700;font-size:0.92rem">Booking reminder</p>
            <p class="text-muted" style="font-size:0.85rem;margin-top:0.25rem">
              You will receive confirmation for your selected slot once the booking is submitted.
            </p>
          </div>

          <div style="display:flex;justify-content:space-between;align-items:center;gap:1rem;flex-wrap:wrap">
            <div>
              <p class="text-muted" style="font-size:0.9rem">Total</p>
              <strong>R{{ selectedService?.price || 0 }}</strong>
            </div>
            <div style="display:flex;gap:0.6rem;flex-wrap:wrap">
              <button class="btn btn-outline" type="button" (click)="onClose()">Cancel</button>
              <button class="btn btn-primary" type="submit" [disabled]="form.invalid || !selectedService">Confirm booking</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  `,
})
export class BookingModalComponent {
  private readonly fb = inject(FormBuilder);

  @Input() open = false;
  @Input() selectedService?: Service;
  @Output() close = new EventEmitter<void>();
  @Output() confirm = new EventEmitter<{
    customerName: string;
    customerEmail: string;
    date: string;
    timeSlot: string;
    durationMinutes: number;
    notes?: string;
  }>();

  readonly slots = this.generateSlots('08:00', '20:00', 5);

  readonly form = this.fb.nonNullable.group(
    {
      customerName: ['', [Validators.required, Validators.minLength(2)]],
      customerEmail: ['', [Validators.required, Validators.email]],
      date: ['', Validators.required],
      startTime: ['', Validators.required],
      endTime: ['', Validators.required],
      notes: [''],
    },
    { validators: this.validateTimeRange.bind(this) }
  );

  get endSlots(): string[] {
    const start = this.form.controls.startTime.value;
    if (!start) {
      return this.slots;
    }

    const startMinutes = this.toMinutes(start);
    return this.slots.filter((slot) => this.toMinutes(slot) > startMinutes);
  }

  get selectedDurationLabel(): string {
    const start = this.form.controls.startTime.value;
    const end = this.form.controls.endTime.value;

    if (!start || !end) {
      return 'Select time range';
    }

    const minutes = this.toMinutes(end) - this.toMinutes(start);
    if (minutes <= 0) {
      return 'Invalid range';
    }

    return this.formatDuration(minutes);
  }

  onClose(): void {
    this.close.emit();
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();
    this.confirm.emit({
      customerName: raw.customerName,
      customerEmail: raw.customerEmail,
      date: raw.date,
      timeSlot: `${raw.startTime} - ${raw.endTime}`,
      durationMinutes: this.toMinutes(raw.endTime) - this.toMinutes(raw.startTime),
      notes: raw.notes,
    });
    this.form.reset({
      customerName: '',
      customerEmail: '',
      date: '',
      startTime: '',
      endTime: '',
      notes: '',
    });
  }

  private generateSlots(start: string, end: string, stepMinutes: number): string[] {
    const startMinutes = this.toMinutes(start);
    const endMinutes = this.toMinutes(end);
    const slots: string[] = [];

    for (let value = startMinutes; value <= endMinutes; value += stepMinutes) {
      slots.push(this.formatTime(value));
    }

    return slots;
  }

  private validateTimeRange(group: AbstractControl): ValidationErrors | null {
    const start = group.get('startTime')?.value;
    const end = group.get('endTime')?.value;

    if (!start || !end) {
      return null;
    }

    return this.toMinutes(end) > this.toMinutes(start) ? null : { invalidRange: true };
  }

  private toMinutes(value: string): number {
    const [hours, minutes] = value.split(':').map((part) => Number(part));
    return hours * 60 + minutes;
  }

  private formatTime(totalMinutes: number): string {
    const hours = Math.floor(totalMinutes / 60)
      .toString()
      .padStart(2, '0');
    const minutes = (totalMinutes % 60).toString().padStart(2, '0');
    return `${hours}:${minutes}`;
  }

  private formatDuration(minutes: number): string {
    const hours = Math.floor(minutes / 60);
    const remainder = minutes % 60;

    if (hours === 0) {
      return `${remainder}m`;
    }

    if (remainder === 0) {
      return `${hours}h`;
    }

    return `${hours}h ${remainder}m`;
  }
}
