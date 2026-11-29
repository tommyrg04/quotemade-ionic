import { Network, type ConnectionStatus } from '@capacitor/network';

type Listener = (online: boolean) => void;

/**
 * Detector de red. Envuelve @capacitor/network para que el resto de la app
 * no dependa directamente del plugin.
 */
class NetworkService {
  private online = true;
  private listeners = new Set<Listener>();
  private started = false;

  /** Estado inicial (getStatus) + cambios en tiempo real (addListener). */
  async init(): Promise<void> {
    if (this.started) return; // StrictMode monta dos veces: un solo listener
    this.started = true;

    // Primero el listener, para no perder un cambio mientras llega getStatus().
    await Network.addListener('networkStatusChange', (s: ConnectionStatus) => this.update(s.connected));
    this.update((await Network.getStatus()).connected);
  }

  isOnline(): boolean {
    return this.online;
  }

  /** Se suscribe a los cambios. Devuelve la función para cancelar. */
  subscribe = (listener: Listener): (() => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  private update(online: boolean): void {
    if (online === this.online) return; // evita avisos repetidos (WiFi -> 4G)
    this.online = online;
    this.listeners.forEach((l) => l(online));
  }
}

export const networkService = new NetworkService();
