import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.tommisan.quotemadeclase',
  appName: 'QuoteMade',
  webDir: 'dist',
  // Solo para la demo: el servidor local de sincronización usa http.
  server: { androidScheme: 'http', cleartext: true },
};

export default config;
