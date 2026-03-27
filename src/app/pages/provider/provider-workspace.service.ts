import { Injectable, signal, computed } from '@angular/core';

export interface ProviderStore {
  id: string;
  name: string;
  createdAt: string;
}

@Injectable({ providedIn: 'root' })
export class ProviderWorkspaceService {
  stores = signal<ProviderStore[]>([]);
  selectedStoreId = signal<string | null>(null);
  storeDropdownOpen = signal(false);

  selectedStore = computed(() =>
    this.stores().find(s => s.id === this.selectedStoreId()) ?? null
  );

  addStore(name: string) {
    const trimmed = name.trim();
    if (!trimmed) return;
    const createdAt = new Date().toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
    this.stores.update(arr => [
      { id: Date.now().toString(), name: trimmed, createdAt },
      ...arr,
    ]);
  }

  selectStore(id: string | null) {
    this.selectedStoreId.set(id);
    this.storeDropdownOpen.set(false);
  }
}
