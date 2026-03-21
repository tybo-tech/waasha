import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';

@Component({
  selector: 'app-become-provider',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <section class="section">
      <div class="container" style="max-width:860px">
        <h2>Become a Provider</h2>
        <p class="text-muted" style="margin-bottom:1.5rem">Complete the 3-step onboarding to join Waasha.</p>

        <div class="tabs" style="margin-bottom:1rem">
          <button class="tab" [class.active]="step === 1" type="button">Step 1</button>
          <button class="tab" [class.active]="step === 2" type="button">Step 2</button>
          <button class="tab" [class.active]="step === 3" type="button">Step 3</button>
        </div>

        <form [formGroup]="form" class="card" style="display:grid;gap:1.25rem">
          <div *ngIf="step === 1" style="display:grid;gap:0.8rem">
            <h3>Choose your path</h3>
            <label><input type="radio" formControlName="path" value="independent" /> Independent Provider</label>
            <label><input type="radio" formControlName="path" value="centre_staff" /> Training Centre Staff</label>
            <label><input type="radio" formControlName="path" value="open_centre" /> Open a Centre</label>
          </div>

          <div *ngIf="step === 2" class="grid-2">
            <div>
              <label class="text-muted" style="display:block;margin-bottom:0.4rem">Business Name</label>
              <input formControlName="businessName" />
            </div>
            <div>
              <label class="text-muted" style="display:block;margin-bottom:0.4rem">Owner Email</label>
              <input formControlName="ownerEmail" type="email" />
            </div>
            <div>
              <label class="text-muted" style="display:block;margin-bottom:0.4rem">Phone</label>
              <input formControlName="phone" />
            </div>
            <div>
              <label class="text-muted" style="display:block;margin-bottom:0.4rem">City</label>
              <input formControlName="city" />
            </div>
            <div style="grid-column:1/-1">
              <label class="text-muted" style="display:block;margin-bottom:0.4rem">Description</label>
              <textarea rows="4" formControlName="description"></textarea>
            </div>
          </div>

          <div *ngIf="step === 3" class="grid-2">
            <div>
              <label class="text-muted" style="display:block;margin-bottom:0.4rem">Open Time</label>
              <input formControlName="openTime" type="time" />
            </div>
            <div>
              <label class="text-muted" style="display:block;margin-bottom:0.4rem">Close Time</label>
              <input formControlName="closeTime" type="time" />
            </div>
            <div>
              <label class="text-muted" style="display:block;margin-bottom:0.4rem">Working Days</label>
              <select formControlName="workingDays">
                <option value="mon-sat">Monday to Saturday</option>
                <option value="mon-sun">Monday to Sunday</option>
                <option value="weekends">Weekends only</option>
              </select>
            </div>
          </div>

          <div style="display:flex;justify-content:space-between;gap:0.75rem">
            <button class="btn btn-outline" type="button" (click)="prev()" [disabled]="step === 1">Back</button>
            <button *ngIf="step < 3" class="btn btn-primary" type="button" (click)="next()">Continue</button>
            <button *ngIf="step === 3" class="btn btn-accent" type="button" (click)="submit()">Submit application</button>
          </div>
        </form>

        <div *ngIf="submitted" class="card" style="margin-top:1rem;background:var(--primary-light)">
          <h3>Application submitted</h3>
          <p class="text-muted">Thanks, we will review your profile and contact you shortly.</p>
        </div>
      </div>
    </section>
  `,
})
export class BecomeProviderComponent {
  private readonly fb = inject(FormBuilder);

  step = 1;
  submitted = false;

  readonly form = this.fb.nonNullable.group({
    path: 'independent',
    businessName: ['', Validators.required],
    ownerEmail: ['', [Validators.required, Validators.email]],
    phone: ['', Validators.required],
    city: ['', Validators.required],
    description: [''],
    openTime: ['08:00', Validators.required],
    closeTime: ['17:00', Validators.required],
    workingDays: ['mon-sat', Validators.required],
  });

  next(): void {
    this.step = Math.min(this.step + 1, 3);
  }

  prev(): void {
    this.step = Math.max(this.step - 1, 1);
  }

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.submitted = true;
  }
}
