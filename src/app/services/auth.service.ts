import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export type UserRole = 'customer' | 'provider' | 'admin';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private roleState = new BehaviorSubject<UserRole>('customer');
  readonly role$ = this.roleState.asObservable();

  setRole(role: UserRole): void {
    this.roleState.next(role);
  }

  get currentRole(): UserRole {
    return this.roleState.value;
  }
}
