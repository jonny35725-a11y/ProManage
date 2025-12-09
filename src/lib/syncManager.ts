import { supabase } from './supabase';
import { offlineStorage, PendingOperation } from './offlineStorage';

class SyncManager {
  private syncInProgress = false;
  private onlineStatusCallbacks: ((isOnline: boolean) => void)[] = [];

  constructor() {
    if (typeof window !== 'undefined') {
      window.addEventListener('online', () => this.handleOnline());
      window.addEventListener('offline', () => this.handleOffline());

      if ('serviceWorker' in navigator && 'SyncManager' in window) {
        navigator.serviceWorker.ready.then(registration => {
          return (registration as any).sync.register('sync-data');
        }).catch(err => console.log('Background sync registration failed:', err));
      }
    }
  }

  isOnline(): boolean {
    return typeof navigator !== 'undefined' ? navigator.onLine : true;
  }

  onOnlineStatusChange(callback: (isOnline: boolean) => void) {
    this.onlineStatusCallbacks.push(callback);
    return () => {
      this.onlineStatusCallbacks = this.onlineStatusCallbacks.filter(cb => cb !== callback);
    };
  }

  private handleOnline() {
    console.log('Connection restored, syncing data...');
    this.onlineStatusCallbacks.forEach(cb => cb(true));
    this.syncPendingOperations();
  }

  private handleOffline() {
    console.log('Connection lost, working offline...');
    this.onlineStatusCallbacks.forEach(cb => cb(false));
  }

  async syncPendingOperations(): Promise<void> {
    if (this.syncInProgress || !this.isOnline()) return;

    this.syncInProgress = true;
    try {
      const pendingOps = await offlineStorage.getPendingOperations();
      console.log(`Syncing ${pendingOps.length} pending operations...`);

      for (const op of pendingOps) {
        try {
          await this.executePendingOperation(op);
        } catch (error) {
          console.error('Failed to sync operation:', op, error);
        }
      }

      await offlineStorage.clearPendingOperations();
      console.log('Sync completed successfully');

      await this.syncDataFromServer();
    } catch (error) {
      console.error('Sync failed:', error);
    } finally {
      this.syncInProgress = false;
    }
  }

  private async executePendingOperation(op: PendingOperation): Promise<void> {
    const { table, type, data } = op;

    switch (type) {
      case 'insert':
        await supabase.from(table).insert(data);
        break;
      case 'update':
        await supabase.from(table).update(data).eq('id', data.id);
        break;
      case 'delete':
        await supabase.from(table).delete().eq('id', data.id);
        break;
    }
  }

  async syncDataFromServer(): Promise<void> {
    if (!this.isOnline()) return;

    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;

      const tables = [
        'projects',
        'employees',
        'documents',
        'change_orders',
        'maintenance_plans',
        'medarbeidersamtaler'
      ];

      for (const table of tables) {
        try {
          const { data, error } = await supabase
            .from(table)
            .select('*')
            .order('created_at', { ascending: false });

          if (error) throw error;

          if (data && data.length > 0) {
            await offlineStorage.setAll(table, data);
            await offlineStorage.setLastSyncTime(table, Date.now());
          }
        } catch (error) {
          console.error(`Failed to sync ${table}:`, error);
        }
      }

      console.log('Data synced from server');
    } catch (error) {
      console.error('Failed to sync data from server:', error);
    }
  }

  async addOperation(
    type: 'insert' | 'update' | 'delete',
    table: string,
    data: any
  ): Promise<void> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    await offlineStorage.addPendingOperation({
      type,
      table,
      data,
      timestamp: Date.now(),
      userId: user.id
    });

    switch (type) {
      case 'insert':
      case 'update':
        await offlineStorage.set(table, data);
        break;
      case 'delete':
        await offlineStorage.delete(table, data.id);
        break;
    }

    if (this.isOnline()) {
      this.syncPendingOperations();
    }
  }

  async getData<T>(table: string, forceOnline = false): Promise<T[]> {
    if (forceOnline && this.isOnline()) {
      const { data, error } = await supabase.from(table).select('*');
      if (!error && data) {
        await offlineStorage.setAll(table, data);
        return data as T[];
      }
    }

    const offlineData = await offlineStorage.getAll<T>(table);

    if (offlineData.length === 0 && this.isOnline()) {
      const { data, error } = await supabase.from(table).select('*');
      if (!error && data) {
        await offlineStorage.setAll(table, data);
        return data as T[];
      }
    }

    return offlineData;
  }

  async getItem<T>(table: string, id: string): Promise<T | null> {
    const offlineData = await offlineStorage.get<T>(table, id);

    if (!offlineData && this.isOnline()) {
      const { data, error } = await supabase
        .from(table)
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (!error && data) {
        await offlineStorage.set(table, data);
        return data as T;
      }
    }

    return offlineData;
  }
}

export const syncManager = new SyncManager();
