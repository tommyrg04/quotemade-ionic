import { Capacitor } from '@capacitor/core';
import type { Quote } from '../data/store';
import { networkService } from './network.service';
import { storageService } from './storage.service';

/** Cambio pendiente de enviar al servidor. Uno por cotización: gana el último. */
interface PendingOp {
  type: 'upsert' | 'delete';
  quoteId: string;
  quote?: Quote;
  stamp: number; // distingue si el cambio se editó mientras se enviaba
}

const QUEUE_KEY = 'sync_queue';
const RETRY_MS = 5000;

// En el emulador de Android, 10.0.2.2 es la computadora anfitriona.
const API =
  import.meta.env.VITE_API_URL ??
  (Capacitor.getPlatform() === 'android' ? 'http://10.0.2.2:3001' : 'http://localhost:3001');

class SyncService {
  private queue: PendingOp[] = [];
  private syncing = false;
  private counter = 0;
  private retry?: ReturnType<typeof setTimeout>;
  private started = false;

  /** Avisa a la interfaz qué cotizaciones siguen pendientes. */
  onPending: (ids: string[]) => void = () => {};
  /** Avisa cuántos cambios se sincronizaron. */
  onSynced: (count: number) => void = () => {};

  async init(): Promise<void> {
    if (this.started) return;
    this.started = true;
    const saved = (await storageService.get<PendingOp[]>(QUEUE_KEY)) ?? [];
    this.queue = [...saved, ...this.queue];
    this.counter = Math.max(this.counter, ...this.queue.map((o) => o.stamp), 0);
    this.emit();

    // Sincronización automática al recuperar la conexión.
    networkService.subscribe((online) => {
      if (online) void this.flush();
    });
    void this.flush();
  }

  /** Guarda el cambio en la cola local y, si hay red, intenta enviarlo. */
  async enqueue(type: PendingOp['type'], quoteId: string, quote?: Quote): Promise<void> {
    this.queue = this.queue.filter((o) => o.quoteId !== quoteId);
    this.queue.push({ type, quoteId, quote, stamp: ++this.counter });
    this.emit();
    await this.persist();
    void this.flush();
  }

  /** Envía la cola en orden. Un cambio solo sale de la cola si el servidor lo confirma. */
  async flush(): Promise<void> {
    if (this.syncing || !networkService.isOnline() || this.queue.length === 0) return;
    this.syncing = true;
    clearTimeout(this.retry);
    let done = 0;
    let failed = false;

    while (this.queue.length > 0 && networkService.isOnline()) {
      const op = this.queue[0];
      try {
        await this.send(op);
      } catch {
        failed = true; // hay red pero el servidor no responde: el dato sigue guardado
        break;
      }
      this.queue = this.queue.filter((o) => o.stamp !== op.stamp);
      await this.persist();
      this.emit();
      done++;
    }

    this.syncing = false;
    if (done > 0) this.onSynced(done);
    if (failed) this.retry = setTimeout(() => void this.flush(), RETRY_MS);
  }

  private async send(op: PendingOp): Promise<void> {
    // PUT y DELETE por id son idempotentes: reintentar no duplica datos.
    const res = await fetch(`${API}/quotes/${op.quoteId}`, {
      method: op.type === 'delete' ? 'DELETE' : 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: op.quote ? JSON.stringify(op.quote) : undefined,
      signal: AbortSignal.timeout(6000),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
  }

  private persist = () => storageService.set(QUEUE_KEY, this.queue);
  private emit = () => this.onPending(this.queue.map((o) => o.quoteId));
}

export const syncService = new SyncService();
