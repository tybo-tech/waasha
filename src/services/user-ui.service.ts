import { Injectable, signal } from '@angular/core';
import { User, initUser } from '../models/User';

export type UserFormMode = 'create' | 'edit';

@Injectable({ providedIn: 'root' })
export class UserUiService {
  isOpen = signal(false);
  mode = signal<UserFormMode>('create');
  currentUser = signal<User | null>(null);

  openCreate() {
    this.mode.set('create');
    this.currentUser.set(null);
    this.isOpen.set(true);
  }

  openEdit(user: User) {
    this.mode.set('edit');
    this.currentUser.set({ ...user });
    this.isOpen.set(true);
  }

  close() {
    this.isOpen.set(false);
    this.currentUser.set(null);
  }
}
